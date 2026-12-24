import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M, RUN } from '../config';
import { type Run, choisirRecompense } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { jouerSon } from './sons';
import { stockage } from './stockage';
import { creerBouton, descriptionRecompense, nomRecompense } from './ui';

/** Après une victoire (GDD §7) : une récompense à choisir parmi 3, puis le grimoire à réécrire. */
export class Draft extends Phaser.Scene {
  run!: Run;
  /** Titre fourni par l'appelant (autel) ; sinon, la défense réussie. */
  titre?: string;

  constructor() {
    super('Draft');
  }

  init(data: { run: Run; titre?: string }): void {
    this.run = data.run;
    this.titre = data.titre;
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add
      .text(x, 150, this.titre ?? `Défense ${this.run.numero + 1}/${RUN.combats} réussie !`, {
        ...style,
        fontSize: 52,
      })
      .setOrigin(0.5);
    this.add
      .text(
        x,
        240,
        `PV ${this.run.pvMage}/${COMBAT.pvMage} · Or ${this.run.or}\n${
          (this.run.choix ?? 1) > 1
            ? `Choisis ${this.run.choix} récompenses`
            : 'Choisis une récompense'
        }`,
        {
          ...style,
          fontSize: 32,
        },
      )
      .setOrigin(0.5);
    (this.run.draft ?? []).forEach((recompense, i) => {
      creerBouton(
        this,
        x,
        460 + i * 230,
        560,
        190,
        `${nomRecompense(recompense)}\n${descriptionRecompense(recompense)}`,
        () => {
          const run = choisirRecompense(this.run, i);
          ecrireRun(stockage(), run);
          jouerSon(this, 'recompense');
          // Après une élite, un 2e choix parmi ce qui reste.
          if (run.etape === 'draft') this.scene.restart({ run, titre: this.titre });
          else this.scene.start('Atelier', { run, grimoire: run.grimoire });
        },
        32,
      );
    });
  }
}
