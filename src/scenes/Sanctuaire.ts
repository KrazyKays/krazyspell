import Phaser from 'phaser';
import { COMBAT, COULEURS, HAUTEUR_JEU, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { regles } from '../systems/niveaux';
import { type Run, meditationPossible, resoudreSanctuaire } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { stockage } from './stockage';
import { creerBouton } from './ui';

/** Sanctuaire d'un chemin du siège (GDD §7) : l'ermite offre le repos ou une méditation. */
export class Sanctuaire extends Phaser.Scene {
  run!: Run;

  constructor() {
    super('Sanctuaire');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    ecrireRun(stockage(), this.run);
    const x = LARGEUR_JEU / 2;
    // Texte sombre bordé de clair : lisible sur l'illustration, ses arbres comme son herbe.
    const style = {
      fontFamily: M.police,
      color: COULEURS.texte,
      align: 'center',
      stroke: COULEURS.texteClair,
      strokeThickness: 8,
    };
    this.add.image(x, HAUTEUR_JEU / 2, 'clairiere').setDisplaySize(LARGEUR_JEU, HAUTEUR_JEU);
    this.add.text(x, 80, 'Le sanctuaire', { ...style, fontSize: 60 }).setOrigin(0.5);
    const pv = this.run.pvMage;
    this.add.text(x, 150, `PV ${pv}/${COMBAT.pvMage}`, { ...style, fontSize: 32 }).setOrigin(0.5);
    this.add.image(590, 760, 'ermite').setDisplaySize(220, 220);
    this.add
      .text(x, 925, '« Repose-toi près de la source, ou médite : elle t’offre l’un ou l’autre. »', {
        ...style,
        fontFamily: M.policeTexte,
        fontSize: 30,
        wordWrap: { width: LARGEUR_JEU - 80 },
      })
      .setOrigin(0.5);

    const soin = regles(this.run.niveau).soins.sanctuaire;
    const apres = Math.min(COMBAT.pvMage, pv + soin);
    creerBouton(
      this,
      x,
      1050,
      600,
      120,
      `Se reposer\n+${soin} PV (${pv} → ${apres})`,
      () => this.choisir('repos'),
      30,
    );
    const possible = meditationPossible(this.run);
    const mediter = creerBouton(
      this,
      x,
      1185,
      600,
      120,
      possible ? 'Méditer\nUne amélioration au choix parmi 3' : 'Méditer\nRien à améliorer',
      () => possible && this.choisir('meditation'),
      30,
    );
    if (!possible) mediter.fond.setAlpha(0.5);
  }

  private choisir(choix: 'repos' | 'meditation'): void {
    const run = resoudreSanctuaire(this.run, choix);
    ecrireRun(stockage(), run);
    if (run.etape === 'draft') this.scene.start('Draft', { run, titre: 'Méditation' });
    else this.scene.start('Atelier', { run, grimoire: run.grimoire });
  }
}
