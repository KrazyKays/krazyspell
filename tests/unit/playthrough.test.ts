/**
 * Partie automatique de bout en bout : un « joueur » simulé suit les leçons,
 * résout les énigmes avec leurs solutions de référence, honore les commissions
 * (en cherchant un sceau qui convient parmi ce qu’il sait tracer), prépare de
 * l’encre, récolte, se repose et remporte les duels (en cherchant un contre-sceau
 * à chaque passe). On vérifie qu’il termine les trois actes sans blocage.
 *
 * Acte 3 : il fait un choix à chaque scène qui en propose un (`game.choose`, avant `finishScene`),
 * choisit les sept mains (`game.setHands`) quand `q8-sept-mains` le demande, et trace un pacte
 * consenti (`game.traceFinalSeal`) quand `q9-le-pacte` le demande.
 *
 * Robustesse : si un drapeau de chapitre de la bible n’est posé par AUCUNE scène de story.ts (contenu
 * narratif pas encore écrit), un « pont » le pose à sa place, au moment prévu par la bible ; le pont est
 * inactif dès que la scène existe. Idem si la leçon `l-pacte` n’existe pas encore.
 */
import { describe, expect, it } from 'vitest';
import { Game, newState } from '../../src/core/game';
import { readSeal, meetsRequirement } from '../../src/core/spell';
import { createScene, castInScene, puzzleSolved, playStep } from '../../src/core/world';
import { GLYPHS, circleById } from '../../src/data/glyphs';
import { LESSONS } from '../../src/data/lessons';
import { PUZZLES } from '../../src/data/puzzles';
import { QUESTS } from '../../src/data/quests';
import { LOCATIONS, INK_RECIPES } from '../../src/data/world';
import type { SealDraft, SpellRequirement, Element } from '../../src/core/types';
import { DUELS } from '../../src/data/duels';
import { COUNTERS } from '../../src/data/elements';
import { startDuel, threatsNow, playRound } from '../../src/core/duel';
import { STORY } from '../../src/data/story';
import { ENDING_FRAGMENTS } from '../../src/data/endings';
import { HAND_CANDIDATES } from '../../src/core/pact';

/** Pacte consenti de référence (Cercle étoilé). */
const PACT_DRAFT: SealDraft = {
  circle: 'etoile',
  core: 'echo',
  ring: ['seuil', 'temps', 'equilibre', 'miroir', 'attenuation', null, null],
  ink: 'commune',
};

/** Ponts narratifs (voir l’en-tête) : drapeau de la bible → moment où la bible le pose. */
const BRIDGES: { flag: string; when: (g: Game) => boolean }[] = [
  { flag: 'chapitre-7', when: (g) => g.hasFlag('fin-acte-2') },
  { flag: 'chapitre-8', when: (g) => g.state.questsDone.includes('q7-la-voix-de-jessamine') },
  { flag: 'chapitre-9', when: (g) => g.state.questsDone.includes('q8-sept-mains') },
  { flag: 'fin-acte-3', when: (g) => g.hasFlag('sceau-final-trace') },
];
const STORY_FLAGS = new Set(STORY.flatMap((sc) => [...(sc.setsFlags ?? []), ...(sc.choice?.options.flatMap((o) => o.flags) ?? [])]));
const bridgesUsed: string[] = [];
function applyBridges(game: Game) {
  for (const b of BRIDGES) {
    if (STORY_FLAGS.has(b.flag) || game.hasFlag(b.flag) || !b.when(game)) continue;
    bridgesUsed.push(b.flag);
    game.setFlag(b.flag);
  }
}

/** Glyphes utiles pour un contre-sceau (on borne la recherche). */
const COUNTER_TOOLS = ['rayon', 'sphere', 'amplification', 'equilibre', 'attenuation', 'liaison', 'inversion', 'rempart'];

function findCounter(game: Game, elements: Element[], power: number, sphere: boolean): SealDraft | null {
  const known = GLYPHS.filter((g) => game.knows(g.id));
  const cores = known.filter((g) => g.family === 'coeur').map((g) => g.id);
  const others = known.filter((g) => COUNTER_TOOLS.includes(g.id) || g.family === 'coeur').map((g) => g.id);
  const req: SpellRequirement = { element: elements, minPower: power, ...(sphere ? { form: 'sphere' as const } : {}) };
  for (const circle of game.availableCircles().map((c) => c.id).reverse()) {
    const slots = circleById.get(circle)!.slots;
    for (const core of cores) {
      const rec = (acc: string[]): SealDraft | null => {
        const draft: SealDraft = { circle, core, ring: [...acc, ...Array(slots).fill(null)].slice(0, slots), ink: 'commune' };
        if (meetsRequirement(game.read(draft), req)) return draft;
        if (acc.length >= Math.min(3, slots)) return null;
        for (const o of others) {
          if (acc.includes(o)) continue;
          const r = rec([...acc, o]);
          if (r) return r;
        }
        return null;
      };
      const found = rec([]);
      if (found) return found;
    }
  }
  return null;
}

/** Joue un duel avec un joueur simulé ; renvoie true en cas de victoire. */
function fightDuel(game: Game, id: string): boolean {
  const def = DUELS.find((d) => d.id === id)!;
  const st = startDuel(def);
  for (let i = 0; i < 40 && !st.outcome; i++) {
    const threats = threatsNow(st, def);
    if (!threats.length) {
      playRound(st, def, null, null);
      continue;
    }
    let draft: SealDraft | null = null;
    if (threats.length > 1) {
      const common = threats.map((t) => COUNTERS[t.effect.elements[0]] ?? []).reduce((a, b) => a.filter((x) => b.includes(x)));
      if (common.length) draft = findCounter(game, common, Math.max(...threats.map((t) => t.effect.power)), true);
    }
    if (!draft) {
      const t = [...threats].sort((a, b) => b.effect.power - a.effect.power)[0];
      draft = findCounter(game, COUNTERS[t.effect.elements[0]] ?? [], t.effect.power, false);
    }
    if (draft) {
      ensureInk(game, game.read(draft).inkCost);
      const res = game.cast(draft);
      playRound(st, def, res.error ? null : res.effect, draft);
    } else playRound(st, def, null, null);
  }
  if (st.outcome === 'victoire') game.winDuel(id);
  return st.outcome === 'victoire';
}

/** Recherche bornée d’un sceau satisfaisant une exigence, avec les glyphes connus. */
function findDraft(game: Game, req: SpellRequirement): SealDraft | null {
  const known = GLYPHS.filter((g) => game.knows(g.id));
  const cores = known.filter((g) => g.family === 'coeur').map((g) => g.id);
  const others = known.map((g) => g.id);
  const circles = game.availableCircles().map((c) => c.id);
  for (const circle of circles) {
    const slots = circleById.get(circle)!.slots;
    const maxN = Math.min(3, slots);
    for (const core of cores) {
      const combos: string[][] = [[]];
      for (let n = 1; n <= maxN; n++) {
        const rec = (start: number, acc: string[]) => {
          if (acc.length === n) return combos.push([...acc]);
          for (let i = start; i < others.length; i++) rec(i + 1, [...acc, others[i]]);
        };
        rec(0, []);
      }
      for (const ring of combos) {
        const draft: SealDraft = { circle, core, ring: [...ring, ...Array(slots).fill(null)].slice(0, slots), ink: 'commune' };
        const eff = readSeal(draft, { glyphLevels: game.state.glyphs });
        if (meetsRequirement(eff, req)) return draft;
      }
    }
  }
  return null;
}

/** Joue les scènes en attente ; à chaque choix, prend une option (alternée d’une scène à l’autre). */
function playScenes(game: Game) {
  for (let i = 0; i < 50; i++) {
    applyBridges(game);
    const sc = game.nextScene();
    if (!sc) return;
    if (sc.choice?.options.length) {
      const k = Object.keys(game.state.choices).length;
      game.choose(sc.id, sc.choice.options[k % sc.choice.options.length].id);
    }
    game.finishScene(sc.id);
  }
  applyBridges(game);
}

function ensureInk(game: Game, need: number) {
  let guard = 0;
  while (game.state.ink < need && guard++ < 40) {
    const recipe = [...INK_RECIPES].reverse().find((r) => r.output.ink && game.canCraft(r.id));
    if (recipe) {
      game.craft(recipe.id);
      continue;
    }
    for (const l of game.state.locations) game.gather(l);
    if (!INK_RECIPES.some((r) => r.output.ink && game.canCraft(r.id))) game.rest();
  }
}

describe('partie complète des actes 1, 2 et 3', () => {
  it('termine toutes les quêtes principales sans blocage, jusqu’à la fin de l’acte 3', () => {
    const game = new Game(newState('Testeur'));
    game.boot();
    let day = 0;
    let finalSeal: ReturnType<Game['traceFinalSeal']> | null = null;
    for (; day < 300 && !game.hasFlag('fin-acte-3'); day++) {
      for (let pass = 0; pass < 6; pass++) {
        playScenes(game);
        for (const loc of game.state.locations) {
          game.visit(loc);
          game.gather(loc);
        }
        // Leçons (et pont si la leçon du pacte n’est pas encore écrite)
        for (const l of LESSONS) if (game.lessonStatus(l) === 'disponible') game.completeLesson(l.id);
        if (!LESSONS.some((l) => l.id === 'l-pacte') && game.hasFlag('chapitre-9') && !game.state.lessonsDone.includes('l-pacte')) {
          bridgesUsed.push('l-pacte');
          game.state.lessonsDone.push('l-pacte');
          game.refreshQuests();
        }
        playScenes(game);
        // Énigmes disponibles : rejouer la solution de référence
        for (const p of PUZZLES) {
          if (game.state.puzzlesDone[p.id] || !game.puzzleAvailable(p) || !game.state.locations.includes(p.location)) continue;
          const scene = createScene(p);
          for (const step of p.solution) {
            if (step.action) {
              const out = playStep(scene, step, p.rules, (dr) => game.read(dr));
              for (const d of out.discoveries) game.discover(d);
              continue;
            }
            const eff = game.read(step.draft);
            ensureInk(game, eff.inkCost);
            const res = game.cast(step.draft);
            expect(res.error, `${p.id}: ${res.error}`).toBeUndefined();
            const out = castInScene(scene, res.effect, step.target, p.rules);
            for (const d of out.discoveries) game.discover(d);
          }
          expect(puzzleSolved(scene, p), p.id).toBe(true);
          game.completePuzzle(p.id, 3);
        }
        // Quêtes : objectifs de lancer, de sauvegarde, d’encre
        for (const id of [...game.state.questsActive]) {
          const q = game.questDef(id)!;
          q.objectives.forEach((o, i) => {
            if (game.objectiveDone(q, i)) return;
            if (o.type === 'cast') {
              const draft = findDraft(game, o.requirement);
              if (!draft) return;
              for (let k = 0; k < (o.count ?? 1); k++) {
                ensureInk(game, game.read(draft).inkCost);
                game.cast(draft);
              }
            } else if (o.type === 'saveSpell') {
              game.saveSpell('Test', { circle: 'simple', core: 'flamme', ring: [null, null, null], ink: 'commune' });
            } else if (o.type === 'craft') {
              for (let k = 0; k < 6 && !game.canCraft(o.recipe); k++) {
                for (const l of game.state.locations) game.gather(l);
                game.rest();
              }
              game.craft(o.recipe);
            }
          });
        }
        // Acte 3 : les sept mains, puis le sceau final (un pacte consenti).
        if (game.state.questsActive.includes('q8-sept-mains') && !game.hasFlag('sept-mains')) {
          expect(game.setHands(HAND_CANDIDATES.slice(0, 7))).toBeNull();
        }
        if (
          game.state.questsActive.includes('q9-le-pacte') &&
          game.state.lessonsDone.includes('l-pacte') &&
          !game.hasFlag('sceau-final-trace')
        ) {
          ensureInk(game, game.read(PACT_DRAFT).inkCost);
          finalSeal = game.traceFinalSeal(PACT_DRAFT);
          expect(finalSeal.error, finalSeal.error).toBeUndefined();
          expect(finalSeal.kind, finalSeal.missing.join(' ')).toBe('pacte');
          playScenes(game);
        }
        // Duels disponibles
        for (const d of DUELS) if (!game.state.duelsWon[d.id] && game.duelAvailable(d.id)) fightDuel(game, d.id);
        // Commissions du jour
        for (const c of [...game.state.commissions]) {
          const draft = findDraft(game, c.requirement);
          if (!draft) continue;
          ensureInk(game, game.read(draft).inkCost);
          game.fulfillCommission(c.id, draft);
        }
        playScenes(game);
      }
      game.rest();
    }
    const mains = QUESTS.filter((q) => q.main).map((q) => q.id);
    const missing = mains.filter((id) => !game.state.questsDone.includes(id));
    expect(missing, `quêtes bloquées (actives : ${game.state.questsActive.join(', ')} ; faites : ${game.state.questsDone.join(', ')} ; drapeaux : ${game.state.flags.filter((f) => !f.includes(':')).join(', ')} ; scènes en attente : ${game.state.pendingScenes.join(', ')} ; vues : ${game.state.scenesSeen.join(', ')} ; jour ${day})`).toEqual([]);
    expect(game.hasFlag('fin-acte-1')).toBe(true);
    expect(game.hasFlag('fin-acte-2')).toBe(true);
    // Acte 3
    expect(finalSeal?.kind).toBe('pacte');
    for (const f of ['chapitre-7', 'chapitre-8', 'chapitre-9', 'sept-mains', 'sceau-final-trace', 'pacte-consenti', 'fin-acte-3'])
      expect(game.hasFlag(f), f).toBe(true);
    expect(game.state.hands).toHaveLength(7);
    expect(game.state.transgressions).toBe(0);
    // Chaque scène à choix déjà jouée a reçu un choix, et ses drapeaux sont posés.
    for (const sc of STORY.filter((x) => x.choice && game.state.scenesSeen.includes(x.id))) {
      const opt = sc.choice!.options.find((o) => o.id === game.state.choices[sc.id]);
      expect(opt, `choix manquant : ${sc.id}`).toBeDefined();
      for (const f of opt!.flags) expect(game.hasFlag(f), `${sc.id} : ${f}`).toBe(true);
    }
    playScenes(game);
    const ending = game.computeEnding();
    if (ENDING_FRAGMENTS.length) expect(ending.length, 'épilogue vide').toBeGreaterThan(0);
    expect(game.state.ending).not.toBeNull();
    expect(game.state.rank).toBeGreaterThanOrEqual(4);
    expect(game.state.locations.length).toBe(LOCATIONS.length);
    expect(Object.keys(game.state.puzzlesDone).length).toBe(PUZZLES.length);
    expect(DUELS.filter((d) => !game.state.duelsWon[d.id]).map((d) => d.id)).toEqual([]);
    expect(LESSONS.filter((l) => !game.state.lessonsDone.includes(l.id)).map((l) => l.id)).toEqual([]);
    console.info(
      `Actes 1 à 3 terminés (simulation accélérée, ${day} cycles), rang ${game.state.rank}, savoir ${game.state.savoir}, ` +
        `${game.state.questsDone.length}/${QUESTS.length} quêtes, choix : ${Object.values(game.state.choices).join(', ') || 'aucun'}, ` +
        `épilogue : ${ending.length} fragments${bridgesUsed.length ? `, ponts utilisés : ${bridgesUsed.join(', ')}` : ''}.`,
    );
  });

  it('les commissions du jour sont reproductibles', () => {
    const a = new Game(newState('Alix'));
    const b = new Game(newState('Alix'));
    for (const g of [a, b]) {
      g.learnGlyph('flamme');
      g.learnGlyph('onde');
      g.learnGlyph('rayon');
      g.generateCommissions();
    }
    expect(a.state.commissions).toEqual(b.state.commissions);
  });
});
