import { describe, expect, it } from 'vitest';
import { scoreTrace, resample, type Pt } from '../../src/core/trace';

const line = (a: Pt, b: Pt, n = 40): Pt[] => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));

describe('évaluation du tracé', () => {
  const model = [...line({ x: 15, y: 50 }, { x: 85, y: 50 }), ...line({ x: 50, y: 15 }, { x: 50, y: 85 })];
  it('un tracé fidèle réussit', () => {
    const r = scoreTrace(model, [line({ x: 16, y: 52 }, { x: 84, y: 49 }, 8), line({ x: 49, y: 16 }, { x: 51, y: 84 }, 8)]);
    expect(r.passed).toBe(true);
  });
  it('un tracé incomplet échoue (couverture)', () => {
    const r = scoreTrace(model, [line({ x: 15, y: 50 }, { x: 85, y: 50 })]);
    expect(r.passed).toBe(false);
    expect(r.coverage).toBeLessThan(0.72);
  });
  it('un gribouillis échoue (précision)', () => {
    const scribble = [...line({ x: 15, y: 50 }, { x: 85, y: 50 }), ...line({ x: 50, y: 15 }, { x: 50, y: 85 }), ...line({ x: 0, y: 0 }, { x: 100, y: 100 }), ...line({ x: 100, y: 0 }, { x: 0, y: 100 })];
    expect(scoreTrace(model, [scribble]).passed).toBe(false);
  });
  it('un gribouillis qui couvre toute la feuille échoue (excès d’encre)', () => {
    // Zigzag serré sur toute la surface : couverture et précision sont élevées,
    // mais la longueur tracée est sans commune mesure avec le modèle.
    const zigzag: Pt[] = [];
    for (let y = 5; y <= 95; y += 6) zigzag.push({ x: 5, y }, { x: 95, y: y + 3 });
    const r = scoreTrace(model, [zigzag]);
    expect(r.coverage).toBeGreaterThan(0.75);
    expect(r.inkRatio).toBeGreaterThan(2.5);
    expect(r.passed).toBe(false);
  });
  it('repasser deux fois sur un tracé fidèle reste accepté', () => {
    const a = [line({ x: 16, y: 51 }, { x: 84, y: 50 }, 8), line({ x: 50, y: 16 }, { x: 50, y: 84 }, 8)];
    const b = [line({ x: 15, y: 49 }, { x: 85, y: 51 }, 8), line({ x: 51, y: 15 }, { x: 49, y: 85 }, 8)];
    expect(scoreTrace(model, [...a, ...b]).passed).toBe(true);
  });
  it('rééchantillonne à pas régulier', () => {
    const pts = resample([{ x: 0, y: 0 }, { x: 10, y: 0 }], 2);
    expect(pts.length).toBe(6);
  });
});
