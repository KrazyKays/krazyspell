/**
 * La feuille : les traits du joueur, ce que le jeu en a lu, et l'encre (PROTOTYPE § 3.3).
 *
 * `readSheet` est pur : il ne voit que les traits quantifiés (avec leurs instants), la taille de
 * grille et les options de reconnaissance. L'ordre de lecture :
 *  1. les **contours** : traits fermés, simples, assez grands, qui prennent au moins une case,
 *     calés sur la grille (R2) ;
 *  2. les **flèches** d'un seul trait ;
 *  3. les autres traits forment des **groupes** (moins de 1,5 s d'écart, boîtes voisines,
 *     3 traits au plus) ; un groupe est une flèche en plusieurs traits ou un **glyphe** ;
 *  4. chaque glyphe appartient au plus petit contour qui contient son centre, chaque flèche au
 *     contour où se trouve sa queue ; hors de tout contour, rien n'est lu.
 *
 * Conformément à BRIEF R1 et R3, ce que la feuille rend ne contient aucun effet ni aucun nom :
 * des formes (contour calé, glyphe propre, flèche redressée), des identifiants neutres et l'encre.
 */
import { arrowShape, DIRS, quantizeDir, type ArrowShape } from './arrow';
import { boxOf, boxesTouch, crossings, length, simplify, type Box, type P } from './geometry';
import { GLYPH_BY_ID, type GlyphId } from './glyphs';
import { Q, countCells, type CellSet, type Pt, type Vertex } from './grid';
import { isClosed } from './classify';
import { rasterize } from './rasterize';
import { cleanShape, Recognizer, type Recognition } from './recognize';
import { perimeter, snapCells } from './snap';

export interface Stroke {
  id: number;
  pts: Pt[];
  /** Type de pointeur à la capture (contexte de capture, PROTOTYPE § 3.2). */
  pointer: 'touch' | 'mouse' | 'pen' | 'clavier';
  /** La loupe d'écriture était-elle active pendant le trait ? (mesure A1 bis) */
  loupe: boolean;
  /** Début et fin du trait, en millisecondes (servent seulement à grouper les traits). */
  t0?: number;
  t1?: number;
}

interface Base {
  /** Traits qui composent l'élément, dans l'ordre du tracé. */
  strokeIds: number[];
  /** Premier trait de l'élément. */
  strokeId: number;
}

export interface ContourView extends Base {
  kind: 'contour';
  cells: CellSet;
  cellCount: number;
  /** Bord calé sur la grille, en sommets de grille (une ou plusieurs boucles). */
  loops: Vertex[][];
  /** Encre du contour : son périmètre calé, en côtés de case (CONSEIL A34). */
  ink: number;
}

export interface GlyphView extends Base {
  kind: 'glyphe';
  /** 'ambigu' : lu comme `glyph`, mais une autre forme est presque aussi proche (`alternatives`). */
  status: 'lu' | 'ambigu';
  glyph: GlyphId;
  alternatives: GlyphId[];
  /** Contour auquel le glyphe appartient (identifiant de son trait). */
  contour: number;
  /** Palier de taille : 1 petit, 2 moyen, 3 grand (A4). Mesuré, jamais affiché. */
  palier: 1 | 2 | 3;
  /** Sens de la spirale, mesuré sur la forme (A11). */
  sens?: 'horaire' | 'antihoraire';
  /** Orientation mesurée, en pas de 2,5° (utile pour l'axe en P3). */
  angle: number;
  /** Forme propre (R3), en unités de feuille. */
  clean: P[][];
  score: number;
  ink: number;
}

export interface ArrowView extends Base {
  kind: 'fleche';
  contour: number;
  /** Direction : indice dans DIRS (0 = est, puis sens horaire à l'écran). */
  dir: number;
  /** Nombre de cases parcourues hors du contour source (1 à 8). */
  length: number;
  /** Flèche redressée (R2) : du centre de la case de queue au centre de la L-ième case. */
  from: P;
  to: P;
  /** Contour visé quand la pointe tombe dans un autre contour (relais). */
  relay: number | null;
  ink: number;
}

export type RawReason = 'ouvert' | 'vide' | 'non-lu' | 'trop-petit' | 'hors-zone' | 'en-trop';

export interface RawView extends Base {
  kind: 'brut';
  /** Pourquoi le dessin n'est pas lu (ce sont des faits de dessin, jamais des effets). */
  reason: RawReason;
}

export type ElementView = ContourView | GlyphView | ArrowView | RawView;

export interface SheetView {
  n: number;
  elements: ElementView[];
  contours: number;
  glyphs: number;
  arrows: number;
  /** Encre du sceau, arrondie à la goutte supérieure (MAGIE § 4.1). */
  ink: number;
}

export interface ReadOptions {
  recognizer?: Recognizer;
  /** Choix du joueur entre deux formes ambiguës, par groupe (clé : identifiants des traits). */
  choices?: ReadonlyMap<string, GlyphId>;
}

export const CONTOUR_MIN_BOX = 1.25 * Q;
export const GROUP_DELAY_MS = 1500;
export const GROUP_MARGIN = 0.3;
export const MAX_GROUP = 3;
export const GLYPH_MIN_SIZE = Q / 2;
export const MAX_GLYPHS_PER_CONTOUR = 4;
export const MAX_ARROWS_PER_CONTOUR = 2;
const PALIER_FACTOR = [0.5, 1, 1.5] as const;

let defaultRecognizer: Recognizer | null = null;
function recognizerOf(opts: ReadOptions): Recognizer {
  return opts.recognizer ?? (defaultRecognizer ??= new Recognizer());
}

export const groupKey = (ids: readonly number[]) => ids.join(',');

// ───────── Contours ─────────

/** Un contour est un trait fermé qui ne se recoupe pas (hors de la zone de fermeture). */
function isSimpleLoop(pts: readonly Pt[]): boolean {
  const total = length(pts);
  let acc = 0;
  const inner: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    if (i) acc += Math.sqrt((pts[i].x - pts[i - 1].x) ** 2 + (pts[i].y - pts[i - 1].y) ** 2);
    if (acc >= 0.1 * total && acc <= 0.9 * total) inner.push(pts[i]);
  }
  if (inner.length < 3) return true;
  const b = boxOf([pts]);
  const tol = 0.03 * Math.max(b.maxX - b.minX, b.maxY - b.minY);
  return crossings([simplify(inner, tol)]) === 0;
}

function contourBox(c: ContourView, n: number): Box {
  let minX = n;
  let minY = n;
  let maxX = 0;
  let maxY = 0;
  for (let i = 0; i < c.cells.length; i++)
    if (c.cells[i]) {
      const x = i % n;
      const y = (i - x) / n;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + 1);
      maxY = Math.max(maxY, y + 1);
    }
  return { minX: minX * Q, minY: minY * Q, maxX: maxX * Q, maxY: maxY * Q };
}

function cellOf(p: P, n: number): number {
  const x = Math.floor(p.x / Q);
  const y = Math.floor(p.y / Q);
  return x < 0 || y < 0 || x >= n || y >= n ? -1 : x + y * n;
}

/** Plus petit contour qui contient le point (par sa case). */
function contourAt(p: P, contours: readonly ContourView[], n: number, except = -1): ContourView | null {
  const c = cellOf(p, n);
  if (c < 0) return null;
  let best: ContourView | null = null;
  for (const k of contours) if (k.strokeId !== except && k.cells[c] && (!best || k.cellCount < best.cellCount)) best = k;
  return best;
}

function readContour(stroke: Stroke, n: number, contours: readonly ContourView[]): ContourView | RawView | null {
  if (!isClosed(stroke.pts)) return null;
  const b = boxOf([stroke.pts]);
  const side = Math.max(b.maxX - b.minX, b.maxY - b.minY);
  if (side < CONTOUR_MIN_BOX || !isSimpleLoop(stroke.pts)) return null;
  // Une petite boucle tracée dans un contour existant est une partie de glyphe (l'amande d'un œil).
  const centre = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
  const host = contourAt(centre, contours, n);
  if (host) {
    const hb = contourBox(host, n);
    if (side < 0.6 * Math.min(hb.maxX - hb.minX, hb.maxY - hb.minY)) return null;
  }
  const cells = rasterize([stroke.pts], n);
  const cellCount = countCells(cells);
  const ids = { strokeIds: [stroke.id], strokeId: stroke.id };
  if (cellCount === 0) return { kind: 'brut', ...ids, reason: 'vide' };
  const loops = snapCells(cells, n);
  return { kind: 'contour', ...ids, cells, cellCount, loops, ink: perimeter(loops) };
}

// ───────── Groupes ─────────

interface Group {
  strokes: Stroke[];
  box: Box;
}

function groupStrokes(strokes: readonly Stroke[]): Group[] {
  const groups: Group[] = [];
  let open: Group | null = null;
  for (const s of strokes) {
    const box = boxOf([s.pts]);
    if (open && open.strokes.length < MAX_GROUP) {
      const last = open.strokes[open.strokes.length - 1];
      const gap = (s.t0 ?? Infinity) - (last.t1 ?? -Infinity);
      const w = open.box.maxX - open.box.minX;
      const h = open.box.maxY - open.box.minY;
      const margin = GROUP_MARGIN * Math.max(w, h, Q / 2);
      if (gap >= 0 && gap < GROUP_DELAY_MS && boxesTouch(box, open.box, margin)) {
        open.strokes.push(s);
        open.box = boxOf([open.box, box].map((bb) => [
          { x: bb.minX, y: bb.minY },
          { x: bb.maxX, y: bb.maxY },
        ]));
        continue;
      }
    }
    open = { strokes: [s], box };
    groups.push(open);
  }
  return groups;
}

// ───────── Lecture ─────────

interface Pending {
  order: number;
  view: ElementView;
}

export function readStroke(stroke: Stroke, n: number): ElementView {
  return readSheet([stroke], n).elements[0];
}

export function readSheet(strokes: readonly Stroke[], n: number, opts: ReadOptions = {}): SheetView {
  const order = new Map(strokes.map((s, i) => [s.id, i]));
  const out: Pending[] = [];
  const contours: ContourView[] = [];
  const rest: Stroke[] = [];

  for (const s of strokes) {
    const c = readContour(s, n, contours);
    if (!c) rest.push(s);
    else {
      if (c.kind === 'contour') contours.push(c);
      out.push({ order: order.get(s.id)!, view: c });
    }
  }

  const arrows: { shape: ArrowShape; group: Stroke[] }[] = [];
  const glyphGroups: Stroke[][] = [];
  const multi: Stroke[] = [];
  for (const s of rest) {
    const shape = arrowShape([s.pts]);
    if (shape) arrows.push({ shape, group: [s] });
    else multi.push(s);
  }
  for (const g of groupStrokes(multi)) {
    const shape = g.strokes.length > 1 ? arrowShape(g.strokes.map((s) => s.pts)) : null;
    if (shape) arrows.push({ shape, group: g.strokes });
    else glyphGroups.push(g.strokes);
  }

  const rec = recognizerOf(opts);
  const perContour = new Map<number, number>();
  for (const group of glyphGroups) {
    const view = readGlyph(group, n, contours, rec, opts.choices, perContour);
    out.push({ order: order.get(group[0].id)!, view });
  }
  const arrowsPer = new Map<number, number>();
  for (const a of arrows) {
    const view = readArrow(a.shape, a.group, n, contours, arrowsPer);
    out.push({ order: order.get(a.group[0].id)!, view });
  }

  out.sort((a, b) => a.order - b.order);
  const elements = out.map((p) => p.view);
  let ink = 0;
  let nc = 0;
  let ng = 0;
  let na = 0;
  for (const e of elements) {
    if (e.kind === 'contour') nc++;
    else if (e.kind === 'glyphe') ng++;
    else if (e.kind === 'fleche') na++;
    if (e.kind !== 'brut') ink += e.ink;
  }
  return { n, elements, contours: nc, glyphs: ng, arrows: na, ink: Math.ceil(ink - 1e-9) || 0 };
}

function ids(group: readonly Stroke[]): Base {
  return { strokeIds: group.map((s) => s.id), strokeId: group[0].id };
}

function readGlyph(
  group: readonly Stroke[],
  n: number,
  contours: readonly ContourView[],
  rec: Recognizer,
  choices: ReadonlyMap<string, GlyphId> | undefined,
  perContour: Map<number, number>,
): ElementView {
  const pts = group.map((s) => s.pts);
  const b = boxOf(pts);
  const side = Math.max(b.maxX - b.minX, b.maxY - b.minY);
  if (side < GLYPH_MIN_SIZE) return { kind: 'brut', ...ids(group), reason: 'trop-petit' };
  const r: Recognition = rec.recognize(pts);
  if (r.status === 'non-lu') {
    // Repli : un trait isolé et ouvert reste « ouvert », comme au jalon P0.
    return { kind: 'brut', ...ids(group), reason: group.length === 1 && !isClosed(group[0].pts) ? 'ouvert' : 'non-lu' };
  }
  const host = contourAt({ x: r.norm.cx, y: r.norm.cy }, contours, n);
  if (!host) return { kind: 'brut', ...ids(group), reason: 'hors-zone' };
  const count = (perContour.get(host.strokeId) ?? 0) + 1;
  if (count > MAX_GLYPHS_PER_CONTOUR) return { kind: 'brut', ...ids(group), reason: 'en-trop' };
  perContour.set(host.strokeId, count);

  const chosen = choices?.get(groupKey(group.map((s) => s.id)));
  const pick = (chosen && r.ranked.find((c) => c.id === chosen)) || r.ranked[0];
  const status = chosen && pick.id === chosen ? 'lu' : r.status === 'ambigu' ? 'ambigu' : 'lu';
  const hb = contourBox(host, n);
  const ratio = side / Math.min(hb.maxX - hb.minX, hb.maxY - hb.minY);
  const palier: 1 | 2 | 3 = ratio < 0.35 ? 1 : ratio > 0.7 ? 3 : 2;
  const def = GLYPH_BY_ID.get(pick.id)!;
  const view: GlyphView = {
    kind: 'glyphe',
    ...ids(group),
    status,
    glyph: pick.id,
    alternatives: status === 'ambigu' ? r.ranked.slice(0, 2).map((c) => c.id) : [],
    contour: host.strokeId,
    palier,
    angle: pick.angle,
    clean: cleanShape(r, pick),
    score: pick.s,
    ink: Math.round(def.l1 * (def.force ? PALIER_FACTOR[palier - 1] : 1) * 100) / 100,
  };
  if (def.rotation === 'chirale') view.sens = pick.template.variant === 0 ? 'horaire' : 'antihoraire';
  return view;
}

function readArrow(shape: ArrowShape, group: readonly Stroke[], n: number, contours: readonly ContourView[], per: Map<number, number>): ElementView {
  const { tail, tip } = shape;
  // Source : le contour de la queue, ou un contour à moins d'une demi-case.
  let source = contourAt(tail, contours, n);
  if (!source) {
    for (const [dx, dy] of DIRS) {
      source = contourAt({ x: tail.x + (dx * Q) / 2, y: tail.y + (dy * Q) / 2 }, contours, n);
      if (source) break;
    }
  }
  if (!source) return { kind: 'brut', ...ids(group), reason: 'hors-zone' };
  const count = (per.get(source.strokeId) ?? 0) + 1;
  if (count > MAX_ARROWS_PER_CONTOUR) return { kind: 'brut', ...ids(group), reason: 'en-trop' };
  per.set(source.strokeId, count);

  const dir = quantizeDir(tip.x - tail.x, tip.y - tail.y);
  const [dx, dy] = DIRS[dir];
  // Case de queue : dans la source (si la queue est juste dehors, la case voisine dedans).
  let tx = Math.min(n - 1, Math.max(0, Math.floor(tail.x / Q)));
  let ty = Math.min(n - 1, Math.max(0, Math.floor(tail.y / Q)));
  if (!source.cells[tx + ty * n]) {
    for (const [ex, ey] of DIRS) {
      const x = tx + ex;
      const y = ty + ey;
      if (x >= 0 && y >= 0 && x < n && y < n && source.cells[x + y * n]) {
        tx = x;
        ty = y;
        break;
      }
    }
  }
  const from = { x: (tx + 0.5) * Q, y: (ty + 0.5) * Q };
  // Premier pas hors de la source le long de la direction.
  let kOut = 1;
  while (kOut < 2 * n) {
    const x = tx + dx * kOut;
    const y = ty + dy * kOut;
    if (x < 0 || y < 0 || x >= n || y >= n || !source.cells[x + y * n]) break;
    kOut++;
  }
  // Projection de la pointe sur la direction, en pas de case.
  const kTip = Math.round(((tip.x - from.x) * dx + (tip.y - from.y) * dy) / ((dx * dx + dy * dy) * Q));
  const len = Math.min(8, Math.max(1, kTip - kOut + 1));
  const kEnd = kOut + len - 1;
  const to = { x: from.x + dx * kEnd * Q, y: from.y + dy * kEnd * Q };
  const target = contourAt(tip, contours, n, source.strokeId);
  const diag = dx !== 0 && dy !== 0;
  return {
    kind: 'fleche',
    ...ids(group),
    contour: source.strokeId,
    dir,
    length: len,
    from,
    to,
    relay: target ? target.strokeId : null,
    ink: (diag ? 1.41 * len : len) + 1.3,
  };
}

/** Élément sous un point (appui long = effacer l'élément entier, CONSEIL A21). Renvoie ses traits. */
export function elementAt(view: SheetView, strokes: readonly Stroke[], p: Pt, tolerance: number): number[] | null {
  const n = view.n;
  const byId = new Map(strokes.map((s) => [s.id, s]));
  // Les traits (bruts, glyphes, flèches) d'abord, du plus récent au plus ancien, puis les contours.
  for (let i = view.elements.length - 1; i >= 0; i--) {
    const e = view.elements[i];
    if (e.kind === 'contour') continue;
    const shapes: (readonly P[])[] = e.strokeIds.map((id) => byId.get(id)?.pts ?? []);
    if (e.kind === 'glyphe') shapes.push(...e.clean);
    if (e.kind === 'fleche') shapes.push([e.from, e.to]);
    if (shapes.some((s) => distanceToPolyline(p, s) <= tolerance)) return e.strokeIds;
  }
  const c = cellOf(p, n);
  if (c < 0) return null;
  for (let i = view.elements.length - 1; i >= 0; i--) {
    const e = view.elements[i];
    if (e.kind === 'contour' && e.cells[c]) return e.strokeIds;
  }
  return null;
}

function distanceToPolyline(p: P, pts: readonly P[]): number {
  if (!pts.length) return Infinity;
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
