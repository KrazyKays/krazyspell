/**
 * La feuille au jalon P0 : les traits du joueur, ce que le jeu en a lu, et l'encre.
 *
 * `readSheet` est pur : il ne voit que les traits quantifiés et la taille de grille.
 * Conformément à BRIEF R1, ce que la feuille montre ne contient aucun effet : seulement
 * le dessin calé (contours) et les traits bruts non lus.
 */
import { Q, countCells, type CellSet, type Pt, type Vertex } from './grid';
import { isClosed } from './classify';
import { rasterize } from './rasterize';
import { perimeter, snapCells } from './snap';

export interface Stroke {
  id: number;
  pts: Pt[];
  /** Type de pointeur à la capture (contexte de capture, PROTOTYPE § 3.2). */
  pointer: 'touch' | 'mouse' | 'pen' | 'clavier';
  /** La loupe d'écriture était-elle active pendant le trait ? (mesure A1 bis) */
  loupe: boolean;
}

export interface ContourView {
  kind: 'contour';
  strokeId: number;
  cells: CellSet;
  cellCount: number;
  /** Bord calé sur la grille, en sommets de grille (une ou plusieurs boucles). */
  loops: Vertex[][];
  /** Encre du contour : son périmètre calé, en côtés de case (CONSEIL A34). */
  ink: number;
}

export interface RawView {
  kind: 'brut';
  strokeId: number;
  /** Pourquoi le trait n'est pas lu : il n'est pas fermé, ou il ne prend aucune case. */
  reason: 'ouvert' | 'vide';
}

export type ElementView = ContourView | RawView;

export interface SheetView {
  n: number;
  elements: ElementView[];
  contours: number;
  ink: number;
}

export function readStroke(stroke: Stroke, n: number): ElementView {
  if (!isClosed(stroke.pts)) return { kind: 'brut', strokeId: stroke.id, reason: 'ouvert' };
  const cells = rasterize([stroke.pts], n);
  const cellCount = countCells(cells);
  if (cellCount === 0) return { kind: 'brut', strokeId: stroke.id, reason: 'vide' };
  const loops = snapCells(cells, n);
  return { kind: 'contour', strokeId: stroke.id, cells, cellCount, loops, ink: perimeter(loops) };
}

export function readSheet(strokes: readonly Stroke[], n: number): SheetView {
  const elements = strokes.map((s) => readStroke(s, n));
  let ink = 0;
  let contours = 0;
  for (const e of elements) {
    if (e.kind === 'contour') {
      ink += e.ink;
      contours++;
    }
  }
  return { n, elements, contours, ink };
}

/** Élément sous un point (appui long = effacer l'élément entier, CONSEIL A21). */
export function elementAt(view: SheetView, strokes: readonly Stroke[], p: Pt, rawTolerance: number): number | null {
  const n = view.n;
  // Les traits bruts d'abord (ils sont fins et posés par-dessus), puis les contours du plus récent au plus ancien.
  for (let i = strokes.length - 1; i >= 0; i--) {
    const e = view.elements[i];
    if (e.kind === 'brut' && distanceToPolyline(p, strokes[i].pts) <= rawTolerance) return strokes[i].id;
  }
  const cx = Math.floor(p.x / Q);
  const cy = Math.floor(p.y / Q);
  if (cx < 0 || cy < 0 || cx >= n || cy >= n) return null;
  for (let i = strokes.length - 1; i >= 0; i--) {
    const e = view.elements[i];
    if (e.kind === 'contour' && e.cells[cx + cy * n]) return strokes[i].id;
  }
  return null;
}

function distanceToPolyline(p: Pt, pts: readonly Pt[]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const len2 = abx * abx + aby * aby;
    let t = len2 === 0 ? 0 : ((p.x - a.x) * abx + (p.y - a.y) * aby) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = a.x + t * abx - p.x;
    const dy = a.y + t * aby - p.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < best) best = d;
  }
  return best;
}
