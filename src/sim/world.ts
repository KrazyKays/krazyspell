// La grille du bac à sable et ses règles locales (automate cellulaire).

import { M, MAT_INFO, type Mat } from './materials';

export const W = 100;
export const H = 60;
/** Marqueur dans aux : feu nourri par un combustible. */
export const FUEL = 1000;

export interface Projectile {
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** Distance restante avant d'éclater (en cases). */
  remaining: number;
  /** Appelé quand le projectile touche quelque chose (ou sort de la grille). */
  onImpact: (x: number, y: number) => void;
  done: boolean;
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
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

export class World {
  readonly mat = new Uint8Array(W * H);
  /** Donnée auxiliaire par case : durée de vie (feu, nuage), réserve (source), froid (glace). */
  readonly aux = new Int16Array(W * H);
  private readonly stamp = new Uint32Array(W * H);
  tick = 0;
  projectiles: Projectile[] = [];
  readonly random: () => number;

  constructor(seed = 1) {
    this.random = rng(seed);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < W && y < H;
  }
  get(x: number, y: number): Mat {
    return this.inside(x, y) ? (this.mat[y * W + x] as Mat) : M.SOCLE;
  }
  set(x: number, y: number, m: Mat, aux = 0): void {
    if (!this.inside(x, y)) return;
    const i = y * W + x;
    this.mat[i] = m;
    this.aux[i] = aux;
    this.stamp[i] = this.tick + 1;
  }
  getAux(x: number, y: number): number {
    return this.inside(x, y) ? this.aux[y * W + x]! : 0;
  }
  setAux(x: number, y: number, v: number): void {
    if (this.inside(x, y)) this.aux[y * W + x] = v;
  }

  fillRect(x0: number, y0: number, x1: number, y1: number, m: Mat, aux = 0): void {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, m, aux);
  }

  count(m: Mat, zone?: Zone): number {
    let n = 0;
    const z = zone ?? { x0: 0, y0: 0, x1: W - 1, y1: H - 1 };
    for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) if (this.get(x, y) === m) n++;
    return n;
  }

  /** Nouvelle vie de feu (en ticks). */
  fireLife(): number {
    return 30 + Math.floor(this.random() * 30);
  }

  private swap(x: number, y: number, x2: number, y2: number): void {
    const i = y * W + x;
    const j = y2 * W + x2;
    const m = this.mat[i]!;
    const a = this.aux[i]!;
    this.mat[i] = this.mat[j]!;
    this.aux[i] = this.aux[j]!;
    this.mat[j] = m;
    this.aux[j] = a;
    this.stamp[i] = this.tick + 1;
    this.stamp[j] = this.tick + 1;
  }

  private isEmpty(x: number, y: number): boolean {
    const m = this.get(x, y);
    return m === M.AIR;
  }
  /** Une matière qui tombe peut traverser l'air, l'eau, le nuage et le feu. */
  private canSinkInto(x: number, y: number, heavy: boolean): boolean {
    const m = this.get(x, y);
    if (m === M.AIR || m === M.NUAGE || m === M.FEU) return true;
    return heavy && m === M.EAU;
  }

  step(): void {
    const leftFirst = (this.tick & 1) === 0;
    for (let y = H - 1; y >= 0; y--) {
      for (let k = 0; k < W; k++) {
        const x = leftFirst ? k : W - 1 - k;
        const i = y * W + x;
        if (this.stamp[i]! > this.tick) continue;
        this.update(x, y, this.mat[i] as Mat);
      }
    }
    this.stepProjectiles();
    this.tick++;
  }

  private neighbors4(x: number, y: number): [number, number][] {
    return [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]];
  }

  private update(x: number, y: number, m: Mat): void {
    const r = this.random;
    switch (m) {
      case M.SABLE:
      case M.CENDRE: {
        const heavy = true;
        if (this.canSinkInto(x, y + 1, heavy)) return this.swap(x, y, x, y + 1);
        const d = r() < 0.5 ? -1 : 1;
        if (this.canSinkInto(x + d, y + 1, heavy) && this.canSinkInto(x + d, y, heavy)) return this.swap(x, y, x + d, y + 1);
        if (this.canSinkInto(x - d, y + 1, heavy) && this.canSinkInto(x - d, y, heavy)) return this.swap(x, y, x - d, y + 1);
        return;
      }
      case M.EAU: {
        if (this.canSinkInto(x, y + 1, false)) return this.swap(x, y, x, y + 1);
        const d = r() < 0.5 ? -1 : 1;
        if (this.isEmpty(x + d, y + 1)) return this.swap(x, y, x + d, y + 1);
        if (this.isEmpty(x - d, y + 1)) return this.swap(x, y, x - d, y + 1);
        if (this.isEmpty(x + d, y)) return this.swap(x, y, x + d, y);
        if (this.isEmpty(x - d, y)) return this.swap(x, y, x - d, y);
        return;
      }
      case M.FEU:
        return this.updateFire(x, y);
      case M.NUAGE: {
        const life = this.getAux(x, y) - 1;
        if (life <= 0) {
          // Le nuage se condense : une goutte de pluie, ou rien.
          this.set(x, y, r() < 0.45 ? M.EAU : M.AIR);
          return;
        }
        this.setAux(x, y, life);
        const roll = r();
        const tx = roll < 0.15 ? x - 1 : roll < 0.3 ? x + 1 : x;
        const ty = r() < 0.1 ? y - 1 : y;
        if ((tx !== x || ty !== y) && this.isEmpty(tx, ty)) this.swap(x, y, tx, ty);
        return;
      }
      case M.GLACE: {
        // Le froid se propage dans l'eau voisine, pendant quelques générations.
        const cold = this.getAux(x, y);
        for (const [nx, ny] of this.neighbors4(x, y)) {
          const n = this.get(nx, ny);
          if (n === M.FEU && r() < 0.08) {
            this.set(x, y, M.EAU);
            return;
          }
          if (cold > 0 && n === M.EAU && r() < 0.12) this.set(nx, ny, M.GLACE, cold - 1);
        }
        return;
      }
      case M.LUMIERE: {
        const life = this.getAux(x, y) - 1;
        if (life <= 0) return this.set(x, y, M.AIR);
        this.setAux(x, y, life);
        return;
      }
      case M.OMBRE: {
        // L'ombre étouffe ce qui brille ou brûle à son contact.
        const life = this.getAux(x, y) - 1;
        if (life <= 0) return this.set(x, y, M.AIR);
        this.setAux(x, y, life);
        for (const [nx, ny] of this.neighbors4(x, y)) {
          const n = this.get(nx, ny);
          if (n === M.FEU || n === M.LUMIERE) this.set(nx, ny, M.AIR);
          else if (n === M.TORCHE_ALLUMEE) this.set(nx, ny, M.TORCHE);
          else if (n === M.BRASIER && r() < 0.05) this.set(nx, ny, M.CHARBON);
        }
        if (r() < 0.05) {
          const d = r() < 0.5 ? -1 : 1;
          if (this.isEmpty(x + d, y)) this.swap(x, y, x + d, y);
        }
        return;
      }
      case M.PLANTE: {
        if (r() > 0.02) return;
        // Une plante « boit » la lumière qui la touche : elle pousse à sa place.
        for (const [nx, ny] of this.neighbors4(x, y)) {
          if (this.get(nx, ny) !== M.LUMIERE) continue;
          this.set(nx, ny, M.PLANTE);
          return;
        }
        // Une plante qui touche l'eau la boit et pousse.
        for (const [nx, ny] of this.neighbors4(x, y)) {
          if (this.get(nx, ny) !== M.EAU) continue;
          this.set(nx, ny, M.AIR);
          const grow: [number, number][] = [[x, y - 1], [x - 1, y - 1], [x + 1, y - 1]];
          const [gx, gy] = grow[Math.floor(r() * grow.length)]!;
          if (this.isEmpty(gx, gy)) this.set(gx, gy, M.PLANTE);
          return;
        }
        return;
      }
      case M.TORCHE_ALLUMEE: {
        for (const [nx, ny] of this.neighbors4(x, y)) {
          if (this.get(nx, ny) === M.EAU) {
            this.set(nx, ny, M.NUAGE, 60);
            this.set(x, y, M.TORCHE);
            return;
          }
        }
        return;
      }
      case M.TORCHE: {
        for (const [nx, ny] of this.neighbors4(x, y)) {
          if (this.get(nx, ny) === M.FEU) {
            this.set(x, y, M.TORCHE_ALLUMEE);
            return;
          }
        }
        return;
      }
      case M.BRASIER: {
        for (const [nx, ny] of this.neighbors4(x, y)) {
          if (this.get(nx, ny) === M.EAU && r() < 0.25) {
            this.set(nx, ny, M.NUAGE, 60);
            this.set(x, y, M.CHARBON);
            return;
          }
        }
        if (r() < 0.35 && this.isEmpty(x, y - 1)) this.set(x, y - 1, M.FEU, 12 + Math.floor(r() * 12));
        return;
      }
      case M.SOURCE: {
        const left = this.getAux(x, y);
        if (left <= 0) return;
        if (r() < 0.8 && this.isEmpty(x, y + 1)) {
          this.set(x, y + 1, M.EAU);
          this.setAux(x, y, left - 1);
        }
        return;
      }
      default:
        return;
    }
  }

  private updateFire(x: number, y: number): void {
    const r = this.random;
    const a = this.getAux(x, y);
    // aux >= FUEL : le feu brûle un combustible et laissera de la cendre.
    const fuel = a >= FUEL;
    const life = (fuel ? a - FUEL : a) - 1;
    for (const [nx, ny] of this.neighbors4(x, y)) {
      const n = this.get(nx, ny);
      if (n === M.EAU) {
        // L'eau éteint le feu et part en vapeur.
        this.set(nx, ny, M.NUAGE, 50);
        this.set(x, y, M.AIR);
        return;
      }
      if (MAT_INFO[n as Mat].flammable && r() < 0.06) {
        this.set(nx, ny, M.FEU, FUEL + this.fireLife() + 30);
      }
    }
    if (life <= 0) {
      this.set(x, y, fuel ? M.CENDRE : M.AIR);
      return;
    }
    this.setAux(x, y, fuel ? life + FUEL : life);
    if (!fuel && r() < 0.3 && this.isEmpty(x, y - 1)) this.swap(x, y, x, y - 1);
  }

  private stepProjectiles(): void {
    for (const p of this.projectiles) {
      if (p.done) continue;
      for (let s = 0; s < 2 && !p.done; s++) {
        const nx = p.x + p.dx;
        const ny = p.y + p.dy;
        const cx = Math.round(nx);
        const cy = Math.round(ny);
        if (p.remaining <= 0) {
          p.done = true;
          p.onImpact(Math.round(p.x), Math.round(p.y));
        } else if (!this.inside(cx, cy) || MAT_INFO[this.get(cx, cy)].solid || this.get(cx, cy) === M.EAU) {
          p.done = true;
          p.onImpact(Math.round(p.x), Math.round(p.y));
        } else {
          p.x = nx;
          p.y = ny;
          p.remaining--;
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.done);
  }
}

export interface Zone {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
