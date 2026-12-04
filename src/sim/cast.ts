// Application d'un sort analysé à la grille.

import type { EssenceId, FormeId } from '../lang/lexicon';
import type { Spell } from '../lang/spell';
import { isProtected, M, type Mat } from './materials';
import { W, H, World } from './world';

export interface Caster {
  /** Case des pieds du mage. */
  x: number;
  y: number;
}

/** Portée des sorts qui agissent à distance sans projectile. */
export const RANGE = 16;

export type Cell = [number, number];

export interface CastResult {
  /** Contour de la zone touchée (pour un retour visuel). */
  highlight: Cell[];
  /** Centre réel de l'effet. */
  center?: Cell;
  notes: string[];
  tooFar: boolean;
}

export const ESSENCE_MAT: Record<EssenceId, Mat> = {
  feu: M.FEU,
  glace: M.GLACE,
  eau: M.EAU,
  sable: M.SABLE,
  pierre: M.PIERRE,
  nuage: M.NUAGE,
  vie: M.PLANTE,
  cendre: M.CENDRE,
  lumiere: M.LUMIERE,
  ombre: M.OMBRE,
};

const RADIUS = [3, 5, 7];

export function shapeCells(forme: FormeId | undefined, magnitude: number, cx: number, cy: number): Cell[] {
  const r = RADIUS[Math.min(Math.max(magnitude, 1), 3) - 1]!;
  const out: Cell[] = [];
  const push = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < W && y < H) out.push([x, y]);
  };
  switch (forme) {
    case undefined:
      // Sans forme, la magie ne couvre qu'un point.
      push(cx, cy);
      if (magnitude > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push(cx + dx!, cy + dy!);
      break;
    case 'boule':
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) push(cx + x, cy + y);
      break;
    case 'anneau': {
      const R = r + 1;
      for (let y = -R; y <= R; y++)
        for (let x = -R; x <= R; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d <= R + 0.5 && d >= R - 0.7) push(cx + x, cy + y);
        }
      break;
    }
    case 'mur': {
      const half = Math.floor((magnitude - 1) / 2);
      for (let y = -r; y <= r; y++) for (let w = 0; w < magnitude; w++) push(cx - half + w, cy + y);
      break;
    }
    case 'sol': {
      const len = 2 * r;
      const half = Math.floor((magnitude - 1) / 2);
      for (let x = -len; x <= len; x++) for (let h = 0; h < magnitude; h++) push(cx + x, cy - half + h);
      break;
    }
  }
  return out;
}

function auxFor(world: World, m: Mat): number {
  switch (m) {
    case M.FEU: return world.fireLife();
    case M.NUAGE: return 90 + Math.floor(world.random() * 90);
    case M.GLACE: return 10;
    case M.LUMIERE: return 500 + Math.floor(world.random() * 200);
    case M.OMBRE: return 300 + Math.floor(world.random() * 150);
    default: return 0;
  }
}

/** Matières reconnues comme « de cette essence » par détruire / attirer / transformer. */
function belongs(m: Mat, e: EssenceId): boolean {
  if (m === ESSENCE_MAT[e]) return true;
  if (e === 'feu') return m === M.TORCHE_ALLUMEE || m === M.BRASIER;
  return false;
}

export function create(world: World, e: EssenceId, cells: Cell[]): void {
  const m = ESSENCE_MAT[e];
  for (const [x, y] of cells) {
    const here = world.get(x, y);
    if (here === M.AIR || (here === M.NUAGE && m !== M.NUAGE) || (here === M.FEU && m !== M.FEU)) {
      world.set(x, y, m, auxFor(world, m));
    } else if (m === M.FEU && here === M.EAU) {
      world.set(x, y, M.NUAGE, 50);
    } else if (m === M.GLACE && here === M.EAU) {
      world.set(x, y, M.GLACE, 10);
    }
  }
}

function destroy(world: World, e: EssenceId, cells: Cell[]): void {
  for (const [x, y] of cells) {
    const here = world.get(x, y);
    if (!belongs(here, e)) continue;
    if (here === M.TORCHE_ALLUMEE) world.set(x, y, M.TORCHE);
    else if (here === M.BRASIER) world.set(x, y, M.CHARBON);
    else world.set(x, y, M.AIR);
  }
}

function transform(world: World, from: EssenceId, to: EssenceId, cells: Cell[]): void {
  const m = ESSENCE_MAT[to];
  for (const [x, y] of cells) {
    const here = world.get(x, y);
    if (isProtected(here) || !belongs(here, from)) continue;
    if (here === M.TORCHE_ALLUMEE) continue;
    world.set(x, y, m, auxFor(world, m));
  }
}

function attract(world: World, e: EssenceId, cells: Cell[], caster: Caster, magnitude: number): void {
  const targets = cells
    .filter(([x, y]) => world.get(x, y) === ESSENCE_MAT[e])
    .sort((a, b) => dist2(a, caster) - dist2(b, caster));
  const steps = 4 + 3 * magnitude;
  for (const [sx, sy] of targets) {
    let x = sx;
    let y = sy;
    const m = world.get(x, y);
    const aux = world.getAux(x, y);
    for (let s = 0; s < steps; s++) {
      const dx = Math.sign(caster.x - x);
      const dy = Math.sign(caster.y - 1 - y);
      if (dx === 0 && dy === 0) break;
      const opts: Cell[] = [[x + dx, y + dy], [x + dx, y], [x, y + dy]];
      const next = opts.find(([nx, ny]) => (nx !== x || ny !== y) && world.get(nx, ny) === M.AIR);
      if (!next) break;
      world.set(x, y, M.AIR);
      [x, y] = next;
      world.set(x, y, m, aux);
    }
  }
}

function dist2([x, y]: Cell, c: Caster): number {
  return (x - c.x) ** 2 + (y - c.y) ** 2;
}

function outline(cells: Cell[]): Cell[] {
  const set = new Set(cells.map(([x, y]) => y * W + x));
  return cells.filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !set.has((y + dy!) * W + x + dx!)));
}

/**
 * Lance un sort. `onLater` est appelé quand un effet différé (projectile) se produit,
 * pour que l'interface puisse afficher son contour.
 */
export function cast(world: World, spell: Spell, caster: Caster, target: Cell, onLater?: (r: CastResult) => void): CastResult {
  const result: CastResult = { highlight: [], notes: [], tooFar: false };
  const feet: Cell = [caster.x, caster.y - 1];

  for (const e of spell.leak) create(world, e, shapeCells(undefined, 2, feet[0], feet[1]));

  if (spell.unstable) {
    const e = spell.essence ?? spell.leak[0];
    if (e) {
      const cells = shapeCells('boule', 2, caster.x, caster.y - 3);
      create(world, e, cells);
      result.highlight = outline(cells);
      result.center = [caster.x, caster.y - 3];
    }
    return result;
  }
  if (spell.fizzle || !spell.verb || !spell.essence) return result;

  let center: Cell = spell.backfire ? [caster.x, caster.y - 2] : target;
  const far = (center[0] - caster.x) ** 2 + (center[1] - caster.y) ** 2 > RANGE * RANGE;
  if (far && spell.verb !== 'projeter') {
    result.tooFar = true;
    result.notes.push("La cible est trop loin : la magie s'étiole avant d'y arriver.");
    return result;
  }

  const e = spell.essence;
  const apply = (c: Cell): CastResult => {
    const cells = shapeCells(spell.forme, spell.magnitude, c[0], c[1]);
    switch (spell.verb) {
      case 'creer':
      case 'projeter':
        create(world, e, cells);
        break;
      case 'detruire':
        destroy(world, e, cells);
        break;
      case 'attirer':
        attract(world, e, cells, caster, spell.magnitude);
        break;
      case 'transformer':
        transform(world, e, spell.into!, cells);
        break;
      case 'retablir':
        transform(world, spell.into!, e, cells);
        break;
    }
    return { highlight: outline(cells), center: c, notes: [], tooFar: false };
  };

  if (spell.verb === 'projeter' && !spell.backfire) {
    const ox = caster.x;
    const oy = caster.y - 3;
    const len = Math.hypot(center[0] - ox, center[1] - oy) || 1;
    world.projectiles.push({
      x: ox,
      y: oy,
      dx: (center[0] - ox) / len,
      dy: (center[1] - oy) / len,
      remaining: len,
      done: false,
      onImpact: (x, y) => {
        const r = apply([x, y]);
        onLater?.(r);
      },
    });
    result.center = center;
    return result;
  }
  if (spell.verb === 'projeter') center = [caster.x, caster.y - 2];
  const r = apply(center);
  result.highlight = r.highlight;
  result.center = r.center;
  return result;
}
