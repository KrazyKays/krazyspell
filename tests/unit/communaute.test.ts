import { describe, expect, it } from 'vitest';
import { encodeSeal, decodeSeal, encodePuzzle, decodePuzzle, buildCustomPuzzle, type CustomPuzzle } from '../../src/core/share';
import { solvePuzzle, candidateSeals } from '../../src/core/solver';
import { generatePuzzle } from '../../src/core/generator';
import { createScene, playStep, puzzleSolved } from '../../src/core/world';
import { readSeal } from '../../src/core/spell';
import { tierGlyphs, ARCHETYPES } from '../../src/data/archetypes';
import { PUZZLES } from '../../src/data/puzzles';
import { Game, newState, migrate } from '../../src/core/game';
import type { PuzzleDef } from '../../src/core/types';

const replay = (p: PuzzleDef) => {
  const s = createScene(p);
  for (const st of p.solution) playStep(s, st, p.rules, readSeal);
  return s;
};

describe('codes de partage', () => {
  it('un sceau fait l’aller-retour, ligatures comprises', () => {
    const shared = { name: 'Flèche de feu', author: 'Lune', draft: { circle: 'simple', core: 'flamme', ring: ['rayon+amplification', null, 'equilibre'], ink: 'commune' } };
    const code = encodeSeal(shared);
    expect(code).toMatch(/^SCEAU-[A-Za-z0-9_-]+-[A-Z0-9]{4}$/);
    expect(decodeSeal(code)).toEqual(shared);
  });
  it('un code abîmé ou forgé est refusé', () => {
    const code = encodeSeal({ name: 'x', draft: { circle: 'simple', core: 'flamme', ring: [null, null, null], ink: 'commune' } });
    expect(() => decodeSeal(code.slice(0, -1) + (code.endsWith('A') ? 'B' : 'A'))).toThrow(/abîmé/);
    expect(() => decodeSeal('ENIGME-abc-AAAA')).toThrow();
    const forged = encodeSeal({ name: 'x', draft: { circle: 'simple', core: 'glyphe-inexistant', ring: [null, null, null], ink: 'commune' } });
    expect(() => decodeSeal(forged)).toThrow(/Cœur/);
  });
  it('une énigme faite main fait l’aller-retour et se reconstruit', () => {
    const cp: CustomPuzzle = { id: 'perso-1', title: 'Le gué', author: 'Lune', items: [{ arch: 'mare', zone: 'loin', goal: 0 }, { arch: 'meche', zone: 'proche', goal: 0 }, { arch: 'vase', zone: 'proche', goal: null }], par: 7, budget: 12 };
    const back = decodePuzzle(encodePuzzle(cp));
    expect(back.items).toEqual(cp.items);
    expect(back.title).toBe('Le gué');
    const p = buildCustomPuzzle(back);
    expect(p.goals.map((g) => g.entity)).toEqual(['mare', 'meche', 'vase']);
    expect(p.inkBudget).toBe(12);
  });
});

describe('solveur', () => {
  it('candidats : effets distincts, triés par coût', () => {
    const c = candidateSeals(['flamme', 'rayon', 'onde', 'amplification']);
    expect(c.length).toBeGreaterThan(4);
    for (let i = 1; i < c.length; i++) expect(c[i].effect.inkCost).toBeGreaterThanOrEqual(c[i - 1].effect.inkCost);
  });
  it('retrouve au plus le « par » des premières énigmes officielles', () => {
    for (const id of ['p-premieres-lueurs', 'p-fagots-trempes', 'p-feu-de-fenil', 'p-margelle', 'p-gue-du-confluent']) {
      const p = PUZZLES.find((x) => x.id === id)!;
      const sol = solvePuzzle(p, p.requiresGlyphs);
      expect(sol, id).not.toBeNull();
      expect(sol!.ink, id).toBeLessThanOrEqual(p.parInk);
    }
  });
  it('déclare introuvable une énigme impossible', () => {
    const p = buildCustomPuzzle({ id: 'x', title: 'x', items: [{ arch: 'gouffre', zone: 'loin', goal: 0 }] });
    expect(solvePuzzle(p, ['flamme', 'rayon'], { maxInk: 30 })).toBeNull();
  });
});

describe('générateur', () => {
  const dates = ['2026-12-01', '2026-12-02', '2026-12-03', '2027-01-15'];
  for (const tier of [1, 2, 3])
    it(`palier ${tier} : énigmes faisables, reproductibles, budget ≥ par`, () => {
      for (const date of dates) {
        const p = generatePuzzle(`jour#${date}#${tier}`, tierGlyphs(tier), { id: 'x' });
        expect(p, date).not.toBeNull();
        expect(puzzleSolved(createScene(p!), p!)).toBe(false);
        expect(puzzleSolved(replay(p!), p!), `${date} t${tier}`).toBe(true);
        expect(p!.inkBudget).toBeGreaterThanOrEqual(p!.parInk);
        expect(p!.goals.length).toBeGreaterThanOrEqual(2);
        const again = generatePuzzle(`jour#${date}#${tier}`, tierGlyphs(tier), { id: 'x' });
        expect(again).toEqual(p);
      }
    }, 60_000);
  it('les archétypes ont des ids uniques', () => {
    expect(new Set(ARCHETYPES.map((a) => a.id)).size).toBe(ARCHETYPES.length);
  });
});

describe('défi du jour dans la partie', () => {
  it('palier, première réussite récompensée, record, série', () => {
    const g = new Game(newState('Testeur'));
    expect(g.dailyTier()).toBe(0);
    expect(g.dailyPuzzle('2026-12-01')).toBeNull();
    for (const id of tierGlyphs(1)) g.learnGlyph(id);
    expect(g.dailyTier()).toBe(1);
    const p = g.dailyPuzzle('2026-12-01')!;
    expect(p.id).toBe('jour-2026-12-01-t1');
    expect(g.dailyPuzzle('2026-12-01')).toBe(p); // mémoïsé
    const savoir = g.state.savoir;
    g.completeDaily('2026-12-01', { tier: 1, ink: 12, casts: 3, stars: 2, par: 9 });
    expect(g.state.savoir).toBeGreaterThanOrEqual(savoir + 15);
    g.completeDaily('2026-12-01', { tier: 1, ink: 9, casts: 2, stars: 3, par: 9 });
    expect(g.state.dailyRecords['2026-12-01'].ink).toBe(9);
    g.completeDaily('2026-12-02', { tier: 1, ink: 9, casts: 2, stars: 3, par: 9 });
    expect(g.dailyStreak('2026-12-02')).toBe(2);
    expect(g.dailyStreak('2026-12-04')).toBe(0);
  });
  it('les nouveaux champs se migrent', () => {
    const old = { ...newState('Ancien') } as Record<string, unknown>;
    delete old.dailyRecords;
    delete old.customPuzzles;
    const s = migrate(old);
    expect(s.dailyRecords).toEqual({});
    expect(s.customPuzzles).toEqual([]);
  });
});
