/**
 * Partie automatique de bout en bout : un « joueur » simulé suit les leçons,
 * résout les énigmes avec leurs solutions de référence, honore les commissions
 * (en cherchant un sceau qui convient parmi ce qu’il sait tracer), prépare de
 * l’encre, récolte et se repose. On vérifie qu’il termine l’acte 1 sans blocage.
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
import type { SealDraft, SpellRequirement } from '../../src/core/types';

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

function playScenes(game: Game) {
  for (let i = 0; i < 50; i++) {
    const sc = game.nextScene();
    if (!sc) return;
    game.finishScene(sc.id);
  }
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

describe('partie complète de l’acte 1', () => {
  it('termine toutes les quêtes principales sans blocage', () => {
    const game = new Game(newState('Testeur'));
    game.boot();
    let day = 0;
    for (; day < 120 && !game.hasFlag('fin-acte-1'); day++) {
      for (let pass = 0; pass < 6; pass++) {
        playScenes(game);
        for (const loc of game.state.locations) {
          game.visit(loc);
          game.gather(loc);
        }
        // Leçons
        for (const l of LESSONS) if (game.lessonStatus(l) === 'disponible') game.completeLesson(l.id);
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
    expect(missing, `quêtes bloquées (actives : ${game.state.questsActive.join(', ')})`).toEqual([]);
    expect(game.hasFlag('fin-acte-1')).toBe(true);
    expect(game.state.rank).toBeGreaterThanOrEqual(3);
    // Tous les lieux de l’acte 1 sont découverts, et la plupart des énigmes résolues.
    expect(game.state.locations.length).toBeGreaterThanOrEqual(LOCATIONS.length - 1);
    expect(Object.keys(game.state.puzzlesDone).length).toBe(PUZZLES.length);
    console.info(`Acte 1 terminé (simulation accélérée, ${day} cycles), rang ${game.state.rank}, savoir ${game.state.savoir}, ${game.state.questsDone.length}/${QUESTS.length} quêtes.`);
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
