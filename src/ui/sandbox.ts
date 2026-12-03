// Vue canvas d'un essai : la grille, le mage, la visée et les effets.

import type { Run } from '../game/run';
import type { Zone } from '../sim/world';
import { RANGE, type CastResult, type Cell } from '../sim/cast';
import { FUEL, H, W } from '../sim/world';
import { M, MAT_INFO, type Mat } from '../sim/materials';
import { h } from './dom';

const S = 8;

function hash(x: number, y: number): number {
  let n = x * 374761393 + y * 668265263;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

interface Flash {
  cells: Cell[];
  ttl: number;
}

export interface SandboxOptions {
  actor: 'eleve' | 'professeur';
  zones?: { zone: Zone; label: string }[];
  /** Le joueur peut-il viser en cliquant ? */
  interactive: boolean;
}

export class SandboxView {
  readonly el: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly off: HTMLCanvasElement;
  private readonly offCtx: CanvasRenderingContext2D;
  private readonly img: ImageData;
  private flashes: Flash[] = [];
  private raf = 0;
  private last = 0;
  private acc = 0;
  private frame = 0;
  target: Cell;
  /** Appelé après chaque pas de simulation. */
  onStep?: () => void;
  paused = false;

  constructor(public run: Run, private opts: SandboxOptions) {
    this.canvas = h('canvas', { class: 'sandbox', width: W * S, height: H * S });
    this.el = h('div', { class: 'sandbox-wrap' }, this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.off = h('canvas', { width: W, height: H });
    this.offCtx = this.off.getContext('2d')!;
    this.img = this.offCtx.createImageData(W, H);
    this.target = this.defaultTarget();
    if (opts.interactive) {
      this.canvas.classList.add('interactive');
      this.canvas.addEventListener('pointerdown', (e) => {
        const r = this.canvas.getBoundingClientRect();
        const x = Math.floor(((e.clientX - r.left) / r.width) * W);
        const y = Math.floor(((e.clientY - r.top) / r.height) * H);
        this.target = [Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y))];
      });
    }
  }

  defaultTarget(): Cell {
    const c = this.run.scene.caster;
    return [Math.min(W - 1, c.x + 8), c.y - 4];
  }

  setRun(run: Run): void {
    this.run = run;
    this.flashes = [];
  }

  flash(r: CastResult): void {
    if (r.highlight.length) this.flashes.push({ cells: r.highlight, ttl: 50 });
  }

  start(): void {
    const loop = (t: number) => {
      if (!this.canvas.isConnected && this.frame > 2) return this.stop();
      const dt = this.last ? Math.min(100, t - this.last) : 16;
      this.last = t;
      if (!this.paused) {
        this.acc += dt;
        let n = 0;
        while (this.acc >= 1000 / 60 && n < 4) {
          this.run.step();
          this.onStep?.();
          this.acc -= 1000 / 60;
          n++;
        }
        if (n === 4) this.acc = 0;
      }
      while (this.run.pending.length) this.flash(this.run.pending.shift()!);
      this.draw();
      this.frame++;
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }

  private draw(): void {
    const w = this.run.world;
    const d = this.img.data;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const m = w.mat[i] as Mat;
        const info = MAT_INFO[m];
        let [r, g, b] = info.color;
        let k = (hash(x, y) - 0.5) * info.grain;
        if (m === M.FEU) {
          const a = w.aux[i]!;
          const life = a >= FUEL ? a - FUEL : a;
          k = (Math.random() - 0.3) * info.grain;
          g = Math.max(40, Math.min(220, 60 + life * 3));
        } else if (m === M.TORCHE_ALLUMEE || m === M.BRASIER) {
          k = (Math.random() - 0.5) * info.grain;
        } else if (m === M.EAU) {
          k += Math.sin((this.frame + x * 3) / 12 + y) * 6;
        } else if (m === M.AIR) {
          // Léger dégradé de fond.
          k = -y * 0.15;
        }
        d[i * 4] = r + k;
        d[i * 4 + 1] = g + k;
        d[i * 4 + 2] = b + k;
        d[i * 4 + 3] = 255;
      }
    }
    this.offCtx.putImageData(this.img, 0, 0);
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.off, 0, 0, W * S, H * S);

    // Lueurs des torches et brasiers.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const m = w.mat[y * W + x];
        if (m === M.TORCHE_ALLUMEE) this.glow(x, y, 26, 'rgba(255,190,80,0.35)');
      }
    ctx.restore();

    for (const z of this.opts.zones ?? []) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(242,196,90,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(z.zone.x0 * S, z.zone.y0 * S, (z.zone.x1 - z.zone.x0 + 1) * S, (z.zone.y1 - z.zone.y0 + 1) * S);
      ctx.fillStyle = 'rgba(242,196,90,0.85)';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(z.label, z.zone.x0 * S + 3, z.zone.y0 * S - 5);
      ctx.restore();
    }

    const c = this.run.scene.caster;
    // Portée.
    ctx.save();
    ctx.setLineDash([3, 7]);
    ctx.strokeStyle = 'rgba(180,170,255,0.25)';
    ctx.beginPath();
    ctx.arc((c.x + 0.5) * S, (c.y + 0.5) * S, RANGE * S, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    this.drawMage(c.x, c.y);

    for (const p of w.projectiles) this.glow(p.x, p.y, 14, 'rgba(255,230,160,0.9)');

    for (const f of this.flashes) {
      ctx.fillStyle = `rgba(242,196,90,${(f.ttl / 50) * 0.55})`;
      for (const [x, y] of f.cells) ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4);
      f.ttl--;
    }
    this.flashes = this.flashes.filter((f) => f.ttl > 0);

    // Visée.
    const [tx, ty] = this.target;
    const cx = (tx + 0.5) * S;
    const cy = (ty + 0.5) * S;
    ctx.save();
    ctx.strokeStyle = this.opts.actor === 'professeur' ? '#d9a8ff' : '#f2c45a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 7 + Math.sin(this.frame / 10), 0, Math.PI * 2);
    ctx.moveTo(cx - 13, cy);
    ctx.lineTo(cx - 4, cy);
    ctx.moveTo(cx + 4, cy);
    ctx.lineTo(cx + 13, cy);
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx, cy - 4);
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx, cy + 13);
    ctx.stroke();
    ctx.restore();
  }

  private glow(x: number, y: number, radius: number, color: string): void {
    const ctx = this.ctx;
    const gx = (x + 0.5) * S;
    const gy = (y + 0.5) * S;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - radius, gy - radius, radius * 2, radius * 2);
  }

  private drawMage(x: number, y: number): void {
    const ctx = this.ctx;
    const prof = this.opts.actor === 'professeur';
    const robe = prof ? '#7a4fb8' : '#3f6fd1';
    const px = (x + 0.5) * S;
    const foot = (y + 1) * S;
    ctx.save();
    // Robe.
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(px - 9, foot);
    ctx.lineTo(px + 9, foot);
    ctx.lineTo(px + 4, foot - 22);
    ctx.lineTo(px - 4, foot - 22);
    ctx.closePath();
    ctx.fill();
    // Tête.
    ctx.fillStyle = '#f1d3b3';
    ctx.beginPath();
    ctx.arc(px, foot - 26, 5, 0, Math.PI * 2);
    ctx.fill();
    // Chapeau.
    ctx.fillStyle = prof ? '#5b3690' : '#2c4f9c';
    ctx.beginPath();
    ctx.moveTo(px - 10, foot - 29);
    ctx.lineTo(px + 10, foot - 29);
    ctx.lineTo(px + (prof ? 6 : 3), foot - 48);
    ctx.closePath();
    ctx.fill();
    // Bâton.
    ctx.strokeStyle = '#a77b4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 11, foot);
    ctx.lineTo(px + 11, foot - 30);
    ctx.stroke();
    this.glow(x + 11 / S, y + 1 - 31 / S, 9, prof ? 'rgba(217,168,255,0.9)' : 'rgba(242,196,90,0.9)');
    ctx.restore();
  }
}
