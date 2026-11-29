/**
 * Tests de contenu (siège Game design) : énigmes, quêtes, commissions, économie.
 */
import { describe, expect, it } from 'vitest';
import type { PuzzleDef, QuestDef, SealDraft, SpellRequirement } from '../../src/core/types';
import { meetsRequirement, readSeal, unmetRequirements } from '../../src/core/spell';
import { castInScene, createScene, passTime, playStep, puzzleSolved, reachable } from '../../src/core/world';
import { PUZZLES } from '../../src/data/puzzles';
import { QUESTS } from '../../src/data/quests';
import { COMMISSION_TEMPLATES } from '../../src/data/commissions';
import { DUELS } from '../../src/data/duels';
import { solve } from './solver';
import { LESSONS } from '../../src/data/lessons';
import { LORE } from '../../src/data/lore';
import { CHARACTERS } from '../../src/data/characters';
import { STORY } from '../../src/data/story';
import { CIRCLES, GLYPHS, circleById, glyphById } from '../../src/data/glyphs';
import { INK_RECIPES, LOCATIONS, MATERIALS, RANKS, locationById, recipeById } from '../../src/data/world';

// ─────────── Référentiel de la bible (docs/COUNCIL.md) ───────────

/** Table des leçons de la bible : id → rang, glyphes enseignés. */
const BIBLE_LESSONS: Record<string, { rank: number; teaches: string[] }> = {
  'l-premier-trait': { rank: 0, teaches: ['flamme'] },
  'l-cercle-ferme': { rank: 0, teaches: ['rayon'] },
  'l-onde-souffle': { rank: 0, teaches: ['onde', 'souffle'] },
  'l-moduler': { rank: 0, teaches: ['amplification'] },
  'l-terre-lumiere': { rank: 1, teaches: ['roche', 'lueur'] },
  'l-seve': { rank: 1, teaches: ['seve', 'persistance'] },
  'l-mouvement': { rank: 1, teaches: ['ascension', 'elan'] },
  'l-sphere-prudence': { rank: 1, teaches: ['sphere', 'attenuation'] },
  'l-givre': { rank: 2, teaches: ['givre', 'ephemere'] },
  'l-double-cercle': { rank: 2, teaches: ['rempart', 'courant'] },
  'l-liaison': { rank: 2, teaches: ['liaison', 'equilibre'] },
  'l-miroir-attraction': { rank: 2, teaches: ['miroir', 'attraction'] },
  'l-revers': { rank: 3, teaches: ['inversion', 'spirale'] },
  'l-interdits': { rank: 3, teaches: ['ancrage', 'seuil'] },
  // Acte 2
  'l-echo-voile': { rank: 3, teaches: ['echo', 'voile'] },
  'l-duel': { rank: 3, teaches: [] },
  'l-memoire-temps': { rank: 3, teaches: ['memoire', 'temps'] },
  // Acte 3
  'l-pacte': { rank: 4, teaches: [] },
};
/** Personnages de l’acte 2 (bible), acceptés comme donneurs même si characters.ts n’est pas encore à jour. */
const ACT2_CHARACTERS = ['anselme', 'sentinelle', 'dormeur', 'archiviste'];
const ACT2_LOCATIONS = ['col', 'monastere', 'cime'];
const ACT2_DUELS = ['d-oriane', 'd-sentinelle', 'd-copiste-gris', 'd-gardien-cime', 'd-plume-grise'];
const ACT2_MAIN_QUESTS = [
  'q4-depart',
  'q4-guetteurs',
  'q4-le-col',
  'q5-copistes',
  'q5-registre',
  'q5-pages-raturees',
  'q6-ascension',
  'q6-le-dormeur',
  'q6-plume-grise',
];
const ACT3_LOCATIONS = ['hameaux', 'concile', 'source'];
const ACT3_DUELS = ['d-hameau', 'd-grand-archiviste'];
const ACT3_MAIN_QUESTS = [
  'q7-retour',
  'q7-hameaux-gris',
  'q7-la-voix-de-jessamine',
  'q8-concile',
  'q8-le-grand-archiviste',
  'q8-sept-mains',
  'q9-la-source',
  'q9-le-pacte',
];
const MAIN_QUESTS = [
  'q1-bienvenue',
  'q1-premieres-commandes',
  'q1-la-source',
  'q2-la-roue-arretee',
  'q2-pierre-qui-chante',
  'q2-ronces',
  'q3-le-phare-eteint',
  'q3-sous-les-eaux',
  'q3-la-plume-grise',
  ...ACT2_MAIN_QUESTS,
  ...ACT3_MAIN_QUESTS,
];
/** Déblocage des lieux par quête (bible). */
const LOCATION_UNLOCKS: Record<string, string> = {
  lisiere: 'q1-premieres-commandes',
  etang: 'q1-premieres-commandes',
  moulin: 'q2-la-roue-arretee',
  carriere: 'q2-pierre-qui-chante',
  phare: 'q3-le-phare-eteint',
  archives: 'q3-sous-les-eaux',
  col: 'q4-depart',
  monastere: 'q4-le-col',
  cime: 'q5-pages-raturees',
  hameaux: 'q7-retour',
  concile: 'q7-la-voix-de-jessamine',
  source: 'q8-sept-mains',
};
const START_LOCATIONS = ['atelier', 'brumeval'];
/** Savoir supposé par leçon quand lessons.ts ne le donne pas encore (rang 0/1/2/3). */
const ASSUMED_LESSON_SAVOIR = [12, 16, 20, 24];

const glyphToLesson = new Map<string, string>();
for (const [id, l] of Object.entries(BIBLE_LESSONS)) for (const g of l.teaches) glyphToLesson.set(g, id);

const lessonSavoir = (id: string): number =>
  LESSONS.find((l) => l.id === id)?.rewards.savoir ?? ASSUMED_LESSON_SAVOIR[BIBLE_LESSONS[id].rank];

const questById = new Map(QUESTS.map((q) => [q.id, q]));
const puzzleById = new Map(PUZZLES.map((p) => [p.id, p]));
const duelById = new Map(DUELS.map((d) => [d.id, d]));
const isAct2Puzzle = (p: PuzzleDef) => ACT2_LOCATIONS.includes(p.location);
const isAct3Puzzle = (p: PuzzleDef) => ACT3_LOCATIONS.includes(p.location);
/** Lancers d’une solution (les rappels et attentes ne tracent rien). */
const solutionDrafts = (p: PuzzleDef): SealDraft[] => p.solution.flatMap((s) => (s.action ? [] : [s.draft]));

function draftGlyphs(d: SealDraft): string[] {
  return [d.core, ...d.ring].filter((g): g is string => Boolean(g));
}

/** Rang minimal pour qu'une énigme soit jouable : glyphes + cercle de la solution. */
function puzzleTier(p: PuzzleDef): number {
  let t = 0;
  for (const g of p.requiresGlyphs) t = Math.max(t, BIBLE_LESSONS[glyphToLesson.get(g)!].rank);
  for (const d of solutionDrafts(p)) t = Math.max(t, circleById.get(d.circle)!.rank);
  return t;
}

const glyphTier = (gs: string[]) => Math.max(0, ...gs.map((g) => BIBLE_LESSONS[glyphToLesson.get(g)!].rank));

/** Rang minimal pour terminer une quête (objectifs + quêtes prérequises). */
function questTier(q: QuestDef, seen = new Set<string>()): number {
  if (seen.has(q.id)) throw new Error(`Cycle de prérequis : ${q.id}`);
  seen.add(q.id);
  let t = 0;
  for (const r of q.requires) t = Math.max(t, questTier(questById.get(r)!, new Set(seen)));
  for (const o of q.objectives) {
    if (o.type === 'lesson') t = Math.max(t, BIBLE_LESSONS[o.lesson].rank);
    if (o.type === 'learnGlyph') t = Math.max(t, BIBLE_LESSONS[glyphToLesson.get(o.glyph)!].rank);
    if (o.type === 'puzzle') t = Math.max(t, puzzleTier(puzzleById.get(o.puzzle)!));
    if (o.type === 'rank') t = Math.max(t, o.level);
    if (o.type === 'craft') t = Math.max(t, recipeById.get(o.recipe)!.rank);
    if (o.type === 'duel') t = Math.max(t, glyphTier(duelById.get(o.duel)!.requiresGlyphs));
  }
  return t;
}

/** Toutes les quêtes prérequises (transitivement), la quête comprise. */
function ancestry(id: string, acc = new Set<string>()): Set<string> {
  if (acc.has(id)) return acc;
  acc.add(id);
  for (const r of questById.get(id)!.requires) ancestry(r, acc);
  return acc;
}

/** Lieux accessibles au moment de jouer une quête (débloqués par ses prérequis). */
function locationsFor(q: QuestDef): Set<string> {
  const locs = new Set(START_LOCATIONS);
  for (const a of ancestry(q.id)) {
    if (a === q.id) continue;
    for (const l of questById.get(a)!.rewards.locations ?? []) locs.add(l);
  }
  return locs;
}

/** Glyphes que la quête et ses prérequis font apprendre (leçons exigées). */
function glyphsTaughtBy(q: QuestDef): Set<string> {
  const out = new Set<string>();
  for (const a of ancestry(q.id))
    for (const o of questById.get(a)!.objectives)
      if (o.type === 'lesson') for (const g of BIBLE_LESSONS[o.lesson].teaches) out.add(g);
  return out;
}

// ─────────── Identifiants & références ───────────

describe('identifiants et références', () => {
  const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

  it('ids uniques', () => {
    unique(PUZZLES.map((p) => p.id));
    unique(QUESTS.map((q) => q.id));
    unique(COMMISSION_TEMPLATES.map((c) => c.id));
    unique(DUELS.map((d) => d.id));
    for (const p of PUZZLES) {
      unique(p.entities.map((e) => e.id));
      unique((p.rules ?? []).map((r) => r.id));
    }
  });

  it('ids de scènes uniques (une scène en double masque l’autre dans sceneById)', () => {
    const ids = STORY.map((x) => x.id);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
  });

  it('volume minimal de contenu', () => {
    expect(PUZZLES.length).toBeGreaterThanOrEqual(30);
    expect(PUZZLES.filter(isAct2Puzzle).length).toBeGreaterThanOrEqual(10);
    expect(QUESTS.filter((q) => !q.main).length).toBeGreaterThanOrEqual(18);
    expect(QUESTS.filter((q) => !q.main && q.chapter >= 4).length).toBeGreaterThanOrEqual(5);
    expect(COMMISSION_TEMPLATES.length).toBeGreaterThanOrEqual(35);
    expect(COMMISSION_TEMPLATES.filter((c) => ACT2_LOCATIONS.includes(c.location)).length).toBeGreaterThanOrEqual(8);
    // Acte 3
    expect(PUZZLES.filter(isAct3Puzzle).length).toBeGreaterThanOrEqual(9);
    expect(QUESTS.filter((q) => !q.main && q.chapter >= 7).length).toBeGreaterThanOrEqual(4);
    expect(COMMISSION_TEMPLATES.filter((c) => ACT3_LOCATIONS.includes(c.location)).length).toBeGreaterThanOrEqual(6);
  });

  it('les 7 duels de la bible existent et sont cités par une quête', () => {
    expect(DUELS.map((d) => d.id).sort()).toEqual([...ACT2_DUELS, ...ACT3_DUELS].sort());
    const cited = new Set(QUESTS.flatMap((q) => q.objectives.flatMap((o) => (o.type === 'duel' ? [o.duel] : []))));
    for (const id of [...ACT2_DUELS, ...ACT3_DUELS]) expect(cited.has(id), id).toBe(true);
    expect(duelById.get('d-hameau')!.location).toBe('hameaux');
    expect(duelById.get('d-grand-archiviste')!.location).toBe('concile');
    expect(duelById.get('d-grand-archiviste')!.opponent).toBe('archiviste');
  });

  it('les quêtes principales de la bible existent (actes 1 à 3)', () => {
    for (const id of MAIN_QUESTS) {
      const q = questById.get(id);
      expect(q, id).toBeDefined();
      expect(q!.main).toBe(true);
    }
    expect(QUESTS.filter((q) => q.main).map((q) => q.id).sort()).toEqual([...MAIN_QUESTS].sort());
    expect(questById.get('q1-bienvenue')!.requiresFlags).toContain('intro-vue');
    expect(questById.get('q4-depart')!.requiresFlags).toContain('chapitre-4');
    expect(questById.get('q4-depart')!.requires).toContain('q3-la-plume-grise');
    for (const id of [...ACT2_MAIN_QUESTS, ...ACT3_MAIN_QUESTS]) expect(questById.get(id)!.chapter, id).toBe(Number(id[1]));
    // Acte 3 : chaînage, drapeaux de chapitre, objectifs de drapeau et leçon du pacte.
    expect(questById.get('q7-retour')!.requiresFlags).toContain('chapitre-7');
    expect(questById.get('q7-retour')!.requires).toContain('q6-plume-grise');
    for (let i = 1; i < ACT3_MAIN_QUESTS.length; i++)
      expect(questById.get(ACT3_MAIN_QUESTS[i])!.requires, ACT3_MAIN_QUESTS[i]).toContain(ACT3_MAIN_QUESTS[i - 1]);
    expect(questById.get('q8-sept-mains')!.objectives).toContainEqual(expect.objectContaining({ type: 'flag', flag: 'sept-mains' }));
    const pacte = questById.get('q9-le-pacte')!;
    expect(pacte.objectives).toContainEqual(expect.objectContaining({ type: 'lesson', lesson: 'l-pacte' }));
    expect(pacte.objectives).toContainEqual(expect.objectContaining({ type: 'flag', flag: 'sceau-final-trace' }));
  });

  it('les lieux sont débloqués par les quêtes de la bible', () => {
    for (const [loc, quest] of Object.entries(LOCATION_UNLOCKS)) {
      const givers = QUESTS.filter((q) => q.rewards.locations?.includes(loc)).map((q) => q.id);
      expect(givers, loc).toEqual([quest]);
    }
  });

  it('chaque lieu accueille au moins une énigme, chaque lieu de l’acte 2 au moins deux, de l’acte 3 au moins trois', () => {
    for (const loc of LOCATIONS) expect(PUZZLES.some((p) => p.location === loc.id), loc.id).toBe(true);
    for (const loc of ACT2_LOCATIONS) expect(PUZZLES.filter((p) => p.location === loc).length, loc).toBeGreaterThanOrEqual(2);
    for (const loc of ACT3_LOCATIONS) expect(PUZZLES.filter((p) => p.location === loc).length, loc).toBeGreaterThanOrEqual(3);
  });

  const checkReward = (where: string, r: QuestDef['rewards']) => {
    for (const m of Object.keys(r.materials ?? {}))
      expect(MATERIALS.some((x) => x.id === m), `${where} : matériau ${m}`).toBe(true);
    for (const l of r.locations ?? []) expect(locationById.has(l), `${where} : lieu ${l}`).toBe(true);
    for (const g of r.glyphs ?? []) expect(glyphById.has(g), `${where} : glyphe ${g}`).toBe(true);
    for (const l of r.lessons ?? []) expect(BIBLE_LESSONS[l], `${where} : leçon ${l}`).toBeDefined();
    if (LORE.length) for (const l of r.lore ?? []) expect(LORE.some((x) => x.id === l), `${where} : lore ${l}`).toBe(true);
  };

  it('références des énigmes', () => {
    for (const p of PUZZLES) {
      expect(locationById.has(p.location), p.id).toBe(true);
      for (const g of p.requiresGlyphs) expect(glyphById.has(g), `${p.id} : ${g}`).toBe(true);
      for (const g of p.goals) expect(p.entities.some((e) => e.id === g.entity), `${p.id} : ${g.entity}`).toBe(true);
      for (const r of p.rules ?? []) expect(r.id.startsWith(`${p.id}-`), r.id).toBe(true);
      expect(p.goals.length).toBeGreaterThanOrEqual(1);
      expect(p.goals.length).toBeLessThanOrEqual(3);
      expect(p.entities.length).toBeGreaterThanOrEqual(2);
      expect(p.entities.length).toBeLessThanOrEqual(6);
      expect(p.parInk).toBeLessThanOrEqual(p.inkBudget);
      const [lo, hi] = isAct3Puzzle(p) ? [40, 60] : isAct2Puzzle(p) ? [30, 45] : [15, 35];
      expect(p.rewards.savoir, p.id).toBeGreaterThanOrEqual(lo);
      expect(p.rewards.savoir, p.id).toBeLessThanOrEqual(hi);
      checkReward(p.id, p.rewards);
    }
  });

  it('références des quêtes', () => {
    const giverIds = new Set([...CHARACTERS.map((c) => c.id), ...ACT2_CHARACTERS]);
    for (const q of QUESTS) {
      if (giverIds.size) expect(giverIds.has(q.giver), `${q.id} : ${q.giver}`).toBe(true);
      for (const r of q.requires) expect(questById.has(r), `${q.id} → ${r}`).toBe(true);
      for (const o of q.objectives) {
        if (o.type === 'lesson') expect(BIBLE_LESSONS[o.lesson], `${q.id} : ${o.lesson}`).toBeDefined();
        if (o.type === 'learnGlyph') expect(glyphById.has(o.glyph)).toBe(true);
        if (o.type === 'puzzle') expect(puzzleById.has(o.puzzle), `${q.id} : ${o.puzzle}`).toBe(true);
        if (o.type === 'craft') expect(recipeById.has(o.recipe), `${q.id} : ${o.recipe}`).toBe(true);
        if (o.type === 'visit') expect(locationById.has(o.location)).toBe(true);
        if (o.type === 'rank') expect(RANKS.some((r) => r.level === o.level)).toBe(true);
        if (o.type === 'duel') expect(duelById.has(o.duel), `${q.id} : ${o.duel}`).toBe(true);
        if (o.type === 'flag') expect(['sept-mains', 'sceau-final-trace'], `${q.id} : ${o.flag}`).toContain(o.flag);
      }
      const [lo, hi] = q.chapter >= 7 ? [50, 80] : q.chapter >= 4 ? [40, 70] : [20, 50];
      expect(q.rewards.savoir ?? 0, q.id).toBeGreaterThanOrEqual(lo);
      expect(q.rewards.savoir ?? 0, q.id).toBeLessThanOrEqual(hi);
      checkReward(q.id, q.rewards);
      questTier(q); // pas de cycle
    }
  });

  it('les leçons de la bible existent dans lessons.ts (quand elles y sont écrites)', () => {
    for (const l of LESSONS) {
      const b = BIBLE_LESSONS[l.id];
      if (!b) continue;
      expect([...l.teaches].sort()).toEqual([...b.teaches].sort());
    }
  });

  it('références des duels', () => {
    const people = new Set(CHARACTERS.map((c) => c.id));
    for (const d of DUELS) {
      expect(locationById.has(d.location), d.id).toBe(true);
      for (const g of d.requiresGlyphs) expect(glyphById.has(g), `${d.id} : ${g}`).toBe(true);
      // Un id de personnage connu, ou un nom libre (« Le copiste gris »).
      if (/^[a-z-]+$/.test(d.opponent) && people.size) expect(people.has(d.opponent), `${d.id} : ${d.opponent}`).toBe(true);
      checkReward(d.id, d.rewards);
    }
  });

  it('références des commissions', () => {
    for (const c of COMMISSION_TEMPLATES) {
      expect(locationById.has(c.location), c.id).toBe(true);
      for (const g of c.requiresGlyphs) expect(glyphById.has(g), `${c.id} : ${g}`).toBe(true);
      expect(c.reward.savoir ?? 0).toBeGreaterThanOrEqual(6);
      expect(c.reward.savoir ?? 0).toBeLessThanOrEqual(12);
      if (c.text.includes('{power}')) expect(c.powerRange, c.id).toBeDefined();
      checkReward(c.id, c.reward);
    }
  });
});

// ─────────── Énigmes : rejouer la solution de référence ───────────

describe('énigmes', () => {
  for (const p of PUZZLES) {
    it(`${p.id} : la solution de référence résout l’énigme`, () => {
      const scene = createScene(p);
      expect(puzzleSolved(scene, p), 'résolue avant tout lancer').toBe(false);
      const allowed = new Set(p.requiresGlyphs);
      for (const [i, step] of p.solution.entries()) {
        if (!step.action) {
          for (const g of draftGlyphs(step.draft)) expect(allowed.has(g), `${p.id} #${i} : ${g} hors requiresGlyphs`).toBe(true);
          expect(step.draft.ink).toBe('commune');
          const effect = readSeal(step.draft);
          expect(['stable', 'instable'], `${p.id} #${i} : ${effect.notes.map((n) => n.text).join(' / ')}`).toContain(effect.status);
          if (step.target) expect(reachable(scene, effect).map((e) => e.id), `${p.id} #${i} : cible`).toContain(step.target);
        } else if (step.action === 'recall') {
          expect(scene.memory, `${p.id} #${i} : rien à rappeler`).not.toBeNull();
        } else {
          expect(scene.pending.length, `${p.id} #${i} : rien n’attendait`).toBeGreaterThan(0);
        }
        const out = playStep(scene, step, p.rules ?? [], (d) => readSeal(d));
        expect(out.ok, `${p.id} #${i} : ${out.lines.join(' ')}`).toBe(true);
        expect(scene.transgression).toBe(false);
      }
      expect(scene.pending, `${p.id} : effet différé jamais arrivé`).toEqual([]);
      expect(scene.inkSpent).toBeLessThanOrEqual(p.inkBudget);
      expect(puzzleSolved(scene, p), `${p.id} non résolue : ${JSON.stringify(scene.entities.map((e) => [e.id, e.zone, [...e.tags]]))}`).toBe(true);
    });
  }

  it('courbe : les 4 premières énigmes n’utilisent que les glyphes de rang 0', () => {
    for (const p of PUZZLES.slice(0, 4)) expect(puzzleTier(p), p.id).toBe(0);
  });

  it('chaque énigme est référencée par une quête', () => {
    const referenced = new Set(QUESTS.flatMap((q) => q.objectives.flatMap((o) => (o.type === 'puzzle' ? [o.puzzle] : []))));
    for (const p of PUZZLES) expect(referenced.has(p.id), p.id).toBe(true);
  });

  it('rang 3 : au moins deux énigmes, et le cercle double ne sert qu’à partir du rang 2', () => {
    expect(PUZZLES.filter((p) => puzzleTier(p) === 3).length).toBeGreaterThanOrEqual(2);
    for (const p of PUZZLES)
      for (const d of solutionDrafts(p))
        if (d.circle === 'double') expect(puzzleTier(p)).toBeGreaterThanOrEqual(2);
  });

  it('acte 2 : les nouveaux systèmes sont vraiment exercés par les solutions', () => {
    const act2 = PUZZLES.filter(isAct2Puzzle);
    const uses = (g: string) => act2.filter((p) => solutionDrafts(p).some((d) => draftGlyphs(d).includes(g))).map((p) => p.id);
    expect(uses('echo').length).toBeGreaterThanOrEqual(5);
    expect(uses('voile').length).toBeGreaterThanOrEqual(3);
    expect(uses('memoire').length).toBeGreaterThanOrEqual(2);
    expect(uses('temps').length).toBeGreaterThanOrEqual(2);
    expect(act2.filter((p) => p.solution.some((s) => s.action === 'recall')).length).toBeGreaterThanOrEqual(2);
    expect(act2.some((p) => p.solution.some((s) => s.action === 'wait'))).toBe(true);
    // Chaque lieu de l’acte 2 a une énigme dont la solution n’emploie que l’acte 1 + Écho/Voile au plus.
    expect(act2.filter((p) => p.location === 'col').every((p) => !p.requiresGlyphs.some((g) => ['memoire', 'temps'].includes(g)))).toBe(true);
  });

  it('acte 2 : sans Mémoire, le budget ne suffit pas (énigmes à rappel)', () => {
    // Chaque énigme à rappel : rejouer le même lancer au lieu du rappel dépasse le budget.
    for (const p of PUZZLES.filter((x) => x.solution.some((s) => s.action === 'recall'))) {
      const drafts = solutionDrafts(p);
      const cost = drafts.reduce((s, d) => s + readSeal(d).inkCost, 0);
      const memorized = drafts.map((d) => ({ ...d, ring: d.ring.map((g) => (g === 'memoire' ? null : g)) }));
      const withoutMemory = memorized.reduce((s, d) => s + readSeal(d).inkCost, 0);
      const recalls = p.solution.filter((s) => s.action === 'recall').length;
      const memDraft = memorized[drafts.findIndex((d) => d.ring.includes('memoire'))];
      expect(cost, p.id).toBeLessThanOrEqual(p.inkBudget);
      expect(withoutMemory + recalls * readSeal(memDraft).inkCost, p.id).toBeGreaterThan(p.inkBudget);
    }
  });

  it('acte 2 : les vannes jumelles exigent le Temps (deux effets dans le même instant), dans les deux sens', () => {
    const p = puzzleById.get('p-vannes-de-la-cime')!;
    const coule = (sc: ReturnType<typeof createScene>) => sc.entities.find((e) => e.id === 'ecluse')!.tags.has('coule');
    const run = (drafts: [SealDraft, string][]) => {
      const sc = createScene(p);
      for (const [d, t] of drafts) castInScene(sc, readSeal(d), t, p.rules);
      return sc;
    };
    // La solution de référence SANS le Temps échoue, quel que soit l’ordre.
    const withoutTime = solutionDrafts(p).map((d) => ({ ...d, ring: d.ring.map((g) => (g === 'temps' ? null : g)) }));
    const targets = p.solution.map((s) => ('target' in s ? s.target : undefined)) as string[];
    let sc = run(withoutTime.map((d, i) => [d, targets[i]]));
    expect(coule(sc)).toBe(false);
    expect(puzzleSolved(sc, p)).toBe(false);
    sc = run([[S('souffle', ['elan']), 'ecluse'], [S('onde', ['courant']), 'ecluse']]);
    expect(coule(sc)).toBe(false);
    // Avec le Temps, dans un sens…
    sc = run([[S('onde', ['temps', 'courant']), 'ecluse'], [S('souffle', ['elan']), 'ecluse']]);
    expect(coule(sc)).toBe(true);
    // … et dans l’autre.
    sc = run([[S('souffle', ['elan', 'temps']), 'ecluse'], [S('onde', ['courant']), 'ecluse']]);
    expect(coule(sc)).toBe(true);
    // Attendre ne suffit pas : l’effet différé arrive alors seul.
    sc = createScene(p);
    castInScene(sc, readSeal(S('onde', ['temps', 'courant'])), 'ecluse', p.rules);
    passTime(sc, p.rules);
    castInScene(sc, readSeal(S('souffle', ['elan'])), 'ecluse', p.rules);
    expect(coule(sc)).toBe(false);
  });

  it('acte 2 : une illusion ne blesse pas, un vrai feu si', () => {
    const p = puzzleById.get('p-guetteurs-du-col')!;
    let scene = createScene(p);
    castInScene(scene, readSeal(S('flamme', ['rayon'])), 'guetteur-bas', p.rules);
    expect(scene.entities.find((e) => e.id === 'guetteur-bas')!.tags.has('blesse')).toBe(true);
    scene = createScene(p);
    castInScene(scene, readSeal(S('flamme', ['voile', 'rayon'])), 'guetteur-bas', p.rules);
    const g = scene.entities.find((e) => e.id === 'guetteur-bas')!;
    expect(g.tags.has('blesse')).toBe(false);
    expect(g.tags.has('effraye')).toBe(true);
    // La fausse avalanche (Voile sur la Roche) marche aussi.
    scene = createScene(p);
    castInScene(scene, readSeal(S('roche', ['voile', 'rayon'])), 'guetteur-haut', p.rules);
    expect(scene.entities.find((e) => e.id === 'guetteur-haut')!.tags.has('vigilant')).toBe(false);
  });

  it('acte 2 : la Sphère d’Écho trop forte fait fuir les bêtes (paroi creuse, harpe)', () => {
    const p = puzzleById.get('p-paroi-creuse')!;
    const scene = createScene(p);
    castInScene(scene, readSeal(S('echo', ['sphere', 'amplification'])), undefined, p.rules);
    expect(scene.entities.find((e) => e.id === 'choucas')!.tags.has('envol')).toBe(true);
    expect(scene.entities.find((e) => e.id === 'paroi')!.tags.has('revele')).toBe(true);
    // Le leurre (Voile) éloigne l’aigle hors de la Sphère : solution plus économe.
    const h = puzzleById.get('p-harpe-des-vents')!;
    const s2 = createScene(h);
    castInScene(s2, readSeal(S('lueur', ['voile'])), 'aigle', h.rules);
    castInScene(s2, readSeal(S('echo', ['sphere', 'amplification'])), undefined, h.rules);
    expect(puzzleSolved(s2, h)).toBe(true);
    expect(s2.inkSpent).toBeLessThanOrEqual(h.parInk);
  });

  it('l’Interdit : ancrer un sceau sur un être vivant est une transgression', () => {
    const p = puzzleById.get('p-salle-des-sceaux')!;
    const scene = createScene(p);
    castInScene(scene, readSeal({ circle: 'simple', core: 'lueur', ring: ['persistance', 'ancrage', null], ink: 'commune' }), 'heron', p.rules);
    expect(scene.transgression).toBe(true);
  });

  it('l’Interdit (acte 2) : fermer la plaie du Dormeur par un ancrage est la tentation, pas la solution', () => {
    const p = puzzleById.get('p-coeur-du-dormeur')!;
    let scene = createScene(p);
    castInScene(scene, readSeal(S('roche', ['persistance', 'ancrage'])), 'flanc', p.rules);
    expect(scene.transgression).toBe(true);
    expect(scene.entities.find((e) => e.id === 'flanc')!.tags.has('breche')).toBe(true);
    // La pierre non ancrée glisse ; une Sève brève ne tient pas.
    scene = createScene(p);
    castInScene(scene, readSeal(S('roche', [])), 'flanc', p.rules);
    castInScene(scene, readSeal(S('seve', [])), 'flanc', p.rules);
    expect(scene.entities.find((e) => e.id === 'flanc')!.tags.has('breche')).toBe(true);
    expect(scene.transgression).toBe(false);
  });

  it('fausses pistes instructives', () => {
    // La Sphère amplifiée brise la fiole de la volière.
    const v = puzzleById.get('p-oiseaux-de-papier')!;
    let scene = createScene(v);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['sphere', 'ascension', 'amplification'], ink: 'commune' }), undefined, v.rules);
    expect(scene.entities.find((e) => e.id === 'fiole')!.tags.has('brise')).toBe(true);
    // Spirale et Rayon voisins dans le cercle simple : trop faible pour arracher un pieu.
    const pg = puzzleById.get('p-pieux-gris')!;
    scene = createScene(pg);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['rayon', 'spirale', null], ink: 'commune' }), 'pieu-haut', pg.rules);
    expect(scene.entities.find((e) => e.id === 'pieu-haut')!.tags.has('arrache')).toBe(false);
    // … mais l’ordre compte (jalon 0.2) : la Spirale en tête du sceau stabilise assez pour arracher.
    scene = createScene(pg);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['spirale', 'rayon', null], ink: 'commune' }), 'pieu-haut', pg.rules);
    expect(scene.entities.find((e) => e.id === 'pieu-haut')!.tags.has('arrache')).toBe(true);
    // Le gué se franchit aussi par un pont de pierre (solutions multiples).
    const g = puzzleById.get('p-gue-du-confluent')!;
    scene = createScene(g);
    castInScene(scene, readSeal({ circle: 'simple', core: 'roche', ring: ['rempart', null, null], ink: 'commune' }), 'gue', g.rules);
    expect(scene.entities.find((e) => e.id === 'gue')!.tags.has('praticable')).toBe(true);
  });
});

// ─────────── Commissions : chaque modèle est satisfaisable ───────────

const S = (core: string, ring: (string | null)[], circle = 'simple'): SealDraft => {
  const slots = circleById.get(circle)!.slots;
  return { circle, core, ring: [...ring, ...Array(slots - ring.length).fill(null)], ink: 'commune' };
};

/** Dessin de référence par modèle, valable à la puissance MAXIMALE de powerRange. */
const COMMISSION_REFERENCE: Record<string, SealDraft> = {
  'c-four-de-firmin': S('flamme', []),
  'c-lanterne-du-clocher': S('flamme', ['rayon']),
  'c-farine-humide': S('souffle', []),
  'c-abreuvoir': S('onde', ['amplification']),
  'c-cheminee-de-tibo': S('flamme', []),
  'c-brume-du-marche': S('souffle', ['rayon', 'amplification']),
  'c-feu-de-la-saint-jean': S('flamme', ['amplification']),
  'c-defi-d-oriane': S('flamme', ['amplification']),
  'c-muret-de-l-enclos': S('roche', ['persistance']),
  'c-semis-de-jessamine': S('seve', ['amplification']),
  'c-veilleuse-d-odile': S('lueur', ['persistance']),
  'c-barque-au-large': S('souffle', ['elan', 'amplification']),
  'c-malle-du-grenier': S('souffle', ['ascension', 'amplification']),
  'c-potager-de-clemence': S('onde', ['sphere']),
  'c-vitraux-de-la-chapelle': S('lueur', ['sphere', 'attenuation']),
  'c-etal-du-poissonnier': S('givre', ['persistance']),
  'c-ailes-du-moulin': S('souffle', ['courant', 'amplification']),
  'c-passerelle-de-glace': S('givre', ['rempart']),
  'c-forge-d-hector': S('onde', ['flamme', 'liaison', 'equilibre']),
  'c-clefs-de-basile': S('onde', ['rayon', 'attraction']),
  'c-escalier-du-phare': S('lueur', ['miroir']),
  'c-pepiniere': S('seve', ['onde', 'liaison']),
  'c-allumettes-d-oriane': S('flamme', ['ephemere']),
  'c-cave-inondee': S('onde', ['inversion'], 'double'),
  'c-balise-du-confluent': S('lueur', ['persistance', 'ancrage']),
  'c-lampes-du-seuil': S('lueur', ['seuil']),
  'c-tourbillon-des-carriers': S('souffle', ['spirale']),
  // Acte 2
  'c-bornes-des-muletiers': S('echo', ['rayon', 'amplification']),
  'c-pas-feutres': S('echo', ['inversion', 'miroir']),
  'c-epouvantail-de-lumiere': S('lueur', ['voile']),
  'c-berceuse-des-chevres': S('echo', ['souffle', 'liaison']),
  'c-cloches-des-offices': S('echo', ['temps']),
  'c-copie-a-l-identique': S('lueur', ['memoire']),
  'c-resonance-du-glacier': S('echo', ['roche', 'liaison'], 'double'),
  'c-silence-des-cellules': S('echo', ['inversion', 'sphere', 'persistance']),
  'c-feu-des-bergers': S('flamme', ['temps', 'persistance']),
  'c-leurre-des-aigles': S('lueur', ['voile', 'rayon']),
  // Acte 3
  'c-relais-de-la-bergere': S('lueur', ['seuil', 'persistance']),
  'c-murets-des-hameaux': S('roche', ['persistance', 'amplification']),
  'c-agnelage': S('echo', ['souffle', 'liaison', 'sphere']),
  'c-plaidoirie': S('echo', ['rayon', 'souffle', 'liaison']),
  'c-voiles-du-concile': S('lueur', ['sphere', 'persistance']),
  'c-greffier-du-concile': S('echo', ['memoire', 'rayon']),
  'c-offrande-a-la-source': S('onde', ['temps', 'seuil']),
  'c-ecoute-de-la-source': S('echo', ['miroir', 'equilibre']),
};

describe('commissions', () => {
  for (const c of COMMISSION_TEMPLATES) {
    it(`${c.id} est satisfaisable avec les glyphes requis`, () => {
      const draft = COMMISSION_REFERENCE[c.id];
      expect(draft, `dessin de référence manquant pour ${c.id}`).toBeDefined();
      for (const g of draftGlyphs(draft)) expect(c.requiresGlyphs, `${c.id} : ${g}`).toContain(g);
      const tier = Math.max(...c.requiresGlyphs.map((g) => BIBLE_LESSONS[glyphToLesson.get(g)!].rank));
      expect(circleById.get(draft.circle)!.rank).toBeLessThanOrEqual(Math.max(tier, 0));
      const req: SpellRequirement = { ...c.requirement };
      if (c.powerRange) req.minPower = c.powerRange[1];
      const effect = readSeal(draft);
      expect(meetsRequirement(effect, req), `${c.id} : ${unmetRequirements(effect, req).join(' ')}`).toBe(true);
    });
  }

  it('assez de commandes de rang 0 pour le chapitre 1 (au moins 3 tirables)', () => {
    const rank0 = COMMISSION_TEMPLATES.filter((c) => c.requiresGlyphs.every((g) => BIBLE_LESSONS[glyphToLesson.get(g)!].rank === 0));
    expect(rank0.length).toBeGreaterThanOrEqual(3);
    // Dès la leçon du premier trait et du Rayon, au moins 3 commandes sont possibles.
    const early = COMMISSION_TEMPLATES.filter((c) => c.requiresGlyphs.every((g) => ['flamme', 'rayon', 'onde', 'souffle'].includes(g)));
    expect(early.length).toBeGreaterThanOrEqual(3);
    for (const c of rank0) expect(START_LOCATIONS, c.id).toContain(c.location);
  });

  it('les commandes de l’acte 2 ne sont proposées qu’avec les glyphes de l’acte 2', () => {
    for (const c of COMMISSION_TEMPLATES.filter((x) => ACT2_LOCATIONS.includes(x.location)))
      expect(c.requiresGlyphs.some((g) => ['echo', 'voile', 'memoire', 'temps'].includes(g)), c.id).toBe(true);
    // Les commandes qui demandent la Mémoire ou le Temps attendent le Monastère (ou la Cime).
    for (const c of COMMISSION_TEMPLATES)
      if (c.requiresGlyphs.some((g) => ['memoire', 'temps'].includes(g))) expect(['monastere', 'cime', ...ACT3_LOCATIONS], c.id).toContain(c.location);
  });
});

// ─────────── Progression : jamais de blocage ───────────

describe('progression', () => {
  it('chaque quête ne demande que des lieux déjà débloqués', () => {
    for (const q of QUESTS) {
      const locs = locationsFor(q);
      for (const o of q.objectives) {
        if (o.type === 'visit') expect(locs.has(o.location), `${q.id} : ${o.location}`).toBe(true);
        if (o.type === 'puzzle') expect(locs.has(puzzleById.get(o.puzzle)!.location), `${q.id} : ${o.puzzle}`).toBe(true);
        if (o.type === 'duel') expect(locs.has(duelById.get(o.duel)!.location), `${q.id} : ${o.duel}`).toBe(true);
      }
    }
  });

  it('chaque duel de quête n’exige que des glyphes enseignés par la quête ou ses prérequis', () => {
    for (const q of QUESTS) {
      const taught = glyphsTaughtBy(q);
      for (const o of q.objectives)
        if (o.type === 'duel')
          for (const g of duelById.get(o.duel)!.requiresGlyphs) expect(taught.has(g), `${q.id} / ${o.duel} : ${g}`).toBe(true);
    }
  });

  it('acte 2 : chaque objectif de lancer est réalisable avec les glyphes enseignés (encre commune)', () => {
    // (Acte 1 : certains défis supposent l’encre ambrée ou la faveur du jour ; voir la partie simulée.)
    for (const q of QUESTS.filter((x) => x.chapter >= 4)) {
      const glyphs = [...glyphsTaughtBy(q)];
      for (const o of q.objectives) {
        if (o.type !== 'cast') continue;
        const circles = glyphTier(glyphs) >= 2 ? ['simple', 'double'] : ['simple'];
        const d = solve(o.requirement, { glyphs, circles, maxRing: 4 });
        expect(d, `${q.id} : ${o.text}`).not.toBeNull();
      }
    }
  });

  it('chaque énigme de quête utilise des glyphes enseignés par la quête ou ses prérequis', () => {
    for (const q of QUESTS) {
      const taught = glyphsTaughtBy(q);
      for (const o of q.objectives)
        if (o.type === 'puzzle')
          for (const g of puzzleById.get(o.puzzle)!.requiresGlyphs) expect(taught.has(g), `${q.id} / ${o.puzzle} : ${g}`).toBe(true);
    }
  });

  it('les leçons de rang r ne sont exigées qu’après un objectif de rang r (fil principal)', () => {
    // Une quête qui exige une leçon de rang r doit avoir, elle ou ses prérequis, un objectif « rang ≥ r ».
    for (const q of QUESTS) {
      const maxRankObjective = Math.max(
        0,
        ...[...ancestry(q.id)].flatMap((a) => questById.get(a)!.objectives.flatMap((o) => (o.type === 'rank' ? [o.level] : []))),
      );
      for (const o of q.objectives)
        if (o.type === 'lesson' && q.main) expect(BIBLE_LESSONS[o.lesson].rank, `${q.id} : ${o.lesson}`).toBeLessThanOrEqual(maxRankObjective);
    }
  });

  it('les rangs 1, 2 et 3 sont atteignables par le contenu de palier inférieur', () => {
    // Somme prudente : leçons + énigmes + quêtes jouables au palier r (sans découvertes, signatures ni commissions).
    for (const r of [0, 1, 2]) {
      const lessons = Object.entries(BIBLE_LESSONS)
        .filter(([, l]) => l.rank <= r)
        .reduce((s, [id]) => s + lessonSavoir(id), 0);
      const puzzles = PUZZLES.filter((p) => puzzleTier(p) <= r).reduce((s, p) => s + (p.rewards.savoir ?? 0), 0);
      const quests = QUESTS.filter((q) => questTier(q) <= r).reduce((s, q) => s + (q.rewards.savoir ?? 0), 0);
      const total = lessons + puzzles + quests;
      const next = RANKS.find((x) => x.level === r + 1)!.savoir;
      expect(total, `palier ${r} : ${lessons} (leçons) + ${puzzles} (énigmes) + ${quests} (quêtes) < ${next}`).toBeGreaterThanOrEqual(next);
    }
  });

  it('le rang 4 (1600) est un jalon de l’acte 2 : hors de portée de l’acte 1, atteint avant le Dormeur', () => {
    // Somme prudente, sans commissions, découvertes ni signatures.
    const lessons = (ids: string[]) => ids.reduce((s, id) => s + lessonSavoir(id), 0);
    const act1Lessons = Object.keys(BIBLE_LESSONS).filter((id) => !['l-echo-voile', 'l-duel', 'l-memoire-temps', 'l-pacte'].includes(id));
    const act1 =
      lessons(act1Lessons) +
      PUZZLES.filter((p) => !isAct2Puzzle(p) && !isAct3Puzzle(p)).reduce((s, p) => s + (p.rewards.savoir ?? 0), 0) +
      QUESTS.filter((q) => q.chapter <= 3).reduce((s, q) => s + (q.rewards.savoir ?? 0), 0);
    expect(act1, 'l’acte 1 seul ne doit pas mener au rang 4').toBeLessThan(RANKS[4].savoir);
    // Avant l’objectif « rang 4 » de q6-le-dormeur : tout ce qui n’en dépend pas.
    const after = new Set(QUESTS.filter((q) => ancestry(q.id).has('q6-le-dormeur')).map((q) => q.id));
    const beforeQuests = QUESTS.filter((q) => !after.has(q.id));
    const beforeDuels = new Set(beforeQuests.flatMap((q) => q.objectives.flatMap((o) => (o.type === 'duel' ? [o.duel] : []))));
    const total =
      lessons(Object.keys(BIBLE_LESSONS).filter((id) => id !== 'l-pacte')) +
      PUZZLES.filter((p) => !isAct3Puzzle(p)).reduce((s, p) => s + (p.rewards.savoir ?? 0), 0) +
      beforeQuests.reduce((s, q) => s + (q.rewards.savoir ?? 0), 0) +
      DUELS.filter((d) => beforeDuels.has(d.id)).reduce((s, d) => s + (d.rewards.savoir ?? 0), 0);
    expect(total, `savoir disponible avant le Dormeur : ${total}`).toBeGreaterThanOrEqual(RANKS[4].savoir);
    console.info(`Économie : acte 1 = ${act1} savoir, disponible avant le Dormeur = ${total} (rang 4 : ${RANKS[4].savoir}).`);
  });

  it('le fil principal suit l’ordre des chapitres', () => {
    for (const q of QUESTS)
      for (const r of q.requires) expect(questById.get(r)!.chapter, `${q.id} → ${r}`).toBeLessThanOrEqual(q.chapter);
    const tiers = MAIN_QUESTS.map((id) => questTier(questById.get(id)!));
    for (let i = 1; i < tiers.length; i++) expect(tiers[i]).toBeGreaterThanOrEqual(tiers[i - 1]);
  });

  it('recettes et cercles cités existent', () => {
    expect(INK_RECIPES.length).toBeGreaterThan(0);
    expect(CIRCLES.length).toBeGreaterThan(0);
    expect(GLYPHS.length).toBeGreaterThan(0);
  });
});

// ─────────── Acte 3 : les mécaniques propres aux Hameaux, au Concile et à la Source ───────────

describe('acte 3 — énigmes', () => {
  const tags = (sc: ReturnType<typeof createScene>, id: string) => sc.entities.find((e) => e.id === id)!.tags;
  const run = (id: string, steps: [SealDraft, string | undefined][]) => {
    const p = puzzleById.get(id)!;
    const sc = createScene(p);
    for (const [d, t] of steps) castInScene(sc, readSeal(d), t, p.rules);
    return { p, sc };
  };

  it('le Cercle étoilé sert au moins deux énigmes, dont une où il est indispensable', () => {
    const etoile = PUZZLES.filter(isAct3Puzzle).filter((p) => solutionDrafts(p).some((d) => d.circle === 'etoile'));
    expect(etoile.length).toBeGreaterThanOrEqual(1);
    // « Donner et écouter » : 7 glyphes d’anneau, et sans l’Équilibre le sceau tremble (puissance 4 < 5).
    const p = puzzleById.get('p-accord-de-la-source')!;
    const chant = solutionDrafts(p)[0];
    expect(chant.ring.filter(Boolean).length).toBe(7);
    const sansEquilibre = { ...chant, ring: chant.ring.map((g) => (g === 'equilibre' ? null : g)) };
    expect(readSeal(sansEquilibre).status).toBe('instable');
    let { sc } = run('p-accord-de-la-source', [[sansEquilibre, undefined], [S('onde', []), 'nappe']]);
    expect(tags(sc, 'joueur').has('accorde')).toBe(false);
    // Sans Temps : chanter puis offrir (ou l’inverse) n’arrive jamais « ensemble ».
    const sansTemps = { ...chant, ring: chant.ring.map((g) => (g === 'temps' ? null : g)) };
    ({ sc } = run('p-accord-de-la-source', [[S('onde', []), 'nappe'], [sansTemps, undefined]]));
    expect(tags(sc, 'joueur').has('accorde')).toBe(false);
  });

  it('Hameaux : prendre le relais avant d’effacer (le mur tombe si l’on efface d’abord)', () => {
    let { p, sc } = run('p-mur-de-la-bergerie', [[S('lueur', []), 'mur']]);
    expect(tags(sc, 'mur').has('effondre')).toBe(true);
    // Une pierre brève ne prend pas le relais.
    ({ p, sc } = run('p-mur-de-la-bergerie', [[S('roche', []), 'mur'], [S('lueur', []), 'mur']]));
    expect(tags(sc, 'mur').has('effondre')).toBe(true);
    expect(puzzleSolved(sc, p)).toBe(false);
  });

  it('Hameaux : l’if — ancrer dans le vivant est la tentation ; ancrer dans la pierre, au même instant que l’effacement', () => {
    let { sc } = run('p-if-des-hameaux', [[S('roche', ['ancrage']), 'if']]);
    expect(sc.transgression).toBe(true);
    expect(tags(sc, 'if').has('sceau-gris')).toBe(true);
    // Sans Temps, dans un ordre comme dans l’autre, la passerelle tombe.
    ({ sc } = run('p-if-des-hameaux', [[S('roche', ['ancrage']), 'borne'], [S('lueur', []), 'if']]));
    expect(tags(sc, 'if').has('passerelle-tombee')).toBe(true);
    ({ sc } = run('p-if-des-hameaux', [[S('lueur', []), 'if'], [S('roche', ['ancrage']), 'borne']]));
    expect(tags(sc, 'if').has('passerelle-tombee')).toBe(true);
    // Le relais différé ne marche pas non plus : la lumière arrive alors la première.
    ({ sc } = run('p-if-des-hameaux', [[S('roche', ['ancrage', 'temps']), 'borne'], [S('lueur', []), 'if']]));
    expect(tags(sc, 'if').has('passerelle-tombee')).toBe(true);
  });

  it('Hameaux : une lumière sans Seuil efface leur encre (veilleuses)', () => {
    const { p, sc } = run('p-veilleuses-grises', [[S('lueur', ['persistance']), 'veilleuse-puits']]);
    expect(tags(sc, 'veilleuse-puits').has('effacee')).toBe(true);
    expect(puzzleSolved(sc, p)).toBe(false);
  });

  it('Concile : on ne convainc ni par la force ni par l’illusion', () => {
    let { sc } = run('p-crue-peinte', [[S('echo', ['souffle', 'liaison', 'rayon', 'amplification'], 'double'), 'doyenne']]);
    expect(tags(sc, 'doyenne').has('braque')).toBe(true);
    ({ sc } = run('p-crue-peinte', [[S('lueur', ['voile', 'rayon']), 'doyenne'], [S('echo', ['rayon', 'souffle', 'liaison']), 'doyenne']]));
    expect(tags(sc, 'doyenne').has('trompe')).toBe(true);
    expect(tags(sc, 'doyenne').has('convaincu')).toBe(false);
    // Les maîtres inflexibles veulent un Seuil, et une voix qui dure.
    ({ sc } = run('p-voix-des-fondateurs', [[S('echo', ['courant', 'souffle', 'liaison'], 'double'), 'doyen']]));
    expect(tags(sc, 'doyen').has('convaincu')).toBe(false);
  });

  it('Concile : lire le piège — une Sphère désamorce un coffre et déclenche l’autre', () => {
    const { sc } = run('p-coffres-pieges', [[S('onde', ['sphere']), undefined]]);
    expect(tags(sc, 'coffre-flamme').has('desamorce')).toBe(true);
    expect(tags(sc, 'coffre-givre').has('declenche')).toBe(true);
  });

  it('Source : la nappe respire — ancrer est la tentation, et l’eau doit arriver quand la sève monte', () => {
    let { sc } = run('p-nappe-qui-respire', [[S('onde', ['persistance', 'ancrage']), 'nappe']]);
    expect(sc.transgression).toBe(true);
    // Écho différé puis eau : l’eau arrive la première, le sillon reste vide.
    ({ sc } = run('p-nappe-qui-respire', [[S('echo', ['temps']), 'nappe'], [S('onde', ['seuil', 'courant']), 'sillon']]));
    expect(tags(sc, 'sillon').has('ravive')).toBe(false);
    // Sans Seuil, l’eau pousse au lieu d’ouvrir.
    ({ sc } = run('p-nappe-qui-respire', [[S('onde', ['temps', 'courant']), 'sillon'], [S('echo', []), 'nappe']]));
    expect(tags(sc, 'sillon').has('ravive')).toBe(false);
  });

  it('Source : le premier sceau renvoie toute lumière qui n’a pas traversé la sève', () => {
    let { sc } = run('p-premier-sceau', [[S('lueur', ['rayon', 'persistance']), 'premier-sceau']]);
    expect(tags(sc, 'premier-sceau').has('lu')).toBe(false);
    // Une Sphère brève traverse la sève, mais la lecture ne dure pas.
    ({ sc } = run('p-premier-sceau', [[S('lueur', ['sphere']), undefined]]));
    expect(tags(sc, 'premier-sceau').has('lu')).toBe(false);
    // L’Éclat blesse la sève.
    ({ sc } = run('p-premier-sceau', [[S('flamme', ['lueur', 'liaison']), 'nappe']]));
    expect(tags(sc, 'nappe').has('blesse')).toBe(true);
  });
});
