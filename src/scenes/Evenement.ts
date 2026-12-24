import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { regles } from '../systems/niveaux';
import { type Run, resoudreEvenement } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { stockage } from './stockage';
import { TEXTES_EVENEMENTS, creerBouton } from './ui';

/** Événement d'un chemin du siège (GDD §7) : un récit, 2 choix, puis l'Atelier (ou un draft). */
export class Evenement extends Phaser.Scene {
  run!: Run;

  constructor() {
    super('Evenement');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    ecrireRun(stockage(), this.run);
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    const nom = this.run.siege.chemins[this.run.chemin ?? 0]?.evenement ?? 'source';
    const texte = TEXTES_EVENEMENTS[nom];
    this.add.text(x, 140, texte.titre, { ...style, fontSize: 60 }).setOrigin(0.5);
    this.add
      .text(x, 230, `Or ${this.run.or} · PV ${this.run.pvMage}/${COMBAT.pvMage}`, {
        ...style,
        fontSize: 30,
      })
      .setOrigin(0.5);
    this.add
      .text(x, 400, texte.recit, {
        ...style,
        fontFamily: M.policeTexte,
        fontSize: 34,
        wordWrap: { width: LARGEUR_JEU - 100 },
      })
      .setOrigin(0.5);
    texte.choix(regles(this.run.niveau).soins.source).forEach((libelle, i) => {
      creerBouton(
        this,
        x,
        700 + i * 220,
        600,
        180,
        libelle,
        () => {
          const run = resoudreEvenement(this.run, i === 0 ? 0 : 1);
          ecrireRun(stockage(), run);
          if (run.etape === 'draft') this.scene.start('Draft', { run, titre: texte.titre });
          else this.scene.start('Atelier', { run, grimoire: run.grimoire });
        },
        30,
      );
    });
  }
}
