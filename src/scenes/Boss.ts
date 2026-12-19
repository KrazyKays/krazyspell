import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { type Run, affronterBoss } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { dessinerCorps } from './ennemis';
import { stockage } from './stockage';
import { creerBouton, ficheDevoreuse } from './ui';

/**
 * Présentation de la Dévoreuse (GDD §8) : sa fiche en clair avant le combat, pour adapter ses
 * sorts à l'Atelier plutôt que de l'affronter à l'aveugle.
 */
export class Boss extends Phaser.Scene {
  run!: Run;

  constructor() {
    super('Boss');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    ecrireRun(stockage(), this.run);
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 80, 'La Dévoreuse', { ...style, fontSize: 60 }).setOrigin(0.5);
    const corps = this.add.graphics({ x, y: 270 });
    dessinerCorps(corps, {
      id: 0,
      type: 'devoreuse',
      colonne: 0,
      rangee: 0,
      pv: 1,
      pvMax: 1,
      ...(this.run.variante && { element: this.run.variante }),
    });
    this.add
      .text(
        x,
        430,
        `Elle t’attend au pied de la tour · Mage : PV ${this.run.pvMage}/${COMBAT.pvMage}`,
        {
          ...style,
          fontSize: 26,
        },
      )
      .setOrigin(0.5);
    this.add
      .text(x, 490, ficheDevoreuse(this.run.variante).join('\n\n'), {
        ...style,
        fontSize: 28,
        wordWrap: { width: LARGEUR_JEU - 80 },
      })
      .setOrigin(0.5, 0);
    creerBouton(
      this,
      x,
      1030,
      480,
      110,
      'Préparer mes sorts',
      () => this.scene.start('Atelier', { run: this.run, grimoire: this.run.grimoire }),
      34,
    );
    const affronter = creerBouton(
      this,
      x,
      1170,
      480,
      110,
      'Affronter',
      () => {
        const run = affronterBoss(this.run);
        ecrireRun(stockage(), run);
        this.scene.start('Sandbox', { run });
      },
      34,
    );
    affronter.fond.setFillStyle(COULEURS.boutonChoisi);
  }
}
