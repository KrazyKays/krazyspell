// Dessin des ennemis et de leurs intentions (formes provisoires, en attendant les images).
import Phaser from 'phaser';
import { COULEURS, TAILLE_CASE } from '../config';
import type { Ennemi, Intention } from '../systems/combat';

const R = TAILLE_CASE * 0.34;
const v = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

/**
 * Silhouette propre à chaque rôle (jamais la couleur seule) : rond (mannequin), cornes (Fonceur),
 * capuche carrée (Tireur), ailes (Volant), goutte au cœur de son élément (Élémentaire).
 */
export function dessinerCorps(g: Phaser.GameObjects.Graphics, ennemi: Ennemi): void {
  g.clear().lineStyle(5, COULEURS.trait);
  switch (ennemi.type) {
    case 'mannequin':
      g.fillStyle(COULEURS.mannequin).fillCircle(0, 0, R).strokeCircle(0, 0, R);
      break;
    case 'fonceur':
      for (const s of [-1, 1]) {
        const corne = [
          v(s * R * 0.45, -R * 0.7),
          v(s * R * 0.95, -R * 1.3),
          v(s * R * 0.9, -R * 0.3),
        ];
        g.fillStyle(COULEURS.corne).fillPoints(corne, true).strokePoints(corne, true);
      }
      g.fillStyle(COULEURS.fonceur).fillCircle(0, 0, R).strokeCircle(0, 0, R);
      break;
    case 'tireur':
      g.fillStyle(COULEURS.tireur).fillRoundedRect(-R, -R, 2 * R, 2 * R, 14);
      g.strokeRoundedRect(-R, -R, 2 * R, 2 * R, 14);
      break;
    case 'volant':
      for (const s of [-1, 1]) {
        const aile = [
          v(s * R * 0.5, -R * 0.3),
          v(s * R * 1.45, -R * 0.75),
          v(s * R * 1.2, R * 0.45),
        ];
        g.fillStyle(COULEURS.volant).fillPoints(aile, true).strokePoints(aile, true);
      }
      g.fillStyle(COULEURS.volant)
        .fillCircle(0, 0, R * 0.8)
        .strokeCircle(0, 0, R * 0.8);
      break;
    case 'devoreuse': {
      // 2×2 cases : grosse bête à mâchoire, ventre de cristal (losange) qui dit sa variante.
      const r = TAILLE_CASE * 0.9;
      g.fillStyle(COULEURS.devoreuse).fillEllipse(0, 0, 2 * r, 1.8 * r);
      g.strokeEllipse(0, 0, 2 * r, 1.8 * r);
      for (let i = -2; i <= 2; i++) {
        const dent = [
          v(i * r * 0.28 - r * 0.12, r * 0.55),
          v(i * r * 0.28 + r * 0.12, r * 0.55),
          v(i * r * 0.28, r * 0.78),
        ];
        g.fillStyle(COULEURS.cristal)
          .fillPoints(dent, true)
          .lineStyle(3, COULEURS.trait)
          .strokePoints(dent, true);
      }
      for (const s of [-1, 1]) {
        g.fillStyle(COULEURS.frappe).fillCircle(s * r * 0.4, -r * 0.45, r * 0.1);
        g.lineStyle(3, COULEURS.trait).strokeCircle(s * r * 0.4, -r * 0.45, r * 0.1);
      }
      const ventre = [v(0, -r * 0.3), v(r * 0.35, r * 0.05), v(0, r * 0.4), v(-r * 0.35, r * 0.05)];
      g.fillStyle(ennemi.element ? COULEURS[ennemi.element] : COULEURS.cristal);
      g.fillPoints(ventre, true).lineStyle(4, COULEURS.trait).strokePoints(ventre, true);
      break;
    }
    case 'elementaire': {
      const goutte = [
        [0, -1.2],
        [0.75, -0.2],
        [0.95, 0.5],
        [0.5, 0.95],
        [-0.5, 0.95],
        [-0.95, 0.5],
        [-0.75, -0.2],
      ].map(([x = 0, y = 0]) => v(x * R, y * R));
      g.fillStyle(COULEURS.mannequin).fillPoints(goutte, true).strokePoints(goutte, true);
      if (ennemi.element) {
        g.fillStyle(COULEURS[ennemi.element]).fillCircle(0, R * 0.15, R * 0.55);
        g.lineStyle(3, COULEURS.trait).strokeCircle(0, R * 0.15, R * 0.55);
      }
      break;
    }
  }
}

/**
 * Intention sous l'ennemi : flèche vers le bas (avancer), double flèche (foncer de 2 cases),
 * flèche sur le côté (contourner le décor),
 * étoile rouge (frapper le mage), cible rouge (tirer sur le mage), croix de ronces verte (retenu),
 * rien (attendre).
 */
export function dessinerIntention(g: Phaser.GameObjects.Graphics, choix: Intention): void {
  g.clear();
  const y = TAILLE_CASE * 0.42;
  if (choix === 'avancer') {
    g.fillStyle(COULEURS.trait).fillTriangle(-14, y - 8, 14, y - 8, 0, y + 8);
  } else if (choix === 'gauche' || choix === 'droite') {
    // Sur le flanc de l'ennemi, pointée vers la case visée.
    const s = choix === 'gauche' ? -1 : 1;
    const x = s * TAILLE_CASE * 0.42;
    g.fillStyle(COULEURS.trait).fillTriangle(x - s * 10, -16, x - s * 10, 16, x + s * 10, 0);
  } else if (choix === 'foncer') {
    // Liseré clair : la flèche du haut chevauche le contour sombre du corps.
    g.fillStyle(COULEURS.trait).lineStyle(3, COULEURS.corne);
    for (const dy of [-8, 4]) {
      g.fillTriangle(-14, y + dy, 14, y + dy, 0, y + dy + 12);
      g.strokeTriangle(-14, y + dy, 14, y + dy, 0, y + dy + 12);
    }
  } else if (choix === 'frapper') {
    const branches = 8;
    const points = Array.from({ length: branches * 2 }, (_, i) => {
      const r = i % 2 === 0 ? 20 : 9;
      const a = (i * Math.PI) / branches;
      return v(r * Math.sin(a), y - r * Math.cos(a));
    });
    g.fillStyle(COULEURS.frappe).lineStyle(3, COULEURS.trait);
    g.fillPoints(points, true).strokePoints(points, true);
  } else if (choix === 'tirer') {
    for (const [epaisseur, couleur] of [
      [8, COULEURS.trait],
      [4, COULEURS.frappe],
    ] as const) {
      g.lineStyle(epaisseur, couleur).strokeCircle(0, y, 12);
      g.lineBetween(-20, y, 20, y).lineBetween(0, y - 20, 0, y + 20);
    }
  } else if (choix === 'retenu') {
    for (const [epaisseur, couleur] of [
      [10, COULEURS.trait],
      [5, COULEURS.seve],
    ] as const) {
      g.lineStyle(epaisseur, couleur);
      g.lineBetween(-14, y - 12, 14, y + 12).lineBetween(-14, y + 12, 14, y - 12);
    }
  }
}
