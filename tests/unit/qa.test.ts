/**
 * Tests de non-régression du siège QA : chaque test correspond à un défaut
 * trouvé en jouant dans le navigateur (voir docs/QA.md, « Bugs trouvés et corrigés »).
 */
import { describe, expect, it } from 'vitest';
import { Game, newState } from '../../src/core/game';
import { exportState, importState, looksLikeSave } from '../../src/core/save';
import { readSeal, emptyDraft } from '../../src/core/spell';
import { createScene } from '../../src/core/world';
import { outOfReach } from '../../src/ui/sceneView';
import { BENCH_ENTITIES } from '../../src/data/bench';
import type { SealDraft } from '../../src/core/types';

describe('commissions du premier jour', () => {
  it('apprendre son premier glyphe tire les commissions du jour', () => {
    const game = new Game(newState('Lune'));
    game.boot();
    expect(game.state.commissions).toHaveLength(0);
    game.learnGlyph('flamme');
    expect(game.state.commissions.length).toBeGreaterThan(0);
    // Toutes sont faisables avec la seule Flamme.
    for (const c of game.state.commissions) expect(c.requirement.element ?? 'feu').toBe('feu');
  });
  it('ne retire pas de nouvelles commissions aux glyphes suivants', () => {
    const game = new Game(newState('Lune'));
    game.learnGlyph('flamme');
    const before = structuredClone(game.state.commissions);
    game.learnGlyph('onde');
    expect(game.state.commissions).toEqual(before);
  });
});

describe('import de sauvegarde', () => {
  it('relit un code exporté', () => {
    const s = newState('Lune');
    s.day = 7;
    const back = importState(exportState(s));
    expect(back.playerName).toBe('Lune');
    expect(back.day).toBe(7);
  });
  it('refuse un JSON qui n’est pas une sauvegarde (au lieu d’écraser la partie)', () => {
    const code = btoa(JSON.stringify({ foo: 1 }));
    expect(() => importState(code)).toThrow();
    expect(looksLikeSave([])).toBe(false);
    expect(looksLikeSave(null)).toBe(false);
  });
  it('refuse un code illisible', () => {
    expect(() => importState('pas du base64 !')).toThrow();
  });
});

describe('portée des sceaux (interface)', () => {
  const bench = createScene({ entities: BENCH_ENTITIES, inkBudget: 999 });
  const draft = (core: string, ring: string[] = []): SealDraft => {
    const d = emptyDraft('simple');
    d.core = core;
    ring.forEach((g, i) => (d.ring[i] = g));
    return d;
  };
  it('un sceau de contact ne peut pas viser une cible lointaine', () => {
    const eff = readSeal(draft('flamme'));
    expect(outOfReach(bench, eff, 'lanterne')).toMatch(/hors de portée/);
    expect(outOfReach(bench, eff, 'bougie')).toBeNull();
  });
  it('un Rayon atteint la cible lointaine', () => {
    expect(outOfReach(bench, readSeal(draft('flamme', ['rayon'])), 'lanterne')).toBeNull();
  });
  it('une Sphère ignore la cible choisie', () => {
    expect(outOfReach(bench, readSeal(draft('souffle', ['sphere'])), 'lanterne')).toBeNull();
  });
});
