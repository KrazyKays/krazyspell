import Phaser from 'phaser';
import { COULEURS, LARGEUR_JEU, META, MISE_EN_PAGE as M } from '../config';
import { REACTIONS_CARNET } from '../systems/combat';
import { lireMeta } from '../systems/meta';
import { stockage } from './stockage';
import { EFFETS_REACTIONS, creerBouton, nomEtat } from './ui';

/**
 * Carnet des réactions (GDD §5) : les découvertes montrent leur nom et leur effet, les autres leur
 * seule paire, comme piste à essayer.
 */
export class Carnet extends Phaser.Scene {
  constructor() {
    super('Carnet');
  }

  create(): void {
    const connues = lireMeta(stockage()).reactions ?? [];
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 60, 'Carnet', { ...style, fontSize: 56 }).setOrigin(0.5);
    this.add
      .text(
        x,
        120,
        `${connues.length}/${REACTIONS_CARNET.length} réactions · +${META.gains.reaction} éclat à chaque découverte`,
        { ...style, fontSize: 24 },
      )
      .setOrigin(0.5);
    REACTIONS_CARNET.forEach(({ paire, nom }, i) => {
      const vue = connues.includes(nom);
      const titre = `${paire.map(nomEtat).join(' + ')} : ${vue ? nom : '???'}`;
      const y = 200 + i * 98;
      const fond = this.add
        .rectangle(x, y, 640, 88, vue ? COULEURS.boutonChoisi : COULEURS.bouton)
        .setStrokeStyle(4, COULEURS.trait);
      this.add
        .text(x, y, vue ? `${titre}\n${EFFETS_REACTIONS[nom] ?? ''}` : titre, {
          ...style,
          fontFamily: M.policeTexte,
          fontSize: 24,
          wordWrap: { width: fond.width - 20 },
        })
        .setOrigin(0.5);
    });
    creerBouton(this, x, 1210, 480, 90, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
