// Dessin du sol (flaque, ravin), des états et de la brume ; les décors posés sont des images.
import Phaser from 'phaser';
import { COULEURS, TAILLE_CASE } from '../config';
import type { CaseTerrain, Decor, Etat, Piege } from '../systems/combat';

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
 * éclair (Foudre), goutte (Mouillé). Palier 2 (Gelé, Entravé) : cerclée d'un anneau épais.
 */
export function dessinerEtat(
  g: Phaser.GameObjects.Graphics,
  element: Etat,
  cx: number,
  cy: number,
  r: number,
  fort = false,
): void {
  if (fort) {
    g.fillStyle(COULEURS.fond).lineStyle(5, COULEURS.trait);
    g.fillCircle(cx, cy, r * 1.45).strokeCircle(cx, cy, r * 1.45);
  }
  g.fillStyle(COULEURS[element]).lineStyle(4, COULEURS.trait);
  if (element === 'seve') {
    g.fillCircle(cx, cy, r * 0.85).strokeCircle(cx, cy, r * 0.85);
    return;
  }
  const points = FORMES[element].map(([x, y]) => v(cx + x * r, cy + y * r));
  g.fillPoints(points, true).strokePoints(points, true);
}

/** Décors dessinés par une image (public/assets/sprites), posée sous le sol dessiné ci-dessous. */
export const IMAGES_DECOR: Partial<Record<Decor, string>> = {
  rocher: 'rocher',
  baril: 'baril',
  herbes: 'herbes',
  socle: 'socle',
  encastre: 'socle-rocher',
};

/** Flaque ou ravin, état au sol (coin bas gauche) et brume d'une case centrée en (x, y). */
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
  }
  if (t.etat) dessinerEtat(g, t.etat.element, x - d * 0.85, y + d * 0.85, 13);
  if (t.brume) {
    g.fillStyle(COULEURS.brume, 0.75).fillRect(x - d * 1.15, y - d * 1.15, d * 2.3, d * 2.3);
    g.lineStyle(4, COULEURS.trait, 0.5);
    for (const k of [-0.5, 0, 0.5]) g.lineBetween(x - d * 0.8, y + k * d, x + d * 0.8, y + k * d);
  }
}

/**
 * Piège d'une case de côté `cote` centrée en (x, y) : coins marqués et éléments en attente en haut
 * (formes des états : pas la couleur seule).
 */
export function dessinerPiege(
  g: Phaser.GameObjects.Graphics,
  piege: Piege,
  x: number,
  y: number,
  cote = TAILLE_CASE,
): void {
  const d = cote * 0.42;
  const b = cote * 0.16;
  g.lineStyle(Math.max(3, cote / 26), COULEURS.trait);
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    g.lineBetween(x + sx * d, y + sy * d, x + sx * (d - b), y + sy * d);
    g.lineBetween(x + sx * d, y + sy * d, x + sx * d, y + sy * (d - b));
  }
  const elements = piege.chaine.flatMap((m) => (m.type === 'element' ? [m.element] : []));
  const r = cote * 0.09;
  elements.forEach((e, i) => {
    dessinerEtat(g, e, x + (i - (elements.length - 1) / 2) * r * 2.6, y - d + r * 1.4, r);
  });
}
