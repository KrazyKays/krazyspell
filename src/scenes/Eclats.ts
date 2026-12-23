import Phaser from 'phaser';
import { COULEURS, ECOLES, type Ecole, LARGEUR_JEU, META, MISE_EN_PAGE as M } from '../config';
import type { Relique } from '../systems/combat';
import { type Deblocable, debloquer, ecrireMeta, lireMeta, prixDeblocage } from '../systems/meta';
import type { Recompense } from '../systems/recompenses';
import { stockage } from './stockage';
import {
  NOMS_ECOLES,
  OPTIONS_SANDBOX,
  creerBouton,
  descriptionRecompense,
  nomRecompense,
  texteSort,
} from './ui';

type Onglet = 'tirage' | 'ecoles';

const { maillons, reliques, ecoles, options } = META.verrouilles;
const ONGLETS: Record<Onglet, readonly Deblocable[]> = {
  tirage: [...maillons, ...reliques],
  ecoles: [...ecoles, ...options],
};

const dans = (liste: readonly string[], d: Deblocable) => liste.includes(d);

/** Nom et effet de ce qu'on débloque : une récompense comme au tirage, une école, une option. */
function libelle(d: Deblocable): [string, string] {
  if (dans(ecoles, d)) {
    const ecole = d as Ecole;
    return [`École : ${NOMS_ECOLES[ecole]}`, ECOLES[ecole].map(texteSort).join(' · ')];
  }
  if (dans(options, d)) return OPTIONS_SANDBOX[d as keyof typeof OPTIONS_SANDBOX];
  const r: Recompense = dans(reliques, d)
    ? { type: 'relique', relique: d as Relique }
    : ({ type: d } as Recompense);
  return [nomRecompense(r), descriptionRecompense(r)];
}

/**
 * Méta-progression (GDD §9) : dépenser ses éclats pour le tirage (maillons, reliques), ou pour une
 * école de mage et les options du sandbox.
 */
export class Eclats extends Phaser.Scene {
  private onglet: Onglet = 'tirage';

  constructor() {
    super('Eclats');
  }

  init(data: { onglet?: Onglet }): void {
    this.onglet = data.onglet ?? 'tirage';
  }

  create(): void {
    const meta = lireMeta(stockage());
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 70, 'Éclats', { ...style, fontSize: 60 }).setOrigin(0.5);
    this.add
      .text(x, 135, `${meta.eclats} éclat${meta.eclats > 1 ? 's' : ''} · gagnés à chaque run`, {
        ...style,
        fontSize: 28,
      })
      .setOrigin(0.5);
    (['tirage', 'ecoles'] as const).forEach((onglet, i) => {
      const titre = onglet === 'tirage' ? 'Tirage' : 'Écoles et sandbox';
      const bouton = creerBouton(
        this,
        x + (i - 0.5) * 320,
        215,
        310,
        80,
        titre,
        () => this.scene.restart({ onglet }),
        28,
      );
      if (onglet === this.onglet) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
    });
    ONGLETS[this.onglet].forEach((d, i) => {
      const [nom, effet] = libelle(d);
      const acquis = meta.debloques.includes(d);
      const etat = acquis ? 'Débloqué' : `${prixDeblocage(d)} éclats`;
      const bouton = creerBouton(
        this,
        x,
        330 + i * 124,
        640,
        116,
        `${nom} · ${etat}\n${effet}`,
        () => {
          const apres = debloquer(meta, d);
          if (apres === meta) return;
          ecrireMeta(stockage(), apres);
          this.scene.restart({ onglet: this.onglet });
        },
        24,
      );
      if (acquis) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      else if (meta.eclats < prixDeblocage(d)) bouton.fond.setAlpha(0.5);
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }
}
