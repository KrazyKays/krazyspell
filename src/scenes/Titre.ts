import Phaser from 'phaser';
import { COULEURS, HAUTEUR_JEU, LARGEUR_JEU, MISE_EN_PAGE as M, RUN } from '../config';
import { type Run, nouveauRun } from '../systems/run';
import { ecrireRun, lireRun } from '../systems/sauvegarde';
import { stockage } from './stockage';
import { creerBouton } from './ui';

/** Reprend un run là où il a été sauvegardé. */
export function reprendre(scene: Phaser.Scene, run: Run): void {
  if (run.etape === 'draft') scene.scene.start('Draft', { run });
  else if (run.etape === 'atelier') scene.scene.start('Atelier', { run, grimoire: run.grimoire });
  else scene.scene.start('Sandbox', { run });
}

/** Écran titre : reprendre le run sauvegardé, en commencer un, ou s'entraîner au sandbox. */
export class Titre extends Phaser.Scene {
  constructor() {
    super('Titre');
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 260, 'KrazySpell', { ...style, fontSize: 96 }).setOrigin(0.5);

    const enCours = lireRun(stockage());
    const reprenable = enCours && enCours.etape !== 'gagne' && enCours.etape !== 'perdu';
    let y = 560;
    if (reprenable) {
      const continuer = creerBouton(
        this,
        x,
        y,
        480,
        120,
        `Continuer le run\nCombat ${enCours.numero + 1}/${RUN.combats} · PV ${enCours.combat?.mage.pv ?? enCours.pvMage}`,
        () => reprendre(this, enCours),
        34,
      );
      continuer.fond.setFillStyle(COULEURS.boutonChoisi);
      y += 170;
    }
    creerBouton(
      this,
      x,
      y,
      480,
      120,
      reprenable ? 'Nouveau run\n(remplace le run en cours)' : 'Nouveau run',
      () => {
        const run = nouveauRun(Date.now());
        ecrireRun(stockage(), run);
        reprendre(this, run);
      },
      34,
    );
    creerBouton(this, x, y + 170, 480, 120, 'Sandbox', () => this.scene.start('Sandbox'), 34);

    // Version visible sans mode debug (AGENTS.md §7) : à donner avec un retour de test.
    this.add
      .text(x, HAUTEUR_JEU - 40, `v${__APP_VERSION__}`, { ...style, fontSize: 24 })
      .setOrigin(0.5);
  }
}
