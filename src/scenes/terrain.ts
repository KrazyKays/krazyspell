// Dessin du terrain et des états (formes provisoires, en attendant les images de la bible de style).
import Phaser from 'phaser';
import { COULEURS, TAILLE_CASE } from '../config';
import type { CaseTerrain, Etat } from '../systems/combat';

const v = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

// Formes des états, en unités du rayon : jamais la couleur seule.
const FORMES: Record<Exclude<Etat, 'seve'>, [number, number][]> = {
  flamme: [
    [0, -1],
    [1, 1],
    [-1, 1],
  ],
  givre: [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  foudre: [
    [0.3, -1.1],
    [-0.7, 0.15],
    [0, 0.15],
    [-0.3, 1.1],
    [0.7, -0.15],
    [0, -0.15],
  ],
  mouille: [
    [0, -1.2],
    [0.7, 0.1],
    [0.6, 0.7],
    [0, 1],
    [-0.6, 0.7],
    [-0.7, 0.1],
  ],
};

/**
 * Icône d'état centrée en (cx, cy) : triangle (Flamme), losange (Givre), rond (Sève),
 * éclair (Foudre), goutte (Mouillé).
 */
export function dessinerEtat(
  g: Phaser.GameObjects.Graphics,
  element: Etat,
  cx: number,
  cy: number,
  r: number,
): void {
  g.fillStyle(COULEURS[element]).lineStyle(4, COULEURS.trait);
  if (element === 'seve') {
    g.fillCircle(cx, cy, r * 0.85).strokeCircle(cx, cy, r * 0.85);
    return;
  }
  const points = FORMES[element].map(([x, y]) => v(cx + x * r, cy + y * r));
  g.fillPoints(points, true).strokePoints(points, true);
}

/** Décor, état au sol (coin bas gauche) et brume d'une case centrée en (x, y). */
export function dessinerCase(
  g: Phaser.GameObjects.Graphics,
  t: CaseTerrain,
  x: number,
  y: number,
): void {
  const d = TAILLE_CASE * 0.4;
  g.lineStyle(4, COULEURS.trait);
  switch (t.decor) {
    case 'flaque':
      g.fillStyle(COULEURS.flaque).fillEllipse(x, y, d * 2, d * 1.5);
      g.strokeEllipse(x, y, d * 2, d * 1.5);
      g.lineStyle(3, COULEURS.mouille);
      g.lineBetween(x - d * 0.5, y - 6, x + d * 0.1, y - 6);
      g.lineBetween(x - d * 0.1, y + 10, x + d * 0.5, y + 10);
      break;
    case 'ravin': {
      // Fissure dentelée sur fond sombre.
      g.fillStyle(COULEURS.ravin).fillRect(x - d * 1.15, y - d * 1.15, d * 2.3, d * 2.3);
      const bord = [-1, -0.6, -0.2, 0.2, 0.6, 1].map((k, i) =>
        v(x + k * d * 1.1, y - d * 0.9 + (i % 2) * 14),
      );
      g.lineStyle(4, COULEURS.case).strokePoints(bord);
      break;
    }
    case 'baril':
      g.fillStyle(COULEURS.baril).fillRoundedRect(x - d * 0.7, y - d * 0.9, d * 1.4, d * 1.8, 14);
      g.strokeRoundedRect(x - d * 0.7, y - d * 0.9, d * 1.4, d * 1.8, 14);
      g.lineBetween(x - d * 0.7, y - d * 0.4, x + d * 0.7, y - d * 0.4);
      g.lineBetween(x - d * 0.7, y + d * 0.4, x + d * 0.7, y + d * 0.4);
      break;
    case 'rocher': {
      const pierre = [
        [-0.9, 0.6],
        [-0.7, -0.4],
        [-0.1, -0.85],
        [0.6, -0.6],
        [0.95, 0.2],
        [0.6, 0.75],
        [-0.3, 0.85],
      ].map(([a = 0, b = 0]) => v(x + a * d, y + b * d));
      g.fillStyle(COULEURS.rocher).fillPoints(pierre, true).strokePoints(pierre, true);
      break;
    }
    case 'herbes':
      // Touffes de brins : forme reconnaissable même sans la couleur.
      for (const [bx, by] of [
        [-0.55, -0.35],
        [0.45, -0.5],
        [-0.3, 0.5],
        [0.55, 0.4],
      ] as const) {
        const ox = x + bx * d;
        const oy = y + by * d + 14;
        for (const dx of [-10, 0, 10]) {
          g.lineStyle(7, COULEURS.trait).lineBetween(ox, oy, ox + dx, oy - 26);
          g.lineStyle(3, COULEURS.herbes).lineBetween(ox, oy, ox + dx, oy - 26);
        }
      }
      break;
  }
  if (t.etat) dessinerEtat(g, t.etat.element, x - d * 0.85, y + d * 0.85, 13);
  if (t.brume) {
    g.fillStyle(COULEURS.brume, 0.75).fillRect(x - d * 1.15, y - d * 1.15, d * 2.3, d * 2.3);
    g.lineStyle(4, COULEURS.trait, 0.5);
    for (const k of [-0.5, 0, 0.5]) g.lineBetween(x - d * 0.8, y + k * d, x + d * 0.8, y + k * d);
  }
}
