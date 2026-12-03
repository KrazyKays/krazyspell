/**
 * Tracés synthétiques pour les tests : un gabarit déformé comme le ferait une main
 * (rotation, taille, étirement, ondulation lente, tremblement, ordre et sens des traits).
 * Aide de test seulement : elle peut employer Math.sin, le moteur non.
 */
import type { P } from '../../src/core/geometry';

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SynthOptions {
  /** Taille du plus grand côté, en unités de feuille (64 = une case). */
  size: number;
  /** Rotation en degrés. */
  angle: number;
  /** Amplitude de l'ondulation et du tremblement, en fraction de la taille. */
  wobble: number;
  jitter: number;
  /** Mélanger l'ordre et inverser le sens de certains traits. */
  shuffle: boolean;
  cx: number;
  cy: number;
}

export function synth(strokes: readonly (readonly P[])[], r: () => number, o: Partial<SynthOptions> = {}): P[][] {
  const opt: SynthOptions = { size: 96, angle: 0, wobble: 0.03, jitter: 0.008, shuffle: true, cx: 288, cy: 288, ...o };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) for (const p of s) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  const sx = 1 + (r() - 0.5) * 0.25, sy = 1 + (r() - 0.5) * 0.25;
  const a = (opt.angle * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  const ph1 = r() * 6.28, ph2 = r() * 6.28, f1 = 1 + r() * 2, f2 = 1 + r() * 2;
  let out = strokes.map((s) => {
    // Densifie (un point toutes les 2 % de la taille), puis déforme.
    const dense: P[] = [];
    for (let i = 0; i < s.length; i++) {
      if (i === 0) { dense.push(s[0]); continue; }
      const p = s[i - 1], q = s[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / (span * 0.02)));
      for (let k = 1; k <= steps; k++) dense.push({ x: p.x + ((q.x - p.x) * k) / steps, y: p.y + ((q.y - p.y) * k) / steps });
    }
    return dense.map((p) => {
      const nx = ((p.x - mx) / span) * sx, ny = ((p.y - my) / span) * sy;
      const wx = nx + opt.wobble * Math.sin(ny * 6.28 * f1 + ph1) + opt.jitter * (r() * 2 - 1);
      const wy = ny + opt.wobble * Math.sin(nx * 6.28 * f2 + ph2) + opt.jitter * (r() * 2 - 1);
      return { x: Math.round(opt.cx + opt.size * (wx * co - wy * si)), y: Math.round(opt.cy + opt.size * (wx * si + wy * co)) };
    });
  });
  if (opt.shuffle) {
    out = out.map((s) => (r() < 0.5 ? s.reverse() : s));
    if (out.length > 1 && r() < 0.5) out.reverse();
  }
  return out;
}
