/**
 * Flèches (INTERACTION § 3.4, MAGIE § 1.5).
 *
 * Une flèche est une hampe droite d'au moins une case, avec une pointe à un seul bout : deux
 * barbes, de part et d'autre de la hampe, qui repartent en arrière (6° à 80°) et restent plus
 * courtes que la hampe (les vraies mains font de grandes pointes : jusqu'à 60 % de la hampe). La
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
const NEAR = 0.35 * Q;
/** La pointe se tient dans les 75 % de la hampe les plus proches de E, à moins de 95 % de E (un V aux bras égaux est refusé). */
const HEAD_DEPTH = 0.75;
const HEAD_REACH = 0.95;
const MAX_INK_RATIO = 3.5;
const COS_BARB_MIN = 0.17; // 80°
const COS_BARB_MAX = 0.995; // 6°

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
  // Encre totale : une flèche, pointe comprise, dépasse rarement 3,3 hampes ; une rature de
  // quatre allers-retours ou plus en fait au moins 4.
  let ink = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) ink += dist(s[i - 1], s[i]);
  if (ink > MAX_INK_RATIO * shaft.chord) return null;
  const pts = strokes.flat();
  const heads = [headAt(shaft.a, shaft.b, shaft.chord, pts), headAt(shaft.b, shaft.a, shaft.chord, pts)];
  if (heads[0] === heads[1]) return null; // pas de pointe, ou deux pointes
  return heads[0] ? { tip: shaft.a, tail: shaft.b } : { tip: shaft.b, tail: shaft.a };
}

/**
 * Y a-t-il une pointe au bout E de la hampe (O étant l'autre bout) ?
 *
 * On regarde toute l'encre qui s'écarte de la hampe, quelle que soit la façon dont elle a été
 * tracée (barbes droites ou courbes, aller-retour, traits séparés). C'est une pointe si :
 *  - toute cette encre se tient près de E, en arrière de la pointe (≤ 75 % de la hampe) ;
 *  - il y en a des deux côtés de la hampe, accrochée à E, avec un écart latéral visible ;
 *  - de chaque côté, la barbe repart en arrière avec un angle de 6° à 80°.
 * Une croix (barre au milieu), un V (bras aussi long que la hampe), une double barre (un seul côté)
 * ou un crochet (un seul côté) n'en sont pas.
 */
function headAt(e: P, o: P, chord: number, pts: readonly P[]): boolean {
  const ux = (o.x - e.x) / chord;
  const uy = (o.y - e.y) / chord;
  const offTol = Math.max(0.12 * Q, 0.025 * chord);
  const attach = Math.max(NEAR, 0.25 * chord);
  const side = [
    { n: 0, near: Infinity, far: 0, fx: 0, fy: 0, spread: 0 },
    { n: 0, near: Infinity, far: 0, fx: 0, fy: 0, spread: 0 },
  ];
  for (const p of pts) {
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const along = dx * ux + dy * uy; // vers la queue
    const lat = ux * dy - uy * dx; // côté
    // Sur la hampe (entre ses bouts, à moins de offTol) : ce n'est pas de la pointe.
    if (Math.abs(lat) <= offTol && along >= -offTol && along <= chord + offTol) continue;
    // Un petit crochet au départ de la queue (le doigt qui se pose) ne compte pas.
    if (dist(p, o) <= NEAR) continue;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (along > HEAD_DEPTH * chord || along < -0.35 * chord || d > HEAD_REACH * chord) return false;
    const sd = side[lat > 0 ? 0 : 1];
    sd.n++;
    sd.near = Math.min(sd.near, d);
    sd.spread = Math.max(sd.spread, Math.abs(lat));
    if (d > sd.far) {
      sd.far = d;
      sd.fx = dx / d;
      sd.fy = dy / d;
    }
  }
  const minSpread = 1.2 * offTol;
  return side.every((sd) => {
    if (!sd.n || sd.near > attach || sd.spread < minSpread) return false;
    const c = sd.fx * ux + sd.fy * uy;
    return c >= COS_BARB_MIN && c <= COS_BARB_MAX;
  });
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
