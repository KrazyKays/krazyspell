/**
 * Lissage et quantification d'un trait (PROTOTYPE § 3.1, § 4).
 *
 * Filtre « One Euro » (Casiez et al., 2012) écrit en arithmétique seule : il atténue le
 * tremblement au repos sans retarder les gestes rapides. Le résultat est ensuite quantifié
 * en entiers (unités de feuille) : le trait stocké est la vérité rejouable.
 */
import type { Pt } from './grid';

export interface OneEuroParams {
  /** Fréquence de coupure au repos (Hz). Plus bas = plus lisse. */
  minCutoff: number;
  /** Gain de vitesse : plus haut = moins de retard sur les gestes rapides. */
  beta: number;
  /** Coupure du filtre de la dérivée (Hz). */
  dCutoff: number;
}

export const DEFAULT_ONE_EURO: OneEuroParams = { minCutoff: 1.2, beta: 0.02, dCutoff: 1.0 };

const TWO_PI = 6.283185307179586;

function alpha(cutoff: number, dt: number): number {
  const tau = 1 / (TWO_PI * cutoff);
  return 1 / (1 + tau / dt);
}

/** Filtre One Euro sur une coordonnée. `dt` en secondes. */
class OneEuro1D {
  private x: number | null = null;
  private dx = 0;
  constructor(private readonly p: OneEuroParams) {}
  filter(value: number, dt: number): number {
    if (this.x === null) {
      this.x = value;
      return value;
    }
    const safeDt = dt > 0 ? dt : 1 / 120;
    const rawDx = (value - this.x) / safeDt;
    const ad = alpha(this.p.dCutoff, safeDt);
    this.dx = ad * rawDx + (1 - ad) * this.dx;
    const speed = this.dx < 0 ? -this.dx : this.dx;
    const a = alpha(this.p.minCutoff + this.p.beta * speed, safeDt);
    this.x = a * value + (1 - a) * this.x;
    return this.x;
  }
}

/** Échantillon brut d'un pointeur : position en unités (flottantes), temps en ms. */
export interface RawSample {
  x: number;
  y: number;
  t: number;
}

/**
 * Lisse puis quantifie un trait. Pur et déterministe : mêmes échantillons → même trait.
 * Les points consécutifs identiques après quantification sont fusionnés.
 */
export function smoothAndQuantize(samples: readonly RawSample[], params: OneEuroParams = DEFAULT_ONE_EURO): Pt[] {
  const fx = new OneEuro1D(params);
  const fy = new OneEuro1D(params);
  const out: Pt[] = [];
  let prevT = samples.length ? samples[0].t : 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const dt = (s.t - prevT) / 1000;
    prevT = s.t;
    // Le premier et le dernier point ne sont pas lissés : un contour doit pouvoir se fermer là où le doigt s'est levé.
    const last = i === samples.length - 1;
    const x = last ? s.x : fx.filter(s.x, dt);
    const y = last ? s.y : fy.filter(s.y, dt);
    const p = { x: Math.round(x), y: Math.round(y) };
    const q = out[out.length - 1];
    if (!q || q.x !== p.x || q.y !== p.y) out.push(p);
  }
  return out;
}

/** Longueur d'une polyligne, en unités. */
export function pathLength(pts: readonly Pt[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    len += Math.sqrt(dx * dx + dy * dy);
  }
  return len;
}
