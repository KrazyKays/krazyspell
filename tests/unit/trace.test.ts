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
  it('rééchantillonne à pas régulier', () => {
    const pts = resample([{ x: 0, y: 0 }, { x: 10, y: 0 }], 2);
    expect(pts.length).toBe(6);
  });
});
