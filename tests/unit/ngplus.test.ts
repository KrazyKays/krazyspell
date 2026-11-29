import { describe, expect, it } from 'vitest';
import { Game, newState } from '../../src/core/game';
import { newGamePlusState, canStartNewGamePlus, remixPuzzle, parseRemixId, remixLocations } from '../../src/core/newgameplus';
import { createScene, playStep, puzzleSolved } from '../../src/core/world';
import { readSeal } from '../../src/core/spell';

describe('Nouvelle partie +', () => {
  const finished = () => {
    const g = new Game(newState('Lune'));
    for (const id of ['flamme', 'rayon', 'onde']) g.learnGlyph(id);
    g.state.glyphs.flamme = 4;
    g.state.glyphs.rayon = 3;
    g.saveSpell('Flèche', { circle: 'simple', core: 'flamme', ring: ['rayon', null, null], ink: 'commune' });
    g.state.ligatures = ['rayon+amplification'];
    g.state.lore.push('lore-dormeur');
    g.state.dailyRecords['2026-12-01'] = { tier: 1, ink: 9, casts: 2, stars: 3, par: 9 };
    g.state.savoir = 5000;
    g.state.rank = 4;
    g.state.ending = ['cloture-transmission'];
    return g;
  };
  it('n’est possible qu’après l’épilogue', () => {
    expect(canStartNewGamePlus(newState('x'))).toBe(false);
    expect(canStartNewGamePlus(finished().state)).toBe(true);
  });
  it('garde ce qui se transmet, remet le reste à zéro', () => {
    const prev = finished().state;
    const s = newGamePlusState(prev);
    expect(s.cycle).toBe(2);
    expect(s.spells).toHaveLength(1);
    expect(s.ligatures).toEqual(['rayon+amplification']);
    expect(s.lore).toContain('lore-dormeur');
    expect(s.dailyRecords['2026-12-01']).toBeDefined();
    expect(s.savoir).toBe(0);
    expect(s.rank).toBe(0);
    expect(s.glyphs).toEqual({});
    expect(s.ending).toBeNull();
    expect(s.glyphMemory).toMatchObject({ flamme: 4, rayon: 3, onde: 1 });
  });
  it('la main se souvient : un glyphe réappris revient à son niveau', () => {
    const g = new Game(newGamePlusState(finished().state));
    g.learnGlyph('flamme');
    g.learnGlyph('souffle');
    expect(g.state.glyphs.flamme).toBe(4);
    expect(g.state.glyphs.souffle).toBe(1);
  });
  it('énigmes remixées : seulement à partir du cycle 2, faisables, différentes d’un cycle à l’autre', () => {
    expect(remixPuzzle(1, 'atelier', 1, 1)).toBeNull();
    const a = remixPuzzle(2, 'atelier', 1, 1)!;
    const b = remixPuzzle(3, 'atelier', 1, 1)!;
    expect(a).not.toBeNull();
    expect(a.location).toBe('atelier');
    expect(parseRemixId(a.id)).toEqual({ cycle: 2, location: 'atelier', n: 1, tier: 1 });
    const sc = createScene(a);
    for (const st of a.solution) playStep(sc, st, a.rules, readSeal);
    expect(puzzleSolved(sc, a)).toBe(true);
    expect(JSON.stringify(a.goals)).not.toBe(JSON.stringify(b.goals));
    expect(remixLocations().length).toBeGreaterThan(5);
  });
  it('une énigme remixée récompense une seule fois', () => {
    const g = new Game(newGamePlusState(finished().state));
    const before = g.state.savoir;
    g.completeRemix('remix-2-atelier-1-t1', 2, { savoir: 20 });
    g.completeRemix('remix-2-atelier-1-t1', 3, { savoir: 20 });
    expect(g.state.savoir).toBe(before + 20);
    expect(g.state.remixDone?.['remix-2-atelier-1-t1']).toBe(3);
  });
});
