import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M, RUN } from '../config';
import { type Run, choisirRecompense } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { stockage } from './stockage';
import { creerBouton, descriptionMaillon, nomMaillon } from './ui';

/** Après une victoire (GDD §7) : un maillon à choisir parmi 3, puis le grimoire à réécrire. */
export class Draft extends Phaser.Scene {
  run!: Run;

  constructor() {
    super('Draft');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add
      .text(x, 150, `Défense ${this.run.numero + 1}/${RUN.combats} réussie !`, {
        ...style,
        fontSize: 52,
      })
      .setOrigin(0.5);
    this.add
      .text(
        x,
        240,
        `PV ${this.run.pvMage}/${COMBAT.pvMage}\nChoisis un maillon pour ton inventaire`,
        {
          ...style,
          fontSize: 32,
        },
      )
      .setOrigin(0.5);
    (this.run.draft ?? []).forEach((maillon, i) => {
      creerBouton(
        this,
        x,
        460 + i * 230,
        560,
        190,
        `${nomMaillon(maillon)}\n${descriptionMaillon(maillon)}`,
        () => {
          const run = choisirRecompense(this.run, i);
          ecrireRun(stockage(), run);
          this.scene.start('Atelier', { run, grimoire: run.grimoire });
        },
        32,
      );
    });
  }
}
