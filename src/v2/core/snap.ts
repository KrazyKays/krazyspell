/**
 * Calage du contour sur la grille (BRIEF R2, PROTOTYPE § 3.5).
 *
 * L'ensemble de cases d'un contour devient son bord sur les lignes de la grille : c'est ce
 * que le joueur voit à la levée du doigt, à la place de toute surbrillance. Calcul entier :
 *  1. chaque côté d'une case de la zone dont la voisine n'est pas dans la zone est une arête ;
 *  2. les arêtes sont orientées pour que la zone soit à leur droite (sens horaire à l'écran) ;
 *  3. elles sont chaînées en boucles ; à un sommet où deux zones se touchent par un coin,
 *     on tourne toujours vers la droite, ce qui garde les deux boucles séparées.
 * Une zone simple donne une boucle ; une zone trouée ou en morceaux en donne plusieurs
 * (les trous tournent dans l'autre sens).
 */
import { Q, type CellSet, type Pt, type Vertex } from './grid';

/** Directions à l'écran (y vers le bas) : Est, Sud, Ouest, Nord. */
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

interface Edge {
  x: number;
  y: number;
  dir: number;
  used: boolean;
}

/** Boucles du bord d'une zone, en sommets de grille. Les sommets alignés sont retirés. */
export function snapCells(cells: CellSet, n: number): Vertex[][] {
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && cells[x + y * n] === 1;
  const out = new Map<number, Edge[]>();
  const key = (x: number, y: number) => x + y * (n + 1);
  const add = (x: number, y: number, dir: number) => {
    const k = key(x, y);
    const list = out.get(k);
    const e = { x, y, dir, used: false };
    if (list) list.push(e);
    else out.set(k, [e]);
  };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!inside(x, y)) continue;
      if (!inside(x, y - 1)) add(x, y, 0); // côté haut, vers l'est
      if (!inside(x + 1, y)) add(x + 1, y, 1); // côté droit, vers le sud
      if (!inside(x, y + 1)) add(x + 1, y + 1, 2); // côté bas, vers l'ouest
      if (!inside(x - 1, y)) add(x, y + 1, 3); // côté gauche, vers le nord
    }
  }
  const loops: Vertex[][] = [];
  // Ordre de parcours fixe (lignes puis colonnes) : le résultat est reproductible.
  const starts = [...out.keys()].sort((a, b) => a - b);
  for (const k of starts) {
    for (const first of out.get(k)!) {
      if (first.used) continue;
      const loop: Vertex[] = [];
      let e: Edge = first;
      for (;;) {
        e.used = true;
        loop.push({ x: e.x, y: e.y });
        const nx = e.x + DX[e.dir];
        const ny = e.y + DY[e.dir];
        const next = out.get(key(nx, ny))?.filter((c) => !c.used) ?? [];
        if (next.length === 0) break; // revenu au départ
        // Préférence : à droite, tout droit, à gauche (jamais demi-tour).
        const prefer = [(e.dir + 1) % 4, e.dir, (e.dir + 3) % 4];
        let chosen: Edge | undefined;
        for (const d of prefer) {
          chosen = next.find((c) => c.dir === d);
          if (chosen) break;
        }
        if (!chosen) break;
        e = chosen;
      }
      loops.push(simplify(loop));
    }
  }
  return loops;
}

/** Retire les sommets alignés (un côté de 3 cases = une seule arête dessinée). */
function simplify(loop: Vertex[]): Vertex[] {
  const out: Vertex[] = [];
  const m = loop.length;
  for (let i = 0; i < m; i++) {
    const a = loop[(i + m - 1) % m];
    const b = loop[i];
    const c = loop[(i + 1) % m];
    const collinear = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) === 0;
    if (!collinear) out.push(b);
  }
  return out;
}

/** Longueur du bord en côtés de case : l'encre d'un contour (CONSEIL A34). */
export function perimeter(loops: readonly Vertex[][]): number {
  let total = 0;
  for (const loop of loops) {
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i];
      const b = loop[(i + 1) % loop.length];
      total += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    }
  }
  return total;
}

/** Boucles calées converties en unités de feuille (pour la rastérisation ou le rendu). */
export function loopsToUnits(loops: readonly Vertex[][]): Pt[][] {
  return loops.map((l) => l.map((v) => ({ x: v.x * Q, y: v.y * Q })));
}
