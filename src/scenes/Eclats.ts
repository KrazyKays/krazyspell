import Phaser from 'phaser';
import { COULEURS, LARGEUR_JEU, META, MISE_EN_PAGE as M } from '../config';
import type { Relique } from '../systems/combat';
import {
  type Deblocable,
  DEBLOCABLES,
  debloquer,
  ecrireMeta,
  lireMeta,
  prixDeblocage,
} from '../systems/meta';
import type { Recompense } from '../systems/recompenses';
import { stockage } from './stockage';
import { creerBouton, descriptionRecompense, nomRecompense } from './ui';

/** Ce qu'on débloque, montré comme la récompense qu'il deviendra dans le tirage. */
const enRecompense = (d: Deblocable): Recompense =>
  (META.verrouilles.reliques as readonly string[]).includes(d)
    ? { type: 'relique', relique: d as Relique }
    : ({ type: d } as Recompense);

/** Méta-progression (GDD §9) : dépenser ses éclats pour ajouter des maillons et reliques au tirage. */
export class Eclats extends Phaser.Scene {
  constructor() {
    super('Eclats');
  }

  create(): void {
    const meta = lireMeta(stockage());
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 80, 'Éclats', { ...style, fontSize: 60 }).setOrigin(0.5);
    this.add
      .text(x, 150, `${meta.eclats} éclat${meta.eclats > 1 ? 's' : ''} · gagnés à chaque run`, {
        ...style,
        fontSize: 28,
      })
      .setOrigin(0.5);
    DEBLOCABLES.forEach((d, i) => {
      const r = enRecompense(d);
      const acquis = meta.debloques.includes(d);
      const etat = acquis ? 'Débloqué' : `${prixDeblocage(d)} éclats`;
      const bouton = creerBouton(
        this,
        x,
        260 + i * 128,
        640,
        116,
        `${nomRecompense(r)} · ${etat}\n${descriptionRecompense(r)}`,
        () => {
          const apres = debloquer(meta, d);
          if (apres === meta) return;
          ecrireMeta(stockage(), apres);
          this.scene.restart();
        },
        24,
      );
      if (acquis) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      else if (meta.eclats < prixDeblocage(d)) bouton.fond.setAlpha(0.5);
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
