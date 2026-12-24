import Phaser from 'phaser';
import { COMBAT, COULEURS, ENNEMIS, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { regles } from '../systems/niveaux';
import { type Run, affronterBoss, elementairesBoss } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { creerCorps } from './ennemis';
import { stockage } from './stockage';
import { creerBouton, ficheDevoreuse, ficheGardien, nomBoss } from './ui';

/**
 * Présentation du boss du run (GDD §8) : sa fiche en clair avant le combat, pour adapter ses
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
    const gardien = this.run.boss === 'gardien';
    this.add.text(x, 80, nomBoss(this.run), { ...style, fontSize: 60 }).setOrigin(0.5);
    creerCorps(
      this,
      {
        id: 0,
        type: gardien ? 'gardien' : 'devoreuse',
        colonne: 0,
        rangee: 0,
        pv: 1,
        pvMax: 1,
        ...(this.run.variante && { element: this.run.variante }),
      },
      x,
      270,
    );
    const soin = regles(this.run.niveau).soins.repit;
    const mage = `Mage : PV ${this.run.pvMage}/${COMBAT.pvMage}`;
    // Au répit, elle remonte en haut de la grille avec les PV qu'il lui reste (GDD §8).
    const situation = gardien
      ? this.run.pvBoss === undefined
        ? `Il garde le sommet de la tour · ${mage}`
        : `Phase 2 · Lui : PV ${this.run.pvBoss}/${ENNEMIS.gardien.pv} · ${mage} (répit : +${soin})`
      : this.run.pvBoss === undefined
        ? `Elle t’attend au pied de la tour · ${mage}`
        : `Phase 2 · Elle : PV ${this.run.pvBoss}/${ENNEMIS.devoreuse.pv} · ${mage} (répit : +${soin})`;
    this.add.text(x, 430, situation, { ...style, fontSize: 26 }).setOrigin(0.5);
    const fiche = gardien
      ? ficheGardien(this.run.variante, this.run.pvBoss !== undefined, this.run.niveau)
      : ficheDevoreuse(this.run.variante, elementairesBoss(this.run), this.run.niveau);
    const texte = this.add
      .text(x, 490, fiche.join('\n\n'), {
        ...style,
        fontFamily: M.policeTexte,
        fontSize: 28,
        wordWrap: { width: LARGEUR_JEU - 80 },
      })
      .setOrigin(0.5, 0);
    // Une longue fiche (3 Élémentaires en phase 2) passerait sous le premier bouton.
    for (let t = 28; texte.height > 470 && t > 20;) texte.setFontSize(--t);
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
