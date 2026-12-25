import Phaser from 'phaser';
import { COULEURS, ECOLES, LARGEUR_JEU, MISE_EN_PAGE as M } from '../config';
import { ecoles, lireMeta } from '../systems/meta';
import type { Run } from '../systems/run';
import { stockage } from './stockage';
import { lancerRun } from './Titre';
import { NOMS_ECOLES, REGLES_NIVEAUX, creerBouton, texteSort } from './ui';

/**
 * Départ d'un nouveau run : l'école (GDD §9) et le niveau de difficulté (§7). Affiché dès qu'une
 * autre école que l'Apprenti est débloquée, ou que le niveau 1 est ouvert.
 */
export class Ecole extends Phaser.Scene {
  /** Run sauvegardé que le nouveau remplacera : il n'est écrasé (et crédité) qu'au choix. */
  private remplace: Run | undefined;
  private niveau = 0;

  constructor() {
    super('Ecole');
  }

  init(data: { remplace?: Run }): void {
    this.remplace = data.remplace;
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    const meta = lireMeta(stockage());
    this.niveau = meta.niveau ?? 0;
    const ouvert = meta.niveauOuvert ?? 0;
    this.add.text(x, ouvert ? 70 : 100, 'Ton école', { ...style, fontSize: 60 }).setOrigin(0.5);
    if (ouvert) this.creerChoixNiveau(ouvert);
    ecoles(meta).forEach((ecole, i) => {
      const gagne = meta.victoires?.[ecole];
      const nom =
        NOMS_ECOLES[ecole] +
        (gagne === undefined ? '' : gagne ? ` · niveau ${gagne} gagné` : ' · siège gagné');
      creerBouton(
        this,
        x,
        (ouvert ? 460 : 320) + i * 250,
        640,
        230,
        [nom, ...ECOLES[ecole].map(texteSort)].join('\n'),
        () => lancerRun(this, ecole, this.remplace, this.niveau),
        28,
      );
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }

  /** − et + autour du niveau, la règle qu'il ajoute en dessous. */
  private creerChoixNiveau(ouvert: number): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    const titre = this.add.text(x, 180, '', { ...style, fontSize: 40 }).setOrigin(0.5);
    const regle = this.add
      .text(x, 285, '', {
        ...style,
        fontFamily: M.policeTexte,
        fontSize: 26,
        wordWrap: { width: LARGEUR_JEU - 80 },
      })
      .setOrigin(0.5);
    const changer = (pas: number) => {
      this.niveau = Phaser.Math.Clamp(this.niveau + pas, 0, ouvert);
      titre.setText(this.niveau ? `Niveau ${this.niveau}` : 'Niveau de base');
      const ajout = REGLES_NIVEAUX[this.niveau - 1];
      const avant = this.niveau > 1 ? `\n(et les règles des niveaux précédents)` : '';
      regle.setText(ajout ? ajout + avant : 'Les règles habituelles, sans rien de plus.');
      moins.fond.setAlpha(this.niveau > 0 ? 1 : 0.4);
      plus.fond.setAlpha(this.niveau < ouvert ? 1 : 0.4);
    };
    const moins = creerBouton(this, x - 230, 180, 110, 90, '−', () => changer(-1), 48);
    const plus = creerBouton(this, x + 230, 180, 110, 90, '+', () => changer(1), 48);
    changer(0);
  }
}
