import Phaser from 'phaser';
import { COULEURS, ECOLES, type Ecole, LARGEUR_JEU, META, MISE_EN_PAGE as M } from '../config';
import type { Relique } from '../systems/combat';
import {
  type Deblocable,
  type Meta,
  type Skin,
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

const { maillons, reliques, ecoles, options, skins } = META.verrouilles;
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

const nombre = (n: number) => `${n} éclat${n > 1 ? 's' : ''}`;
const dans = (liste: readonly string[], d: Deblocable) => liste.includes(d);

/** Nom et effet de ce qu'on débloque : une récompense comme au tirage, une école, une option, une robe. */
function libelle(d: Deblocable): [string, string] {
  if (dans(ecoles, d)) {
    const ecole = d as Ecole;
    return [`École : ${NOMS_ECOLES[ecole]}`, ECOLES[ecole].map(texteSort).join(' · ')];
  }
  if (dans(options, d)) return OPTIONS_SANDBOX[d as keyof typeof OPTIONS_SANDBOX];
  const robe = SKINS.find((s) => s.skin === d);
  if (robe) return [robe.nom, 'Portée partout, en siège et au sandbox'];
  const r: Recompense = dans(reliques, d)
    ? { type: 'relique', relique: d as Relique }
    : ({ type: d } as Recompense);
  return [nomRecompense(r), descriptionRecompense(r)];
}

/**
 * Méta-progression (GDD §9) : dépenser ses éclats pour le tirage (maillons, reliques), une école de
 * mage, les options du sandbox ou une robe. Toucher une ligne la choisit et montre son effet ; seul
 * « Débloquer » achète.
 */
export class Eclats extends Phaser.Scene {
  private onglet: Onglet = 'tirage';
  /** Rien à l'ouverture : un double appui sur « Éclats » ne doit pas tomber sur « Débloquer ». */
  private choisi: Deblocable | undefined;

  constructor() {
    super('Eclats');
  }

  init(data: { onglet?: Onglet; choisi?: Deblocable }): void {
    this.onglet = data.onglet ?? 'tirage';
    this.choisi = data.choisi;
  }

  create(): void {
    const meta = lireMeta(stockage());
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.text(x, 70, 'Éclats', { ...style, fontSize: 60 }).setOrigin(0.5);
    this.add
      .text(x, 135, `${nombre(meta.eclats)} · gagnés à chaque siège`, { ...style, fontSize: 28 })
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
      const acquis = meta.debloques.includes(d);
      const bouton = creerBouton(
        this,
        x,
        310 + i * 90,
        640,
        82,
        `${libelle(d)[0]} · ${acquis ? 'Débloqué' : nombre(prixDeblocage(d))}`,
        () => this.choisir(d),
        28,
      );
      if (d === this.choisi) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      if (!acquis && meta.eclats < prixDeblocage(d)) bouton.fond.setAlpha(0.5);
    });
    this.detail(meta);
    creerBouton(this, x, 1200, 480, 100, 'Retour', () => this.scene.start('Titre'), 34);
  }

  private choisir(d: Deblocable): void {
    this.scene.restart({ onglet: this.onglet, choisi: d });
  }

  /** Sous la liste : l'effet de la ligne choisie, ce qu'il restera, et « Débloquer ». */
  private detail(meta: Meta): void {
    const x = LARGEUR_JEU / 2;
    const d = this.choisi;
    const lignes = ['Touche une ligne pour la choisir'];
    if (d) {
      const reste = meta.eclats - prixDeblocage(d);
      const acquis = meta.debloques.includes(d);
      const solde = reste < 0 ? `Il te manque ${nombre(-reste)}` : `Il te restera ${nombre(reste)}`;
      lignes.splice(0, 1, libelle(d)[1], acquis ? 'Débloqué' : solde);
      if (!acquis && reste >= 0) {
        const acheter = () => {
          const apres = debloquer(meta, d);
          // Une robe se porte dès l'achat.
          ecrireMeta(stockage(), dans(skins, d) ? porter(apres, d as Skin) : apres);
          jouerSon(this, 'achat');
          this.choisir(d);
        };
        const libelleAchat = `Débloquer · ${nombre(prixDeblocage(d))}`;
        const bouton = creerBouton(this, x, 1078, 480, 100, libelleAchat, acheter, 34);
        bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      }
    }
    this.add
      .text(x, 965, lignes.join('\n'), {
        fontFamily: M.policeTexte,
        color: COULEURS.texte,
        align: 'center',
        fontSize: 28,
        wordWrap: { width: 660 },
      })
      .setOrigin(0.5);
  }

  /** Skins (GDD §11) : un appui choisit une robe verrouillée, ou porte une robe acquise. */
  private apparence(meta: Meta): void {
    SKINS.forEach(({ skin, nom, image }, i) => {
      const acquis = !skin || meta.debloques.includes(skin);
      const porte = meta.skin === skin;
      const etat = porte ? 'Porté' : acquis ? 'Toucher pour porter' : nombre(META.prix.skin);
      const y = 345 + i * 158;
      const bouton = creerBouton(
        this,
        LARGEUR_JEU / 2 + 60,
        y,
        520,
        146,
        `${nom}\n${etat}`,
        () => {
          if (!acquis) return this.choisir(skin);
          ecrireMeta(stockage(), porter(meta, skin));
          this.scene.restart({ onglet: 'apparence' });
        },
        28,
      );
      if (this.choisi ? this.choisi === skin : porte)
        bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      if (!acquis && meta.eclats < META.prix.skin) bouton.fond.setAlpha(0.5);
      this.add.image(130, y, image).setDisplaySize(140, 140);
    });
  }
}
