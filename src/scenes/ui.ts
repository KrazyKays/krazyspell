// Éléments d'interface partagés par les scènes.
import Phaser from 'phaser';
import { COULEURS, MISE_EN_PAGE as M } from '../config';
import type { Direction, Element, Maillon } from '../systems/combat';

const NOMS_ELEMENTS: Record<Element, string> = {
  flamme: 'Flamme',
  givre: 'Givre',
  seve: 'Sève',
  foudre: 'Foudre',
};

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
