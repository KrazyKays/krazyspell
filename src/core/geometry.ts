/**
 * Outils géométriques du moteur : boîtes, longueurs, simplification, croisements.
 * Arithmétique et racine carrée seulement (CONSEIL A18).
 */

export interface P {
  x: number;
  y: number;
}

export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function boxOf(strokes: readonly (readonly P[])[]): Box {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const s of strokes)
    for (const p of s) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  return { minX, minY, maxX, maxY };
}

export const boxW = (b: Box) => b.maxX - b.minX;
export const boxH = (b: Box) => b.maxY - b.minY;
export const boxDiag = (b: Box) => Math.sqrt(boxW(b) ** 2 + boxH(b) ** 2);

/** Les deux boîtes se recouvrent-elles, la seconde dilatée de `margin` de chaque côté ? */
export function boxesTouch(a: Box, b: Box, margin: number): boolean {
  return a.minX <= b.maxX + margin && a.maxX >= b.minX - margin && a.minY <= b.maxY + margin && a.maxY >= b.minY - margin;
}

export function dist(a: P, b: P): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function length(pts: readonly P[]): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]);
  return l;
}

/** Simplification de Douglas–Peucker (itérative). Garde les extrémités. */
export function simplify(pts: readonly P[], tolerance: number): P[] {
  if (pts.length < 3) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  const tol2 = tolerance * tolerance;
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let best = -1;
    let bestD = tol2;
    for (let i = a + 1; i < b; i++) {
      const d = segDist2(pts[i], pts[a], pts[b]);
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

/** Carré de la distance d'un point à un segment. */
export function segDist2(p: P, a: P, b: P): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const l2 = abx * abx + aby * aby;
  let t = l2 === 0 ? 0 : ((p.x - a.x) * abx + (p.y - a.y) * aby) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = a.x + t * abx - p.x;
  const dy = a.y + t * aby - p.y;
  return dx * dx + dy * dy;
}

function cross(ax: number, ay: number, bx: number, by: number): number {
  return ax * by - ay * bx;
}

/** Les segments [a,b] et [c,d] se coupent-ils strictement (hors extrémités) ? */
export function segmentsCross(a: P, b: P, c: P, d: P): boolean {
  const d1 = cross(b.x - a.x, b.y - a.y, c.x - a.x, c.y - a.y);
  const d2 = cross(b.x - a.x, b.y - a.y, d.x - a.x, d.y - a.y);
  const d3 = cross(d.x - c.x, d.y - c.y, a.x - c.x, a.y - c.y);
  const d4 = cross(d.x - c.x, d.y - c.y, b.x - c.x, b.y - c.y);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/**
 * Nombre de croisements entre les traits (et de chaque trait avec lui-même), sur les traits
 * simplifiés : deux segments voisins d'un même trait ne comptent pas.
 */
export function crossings(strokes: readonly (readonly P[])[]): number {
  const segs: { a: P; b: P; s: number; i: number }[] = [];
  strokes.forEach((st, s) => {
    for (let i = 1; i < st.length; i++) segs.push({ a: st[i - 1], b: st[i], s, i });
  });
  let n = 0;
  for (let i = 0; i < segs.length; i++)
    for (let j = i + 1; j < segs.length; j++) {
      const u = segs[i];
      const v = segs[j];
      if (u.s === v.s && Math.abs(u.i - v.i) < 2) continue;
      if (segmentsCross(u.a, u.b, v.a, v.b)) n++;
    }
  return n;
}
