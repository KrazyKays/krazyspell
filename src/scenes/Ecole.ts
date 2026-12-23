import Phaser from 'phaser';
import { COULEURS, ECOLES, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { ecoles, lireMeta } from '../systems/meta';
import type { Run } from '../systems/run';
import { stockage } from './stockage';
import { lancerRun } from './Titre';
import { NOMS_ECOLES, creerBouton, texteSort } from './ui';

/** Choix de l'école d'un nouveau run (GDD §9), dès qu'une autre que l'Apprenti est débloquée. */
export class Ecole extends Phaser.Scene {
  /** Run sauvegardé que le nouveau remplacera : il n'est écrasé (et crédité) qu'au choix. */
  private remplace: Run | undefined;

  constructor() {
    super('Ecole');
  }

  init(data: { remplace?: Run }): void {
    this.remplace = data.remplace;
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 100, 'Ton école', { ...style, fontSize: 60 }).setOrigin(0.5);
    ecoles(lireMeta(stockage())).forEach((ecole, i) => {
      creerBouton(
        this,
        x,
        320 + i * 260,
        640,
        230,
        [NOMS_ECOLES[ecole], ...ECOLES[ecole].map(texteSort)].join('\n'),
        () => lancerRun(this, ecole, this.remplace),
        28,
      );
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
