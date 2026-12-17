import Phaser from 'phaser';
import { COLONNES, COULEURS, LARGEUR_JEU, RANGEES, TAILLE_CASE } from '../config';

const POLICE = 'Georgia, "Times New Roman", serif';

/** Écran provisoire du jalon 1 : titre, grille 5×7 vide et version, pour valider la chaîne de bout en bout. */
export class Accueil extends Phaser.Scene {
  constructor() {
    super('Accueil');
  }

  create(): void {
    const { width, height } = this.scale;
    const gauche = (LARGEUR_JEU - COLONNES * TAILLE_CASE) / 2;
    const haut = 200;

    this.add
      .text(width / 2, 100, 'KrazySpell', {
        fontFamily: POLICE,
        fontSize: 72,
        color: COULEURS.texte,
      })
      .setOrigin(0.5);

    // Grille de combat vide : un appui sur une case la marque, pour vérifier le tactile sur téléphone.
    for (let rangee = 0; rangee < RANGEES; rangee++) {
      for (let colonne = 0; colonne < COLONNES; colonne++) {
        const x = gauche + colonne * TAILLE_CASE + TAILLE_CASE / 2;
        const y = haut + rangee * TAILLE_CASE + TAILLE_CASE / 2;
        const caseGrille = this.add
          .rectangle(x, y, TAILLE_CASE - 6, TAILLE_CASE - 6, COULEURS.case)
          .setStrokeStyle(3, COULEURS.trait)
          .setInteractive();
        const marque = this.add.circle(x, y, TAILLE_CASE / 5).setStrokeStyle(8, COULEURS.trait);
        marque.setFillStyle(COULEURS.caseActive).setVisible(false);
        caseGrille.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () =>
          marque.setVisible(!marque.visible),
        );
      }
    }

    this.add
      .text(width / 2, haut + RANGEES * TAILLE_CASE + 50, 'Touchez une case', {
        fontFamily: POLICE,
        fontSize: 36,
        color: COULEURS.texte,
      })
      .setOrigin(0.5);

    this.add
      .text(width - 16, height - 16, `v${__APP_VERSION__}`, {
        fontFamily: POLICE,
        fontSize: 28,
        color: COULEURS.texte,
      })
      .setOrigin(1, 1);
  }
}
