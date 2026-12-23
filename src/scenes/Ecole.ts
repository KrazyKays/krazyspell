import Phaser from 'phaser';
import { COULEURS, ECOLES, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { type Meta, ecoles, verrous } from '../systems/meta';
import { nouveauRun } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { stockage } from './stockage';
import { reprendre } from './Titre';
import { NOMS_ECOLES, creerBouton, texteSort } from './ui';

/** Choix de l'école d'un nouveau run (GDD §9), dès qu'une autre que l'Apprenti est débloquée. */
export class Ecole extends Phaser.Scene {
  private meta!: Meta;

  constructor() {
    super('Ecole');
  }

  init(data: { meta: Meta }): void {
    this.meta = data.meta;
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 100, 'Ton école', { ...style, fontSize: 60 }).setOrigin(0.5);
    ecoles(this.meta).forEach((ecole, i) => {
      creerBouton(
        this,
        x,
        320 + i * 260,
        640,
        230,
        [NOMS_ECOLES[ecole], ...ECOLES[ecole].map(texteSort)].join('\n'),
        () => {
          const run = nouveauRun(Date.now(), verrous(this.meta), ecole);
          ecrireRun(stockage(), run);
          reprendre(this, run);
        },
        28,
      );
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
