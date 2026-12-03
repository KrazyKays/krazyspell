/**
 * Les Arpenteurs — prototype v2, jalon P0.
 * Repère de la feuille : toutes les décisions se prennent en entiers.
 *
 * Une case mesure Q = 64 unités. Une grille de n×n cases (9 par défaut, 7 en repli,
 * CONSEIL A1 bis) mesure donc n·Q unités de côté. Les sommets de la grille ont des
 * coordonnées entières en *cases* (0…n) ; les points d'un trait ont des coordonnées
 * entières en *unités* (0…n·Q).
 */
export const Q = 64;
export const DEFAULT_GRID = 9;
export const FALLBACK_GRID = 7;

/** Point en unités de feuille (entiers). */
export interface Pt {
  x: number;
  y: number;
}

/** Sommet de la grille, en cases (entiers). */
export interface Vertex {
  x: number;
  y: number;
}

/** Ensemble de cases d'une grille n×n : 1 = dans la zone. Index = x + y·n. */
export type CellSet = Uint8Array;

export function emptyCells(n: number): CellSet {
  return new Uint8Array(n * n);
}

export function countCells(cells: CellSet): number {
  let c = 0;
  for (let i = 0; i < cells.length; i++) c += cells[i];
  return c;
}

export function sameCells(a: CellSet, b: CellSet): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Nom de case au carroyage des Arpenteurs : colonnes a…i, lignes 1…9 (UNIVERS § 5.2). */
export function cellName(x: number, y: number): string {
  return String.fromCharCode(97 + x) + String(y + 1);
}

/** Case qui contient un point (ou -1 hors de la grille). */
export function cellAt(p: Pt, n: number): number {
  const x = Math.floor(p.x / Q);
  const y = Math.floor(p.y / Q);
  if (x < 0 || y < 0 || x >= n || y >= n) return -1;
  return x + y * n;
}
