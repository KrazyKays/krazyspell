import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M, SPECIAUX } from '../config';
import { regles } from '../systems/niveaux';
import { type Run, acheter, quitterMarchand } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { jouerSon } from './sons';
import { stockage } from './stockage';
import { applicable, prix } from '../systems/recompenses';
import { creerBouton, descriptionRecompense, estomper, nomRecompense } from './ui';

const NOMS_GEMMES = { flamme: 'Flamme', givre: 'Givre', seve: 'Sève', foudre: 'Foudre' } as const;

/**
 * Le marchand fourbe (GDD §7) : son étal, un soin, puis « Partir » vers l'Atelier. Reparti
 * bredouille, il vole la gemme de son chemin : l'écran le rappelle tant que rien n'est acheté.
 */
export class Marchand extends Phaser.Scene {
  run!: Run;

  constructor() {
    super('Marchand');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    ecrireRun(stockage(), this.run);
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    const groupe = this.run.siege.chemins[this.run.chemin ?? 0];
    this.add.text(x, 90, 'Le marchand', { ...style, fontSize: 60 }).setOrigin(0.5);
    this.add
      .text(x, 170, `Or ${this.run.or} · PV ${this.run.pvMage}/${COMBAT.pvMage}`, {
        ...style,
        fontSize: 32,
      })
      .setOrigin(0.5);

    const acheterPuis = (quoi: number | 'soin') => {
      const run = acheter(this.run, quoi);
      if (run === this.run) return;
      jouerSon(this, 'achat');
      this.scene.restart({ run });
    };
    const cout = (or: number) =>
      `${or} or${this.run.or < or ? ` · manque ${or - this.run.or}` : ''}`;
    (groupe?.etal ?? []).forEach((offre, i) => {
      const utile = applicable(this.run, offre);
      const inutile = offre.type === 'relique' ? 'Déjà possédée' : 'Rien à améliorer';
      const bouton = creerBouton(
        this,
        x,
        320 + i * 180,
        600,
        160,
        `${nomRecompense(offre)} · ${utile ? cout(prix(offre)) : `${prix(offre)} or`}\n${utile ? descriptionRecompense(offre) : inutile}`,
        () => acheterPuis(i),
        30,
      );
      if (!utile || this.run.or < prix(offre)) estomper(bouton);
    });
    const soigne = groupe?.soigne;
    const soin = creerBouton(
      this,
      x,
      860,
      600,
      110,
      soigne
        ? 'Soin acheté'
        : `Soin : +${regles(this.run.niveau).soins.marchand} PV · ${cout(SPECIAUX.prixSoin)}`,
      () => acheterPuis('soin'),
      30,
    );
    if (soigne || this.run.or < SPECIAUX.prixSoin) estomper(soin);

    if (!this.run.achete) {
      const gemme = NOMS_GEMMES[this.run.siege.gemmes[this.run.chemin ?? 0] ?? 'flamme'];
      this.add
        .text(x, 990, `Si tu pars sans rien acheter, il vole la gemme ${gemme} !`, {
          ...style,
          fontSize: 26,
          color: COULEURS.texteAlerte,
          wordWrap: { width: LARGEUR_JEU - 80 },
        })
        .setOrigin(0.5);
    }
    const partir = creerBouton(
      this,
      x,
      1120,
      480,
      110,
      'Partir',
      () => {
        const run = quitterMarchand(this.run);
        ecrireRun(stockage(), run);
        this.scene.start('Atelier', { run, grimoire: run.grimoire });
      },
      34,
    );
    partir.fond.setFillStyle(COULEURS.boutonChoisi);
  }
}
