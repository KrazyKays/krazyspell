import Phaser from 'phaser';
import { COULEURS, ECOLES, type Ecole, LARGEUR_JEU, META, MISE_EN_PAGE as M } from '../config';
import type { Relique } from '../systems/combat';
import {
  type Deblocable,
  type Meta,
  debloquer,
  ecrireMeta,
  lireMeta,
  porter,
  prixDeblocage,
} from '../systems/meta';
import type { Recompense } from '../systems/recompenses';
import { jouerSon } from './sons';
import { stockage } from './stockage';
import {
  NOMS_ECOLES,
  OPTIONS_SANDBOX,
  SKINS,
  creerBouton,
  descriptionRecompense,
  nomRecompense,
  texteSort,
} from './ui';

type Onglet = 'tirage' | 'ecoles' | 'apparence';

const { maillons, reliques, ecoles, options } = META.verrouilles;
const ONGLETS: Record<Onglet, readonly Deblocable[]> = {
  tirage: [...maillons, ...reliques],
  ecoles: [...ecoles, ...options],
  apparence: [],
};
const TITRES: Record<Onglet, string> = {
  tirage: 'Tirage',
  ecoles: 'Écoles, sandbox',
  apparence: 'Apparence',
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
    (['tirage', 'ecoles', 'apparence'] as const).forEach((onglet, i) => {
      const bouton = creerBouton(
        this,
        x + (i - 1) * 216,
        215,
        208,
        80,
        TITRES[onglet],
        () => this.scene.restart({ onglet }),
        24,
      );
      if (onglet === this.onglet) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
    });
    if (this.onglet === 'apparence') this.apparence(meta);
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
          jouerSon(this, 'achat');
          this.scene.restart({ onglet: this.onglet });
        },
        24,
      );
      if (acquis) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      else if (meta.eclats < prixDeblocage(d)) bouton.fond.setAlpha(0.5);
    });
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }

  /** Skins (GDD §11) : un appui achète un skin verrouillé, ou porte un skin acquis. */
  private apparence(meta: Meta): void {
    SKINS.forEach(({ skin, nom, image }, i) => {
      const acquis = !skin || meta.debloques.includes(skin);
      const porte = meta.skin === skin;
      const etat = porte ? 'Porté' : acquis ? 'Toucher pour porter' : `${META.prix.skin} éclats`;
      const y = 370 + i * 180;
      const bouton = creerBouton(
        this,
        LARGEUR_JEU / 2 + 60,
        y,
        520,
        160,
        `${nom}\n${etat}`,
        () => {
          const apres = acquis ? porter(meta, skin) : porter(debloquer(meta, skin), skin);
          if (apres === meta) return;
          ecrireMeta(stockage(), apres);
          if (!acquis) jouerSon(this, 'achat');
          this.scene.restart({ onglet: 'apparence' });
        },
        28,
      );
      if (porte) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      else if (!acquis && meta.eclats < META.prix.skin) bouton.fond.setAlpha(0.5);
      this.add.image(130, y, image).setDisplaySize(150, 150);
    });
  }
}
