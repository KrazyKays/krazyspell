// Éléments d'interface partagés par les scènes.
import Phaser from 'phaser';
import { COULEURS, MISE_EN_PAGE as M } from '../config';
import type {
  CaseTerrain,
  Decor,
  Direction,
  Element,
  Ennemi,
  Etat,
  Maillon,
  TypeEnnemi,
} from '../systems/combat';

const NOMS_ELEMENTS: Record<Element, string> = {
  flamme: 'Flamme',
  givre: 'Givre',
  seve: 'Sève',
  foudre: 'Foudre',
};

const DECORS: Record<Decor, string> = {
  flaque: 'Flaque : mouille qui y entre',
  ravin: 'Ravin : un ennemi poussé dedans tombe',
  baril: 'Baril : explose au feu (3×3)',
  rocher: 'Rocher : bloque, choc si on y est poussé',
  herbes: 'Herbes : brûlent en bloc, la Sève les fait pousser',
};

const NOMS_ETATS: Record<Etat, string> = {
  flamme: 'Brûlé',
  givre: 'Gelé',
  seve: 'Entravé',
  foudre: 'Chargé',
  mouille: 'Mouillé',
};

/** Ce qu'il y a sur une case, une ligne par élément ; vide si rien à dire. */
export function descriptionCase(t: CaseTerrain): string {
  return [
    t.decor && DECORS[t.decor],
    t.etat && `Sol ${NOMS_ETATS[t.etat.element]}`,
    t.brume && 'Brume : arrête les Traits',
  ]
    .filter(Boolean)
    .join('\n');
}

const ENNEMIS: Record<TypeEnnemi, string> = {
  mannequin: 'Mannequin : avance d’une case',
  fonceur: 'Fonceur : avance de 2 cases',
  tireur: 'Tireur : reste au fond, tire sur le mage',
  volant: 'Volant : survole ravins et flaques',
  elementaire: 'Élémentaire',
};

export function descriptionEnnemi(e: Ennemi): string {
  if (!e.element) return ENNEMIS[e.type];
  const nom = NOMS_ELEMENTS[e.element];
  return `Élémentaire de ${nom} : insensible à ${nom}, en laisse sur son passage`;
}

const FLECHES: Record<Direction, string> = { haut: '↑', droite: '→', bas: '↓', gauche: '←' };

export function nomMaillon(m: Maillon): string {
  switch (m.type) {
    case 'impact':
      return 'Impact';
    case 'trait':
      return 'Trait';
    case 'element':
      return NOMS_ELEMENTS[m.element];
    case 'repousser':
      return `Repousser ${FLECHES[m.direction]}`;
  }
}

/** Ce que fait un maillon, en une ligne (draft). */
export function descriptionMaillon(m: Maillon): string {
  switch (m.type) {
    case 'impact':
      return 'Forme : frappe la case choisie';
    case 'trait':
      return 'Forme : part du mage, touche le premier obstacle';
    case 'element':
      return `Élément : dégâts et état ${NOMS_ETATS[m.element]}`;
    case 'repousser':
      return 'Effet : pousse la cible d’une case';
  }
}

export interface Bouton {
  fond: Phaser.GameObjects.Rectangle;
  texte: Phaser.GameObjects.Text;
}

/** Bouton rectangulaire centré en (x, y) ; l'action part à l'appui (Pointer Events : doigt ou souris). */
export function creerBouton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  largeur: number,
  hauteur: number,
  libelle: string,
  action: () => void,
  taillePolice = 24,
): Bouton {
  const fond = scene.add
    .rectangle(x, y, largeur, hauteur, COULEURS.bouton)
    .setStrokeStyle(4, COULEURS.trait)
    .setInteractive();
  const texte = scene.add
    .text(x, y, libelle, {
      fontFamily: M.police,
      fontSize: taillePolice,
      color: COULEURS.texte,
      align: 'center',
      wordWrap: { width: largeur - 12 },
    })
    .setOrigin(0.5);
  fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, action);
  return { fond, texte };
}
