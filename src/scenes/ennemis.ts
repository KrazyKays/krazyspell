// Ennemis (images de public/assets/sprites, bible de style GDD §11) et leurs intentions.
import Phaser from 'phaser';
import { COULEURS, TAILLE_CASE } from '../config';
import { type Ennemi, type Intention, type TypeEnnemi, taille } from '../systems/combat';
import { dessinerEtat } from './terrain';

const v = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

/** Textures à charger (scène Titre), clé = nom du fichier. */
export const SPRITES = [
  'mage',
  'mage-orage',
  'mage-ronces',
  'mage-erudit',
  'mannequin',
  'fonceur',
  'tireur',
  'volant',
  'elementaire-flamme',
  'elementaire-givre',
  'elementaire-seve',
  'elementaire-foudre',
  'devoreuse',
  'gardien',
  'garde',
  'rocher',
  'baril',
  'herbes',
  'socle',
  'socle-rocher',
] as const;

const texture = (e: { type: TypeEnnemi; element?: Ennemi['element'] }) =>
  e.type === 'elementaire' ? `elementaire-${e.element ?? 'flamme'}` : e.type;

/** Cavité du ventre de la Dévoreuse, en fraction de son image (mesurée sur devoreuse.webp). */
const VENTRE = { x: -0.09, y: 0.027, r: 0.07 };

/**
 * Corps de l'ennemi centré en (x, y), à la taille de ses cases ; la Dévoreuse porte au ventre
 * un cristal à la forme et à la couleur de sa variante (jamais la couleur seule).
 */
export function creerCorps(
  scene: Phaser.Scene,
  ennemi: Ennemi,
  x = 0,
  y = 0,
): Phaser.GameObjects.Container {
  const boss = ennemi.type === 'devoreuse';
  const cote = taille(ennemi) > 1 ? 2 * TAILLE_CASE : TAILLE_CASE * 0.9;
  const image = scene.add.image(0, 0, texture(ennemi)).setDisplaySize(cote, cote);
  const corps = scene.add.container(x, y, [image]);
  if (ennemi.champion) {
    const couronne = scene.add.graphics();
    dessinerCouronne(couronne, 0, -cote * 0.42, cote * 0.3);
    corps.add(couronne);
  }
  if (boss) {
    const cristal = scene.add.graphics();
    const [cx, cy, r] = [VENTRE.x * cote, VENTRE.y * cote, VENTRE.r * cote];
    cristal.fillStyle(COULEURS.cristal).fillCircle(cx, cy, r);
    if (ennemi.element) dessinerEtat(cristal, ennemi.element, cx, cy, r * 0.65);
    corps.add(cristal);
  }
  return corps;
}

/** Serrure du Gardien, en fraction de son image (mesurée sur gardien.webp). */
export const SERRURE = { x: 0.066, y: -0.05 };

/** Cadenas fermé du Gardien (Insensible), centré en (x, y) : une forme, pas seulement une couleur. */
export function dessinerCadenas(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.lineStyle(5, COULEURS.trait).strokeCircle(x, y - 12, 10);
  g.fillStyle(COULEURS.boutonChoisi).fillRect(x - 16, y - 8, 32, 26);
  g.lineStyle(4, COULEURS.trait).strokeRect(x - 16, y - 8, 32, 26);
}

/** Couronne du champion d'une élite (GDD §7), centrée en (x, y), de largeur `l`. */
export function dessinerCouronne(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  l: number,
): void {
  const h = l * 0.6;
  const points = [
    [-0.5, 0.5],
    [-0.5, -0.5],
    [-0.25, 0],
    [0, -0.6],
    [0.25, 0],
    [0.5, -0.5],
    [0.5, 0.5],
  ].map(([a = 0, b = 0]) => v(x + a * l, y + b * h));
  g.fillStyle(COULEURS.boutonChoisi).lineStyle(4, COULEURS.trait);
  g.fillPoints(points, true).strokePoints(points, true);
}

/** Visée : cet ennemi va toucher le mage à distance. */
function dessinerVisee(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  for (const [epaisseur, couleur] of [
    [8, COULEURS.trait],
    [4, COULEURS.frappe],
  ] as const) {
    g.lineStyle(epaisseur, couleur).strokeCircle(x, y, 12);
    g.lineBetween(x - 20, y, x + 20, y).lineBetween(x, y - 20, x, y + 20);
  }
}

/**
 * Intention sous l'ennemi : flèche vers le bas (avancer), double flèche (foncer de 2 cases),
 * flèche sur le côté (contourner le décor),
 * étoile rouge (frapper le mage), cible rouge (tirer sur le mage), croix de ronces verte (retenu),
 * flocon bleu (gelé : n'agit pas), rien (attendre).
 */
export function dessinerIntention(g: Phaser.GameObjects.Graphics, choix: Intention): void {
  g.clear();
  const y = TAILLE_CASE * 0.42;
  if (choix === 'avancer' || choix === 'avancerTirer') {
    const x = choix === 'avancer' ? 0 : 26;
    g.fillStyle(COULEURS.trait).fillTriangle(x - 14, y - 8, x + 14, y - 8, x, y + 8);
    if (choix === 'avancerTirer') dessinerVisee(g, -26, y);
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
    dessinerVisee(g, 0, y);
  } else if (choix === 'gele') {
    for (const [epaisseur, couleur] of [
      [9, COULEURS.trait],
      [4, COULEURS.givre],
    ] as const) {
      g.lineStyle(epaisseur, couleur);
      for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        const dx = 15 * Math.cos(a);
        const dy = 15 * Math.sin(a);
        g.lineBetween(-dx, y - dy, dx, y + dy);
      }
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
