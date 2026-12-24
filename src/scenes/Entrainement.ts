import Phaser from 'phaser';
import {
  type Adversaire,
  ADVERSAIRES_SANDBOX,
  COULEURS,
  LARGEUR_JEU,
  MISE_EN_PAGE as M,
} from '../config';
import { lireMeta } from '../systems/meta';
import { stockage } from './stockage';
import { OPTIONS_SANDBOX, creerBouton } from './ui';

/** Réglages d'une partie de sandbox, débloqués avec les éclats (GDD §10). */
export interface Reglages {
  adversaire: Adversaire;
  manaPlein: boolean;
}

const NOMS: Record<Adversaire, string> = {
  melange: 'Mélange',
  fonceurs: 'Fonceurs',
  tireurs: 'Tireurs',
  volants: 'Volants',
  elementaires: 'Élémentaires',
  devoreuse: 'La Dévoreuse',
  gardien: 'Le Gardien',
};

/** Avant le sandbox, quand une option est débloquée : choisir l'adversaire, le mana toujours plein. */
export class Entrainement extends Phaser.Scene {
  private manaPlein = false;

  constructor() {
    super('Entrainement');
  }

  init(data: { manaPlein?: boolean }): void {
    this.manaPlein = data.manaPlein ?? false;
  }

  create(): void {
    const { debloques } = lireMeta(stockage());
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 90, 'Sandbox', { ...style, fontSize: 60 }).setOrigin(0.5);
    if (debloques.includes('manaPlein')) {
      const bouton = creerBouton(
        this,
        x,
        210,
        640,
        100,
        `${OPTIONS_SANDBOX.manaPlein[0]} : ${this.manaPlein ? 'oui' : 'non'}`,
        () => this.scene.restart({ manaPlein: !this.manaPlein }),
        30,
      );
      if (this.manaPlein) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
    }
    const adversaires = debloques.includes('adversaire')
      ? (Object.keys(ADVERSAIRES_SANDBOX) as Adversaire[])
      : (['melange'] as const);
    adversaires.forEach((adversaire, i) => {
      const entrainement: Reglages = { adversaire, manaPlein: this.manaPlein };
      creerBouton(
        this,
        x,
        350 + i * 115,
        480,
        100,
        NOMS[adversaire],
        () => this.scene.start('Sandbox', { entrainement }),
        34,
      );
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
