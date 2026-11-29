/**
 * Logique de partie : état, ressources, progression, quêtes, commissions.
 *
 * Toutes les mutations passent par `Game`, qui notifie ses abonnés (l’interface)
 * et alimente le système de quêtes via des événements. Les systèmes sont
 * interconnectés : un lancer à la table peut faire progresser une quête,
 * révéler une propriété de glyphe, débloquer un rang, qui débloque des leçons…
 */
import type {
  EndingFragment,
  DailyRecord,
  Commission,
  GameState,
  LessonDef,
  PuzzleDef,
  QuestDef,
  QuestObjective,
  Reward,
  SealDraft,
  SpellEffect,
  StoryScene,
} from './types';
import { readSeal, meetsRequirement, draftGlyphIds, parseEntry, type ReadContext } from './spell';
import { WEATHERS, weatherById, type WeatherDef } from '../data/weather';
import { TOOLS, toolById, toolSlots, type ToolEffect } from '../data/tools';
import { masteryByGlyph } from '../data/mastery';
import { ENDING_FRAGMENTS } from '../data/endings';
import { readPact, composeEnding, HAND_CANDIDATES, HANDS_COUNT, type PactKind } from './pact';
import { DAILY_TIERS, tierGlyphs } from '../data/archetypes';
import { generatePuzzle, frenchDate } from './generator';
import type { CustomPuzzle } from './share';
import { hashString, mulberry32, shuffle } from './rng';
import { glyphById, inkById, circleById, GLYPHS } from '../data/glyphs';
import { LESSONS } from '../data/lessons';
import { QUESTS } from '../data/quests';
import { PUZZLES } from '../data/puzzles';
import { DUELS } from '../data/duels';
import { STORY } from '../data/story';
import { LORE } from '../data/lore';
import { COMMISSION_TEMPLATES } from '../data/commissions';
import { INK_RECIPES, LOCATIONS, RANKS, locationById, materialById, recipeById } from '../data/world';
import { t } from '../i18n';

export const SAVE_VERSION = 1;
export const DAILY_INK = 8;
export const START_INK = 30;
export const SAVOIR_DISCOVERY = 5;
export const SAVOIR_SIGNATURE = 3;
export const LEVEL_THRESHOLDS = [0, 0, 3, 8]; // usages pour atteindre niveau 2 et 3 (le 4 s’obtient par un défi)
export const LIGATURE_RANK = 2;
export const LIGATURE_FORGE_INK = 4;
export const COMMISSIONS_PER_DAY = 3;

export type GameEvent =
  | { type: 'lesson'; id: string }
  | { type: 'learnGlyph'; id: string }
  | { type: 'cast'; effect: SpellEffect }
  | { type: 'puzzle'; id: string }
  | { type: 'discover'; name: string }
  | { type: 'craft'; recipe: string }
  | { type: 'visit'; location: string }
  | { type: 'commission' }
  | { type: 'rank'; level: number }
  | { type: 'saveSpell' }
  | { type: 'flag'; flag: string }
  | { type: 'duel'; id: string };

export interface Notice {
  kind: 'savoir' | 'quete' | 'rang' | 'glyphe' | 'decouverte' | 'info' | 'erreur' | 'ressource';
  text: string;
}

const lessonById = new Map(LESSONS.map((l) => [l.id, l]));
const questById = new Map(QUESTS.map((q) => [q.id, q]));
const puzzleById = new Map(PUZZLES.map((p) => [p.id, p]));
const sceneById = new Map(STORY.map((s) => [s.id, s]));

export function newState(playerName: string): GameState {
  return {
    version: SAVE_VERSION,
    playerName: playerName.trim() || 'Apprenti·e',
    day: 1,
    savoir: 0,
    rank: 0,
    ink: START_INK,
    specialInks: {},
    materials: { 'noix-galle': 2, suie: 1 },
    glyphs: {},
    glyphUses: {},
    lessonsDone: [],
    lessonsUnlocked: [],
    puzzlesDone: {},
    questsDone: [],
    questsActive: [],
    questProgress: {},
    locations: ['atelier', 'brumeval'],
    gatheredToday: [],
    discoveries: [],
    signatures: [],
    spells: [],
    flags: [],
    lore: LORE.filter((l) => l.initial).map((l) => l.id),
    scenesSeen: [],
    commissions: [],
    commissionsDone: 0,
    pendingScenes: [],
    log: [],
    settings: { reducedMotion: false, textSpeed: 1, sound: true, music: false, volume: 0.5, voice: false, highContrast: false, lang: 'fr' },
    tools: [],
    equipped: [],
    ligatures: [],
    inkBatches: {},
    duelsWon: {},
    dailyRecords: {},
    customPuzzles: [],
    choices: {},
    hands: [],
    transgressions: 0,
    ending: null,
  };
}

/** Âge à partir duquel un flacon change de caractère, et effet produit. */
export const INK_AGING: Record<string, { age: number; label: string; power?: number; stability?: number; text: string }> = {
  // Accesseurs : libellés traduits à la lecture, une fois la langue choisie.
  ambree: { age: 4, get label() { return t('Ambrée mûrie'); }, stability: 5, get text() { return t('L’ambrée mûrit : après 4 jours, +5 de stabilité.'); } },
  argentee: { age: 5, get label() { return t('Argentée ternie'); }, power: -1, get text() { return t('L’argentée se ternit : après 5 jours, elle perd son bonus de puissance.'); } },
  nocturne: { age: 3, get label() { return t('Nocturne apaisée'); }, stability: 10, get text() { return t('La nocturne s’apaise : après 3 jours, +10 de stabilité.'); } },
};

/** Complète une sauvegarde ancienne ou partielle avec les valeurs par défaut. */
export function migrate(raw: unknown): GameState {
  const base = newState('Apprenti·e');
  if (!raw || typeof raw !== 'object') return base;
  const s = { ...base, ...(raw as Partial<GameState>) };
  s.settings = { ...base.settings, ...(s.settings ?? {}) };
  // 0.3 : les flacons d’avant le vieillissement sont datés du jour du chargement.
  s.inkBatches = { ...(s.inkBatches ?? {}) };
  for (const [k, n] of Object.entries(s.specialInks ?? {})) {
    const list = s.inkBatches[k] ?? [];
    while (list.length < n) list.push(s.day);
    s.inkBatches[k] = list.slice(0, Math.max(0, n));
  }
  s.version = SAVE_VERSION;
  return s;
}

export class Game {
  state: GameState;
  private listeners = new Set<() => void>();
  private noticeListeners = new Set<(n: Notice) => void>();

  constructor(state: GameState) {
    this.state = state;
  }

  // ─────────── Abonnements ───────────
  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  onNotice(fn: (n: Notice) => void) {
    this.noticeListeners.add(fn);
    return () => this.noticeListeners.delete(fn);
  }
  changed() {
    for (const fn of this.listeners) fn();
  }
  notify(kind: Notice['kind'], text: string) {
    this.log(text);
    for (const fn of this.noticeListeners) fn({ kind, text });
  }
  log(text: string) {
    this.state.log.unshift({ day: this.state.day, text });
    if (this.state.log.length > 80) this.state.log.length = 80;
  }

  /** Démarrage : scènes initiales, quêtes, commissions. */
  boot() {
    this.checkScenes();
    this.refreshQuests();
    if (!this.state.commissions.length) this.generateCommissions();
    this.changed();
  }

  // ─────────── Requêtes ───────────
  knows(glyph: string) {
    return (this.state.glyphs[glyph] ?? 0) >= 1;
  }
  hasFlag(f: string) {
    return this.state.flags.includes(f);
  }
  rankDef(level = this.state.rank) {
    return RANKS[Math.min(level, RANKS.length - 1)];
  }
  nextRank() {
    return RANKS[this.state.rank + 1];
  }
  knownGlyphs() {
    return GLYPHS.filter((g) => this.knows(g.id));
  }
  availableCircles() {
    const lvl = this.state.rank;
    return [...circleById.values()].filter(
      (c) => c.rank <= lvl && (c.id !== 'double' || this.state.lessonsDone.includes('l-double-cercle')),
    );
  }
  availableInks() {
    return [...inkById.values()].filter((i) => i.id === 'commune' || (this.state.specialInks[i.id] ?? 0) > 0);
  }
  lessonStatus(l: LessonDef): 'faite' | 'disponible' | 'verrouillee' {
    if (this.state.lessonsDone.includes(l.id)) return 'faite';
    const ok =
      (l.rank <= this.state.rank || this.state.lessonsUnlocked.includes(l.id)) &&
      l.requires.every((r) => this.state.lessonsDone.includes(r)) &&
      (l.requiresFlags ?? []).every((f) => this.state.flags.includes(f));
    return ok ? 'disponible' : 'verrouillee';
  }
  lessonCount(): number {
    return LESSONS.filter((l) => this.lessonStatus(l) === 'disponible').length;
  }
  puzzlesAt(location: string): PuzzleDef[] {
    return PUZZLES.filter((p) => p.location === location);
  }
  puzzleAvailable(p: PuzzleDef) {
    return p.requiresGlyphs.every((g) => this.knows(g));
  }
  /** Contexte de lecture : compréhension, météo du jour, outils posés. `indoors` ignore la météo (leçons). */
  /** Âge (en jours) du plus ancien flacon de cette encre, ou null. */
  inkAge(ink: string): number | null {
    const list = this.state.inkBatches[ink];
    return list && list.length ? this.state.day - Math.min(...list) : null;
  }
  inkAgeEffect(ink: string): ReadContext['inkAge'] {
    const rule = INK_AGING[ink];
    const age = this.inkAge(ink);
    if (!rule || age === null || age < rule.age) return undefined;
    return { label: rule.label, power: rule.power, stability: rule.stability };
  }
  readContext(indoors = false, ink?: string): ReadContext {
    const w = this.weather();
    const fx = this.toolEffects();
    return {
      inkAge: ink ? this.inkAgeEffect(ink) : undefined,
      glyphLevels: this.state.glyphs,
      favored: indoors ? [] : w.favored,
      favorLabel: w.name,
      tools: {
        formInkDiscount: fx.formInkDiscount,
        largeCircleStability: fx.largeCircleStability,
        harmonyStability: fx.harmonyStability,
      },
    };
  }
  read(draft: SealDraft, indoors = false): SpellEffect {
    return readSeal(draft, this.readContext(indoors, draft.ink));
  }

  // ─────────── Météo (humeur de l’encre) ───────────
  weatherOf(day: number): WeatherDef {
    if (day <= 1) return weatherById.get('brume')!;
    const r = mulberry32(hashString(`meteo#${this.state.playerName}#${day}`))();
    return WEATHERS[Math.floor(r * WEATHERS.length)];
  }
  weather(): WeatherDef {
    return this.weatherOf(this.state.day);
  }

  // ─────────── Outils d’atelier ───────────
  toolEffects(): ToolEffect {
    const fx: ToolEffect = {};
    for (const id of this.state.equipped) {
      const t = toolById.get(id);
      if (!t) continue;
      for (const [k, v] of Object.entries(t.effect)) {
        const key = k as keyof ToolEffect;
        (fx as Record<string, unknown>)[key] = typeof v === 'number' ? ((fx[key] as number | undefined) ?? 0) + v : v;
      }
    }
    return fx;
  }
  toolSlots() {
    return toolSlots(this.state.rank);
  }
  availableTools() {
    return TOOLS.filter((t) => t.rank <= this.state.rank);
  }
  canBuild(id: string) {
    const t = toolById.get(id);
    if (!t || t.rank > this.state.rank || this.state.tools.includes(id)) return false;
    return Object.entries(t.inputs).every(([m, n]) => (this.state.materials[m] ?? 0) >= n);
  }
  buildTool(id: string) {
    const tool = toolById.get(id);
    if (!tool || !this.canBuild(id)) return;
    for (const [m, n] of Object.entries(tool.inputs)) this.state.materials[m] -= n;
    this.state.tools.push(id);
    this.notify('ressource', t('Outil fabriqué : {name}.', { name: tool.name }));
    if (this.state.equipped.length < this.toolSlots()) this.state.equipped.push(id);
    this.changed();
  }
  toggleTool(id: string): string | null {
    const s = this.state;
    if (!s.tools.includes(id)) return null;
    if (s.equipped.includes(id)) s.equipped = s.equipped.filter((x) => x !== id);
    else if (s.equipped.length >= this.toolSlots()) return t('Le pupitre ne porte que {n} outils.', { n: this.toolSlots() });
    else s.equipped.push(id);
    this.changed();
    return null;
  }

  // ─────────── Ligatures ───────────
  /** Raison pour laquelle on ne peut pas forger cette ligature, ou null. */
  ligatureBlocker(a: string, b: string): string | null {
    const s = this.state;
    if (s.rank < LIGATURE_RANK) return t('Les ligatures s’apprennent au rang {rank}.', { rank: RANKS[LIGATURE_RANK].title });
    if (a === b) return t('Une ligature unit deux glyphes différents.');
    const ga = glyphById.get(a);
    const gb = glyphById.get(b);
    if (!ga || !gb) return t('Glyphe inconnu.');
    if (ga.family === 'coeur' || gb.family === 'coeur') return t('Un cœur ne se ligature pas.');
    if ((s.glyphs[a] ?? 0) < 2 || (s.glyphs[b] ?? 0) < 2) return t('Les deux glyphes doivent être au moins « étudiés ».');
    if (s.ligatures.includes(`${a}+${b}`)) return t('Cette ligature est déjà dans ton grimoire.');
    if (s.ink < LIGATURE_FORGE_INK) return t('Il faut {n} encres pour les essais.', { n: LIGATURE_FORGE_INK });
    return null;
  }
  forgeLigature(a: string, b: string): string | null {
    const err = this.ligatureBlocker(a, b);
    if (err) return err;
    this.state.ink -= LIGATURE_FORGE_INK;
    this.state.ligatures.push(`${a}+${b}`);
    this.notify('glyphe', t('Ligature forgée : {a}‿{b}.', { a: glyphById.get(a)!.name, b: glyphById.get(b)!.name }));
    this.changed();
    return null;
  }
  /** Un emplacement (glyphe ou ligature) est-il traçable par le joueur ? */
  canTrace(entry: string) {
    if (entry.includes('+')) return this.state.ligatures.includes(entry) && parseEntry(entry).every((g) => this.knows(g.id));
    return this.knows(entry);
  }

  // ─────────── Virtuosité ───────────
  masteryAvailable(glyph: string) {
    return (this.state.glyphs[glyph] ?? 0) === 3 && masteryByGlyph.has(glyph);
  }
  attemptMastery(glyph: string, draft: SealDraft): { ok: boolean; message: string } {
    const m = masteryByGlyph.get(glyph);
    if (!m || !this.masteryAvailable(glyph)) return { ok: false, message: t('Ce défi n’est pas accessible.') };
    if (!draftGlyphIds(draft).includes(glyph)) return { ok: false, message: t('Le sceau doit contenir {name}.', { name: String(glyphById.get(glyph)?.name) }) };
    if (!meetsRequirement(this.read(draft), m.requirement)) return { ok: false, message: t('Ce sceau ne relève pas le défi.') };
    const res = this.cast(draft);
    if (res.error) return { ok: false, message: res.error };
    this.state.glyphs[glyph] = 4;
    this.notify('glyphe', t('{name} : virtuosité atteinte !', { name: glyphById.get(glyph)!.name }));
    this.grant({ savoir: m.savoir }, t('Défi « {title} »', { title: m.title }));
    this.changed();
    return { ok: true, message: t('Virtuosité : {name} apporte désormais +3 de stabilité à tes sceaux.', { name: glyphById.get(glyph)!.name }) };
  }

  // ─────────── Récompenses ───────────
  grant(r: Reward, source?: string) {
    const s = this.state;
    const parts: string[] = [];
    if (r.savoir) {
      s.savoir += r.savoir;
      parts.push(t('+{n} savoir', { n: r.savoir }));
    }
    if (r.ink) {
      s.ink += r.ink;
      parts.push(t('+{n} encre', { n: r.ink }));
    }
    for (const [m, n] of Object.entries(r.materials ?? {})) {
      s.materials[m] = (s.materials[m] ?? 0) + n;
      parts.push(`+${n} ${materialById.get(m)?.name ?? m}`);
    }
    for (const g of r.glyphs ?? []) this.learnGlyph(g);
    for (const l of r.lessons ?? []) if (!s.lessonsUnlocked.includes(l)) s.lessonsUnlocked.push(l);
    for (const loc of r.locations ?? []) {
      if (!s.locations.includes(loc)) {
        s.locations.push(loc);
        this.notify('info', t('Nouveau lieu sur la carte : {name}.', { name: locationById.get(loc)?.name ?? loc }));
      }
    }
    for (const lo of r.lore ?? []) {
      if (!s.lore.includes(lo)) {
        s.lore.push(lo);
        const entry = LORE.find((e) => e.id === lo);
        if (entry) this.notify('info', t('Codex : « {title} » ajouté au grimoire.', { title: entry.title }));
      }
    }
    if (parts.length) this.notify(r.savoir ? 'savoir' : 'ressource', source ? t('{source} : {rewards}', { source, rewards: parts.join(', ') }) : parts.join(', '));
    for (const f of r.flags ?? []) this.setFlag(f);
    this.checkRank();
  }

  setFlag(f: string) {
    if (this.state.flags.includes(f)) return;
    this.state.flags.push(f);
    this.emit({ type: 'flag', flag: f });
  }

  checkRank() {
    const s = this.state;
    let next = RANKS[s.rank + 1];
    while (next && s.savoir >= next.savoir) {
      s.rank = next.level;
      this.notify('rang', t('Nouveau rang : {rank} !', { rank: next.title }));
      this.grant(next.unlocks);
      this.emit({ type: 'rank', level: s.rank });
      next = RANKS[s.rank + 1];
    }
  }

  learnGlyph(id: string) {
    const g = glyphById.get(id);
    if (!g || this.knows(id)) return;
    // Nouvelle partie + : la main se souvient du niveau atteint au cycle précédent.
    this.state.glyphs[id] = Math.max(1, Math.min(4, this.state.glyphMemory?.[id] ?? 1));
    // Premier glyphe : les commissions du jour 1 (vides faute de glyphe connu) sont tirées
    // tout de suite, plutôt que d’annoncer « toutes honorées » jusqu’au lendemain.
    if (this.knownGlyphs().length === 1 && this.state.commissions.length === 0 && this.state.commissionsDone === 0) this.generateCommissions();
    this.notify('glyphe', t('Glyphe appris : {name} ({rune}).', { name: g.name, rune: g.runeName }));
    this.emit({ type: 'learnGlyph', id });
  }

  // ─────────── Leçons ───────────
  /** Débloque les glyphes d’une leçon dès l’étape de tracé (pour les défis qui suivent). */
  learnLessonGlyphs(lessonId: string) {
    const l = lessonById.get(lessonId);
    for (const g of l?.teaches ?? []) this.learnGlyph(g);
    this.changed();
  }

  completeLesson(id: string) {
    const l = lessonById.get(id);
    if (!l || this.state.lessonsDone.includes(id)) return;
    for (const g of l.teaches) this.learnGlyph(g);
    this.state.lessonsDone.push(id);
    this.notify('quete', t('Leçon terminée : {title}.', { title: l.title }));
    this.grant(l.rewards, t('Leçon'));
    this.emit({ type: 'lesson', id });
    this.changed();
  }

  // ─────────── Lancer de sort ───────────
  /**
   * Vérifie qu’on peut payer un sceau (encre de réserve + flacon spécial éventuel).
   * Renvoie un message d’erreur ou null.
   */
  cannotPay(draft: SealDraft, effect: SpellEffect): string | null {
    if (effect.status === 'incomplet') return t('Le sceau est incomplet.');
    if (effect.inkCost > this.state.ink) return t('Encre insuffisante ({cost} requis, {left} en réserve).', { cost: effect.inkCost, left: this.state.ink });
    if (draft.ink !== 'commune' && (this.state.specialInks[draft.ink] ?? 0) < 1)
      return t('Il ne te reste plus de flacon d’{ink}.', { ink: String(inkById.get(draft.ink)?.name.toLowerCase()) });
    for (const id of [draft.core, ...draft.ring]) if (id && !this.canTrace(id)) return t('Tu ne sais pas tracer tous ces glyphes.');
    return null;
  }

  /** Utilise le plus ancien flacon de cette encre. */
  consumeFlask(ink: string) {
    const s = this.state;
    s.specialInks[ink] = Math.max(0, (s.specialInks[ink] ?? 0) - 1);
    const list = s.inkBatches[ink] ?? [];
    if (list.length) {
      const oldest = list.indexOf(Math.min(...list));
      list.splice(oldest, 1);
    }
  }

  // ─────────── Défi du jour, énigmes aléatoires et personnelles (jalon 0.4) ───────────
  /** Palier du défi du jour : le plus haut dont le joueur connaît tous les glyphes (0 = aucun). */
  dailyTier(): number {
    let tier = 0;
    for (const t of DAILY_TIERS) if (tierGlyphs(t.id).every((g) => this.knows(g))) tier = t.id;
    return tier;
  }
  private generated = new Map<string, PuzzleDef | null>();
  /** Défi du jour : identique pour tous les joueurs du même palier à la même date. */
  dailyPuzzle(date: string, tier = this.dailyTier()): PuzzleDef | null {
    if (!tier) return null;
    const id = `jour-${date}-t${tier}`;
    if (!this.generated.has(id)) {
      const p = generatePuzzle(`jour#${date}#${tier}`, tierGlyphs(tier), {
        id,
        title: t('Défi du {date}', { date: frenchDate(date) }),
        goals: 3,
      });
      if (p) p.rewards = { savoir: 15, ink: 6 };
      this.generated.set(id, p);
    }
    return this.generated.get(id) ?? null;
  }
  /** Énigme d’entraînement aléatoire (graine libre), avec les glyphes du palier du joueur. */
  randomPuzzle(seed: string): PuzzleDef | null {
    const tier = this.dailyTier();
    if (!tier) return null;
    const id = `aleatoire-${seed}`;
    if (!this.generated.has(id))
      this.generated.set(id, generatePuzzle(`libre#${seed}#${tier}`, tierGlyphs(tier), { id, title: t('Énigme du Val n° {seed}', { seed }) }));
    return this.generated.get(id) ?? null;
  }
  /** Énigme remixée (Nouvelle partie +) : première réussite récompensée, puis records. */
  completeRemix(id: string, stars: number, reward: Reward) {
    const done = (this.state.remixDone ??= {});
    if (!done[id]) {
      done[id] = stars;
      this.grant(reward, t('Énigme remixée'));
    } else if (stars > done[id]) done[id] = stars;
    this.changed();
  }
  completeDaily(date: string, rec: DailyRecord) {
    const prev = this.state.dailyRecords[date];
    if (!prev) {
      this.state.dailyRecords[date] = rec;
      this.grant({ savoir: 15, ink: 6 }, t('Défi du {date}', { date: frenchDate(date) }));
    } else if (rec.ink < prev.ink || (rec.ink === prev.ink && rec.casts < prev.casts)) {
      this.state.dailyRecords[date] = rec;
      this.notify('info', t('Nouveau record personnel pour ce défi.'));
    }
    this.changed();
  }
  /** Série de jours consécutifs (jusqu’à `date`) où le défi a été relevé. */
  dailyStreak(date: string): number {
    let n = 0;
    const d = new Date(`${date}T12:00:00`);
    for (;;) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!this.state.dailyRecords[iso]) return n;
      n++;
      d.setDate(d.getDate() - 1);
    }
  }
  saveCustomPuzzle(p: CustomPuzzle) {
    const list = this.state.customPuzzles;
    const i = list.findIndex((x) => x.id === p.id);
    if (i >= 0) list[i] = p;
    else list.unshift(p);
    this.changed();
  }
  deleteCustomPuzzle(id: string) {
    this.state.customPuzzles = this.state.customPuzzles.filter((x) => x.id !== id);
    this.changed();
  }

  // ─────────── Acte 3 : choix, sept mains, sceau final, épilogue (jalon 0.5) ───────────
  choose(sceneId: string, optionId: string) {
    const sc = sceneById.get(sceneId);
    const opt = sc?.choice?.options.find((o) => o.id === optionId);
    if (!opt || this.state.choices[sceneId]) return;
    this.state.choices[sceneId] = optionId;
    for (const f of opt.flags) this.setFlag(f);
    this.changed();
  }
  setHands(ids: string[]): string | null {
    const uniq = [...new Set(ids)].filter((x) => HAND_CANDIDATES.includes(x));
    if (uniq.length !== HANDS_COUNT) return t('Il faut exactement {n} mains.', { n: HANDS_COUNT });
    this.state.hands = uniq;
    for (const h of HAND_CANDIDATES) this.state.flags = this.state.flags.filter((f) => f !== `main:${h}`);
    for (const h of uniq) this.state.flags.push(`main:${h}`);
    this.setFlag('sept-mains');
    this.changed();
    return null;
  }
  /** Trace le sceau final. Renvoie sa nature, ou ce qui manque à un pacte. */
  traceFinalSeal(draft: SealDraft): { kind: PactKind | null; missing: string[]; error?: string } {
    if (this.hasFlag('sceau-final-trace')) return { kind: null, missing: [], error: t('Le sceau final est déjà tracé.') };
    const preview = this.read(draft, true);
    const reading = readPact(draft, preview);
    if (!reading.kind) return reading;
    const res = this.cast(draft);
    if (res.error) return { ...reading, error: res.error };
    this.setFlag(reading.kind === 'pacte' ? 'pacte-consenti' : reading.kind === 'ancrage' ? 'second-ancrage' : 'effacement');
    this.setFlag('sceau-final-trace');
    this.changed();
    return reading;
  }
  /** Compose et fige l’épilogue (une fois le drapeau `fin-acte-3` posé). */
  computeEnding(): EndingFragment[] {
    const frags = composeEnding(ENDING_FRAGMENTS, this.state);
    if (!this.state.ending && this.hasFlag('fin-acte-3')) {
      this.state.ending = frags.map((f) => f.id);
      this.changed();
    }
    return frags;
  }

  // ─────────── Duels ───────────
  duelAvailable(id: string) {
    const d = DUELS.find((x) => x.id === id);
    return !!d && d.requiresGlyphs.every((g) => this.knows(g)) && this.state.locations.includes(d.location);
  }
  duelsAt(location: string) {
    return DUELS.filter((d) => d.location === location);
  }
  winDuel(id: string) {
    const d = DUELS.find((x) => x.id === id);
    if (!d) return;
    const first = !this.state.duelsWon[id];
    this.state.duelsWon[id] = (this.state.duelsWon[id] ?? 0) + 1;
    if (first) this.grant(d.rewards, t('Duel « {title} »', { title: d.title }));
    else if (d.friendly) this.grant({ savoir: 4 }, t('Revanche amicale'));
    this.emit({ type: 'duel', id });
    this.changed();
  }

  /** Paie et enregistre un lancer : usage des glyphes, signatures, quêtes. */
  cast(draft: SealDraft): { effect: SpellEffect; error?: string } {
    const effect = this.read(draft);
    const err = this.cannotPay(draft, effect);
    if (err) return { effect, error: err };
    const s = this.state;
    s.ink -= effect.inkCost;
    if (draft.ink !== 'commune') this.consumeFlask(draft.ink);
    if (effect.status === 'echec') {
      this.log(t('Un sceau s’est rompu au lancer.'));
      this.changed();
      return { effect };
    }
    // Compréhension par l’usage
    const used = new Set(draftGlyphIds(draft));
    for (const id of used) {
      s.glyphUses[id] = (s.glyphUses[id] ?? 0) + 1;
      const lvl = s.glyphs[id] ?? 1;
      if (lvl < 3 && s.glyphUses[id] >= LEVEL_THRESHOLDS[lvl + 1]) {
        s.glyphs[id] = lvl + 1;
        const g = glyphById.get(id)!;
        this.notify(
          'glyphe',
          lvl + 1 === 2
            ? t('{name} est désormais étudié : une nouvelle propriété apparaît au grimoire.', { name: g.name })
            : t('{name} est maîtrisé : il te coûte 1 encre de moins.', { name: g.name }),
        );
      }
    }
    if (!s.signatures.includes(effect.signature)) {
      s.signatures.push(effect.signature);
      this.grant({ savoir: SAVOIR_SIGNATURE }, t('Nouveau sort'));
    }
    this.emit({ type: 'cast', effect });
    this.changed();
    return { effect };
  }

  discover(name: string) {
    if (name === 'Le Premier Interdit') this.state.transgressions += 1;
    if (this.state.discoveries.includes(name)) return false;
    this.state.discoveries.push(name);
    this.notify('decouverte', t('Découverte : {name}', { name: t(name) }));
    this.grant({ savoir: SAVOIR_DISCOVERY });
    if (name === 'Le Premier Interdit') this.setFlag('premier-interdit');
    this.emit({ type: 'discover', name });
    return true;
  }

  completePuzzle(id: string, stars: number) {
    const p = puzzleById.get(id);
    if (!p) return;
    const prev = this.state.puzzlesDone[id] ?? 0;
    if (!prev) {
      this.state.puzzlesDone[id] = stars;
      this.grant(p.rewards, t('Énigme « {title} »', { title: p.title }));
      this.emit({ type: 'puzzle', id });
    } else if (stars > prev) {
      this.state.puzzlesDone[id] = stars;
      this.grant({ savoir: 5 * (stars - prev) }, t('Solution plus élégante'));
    }
    this.changed();
  }

  saveSpell(name: string, draft: SealDraft) {
    const s = this.state;
    s.spells.unshift({
      id: `sort-${Date.now().toString(36)}-${s.spells.length}`,
      name: name.trim() || t('Sort sans nom'),
      draft: structuredClone(draft),
      createdDay: s.day,
    });
    this.notify('info', t('« {name} » consigné au grimoire.', { name: s.spells[0].name }));
    this.emit({ type: 'saveSpell' });
    this.changed();
  }
  deleteSpell(id: string) {
    this.state.spells = this.state.spells.filter((x) => x.id !== id);
    this.changed();
  }
  renameSpell(id: string, name: string) {
    const sp = this.state.spells.find((x) => x.id === id);
    if (sp) sp.name = name.trim() || sp.name;
    this.changed();
  }

  // ─────────── Ressources ───────────
  canGather(loc: string) {
    return this.state.locations.includes(loc) && !this.state.gatheredToday.includes(loc);
  }
  gather(loc: string) {
    const l = locationById.get(loc);
    if (!l || !this.canGather(loc)) return;
    this.state.gatheredToday.push(loc);
    const bonus = this.weather().gatherBonus?.[loc] ?? {};
    const mats = { ...l.gather };
    for (const [m, n] of Object.entries(bonus)) mats[m] = (mats[m] ?? 0) + n;
    this.grant({ materials: mats }, t('Récolte ({place})', { place: l.name }));
    this.changed();
  }
  visit(loc: string) {
    const f = `visite:${loc}`;
    if (!this.hasFlag(f)) this.state.flags.push(f);
    this.emit({ type: 'visit', location: loc });
    this.changed();
  }
  canCraft(recipeId: string) {
    const r = recipeById.get(recipeId);
    if (!r || r.rank > this.state.rank) return false;
    return Object.entries(r.inputs).every(([m, n]) => (this.state.materials[m] ?? 0) >= n);
  }
  craft(recipeId: string) {
    const r = recipeById.get(recipeId);
    if (!r || !this.canCraft(recipeId)) return;
    for (const [m, n] of Object.entries(r.inputs)) this.state.materials[m] -= n;
    if (r.output.ink) this.state.ink += r.output.ink + (this.toolEffects().craftInk ?? 0);
    if (r.output.specialInk) {
      const k = r.output.specialInk;
      const n = r.output.amount ?? 1;
      this.state.specialInks[k] = (this.state.specialInks[k] ?? 0) + n;
      const list = (this.state.inkBatches[k] ??= []);
      for (let i = 0; i < n; i++) list.push(this.state.day);
    }
    this.notify('ressource', t('Préparé : {name}.', { name: r.name }));
    const f = `craft:${recipeId}`;
    if (!this.hasFlag(f)) this.state.flags.push(f);
    this.emit({ type: 'craft', recipe: recipeId });
    this.changed();
  }
  recipes() {
    return INK_RECIPES.filter((r) => r.rank <= this.state.rank);
  }

  /** Fin de journée : la Source donne sa ration, récoltes et commissions se renouvellent. */
  rest() {
    const s = this.state;
    s.day += 1;
    s.gatheredToday = [];
    const ration = (this.hasFlag('source-sauvee') ? DAILY_INK + 4 : DAILY_INK) + (this.toolEffects().restInk ?? 0);
    s.ink += ration;
    this.generateCommissions();
    const w = this.weather();
    this.notify('info', t('Jour {day} — {weather}. La Source d’Encre t’a laissé {n} unités d’encre.', { day: s.day, weather: w.name, n: ration }));
    this.changed();
  }

  // ─────────── Commissions ───────────
  generateCommissions() {
    const s = this.state;
    const rand = mulberry32(hashString(`${s.playerName}#${s.day}`));
    const eligible = COMMISSION_TEMPLATES.filter(
      (t) => t.requiresGlyphs.every((g) => this.knows(g)) && s.locations.includes(t.location),
    );
    const picked = shuffle(eligible, rand).slice(0, COMMISSIONS_PER_DAY);
    s.commissions = picked.map((t, i): Commission => {
      const req = { ...t.requirement };
      let power = req.minPower ?? 0;
      if (t.powerRange) {
        const [a, b] = t.powerRange;
        power = a + Math.floor(rand() * (b - a + 1));
        req.minPower = power;
      }
      return {
        id: `c-${s.day}-${i}`,
        templateId: t.id,
        client: t.client,
        location: t.location,
        text: t.text.replaceAll('{power}', String(power)),
        requirement: req,
        reward: t.reward,
        day: s.day,
      };
    });
  }

  fulfillCommission(id: string, draft: SealDraft): { ok: boolean; message: string; effect?: SpellEffect } {
    const c = this.state.commissions.find((x) => x.id === id);
    if (!c) return { ok: false, message: t('Commission introuvable.') };
    const preview = this.read(draft);
    if (!meetsRequirement(preview, c.requirement))
      return { ok: false, message: t('Ce sceau ne répond pas à la demande.'), effect: preview };
    const res = this.cast(draft);
    if (res.error) return { ok: false, message: res.error, effect: res.effect };
    this.state.commissions = this.state.commissions.filter((x) => x.id !== id);
    this.state.commissionsDone += 1;
    this.grant(c.reward, t('Commission'));
    this.emit({ type: 'commission' });
    this.changed();
    return { ok: true, message: t('Commande honorée : on te remercie chaleureusement.'), effect: res.effect };
  }

  // ─────────── Quêtes ───────────
  questDef(id: string): QuestDef | undefined {
    return questById.get(id);
  }

  /** Un objectif « d’état » est-il satisfait par l’état courant ? (les lancers sont comptés par événement) */
  objectiveDone(q: QuestDef, i: number): boolean {
    const o = q.objectives[i];
    const s = this.state;
    const prog = s.questProgress[q.id]?.[i] ?? 0;
    switch (o.type) {
      case 'lesson':
        return s.lessonsDone.includes(o.lesson);
      case 'learnGlyph':
        return this.knows(o.glyph);
      case 'puzzle':
        return (s.puzzlesDone[o.puzzle] ?? 0) > 0;
      case 'discover':
        return s.discoveries.length >= o.count;
      case 'craft':
        return this.hasFlag(`craft:${o.recipe}`);
      case 'visit':
        return this.hasFlag(`visite:${o.location}`);
      case 'commissions':
        return s.commissionsDone >= o.count;
      case 'rank':
        return s.rank >= o.level;
      case 'saveSpell':
        return s.spells.length > 0;
      case 'duel':
        return (s.duelsWon[o.duel] ?? 0) > 0;
      case 'flag':
        return s.flags.includes(o.flag);
      case 'cast':
        return prog >= (o.count ?? 1);
    }
  }

  objectiveProgress(q: QuestDef, i: number): { current: number; target: number } {
    const o: QuestObjective = q.objectives[i];
    const s = this.state;
    const prog = s.questProgress[q.id]?.[i] ?? 0;
    switch (o.type) {
      case 'discover':
        return { current: Math.min(s.discoveries.length, o.count), target: o.count };
      case 'commissions':
        return { current: Math.min(s.commissionsDone, o.count), target: o.count };
      case 'cast':
        return { current: Math.min(prog, o.count ?? 1), target: o.count ?? 1 };
      default:
        return { current: this.objectiveDone(q, i) ? 1 : 0, target: 1 };
    }
  }

  refreshQuests() {
    const s = this.state;
    let changed = true;
    while (changed) {
      changed = false;
      for (const q of QUESTS) {
        if (s.questsDone.includes(q.id) || s.questsActive.includes(q.id)) continue;
        if (!q.requires.every((r) => s.questsDone.includes(r))) continue;
        if (!(q.requiresFlags ?? []).every((f) => s.flags.includes(f))) continue;
        s.questsActive.push(q.id);
        s.questProgress[q.id] = q.objectives.map(() => 0);
        this.notify('quete', t('Nouvelle quête : {title}', { title: q.title }));
        changed = true;
      }
      for (const id of [...s.questsActive]) {
        const q = questById.get(id);
        // Une récompense imbriquée a pu terminer la quête entre-temps.
        if (!q || !s.questsActive.includes(id)) continue;
        if (q.objectives.every((_, i) => this.objectiveDone(q, i))) {
          s.questsActive = s.questsActive.filter((x) => x !== id);
          s.questsDone.push(id);
          this.notify('quete', t('Quête accomplie : {title}', { title: q.title }));
          this.log(q.epilogue);
          this.grant(q.rewards, t('Quête'));
          this.checkScenes();
          changed = true;
        }
      }
    }
  }

  private emit(e: GameEvent) {
    const s = this.state;
    for (const id of s.questsActive) {
      const q = questById.get(id);
      if (!q) continue;
      const prog = (s.questProgress[id] ??= q.objectives.map(() => 0));
      q.objectives.forEach((o, i) => {
        if (o.type === 'cast' && e.type === 'cast' && meetsRequirement(e.effect, o.requirement)) prog[i] += 1;
        if (o.type === 'saveSpell' && e.type === 'saveSpell') prog[i] += 1;
      });
    }
    if (e.type === 'flag' || e.type === 'rank') this.checkScenes();
    this.refreshQuests();
  }

  // ─────────── Narration ───────────
  sceneTriggered(sc: StoryScene): boolean {
    const s = this.state;
    const t = sc.trigger;
    switch (t.type) {
      case 'start':
        return true;
      case 'flag':
        return s.flags.includes(t.flag);
      case 'questDone':
        return s.questsDone.includes(t.quest);
      case 'rank':
        return s.rank >= t.level;
    }
  }
  checkScenes() {
    const s = this.state;
    for (const sc of STORY) {
      if (s.scenesSeen.includes(sc.id) || s.pendingScenes.includes(sc.id)) continue;
      if (this.sceneTriggered(sc)) s.pendingScenes.push(sc.id);
    }
  }
  nextScene(): StoryScene | undefined {
    const id = this.state.pendingScenes[0];
    return id ? sceneById.get(id) : undefined;
  }
  finishScene(id: string) {
    const s = this.state;
    s.pendingScenes = s.pendingScenes.filter((x) => x !== id);
    if (!s.scenesSeen.includes(id)) s.scenesSeen.push(id);
    const sc = sceneById.get(id);
    for (const f of sc?.setsFlags ?? []) this.setFlag(f);
    this.checkScenes();
    this.refreshQuests();
    this.changed();
  }
}

export { LESSONS, QUESTS, PUZZLES, STORY, LORE, LOCATIONS, RANKS };
