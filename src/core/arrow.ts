/**
 * Flèches (INTERACTION § 3.4, MAGIE § 1.5).
 *
 * Une flèche est une hampe droite d'au moins une case, avec une pointe à un seul bout : deux
 * barbes courtes, de part et d'autre de la hampe, qui repartent en arrière (15° à 75°). La
 * direction vient de la pointe, jamais du sens du geste : une flèche tracée de la pointe vers
 * la queue est la même flèche. Sans pointe, le trait n'est pas une flèche.
 */
import { dist, simplify, type P } from './geometry';
import { Q } from './grid';

export interface ArrowShape {
  tail: P;
  tip: P;
}

interface Run {
  a: P;
  b: P;
  chord: number;
  len: number;
}

const COS_MERGE = 0.9; // deux segments presque alignés forment une même hampe
const BARB_MIN = 0.15 * Q;
const BARB_MAX = 0.9 * Q;
const BARB_RATIO = 0.45; // une barbe ≤ 45 % de la hampe (sinon c'est un V)
const NEAR = 0.35 * Q;
const COS_BARB_MIN = 0.26; // 75°
const COS_BARB_MAX = 0.97; // 15°

/** Découpe les traits simplifiés en « courses » : suites de segments presque alignés. */
function runs(strokes: readonly (readonly P[])[]): Run[] {
  // Tolérance fixe en fraction de case : proportionnelle à la flèche, elle effaçait les barbes
  // d'une longue flèche (une barbe repliée près de la hampe passait sous le seuil).
  const tol = 0.08 * Q;
  const out: Run[] = [];
  for (const s of strokes) {
    const pts = simplify(s, tol);
    let start = 0;
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      len += dist(pts[i - 1], pts[i]);
      const next = pts[i + 1];
      let straight = false;
      if (next) {
        const ax = pts[i].x - pts[i - 1].x;
        const ay = pts[i].y - pts[i - 1].y;
        const bx = next.x - pts[i].x;
        const by = next.y - pts[i].y;
        const na = Math.sqrt(ax * ax + ay * ay) * Math.sqrt(bx * bx + by * by);
        straight = na > 0 && (ax * bx + ay * by) / na > COS_MERGE;
      }
      if (!straight) {
        out.push({ a: pts[start], b: pts[i], chord: dist(pts[start], pts[i]), len });
        start = i;
        len = 0;
      }
    }
  }
  return out;
}

export function arrowShape(strokes: readonly (readonly P[])[]): ArrowShape | null {
  if (!strokes.length || strokes.length > 3) return null;
  const rs = runs(strokes);
  if (!rs.length) return null;
  let shaft = rs[0];
  for (const r of rs) if (r.chord > shaft.chord) shaft = r;
  if (shaft.chord < Q || shaft.len > 1.25 * shaft.chord) return null;
  const heads = [headAt(shaft.a, shaft.b, shaft, rs), headAt(shaft.b, shaft.a, shaft, rs)];
  if (heads[0] === heads[1]) return null; // pas de pointe, ou deux pointes
  return heads[0] ? { tip: shaft.a, tail: shaft.b } : { tip: shaft.b, tail: shaft.a };
}

/** Y a-t-il une pointe au bout E de la hampe (O étant l'autre bout) ? */
function headAt(e: P, o: P, shaft: Run, rs: readonly Run[]): boolean {
  const ux = (o.x - e.x) / shaft.chord;
  const uy = (o.y - e.y) / shaft.chord;
  let left = false;
  let right = false;
  for (const r of rs) {
    if (r === shaft) continue;
    const maxLen = Math.min(BARB_MAX, BARB_RATIO * shaft.chord);
    const da = dist(r.a, e);
    const db = dist(r.b, e);
    // Le bout ancré à la pointe est le plus proche d'elle (un aller-retour a ses deux bouts près).
    const nearA = da <= db;
    const isBarb = r.chord >= BARB_MIN && r.chord <= maxLen && Math.min(da, db) <= NEAR;
    if (!isBarb) {
      if (r.chord > 0.2 * Q) return false; // un autre morceau : ce n'est pas une flèche simple
      continue;
    }
    const n = nearA ? r.a : r.b;
    const f = nearA ? r.b : r.a;
    const vx = (f.x - n.x) / r.chord;
    const vy = (f.y - n.y) / r.chord;
    const c = ux * vx + uy * vy;
    if (c < COS_BARB_MIN || c > COS_BARB_MAX) return false;
    if (ux * vy - uy * vx > 0) left = true;
    else right = true;
  }
  return left && right;
}

/** Les 8 directions, dans le sens horaire à l'écran à partir de l'est (y vers le bas). */
export const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/** Direction la plus proche du vecteur (indice dans DIRS). */
export function quantizeDir(dx: number, dy: number): number {
  let best = 0;
  let bestDot = -Infinity;
  DIRS.forEach(([x, y], i) => {
    const dot = (dx * x + dy * y) / (x && y ? Math.SQRT2 : 1);
    if (dot > bestDot) {
      bestDot = dot;
      best = i;
    }
  });
  return best;
}
