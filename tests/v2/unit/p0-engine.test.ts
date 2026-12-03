import { describe, expect, it } from 'vitest';
import { Q, countCells, emptyCells, sameCells, type Pt } from '../../../src/v2/core/grid';
import { coverage, coverageOracle, rasterize } from '../../../src/v2/core/rasterize';
import { loopsToUnits, perimeter, snapCells } from '../../../src/v2/core/snap';
import { isClosed } from '../../../src/v2/core/classify';
import { smoothAndQuantize, type RawSample } from '../../../src/v2/core/smooth';
import { elementAt, readSheet, type Stroke } from '../../../src/v2/core/sheet';

const N = 9;

/** Cercle polygonal (64 côtés) quantifié, centre et rayon en cases. Usage de test seulement. */
function circle(cx: number, cy: number, r: number, sides = 64): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (2 * Math.PI * i) / sides;
    pts.push({ x: Math.round((cx + r * Math.cos(a)) * Q), y: Math.round((cy + r * Math.sin(a)) * Q) });
  }
  return pts;
}

function cellsOf(list: [number, number][], n = N) {
  const c = emptyCells(n);
  for (const [x, y] of list) c[x + y * n] = 1;
  return c;
}

/** Générateur déterministe pour les tests de propriété. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('rastérisation (règle des 50 %)', () => {
  it('le balayage par lignes donne exactement le même résultat que l’oracle', () => {
    const rand = rng(42);
    for (let k = 0; k < 60; k++) {
      // Polygones irréguliers, parfois croisés, parfois débordant de la grille.
      const m = 3 + Math.floor(rand() * 12);
      const pts: Pt[] = [];
      for (let i = 0; i < m; i++) pts.push({ x: Math.round((rand() * 11 - 1) * Q), y: Math.round((rand() * 11 - 1) * Q) });
      expect(Array.from(coverage([pts], N))).toEqual(Array.from(coverageOracle([pts], N)));
    }
  });

  // Fixtures de MAGIE.md, annexe A : rayon minimal pour prendre exactement ce nombre de cases.
  const fixtures: [string, number, number, number, number][] = [
    ['centre de case, 5 cases', 4.5, 4.5, 1.05, 5],
    ['centre de case, 9 cases', 4.5, 4.5, 1.47, 9],
    ['centre de case, 13 cases', 4.5, 4.5, 2.04, 13],
    ['centre de case, 37 cases', 4.5, 4.5, 3.18, 37],
    ['coin de case, 4 cases', 4, 4, 0.81, 4],
    ['coin de case, 16 cases', 4, 4, 2.16, 16],
  ];
  for (const [label, cx, cy, r, expected] of fixtures) {
    it(`cercle ${label} (r = ${r})`, () => {
      expect(countCells(rasterize([circle(cx, cy, r + 0.02, 256)], N))).toBe(expected);
    });
  }

  it('une case à moins de 50 % n’est pas prise', () => {
    // Bande horizontale qui couvre 40 % de la hauteur de la ligne 4.
    const band: Pt[] = [
      { x: 0, y: 4 * Q },
      { x: 9 * Q, y: 4 * Q },
      { x: 9 * Q, y: 4 * Q + 25 },
      { x: 0, y: 4 * Q + 25 },
    ];
    expect(countCells(rasterize([band], N))).toBe(0);
  });

  it('le sens du tracé ne change rien (horaire ou antihoraire)', () => {
    const c = circle(4.5, 4.5, 2.2);
    expect(sameCells(rasterize([c], N), rasterize([[...c].reverse()], N))).toBe(true);
  });
});

describe('calage sur la grille (R2)', () => {
  it('un bloc 3×3 donne une boucle à 4 sommets et coûte 12 côtés', () => {
    const cells = cellsOf([0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => [x + 3, y + 3] as [number, number])));
    const loops = snapCells(cells, N);
    expect(loops).toHaveLength(1);
    expect(loops[0]).toHaveLength(4);
    expect(perimeter(loops)).toBe(12);
  });

  it('le losange de 13 cases coûte autant que sa boîte 5×5 : 20 (MAGIE § 4.2)', () => {
    const list: [number, number][] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.abs(x - 4) + Math.abs(y - 4) <= 2) list.push([x, y]);
    expect(list).toHaveLength(13);
    expect(perimeter(snapCells(cellsOf(list), N))).toBe(20);
  });

  it('une zone trouée donne deux boucles, dont le trou', () => {
    const list: [number, number][] = [];
    for (let y = 2; y <= 6; y++) for (let x = 2; x <= 6; x++) if (!(x === 4 && y === 4)) list.push([x, y]);
    const loops = snapCells(cellsOf(list), N);
    expect(loops).toHaveLength(2);
    expect(perimeter(loops)).toBe(20 + 4);
  });

  it('deux cases qui se touchent par un coin restent deux boucles séparées', () => {
    const loops = snapCells(cellsOf([[2, 2], [3, 3]]), N);
    expect(loops).toHaveLength(2);
    expect(perimeter(loops)).toBe(8);
  });

  it('idempotence : rastériser le contour calé redonne exactement les mêmes cases', () => {
    const rand = rng(7);
    for (let k = 0; k < 200; k++) {
      const cells = emptyCells(N);
      const density = 0.15 + rand() * 0.6;
      for (let i = 0; i < cells.length; i++) cells[i] = rand() < density ? 1 : 0;
      const loops = snapCells(cells, N);
      expect(sameCells(rasterize(loopsToUnits(loops), N), cells)).toBe(true);
    }
  });

  it('le calage est reproductible (même entrée, mêmes boucles)', () => {
    const cells = rasterize([circle(4.2, 3.7, 2.6)], N);
    expect(JSON.stringify(snapCells(cells, N))).toBe(JSON.stringify(snapCells(cells.slice(), N)));
  });

  it('fonctionne aussi sur la grille de repli 7×7', () => {
    const cells = rasterize([circle(3.5, 3.5, 1.5, 128)], 7);
    expect(countCells(cells)).toBe(9);
    expect(perimeter(snapCells(cells, 7))).toBe(12);
  });
});

describe('classement d’un trait (P0)', () => {
  it('un cercle tracé est un contour ; un trait ouvert ne l’est pas', () => {
    expect(isClosed([...circle(4.5, 4.5, 1.6), circle(4.5, 4.5, 1.6)[0]])).toBe(true);
    expect(isClosed([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 10 }, { x: 300, y: 0 }])).toBe(false);
  });

  it('un contour presque fermé (écart < 0,75 case) est accepté', () => {
    const c = circle(4.5, 4.5, 2, 64).slice(0, 62);
    expect(isClosed(c)).toBe(true);
  });

  it('un tout petit gribouillis fermé n’est pas un contour', () => {
    expect(isClosed(circle(4.5, 4.5, 0.2))).toBe(false);
  });
});

describe('feuille', () => {
  const strokes: Stroke[] = [
    { id: 1, pts: circle(4.5, 4.5, 1.6), pointer: 'touch', loupe: false },
    { id: 2, pts: [{ x: 10, y: 10 }, { x: 200, y: 30 }, { x: 400, y: 10 }], pointer: 'touch', loupe: false },
    { id: 3, pts: circle(1, 1, 0.3), pointer: 'mouse', loupe: true },
  ];
  const view = readSheet(strokes, N);

  it('lit un contour, un trait ouvert et un contour vide', () => {
    expect(view.elements.map((e) => e.kind)).toEqual(['contour', 'brut', 'brut']);
    expect(view.contours).toBe(1);
    expect(view.ink).toBe(12);
  });

  it('ne contient aucun effet (R1) : seulement des formes et de l’encre', () => {
    const json = JSON.stringify(view, (_k, v) => (v instanceof Uint8Array ? Array.from(v) : v));
    for (const word of ['feu', 'eau', 'effet', 'matiere', 'matière', 'force', 'couleur']) expect(json.toLowerCase()).not.toContain(word);
  });

  it('l’appui long trouve l’élément sous le doigt', () => {
    expect(elementAt(view, strokes, { x: 4.5 * Q, y: 4.5 * Q }, 20)).toBe(1);
    expect(elementAt(view, strokes, { x: 200, y: 32 }, 20)).toBe(2);
    expect(elementAt(view, strokes, { x: 8.5 * Q, y: 8.5 * Q }, 20)).toBe(null);
  });
});

describe('lissage et quantification', () => {
  it('est déterministe et produit des entiers', () => {
    const rand = rng(3);
    const samples: RawSample[] = [];
    for (let i = 0; i < 80; i++) samples.push({ x: 100 + i * 3 + rand() * 4, y: 200 + rand() * 4, t: i * 8 });
    const a = smoothAndQuantize(samples);
    const b = smoothAndQuantize(samples.map((s) => ({ ...s })));
    expect(a).toEqual(b);
    expect(a.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y))).toBe(true);
  });

  it('atténue le tremblement', () => {
    const rand = rng(11);
    const samples: RawSample[] = [];
    for (let i = 0; i < 120; i++) samples.push({ x: 100 + i * 2, y: 300 + (rand() - 0.5) * 12, t: i * 8 });
    const out = smoothAndQuantize(samples);
    const spread = (ys: number[]) => Math.max(...ys) - Math.min(...ys);
    expect(spread(out.slice(5, -1).map((p) => p.y))).toBeLessThan(spread(samples.map((s) => s.y)));
  });
});

import { verdict } from '../../../src/v2/ui/measuresScreen';
describe('verdict A1 bis', () => {
  it('replie en 7×7 sous 5,5 mm ou au-delà de 50 % de loupe, sinon garde 9×9', () => {
    expect(verdict(5.4, 0.1)).toBe('fallback');
    expect(verdict(6, 0.6)).toBe('fallback');
    expect(verdict(5.4, null)).toBe('fallback');
    expect(verdict(6, null)).toBe('pending');
    expect(verdict(null, 0.2)).toBe('pending');
    expect(verdict(6, 0.5)).toBe('keep');
  });
});
