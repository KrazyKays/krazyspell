/**
 * Rastérisation d'un contour en cases (MAGIE § 1.3, CONSEIL A2).
 *
 * Une case est dans la zone si au moins la moitié de son aire est à l'intérieur du contour.
 * L'aire est mesurée par 16 × 16 échantillons par case, placés aux coordonnées entières
 * 2, 6, 10, …, 62 (en unités de feuille) ; un échantillon est dedans si le nombre
 * d'enroulement du contour autour de lui est non nul. Seuil : 128 échantillons sur 256.
 *
 * `rasterize` balaie les lignes d'échantillons ; `rasterizeOracle` teste chaque
 * échantillon un par un. Les deux donnent exactement le même résultat (test unitaire) :
 * le second sert d'oracle, le premier est environ cent fois plus rapide.
 */
import { Q, emptyCells, type CellSet, type Pt } from './grid';

export const SAMPLES_PER_SIDE = 16;
export const SAMPLE_STEP = Q / SAMPLES_PER_SIDE; // 4
export const SAMPLE_OFFSET = SAMPLE_STEP / 2; // 2
export const INSIDE_THRESHOLD = (SAMPLES_PER_SIDE * SAMPLES_PER_SIDE) / 2; // 128

/** Une boucle fermée : le dernier point est implicitement relié au premier. */
export type Loop = readonly Pt[];

/**
 * Croisement d'une arête avec la ligne horizontale y (règle demi-ouverte : une arête
 * couvre [ymin, ymax[ ; ainsi un sommet posé sur la ligne n'est compté qu'une fois).
 * Renvoie l'abscisse du croisement et le sens (+1 vers le bas, −1 vers le haut), ou null.
 */
function crossing(a: Pt, b: Pt, y: number): { x: number; dir: number } | null {
  if (a.y === b.y) return null;
  if (a.y < b.y) {
    if (y < a.y || y >= b.y) return null;
    return { x: a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y), dir: 1 };
  }
  if (y < b.y || y >= a.y) return null;
  return { x: a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y), dir: -1 };
}

/** Nombre d'échantillons intérieurs par case (0…256), balayage par lignes. */
export function coverage(loops: readonly Loop[], n: number): Uint16Array {
  const counts = new Uint16Array(n * n);
  const rows = n * SAMPLES_PER_SIDE;
  const xs: { x: number; dir: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const y = SAMPLE_OFFSET + r * SAMPLE_STEP;
    xs.length = 0;
    for (const loop of loops) {
      for (let i = 0; i < loop.length; i++) {
        const c = crossing(loop[i], loop[(i + 1) % loop.length], y);
        if (c) xs.push(c);
      }
    }
    if (xs.length === 0) continue;
    xs.sort((p, q) => p.x - q.x || p.dir - q.dir);
    // Un échantillon en x est dedans si la somme des sens des croisements d'abscisse ≤ x est non nulle.
    let k = 0;
    let winding = 0;
    const cy = Math.floor(r / SAMPLES_PER_SIDE);
    for (let c = 0; c < rows; c++) {
      const x = SAMPLE_OFFSET + c * SAMPLE_STEP;
      while (k < xs.length && xs[k].x <= x) winding += xs[k++].dir;
      if (winding !== 0) counts[Math.floor(c / SAMPLES_PER_SIDE) + cy * n]++;
    }
  }
  return counts;
}

/** Oracle : même définition, échantillon par échantillon (lent, pour les tests). */
export function coverageOracle(loops: readonly Loop[], n: number): Uint16Array {
  const counts = new Uint16Array(n * n);
  const rows = n * SAMPLES_PER_SIDE;
  for (let r = 0; r < rows; r++) {
    const y = SAMPLE_OFFSET + r * SAMPLE_STEP;
    for (let c = 0; c < rows; c++) {
      const x = SAMPLE_OFFSET + c * SAMPLE_STEP;
      let winding = 0;
      for (const loop of loops) {
        for (let i = 0; i < loop.length; i++) {
          const cr = crossing(loop[i], loop[(i + 1) % loop.length], y);
          if (cr && cr.x <= x) winding += cr.dir;
        }
      }
      if (winding !== 0) counts[Math.floor(c / SAMPLES_PER_SIDE) + Math.floor(r / SAMPLES_PER_SIDE) * n]++;
    }
  }
  return counts;
}

export function cellsFromCoverage(counts: Uint16Array, n: number): CellSet {
  const cells = emptyCells(n);
  for (let i = 0; i < counts.length; i++) cells[i] = counts[i] >= INSIDE_THRESHOLD ? 1 : 0;
  return cells;
}

/** Cases prises par un ou plusieurs contours fermés (règle des 50 %). */
export function rasterize(loops: readonly Loop[], n: number): CellSet {
  return cellsFromCoverage(coverage(loops, n), n);
}
