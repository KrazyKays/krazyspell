import Phaser from 'phaser';
import {
  ANIMATION,
  RUN,
  SPECIAUX,
  COLONNES,
  COULEURS,
  ADVERSAIRES_SANDBOX,
  GRIMOIRE_DEPART,
  LARGEUR_JEU,
  MISE_EN_PAGE as M,
  RANGEES,
  SON,
  TAILLE_CASE,
} from '../config';
import {
  type Case,
  type Combat,
  type Element,
  manaMax,
  type Ennemi,
  type Evenement,
  type Sort,
  coutLancer,
  dejaLance,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
  occupe,
  taille,
} from '../systems/combat';
import { type Grimoire, estForme, sortValide } from '../systems/grimoire';
import { type Options, ecrireOptions, lireOptions, vitesseSuivante } from '../systems/options';
import {
  type Run,
  demarrerCombat,
  elementairesBoss,
  enRouteVersBoss,
  finirCombat,
} from '../systems/run';
import { toursAvantAvancee } from '../systems/siege';
import { hauteur, sonAnnonce } from '../systems/sons';
import { defiReussi, suivreDefi } from '../systems/defis';
import { ecrireRun, effacerRun } from '../systems/sauvegarde';
import type { Reglages } from './Entrainement';
import { crediter, decouvrir, ecrireMeta, lireMeta } from '../systems/meta';
import { anneau, creerEmetteurs, deplacerProjectile, eclater } from './effets';
import { baisserMusique, jouerMusique } from './musique';
import { creerBoutonVolume, jouerSon } from './sons';
import { stockage } from './stockage';
import { SERRURE, creerCorps, dessinerCadenas, dessinerIntention } from './ennemis';
import { IMAGES_DECOR, dessinerCase, dessinerEtat, dessinerPiege } from './terrain';
import {
  type Bouton,
  afficherFiche,
  creerBouton,
  descriptionCase,
  descriptionEnnemi,
  ficheDevoreuse,
  ficheGardien,
  serrureGardien,
  nomMaillon,
  DEFIS_TEXTE,
  imageMage,
  libeller,
} from './ui';

const GAUCHE_GRILLE = (LARGEUR_JEU - COLONNES * TAILLE_CASE) / 2;
// 4 emplacements de sorts + « Fin du tour ».
const LARGEUR_BOUTON = (LARGEUR_JEU - 6 * M.marge) / 5;

function centreCase(colonne: number, rangee: number): { x: number; y: number } {
  return {
    x: GAUCHE_GRILLE + colonne * TAILLE_CASE + TAILLE_CASE / 2,
    y: M.hautGrille + rangee * TAILLE_CASE + TAILLE_CASE / 2,
  };
}

/** Centre du carré occupé : la Dévoreuse (2×2) est repérée par sa case en haut à gauche. */
function centreEnnemi(e: Pick<Ennemi, 'type'>, c: Case): { x: number; y: number } {
  const decalage = (taille(e) - 1) / 2;
  return centreCase(c.colonne + decalage, c.rangee + decalage);
}

/** Particules des annonces : celles de l'élément en cause, sinon des étincelles neutres. */
const EFFETS_ANNONCES: Record<string, Element> = {
  Explosion: 'flamme',
  Incendie: 'flamme',
  Embrasement: 'flamme',
  Pousse: 'seve',
  Prolifération: 'seve',
  Conduction: 'foudre',
  Surcharge: 'foudre',
  Gel: 'givre',
  Enlisement: 'seve',
  'Ronces gelées': 'givre',
  Éclats: 'givre',
};

interface VueEnnemi {
  conteneur: Phaser.GameObjects.Container;
  pv: Phaser.GameObjects.Text;
  etat: Phaser.GameObjects.Graphics;
  intention: Phaser.GameObjects.Graphics;
  /** Cadenas du Gardien, à part : l'icône d'état se redessine sans l'effacer. */
  cadenas: Phaser.GameObjects.Graphics;
}

/**
 * Scène de combat. Sans run : le sandbox (GDD §10), combat d'entraînement rejouable.
 * Avec un run : le combat en cours du run, sauvegardé après chaque action (reprise exacte).
 */
export class Sandbox extends Phaser.Scene {
  combat!: Combat;
  private grimoire: Grimoire = GRIMOIRE_DEPART;
  private sortChoisi: number | undefined;
  /** Vrai pendant une animation : les appuis sont ignorés (lu aussi par les tests e2e). */
  occupe = false;
  private vues = new Map<number, VueEnnemi>();
  private boutonsSorts: Bouton[] = [];
  private consigne!: Phaser.GameObjects.Text;
  private infosMage!: Phaser.GameObjects.Text;
  /** En run : numéro de défense et tours avant que la menace avance (GDD §7). */
  private infoRun: Phaser.GameObjects.Text | undefined;
  private cases: Phaser.GameObjects.Rectangle[] = [];
  private terrain!: Phaser.GameObjects.Graphics;
  /** Image de décor de chaque case (rangée × COLONNES + colonne), cachée sans décor. */
  private decors: Phaser.GameObjects.Image[] = [];
  private emetteurs!: ReturnType<typeof creerEmetteurs>;
  private options: Options = lireOptions(stockage());
  /** Run en cours ; absent dans le sandbox. */
  private run: Run | undefined;
  /** Réactions découvertes par l'action en cours, pas encore annoncées. */
  private nouvelles = new Set<string>();
  /** Sandbox : adversaire et mana toujours plein, débloqués avec les éclats. */
  private entrainement: Reglages | undefined;

  constructor() {
    super('Sandbox');
  }

  init(data: { grimoire?: Grimoire; run?: Run; entrainement?: Reglages }): void {
    this.run = data.run && demarrerCombat(data.run);
    this.entrainement = data.entrainement;
    this.grimoire = this.run?.grimoire ?? data.grimoire ?? GRIMOIRE_DEPART;
  }

  create(): void {
    this.niveauOuvert = undefined;
    const { ennemis, gabarit } = ADVERSAIRES_SANDBOX[this.entrainement?.adversaire ?? 'melange'];
    this.combat = this.run?.combat ?? creerCombat(ennemis, gabarit);
    this.sauver();
    const boss = this.run && enRouteVersBoss(this.run);
    jouerMusique(!boss ? 'combat' : this.run?.pvBoss === undefined ? 'boss' : 'boss2');
    // Tous les autres écrans partagent le thème calme.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => jouerMusique('calme'));
    this.sortChoisi = undefined;
    this.occupe = false;
    this.vues = new Map();
    this.boutonsSorts = [];
    this.cases = [];
    this.decors = [];
    const style = { fontFamily: M.police, color: COULEURS.texte };

    // À droite des boutons Grimoire et vitesse ; les descriptions du terrain tiennent sur 2-3 lignes.
    const largeurConsigne =
      LARGEUR_JEU - M.largeurBoutonGrimoire - M.largeurBoutonVitesse - 4 * M.marge;
    this.consigne = this.add
      .text(LARGEUR_JEU - M.marge - largeurConsigne / 2, M.hautGrille / 2, '', {
        ...style,
        fontSize: 28,
        align: 'center',
        wordWrap: { width: largeurConsigne },
      })
      .setOrigin(0.5);

    // Le sol de la cour, sous des cases translucides (GDD §11).
    this.add
      .image(LARGEUR_JEU / 2, M.hautGrille, 'sol')
      .setOrigin(0.5, 0)
      .setDisplaySize(COLONNES * TAILLE_CASE, RANGEES * TAILLE_CASE);
    for (let rangee = 0; rangee < RANGEES; rangee++) {
      for (let colonne = 0; colonne < COLONNES; colonne++) {
        const { x, y } = centreCase(colonne, rangee);
        const taille = TAILLE_CASE - M.ecartCase;
        const caseGrille = this.add
          .rectangle(x, y, taille, taille, COULEURS.case, M.opaciteCase)
          .setStrokeStyle(3, COULEURS.trait)
          .setInteractive();
        caseGrille.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () =>
          this.toucherCase(colonne, rangee),
        );
        this.cases.push(caseGrille);
      }
    }
    // Au-dessus des cases, sous les ennemis (créés ensuite) ; état au sol et brume sur le décor.
    for (let k = 0; k < RANGEES * COLONNES; k++) {
      const { x, y } = centreCase(k % COLONNES, Math.floor(k / COLONNES));
      this.decors.push(
        this.add
          .image(x, y, 'rocher')
          .setDisplaySize(TAILLE_CASE * 0.86, TAILLE_CASE * 0.86)
          .setVisible(false),
      );
    }
    this.terrain = this.add.graphics();
    this.emetteurs = creerEmetteurs(this);

    this.infosMage = this.add
      .text(LARGEUR_JEU / 2, M.yMage, '', { ...style, fontSize: 34 })
      .setOrigin(0.5);
    this.add
      .image(LARGEUR_JEU - M.marge - 46, M.yMage - 6, imageMage(lireMeta(stockage()).skin))
      .setDisplaySize(72, 72);

    this.grimoire.forEach((_, i) => {
      this.boutonsSorts.push(this.creerBoutonBas(i, '', () => this.choisirSort(i)));
    });
    this.creerBoutonBas(this.grimoire.length, 'Fin du\ntour', () => this.terminerTour());
    // Réécrire le grimoire relance le combat : il ne change qu'entre deux combats (GDD §4).
    const g = M.largeurBoutonGrimoire;
    if (this.run) {
      // En run, le grimoire ne se réécrit qu'entre deux combats (GDD §4).
      this.infoRun = this.add
        .text(M.marge + g / 2, M.hautGrille / 2, '', { ...style, fontSize: 22, align: 'center' })
        .setOrigin(0.5);
    } else {
      creerBouton(this, M.marge + g / 2, M.hautGrille / 2, g, 80, 'Grimoire', () => {
        const fini = issue(this.combat) !== 'en cours';
        if (!this.occupe || fini) {
          this.scene.start('Atelier', { grimoire: this.grimoire, entrainement: this.entrainement });
        }
      });
    }
    // Vitesse des animations (GDD §11) ; elle s'applique au prochain sort ou tour.
    const xVitesse = 2 * M.marge + g + M.largeurBoutonVitesse / 2;
    const vitesse = creerBouton(
      this,
      xVitesse,
      M.hautGrille / 2,
      M.largeurBoutonVitesse,
      80,
      '',
      () => {
        // Relues : le volume a pu changer depuis.
        this.options = {
          ...lireOptions(stockage()),
          vitesse: vitesseSuivante(this.options.vitesse),
        };
        ecrireOptions(stockage(), this.options);
        vitesse.texte.setText(`×${this.options.vitesse}`);
      },
    );
    vitesse.texte.setText(`×${this.options.vitesse}`);

    creerBoutonVolume(this, M.marge + M.boutonVolume.largeur / 2, M.yMage);

    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, (e: KeyboardEvent) => {
      // Une touche maintenue se répète : sans ce filtre, Espace enchaînerait plusieurs tours.
      if (e.repeat) return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index < this.grimoire.length) this.choisirSort(index);
      if (e.key === ' ' || e.key === 'Enter') this.terminerTour();
    });

    this.synchroniser();
  }

  /** Consigne en haut à droite ; un texte long (ennemi champion et son état) passe en plus petit. */
  private ecrireConsigne(texte: string): void {
    this.consigne.setFontSize(28).setText(texte);
    if (this.consigne.height > M.hautGrille - M.marge) this.consigne.setFontSize(22);
  }

  private creerBoutonBas(index: number, libelle: string, action: () => void): Bouton {
    const x = M.marge + LARGEUR_BOUTON / 2 + index * (LARGEUR_BOUTON + M.marge);
    return creerBouton(this, x, M.ySorts, LARGEUR_BOUTON, M.hauteurBouton, libelle, action, 22);
  }

  private sortCourant(): Sort | undefined {
    return this.sortChoisi === undefined ? undefined : this.grimoire[this.sortChoisi];
  }

  private choisirSort(index: number): void {
    if (this.occupe) return;
    const sort = this.grimoire[index];
    if (!sort || !sortValide(sort)) return;
    if (dejaLance(this.combat, index)) {
      this.ecrireConsigne('Déjà lancé ce tour');
      return;
    }
    if (coutLancer(this.combat, sort) > this.combat.mage.mana) {
      this.ecrireConsigne('Pas assez de mana');
      return;
    }
    this.sortChoisi = this.sortChoisi === index ? undefined : index;
    this.synchroniser();
  }

  private toucherCase(colonne: number, rangee: number): void {
    const sort = this.sortCourant();
    if (this.occupe) return;
    if (!sort) {
      // Sans sort choisi, un appui explique le terrain (pas d'info au survol seul).
      const ennemi = this.combat.ennemis.find((e) => occupe(e, { colonne, rangee }));
      if (ennemi?.type === 'devoreuse') {
        const regurgites = this.run && elementairesBoss(this.run);
        afficherFiche(
          this,
          'La Dévoreuse',
          ficheDevoreuse(ennemi.element ?? null, regurgites, this.run?.niveau),
        );
        return;
      }
      if (ennemi?.type === 'gardien') {
        afficherFiche(this, 'Le Gardien', [
          serrureGardien(ennemi),
          ...ficheGardien(ennemi.escorte ?? null, ennemi.phase2, this.run?.niveau),
        ]);
        return;
      }
      const t = this.combat.terrain[rangee]?.[colonne];
      const piege = this.combat.pieges?.find(
        (p) => p.lieu.colonne === colonne && p.lieu.rangee === rangee,
      );
      const description = ennemi
        ? descriptionEnnemi(ennemi, this.run?.niveau)
        : t && descriptionCase(t, piege);
      this.ecrireConsigne(description || 'Choisis un sort');
      return;
    }
    const avant = this.combat;
    const resultat = lancerSort(avant, sort, { colonne, rangee }, this.sortChoisi);
    this.combat = this.remplir(resultat.combat);
    this.noterReactions(resultat.evenements);
    // Sauver avant l'animation : fermer le jeu pendant qu'elle joue n'annule pas l'action.
    this.sauver();
    // Un sort ne sert qu'une fois par tour : la main est libérée pour le suivant.
    this.sortChoisi = undefined;
    const arrivee = resultat.trajet[0] ?? { colonne, rangee };
    this.jouer(resultat.evenements, avant, { sort, arrivee });
  }

  /**
   * Carnet (GDD §5) : les réactions jamais vues sont notées tout de suite (avant l'animation,
   * comme la sauvegarde), et annoncées quand leur animation passe.
   */
  private noterReactions(evenements: readonly Evenement[]): void {
    const noms = evenements.flatMap((e) => (e.type === 'reaction' ? [e.nom] : []));
    const { meta, nouvelles } = decouvrir(lireMeta(stockage()), noms);
    if (nouvelles.length === 0) return;
    ecrireMeta(stockage(), meta);
    for (const n of nouvelles) this.nouvelles.add(n);
  }

  /** Option « Mana toujours plein » du sandbox. */
  private remplir(combat: Combat): Combat {
    if (!this.entrainement?.manaPlein) return combat;
    return { ...combat, mage: { ...combat.mage, mana: manaMax(combat) } };
  }

  private terminerTour(): void {
    if (this.occupe || issue(this.combat) !== 'en cours') return;
    this.sortChoisi = undefined;
    const avant = this.combat;
    const resultat = finDuTour(avant);
    this.combat = this.remplir(resultat.combat);
    this.noterReactions(resultat.evenements);
    this.sauver();
    this.jouer(resultat.evenements, avant);
  }

  /**
   * Joue les événements un par un (GDD §11 : le sort se suit des yeux), puis remet l'affichage en
   * phase avec l'état. Pour un sort, le projectile part du mage vers sa première case.
   */
  private jouer(
    evenements: Evenement[],
    avant: Combat,
    lancement?: { sort: Sort; arrivee: Case },
  ): void {
    this.occupe = true;
    const vitesse = this.options.vitesse;
    let t = 0;
    /** Programme une étape à l'instant courant ; elle occupe `duree` ms à la vitesse ×1. */
    const etape = (duree: number, action: (d: number) => void) => {
      this.time.delayedCall(t / vitesse, () => action(duree / vitesse));
      t += duree;
    };
    const pv = new Map(avant.ennemis.map((e) => [e.id, e.pv]));
    const position = (c: Case) => centreCase(c.colonne, c.rangee);

    let projectile: Phaser.GameObjects.Arc | undefined;
    let element: Element | undefined;
    let ici: Case | undefined;
    /** Éléments déjà libérés par ce sort : chacun sonne plus haut que le précédent. */
    let note = 0;
    // Le Trait touche chaque case de sa colonne : animation accélérée, sans annoncer chaque élément.
    const trait = lancement?.sort[0]?.type === 'trait';
    if (lancement) {
      // Ce qui suit un Piège part plus tard : le projectile prend le premier élément d'avant.
      const fin = lancement.sort.findIndex((m) => m.type === 'piege');
      const immediat = fin < 0 ? lancement.sort : lancement.sort.slice(0, fin);
      element = immediat.find((m) => m.type === 'element')?.element;
      ici = lancement.arrivee;
      const arrivee = position(ici);
      // Le Trait part du bas de sa colonne, l'Impact est lancé en cloche depuis le mage.
      const depart = trait
        ? { x: arrivee.x, y: M.hautGrille + RANGEES * TAILLE_CASE + 20 }
        : { x: LARGEUR_JEU / 2, y: M.yMage };
      const p = this.add
        .circle(depart.x, depart.y, 16, element ? COULEURS[element] : COULEURS.etincelle)
        .setStrokeStyle(4, COULEURS.trait)
        .setDepth(8);
      projectile = p;
      etape(ANIMATION.vol, (d) =>
        deplacerProjectile(this, p, depart, arrivee, element ?? 'neutre', d, !trait),
      );
    }

    for (const ev of evenements) {
      const vue = 'id' in ev ? this.vues.get(ev.id) : undefined;
      switch (ev.type) {
        case 'impact': {
          const p = projectile;
          if (!p) break;
          const de = ici && position(ici);
          const vers = position(ev.lieu);
          if (de && (de.x !== vers.x || de.y !== vers.y)) {
            etape(trait ? ANIMATION.caseTrait : ANIMATION.trajet, (d) => {
              p.setAlpha(1);
              deplacerProjectile(this, p, de, vers, ev.element, d, false);
            });
          }
          ici = ev.lieu;
          // Changement d'élément en cours de sort : anneau et nom du nouvel élément.
          if (!trait && element && element !== ev.element) {
            const nouveau = ev.element;
            etape(ANIMATION.changement, (d) => {
              p.setFillStyle(COULEURS[nouveau]);
              anneau(this, vers, nouveau, d);
              this.texteFlottant(
                vers.x,
                vers.y - 60,
                `→ ${nomMaillon({ type: 'element', element: nouveau })}`,
                COULEURS.trait,
              );
            });
          }
          element = ev.element;
          const touche = ev.element;
          const detune = hauteur(note++);
          etape(trait ? ANIMATION.caseTrait : ANIMATION.impact, (d) => {
            p.setFillStyle(COULEURS[touche]).setAlpha(1);
            eclater(this.emetteurs, touche, vers);
            jouerSon(this, touche, { detune });
            // Une fois l'élément libéré, il s'efface pour laisser lire les PV de la cible.
            this.tweens.add({ targets: p, alpha: 0.25, duration: d });
          });
          break;
        }
        case 'degats':
          etape(ANIMATION.degats, () => {
            if (!vue) return;
            jouerSon(this, 'degats');
            const reste = Math.max(0, (pv.get(ev.id) ?? 0) - ev.montant);
            pv.set(ev.id, reste);
            vue.pv.setText(String(reste));
            this.texteFlottant(
              vue.conteneur.x,
              vue.conteneur.y - 50,
              `-${ev.montant}`,
              COULEURS.frappe,
            );
          });
          break;
        case 'etat':
          etape(0, () => {
            if (!vue) return;
            vue.etat.clear();
            dessinerEtat(vue.etat, ev.element, TAILLE_CASE * 0.3, -TAILLE_CASE * 0.3, 18, ev.fort);
          });
          break;
        case 'reaction':
        case 'terrain': {
          const lieu = position(ev.lieu);
          const effet = EFFETS_ANNONCES[ev.nom] ?? 'neutre';
          const son = sonAnnonce(ev.type, ev.nom);
          // La réaction reprend la note de l'élément qui la provoque ; les autres ont la leur.
          const detune = son === 'reaction' ? hauteur(Math.max(0, note - 1)) : 0;
          // La serrure du Gardien change au moment où on l'annonce, pas à la fin de l'animation.
          const gardien = avant.ennemis.find((e) => e.type === 'gardien');
          const serrure = gardien && this.vues.get(gardien.id);
          etape(ev.type === 'reaction' ? ANIMATION.reaction : ANIMATION.terrain, () => {
            if (serrure && (ev.nom === 'Serrure ouverte' || ev.nom === 'Assommé'))
              this.dessinerCadenas(serrure, false);
            if (serrure && ev.nom === 'Gardes relevés') this.dessinerCadenas(serrure, true);
            eclater(this.emetteurs, effet, lieu);
            jouerSon(this, son, { detune });
            this.texteFlottant(lieu.x, lieu.y - 90, ev.nom, COULEURS.trait);
            // Juste sous le nom (ramené sous l'en-tête en haut de grille, comme lui).
            if (this.nouvelles.delete(ev.nom)) {
              const y = Math.max(lieu.y - 90, M.hautGrille + 40) + 40;
              this.texteFlottant(lieu.x, y, 'Nouvelle réaction !', COULEURS.trait);
            }
          });
          break;
        }
        case 'deplacement':
          etape(ANIMATION.deplacement, (d) => {
            if (!vue) return;
            const qui = avant.ennemis.find((e) => e.id === ev.id);
            const { x, y } = qui ? centreEnnemi(qui, ev.vers) : position(ev.vers);
            this.tweens.add({ targets: vue.conteneur, x, y, duration: d, ease: 'Quad.easeOut' });
          });
          break;
        case 'collision':
          etape(ANIMATION.collision, (d) => {
            if (!vue) return;
            jouerSon(this, 'collision');
            this.tweens.add({
              targets: vue.conteneur,
              angle: 12,
              duration: d / 4,
              yoyo: true,
              repeat: 1,
            });
          });
          break;
        case 'mort':
          etape(ANIMATION.mort, () => {
            jouerSon(this, 'mort');
            if (vue) this.retirerVue(ev.id, vue);
          });
          break;
        case 'frappe': {
          const qui = avant.ennemis.find((e) => e.id === ev.id);
          const tir = qui && ['tirer', 'avancerTirer'].includes(intention(avant, qui));
          etape(ANIMATION.frappe, (d) => {
            if (tir) jouerSon(this, 'tir');
            jouerSon(this, 'coup', { delay: tir ? SON.retardTir / vitesse : 0 });
            this.texteFlottant(LARGEUR_JEU - 90, M.yMage, `-${ev.degats} PV`, COULEURS.frappe);
            this.cameras.main.shake(d, 0.004);
          });
          break;
        }
        case 'insensible':
          etape(ANIMATION.insensible, () => {
            jouerSon(this, 'metal');
            if (vue)
              this.texteFlottant(
                vue.conteneur.x,
                vue.conteneur.y - 90,
                'Insensible',
                COULEURS.trait,
              );
          });
          break;
      }
    }
    etape(0, () => {
      projectile?.destroy();
      this.synchroniser();
      this.occupe = false;
      this.afficherIssue();
    });
  }

  /** Niveau de difficulté que ce run vient d'ouvrir, à annoncer. */
  private niveauOuvert: number | undefined;

  /** En run : sauvegarde le combat tel quel, ou la suite du run s'il est fini. */
  private sauver(): void {
    // Run déjà fini : ses éclats sont crédités, le refinir les compterait deux fois.
    if (!this.run || this.run.etape === 'gagne' || this.run.etape === 'perdu') return;
    this.run = finirCombat({ ...this.run, combat: this.combat });
    if (this.run.etape === 'gagne' || this.run.etape === 'perdu') {
      const avant = lireMeta(stockage());
      const apres = crediter(avant, this.run);
      if (apres.niveauOuvert !== avant.niveauOuvert) this.niveauOuvert = apres.niveauOuvert;
      ecrireMeta(stockage(), apres);
      effacerRun(stockage());
    } else ecrireRun(stockage(), this.run);
  }

  private texteFlottant(x: number, yVoulu: number, texte: string, couleur: number): void {
    // Sous l'en-tête : un texte de la première rangée monterait sur les boutons.
    const y = Math.max(yVoulu, M.hautGrille + 40);
    const t = this.add
      .text(x, y, texte, {
        fontFamily: M.police,
        fontSize: 34,
        fontStyle: 'bold',
        color: `#${couleur.toString(16).padStart(6, '0')}`,
        stroke: COULEURS.texteClair,
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(10);
    this.tweens.add({
      targets: t,
      y: y - 60,
      alpha: 0,
      duration: M.dureeAnimation * 4,
      onComplete: () => t.destroy(),
    });
  }

  private synchroniser(): void {
    const { mage, ennemis } = this.combat;
    const defi = suivreDefi(this.combat);
    if (defi && this.combat.defi) {
      // Le statut est dit par un symbole, pas seulement par une couleur (AGENTS.md §6).
      const symbole = { 'en cours': '', reussi: ' ✔', rate: ' ✘' }[defi.statut];
      const nom = DEFIS_TEXTE[this.combat.defi.nom][0];
      this.infosMage
        .setFontSize(28)
        .setText(`PV ${mage.pv}   Mana ${mage.mana}   ⚑ ${nom} ${defi.progres}${symbole}`);
    } else this.infosMage.setText(`Mage   PV ${mage.pv}   Mana ${mage.mana}`);
    if (this.run && enRouteVersBoss(this.run))
      this.infoRun?.setText(
        this.run.boss === 'gardien'
          ? this.run.pvBoss !== undefined && this.run.etape === 'combat'
            ? 'Gardien\nphase 2'
            : 'Le\nGardien'
          : this.run.pvBoss !== undefined && this.run.etape === 'combat'
            ? 'Dévoreuse\nphase 2'
            : 'La\nDévoreuse',
      );
    else if (this.run) {
      const x = toursAvantAvancee(this.combat);
      this.infoRun?.setText(
        `Défense ${this.run.numero + 1}/${RUN.combats}\nMenace dans\n${x} tour${x > 1 ? 's' : ''}`,
      );
    }

    const sort = this.sortCourant();
    if (!sort) this.ecrireConsigne('Choisis un sort');
    else if (sort[0]?.type === 'trait') this.ecrireConsigne('Touche une colonne');
    else this.ecrireConsigne('Touche une case');
    for (const c of this.cases)
      c.setFillStyle(
        sort ? COULEURS.caseCiblable : COULEURS.case,
        sort ? M.opaciteCible : M.opaciteCase,
      );
    this.terrain.clear();
    this.combat.terrain.forEach((ligne, rangee) =>
      ligne.forEach((t, colonne) => {
        const { x, y } = centreCase(colonne, rangee);
        dessinerCase(this.terrain, t, x, y);
        const image = t.decor && IMAGES_DECOR[t.decor];
        const decor = this.decors[rangee * COLONNES + colonne];
        if (image) decor?.setTexture(image);
        decor?.setVisible(Boolean(image));
      }),
    );
    for (const p of this.combat.pieges ?? []) {
      const { x, y } = centreCase(p.lieu.colonne, p.lieu.rangee);
      dessinerPiege(this.terrain, p, x, y);
    }

    this.boutonsSorts.forEach((b, i) => {
      const s = this.grimoire[i] ?? [];
      const lance = dejaLance(this.combat, i);
      const abordable = sortValide(s) && !lance && coutLancer(this.combat, s) <= mage.mana;
      const couleur =
        i === this.sortChoisi
          ? COULEURS.boutonChoisi
          : abordable
            ? COULEURS.bouton
            : COULEURS.boutonInactif;
      b.fond.setFillStyle(couleur);
      if (s.length === 0) libeller(b, 'Vide');
      else if (!sortValide(s)) libeller(b, estForme(s[0]) ? 'Piège\nmal placé' : 'Sans forme');
      else
        libeller(
          b,
          `${s.map(nomMaillon).join('\n')}\n${lance ? 'Lancé' : `${coutLancer(this.combat, s)} mana`}`,
        );
    });

    const vivants = new Set(ennemis.map((e) => e.id));
    for (const [id, vue] of this.vues) if (!vivants.has(id)) this.retirerVue(id, vue);
    for (const ennemi of ennemis) this.dessinerEnnemi(ennemi);
  }

  private retirerVue(id: number, vue: VueEnnemi): void {
    this.vues.delete(id);
    this.tweens.add({
      targets: vue.conteneur,
      alpha: 0,
      scale: 0.5,
      duration: ANIMATION.mort / this.options.vitesse,
      onComplete: () => vue.conteneur.destroy(),
    });
  }

  private dessinerEnnemi(ennemi: Ennemi): void {
    let vue = this.vues.get(ennemi.id);
    const { x, y } = centreEnnemi(ennemi, ennemi);
    // Icône d'état en haut à droite, intention au pied : décalées pour un ennemi de 2×2.
    const bord = ((taille(ennemi) - 1) * TAILLE_CASE) / 2;
    if (!vue) {
      const corps = creerCorps(this, ennemi);
      // PV en haut à gauche, face à l'état : le visage reste visible.
      const coin = -bord - TAILLE_CASE * 0.3;
      const pv = this.add
        .text(coin, coin, '', {
          fontFamily: M.police,
          fontSize: 30,
          fontStyle: 'bold',
          color: COULEURS.texteClair,
          // Lisible sur tous les corps, y compris le cœur vif d'un élémentaire.
          stroke: COULEURS.texte,
          strokeThickness: 5,
        })
        .setOrigin(0.5);
      const etat = this.add.graphics({ x: bord, y: -bord });
      const intentionG = this.add.graphics({ y: bord });
      const cadenas = this.add.graphics();
      const conteneur = this.add.container(x, y, [corps, pv, etat, intentionG, cadenas]);
      vue = { conteneur, pv, etat, intention: intentionG, cadenas };
      this.vues.set(ennemi.id, vue);
    } else {
      this.tweens.add({
        targets: vue.conteneur,
        x,
        y,
        duration: M.dureeAnimation,
        ease: 'Quad.easeOut',
      });
    }
    vue.pv.setText(String(ennemi.pv));
    vue.etat.clear();
    if (ennemi.etat)
      dessinerEtat(
        vue.etat,
        ennemi.etat.element,
        TAILLE_CASE * 0.3,
        -TAILLE_CASE * 0.3,
        18,
        ennemi.etat.fort,
      );
    const ferme = ennemi.serrure === undefined && !ennemi.assomme;
    this.dessinerCadenas(vue, ennemi.type === 'gardien' && ferme);
    dessinerIntention(vue.intention, intention(this.combat, ennemi));
  }

  /** Serrure fermée : cadenas sur la poitrine du Gardien. */
  private dessinerCadenas(vue: VueEnnemi, ferme: boolean): void {
    vue.cadenas.clear();
    if (ferme)
      dessinerCadenas(vue.cadenas, SERRURE.x * 2 * TAILLE_CASE, SERRURE.y * 2 * TAILLE_CASE);
  }

  private afficherIssue(): void {
    const fin = issue(this.combat);
    const run = this.run;
    // Répit du boss : le combat s'arrête à la moitié de ses PV (GDD §8).
    const repit = run?.etape === 'boss';
    if (fin === 'en cours' && !repit) return;
    this.occupe = true;
    baisserMusique();
    jouerSon(this, fin === 'defaite' ? 'defaite' : 'victoire');
    let titre = fin === 'victoire' ? 'Victoire !' : 'Défaite…';
    if (repit) titre = 'Répit !';
    if (run?.etape === 'gagne') titre = 'Run gagné !';
    if (run?.etape === 'perdu') titre = 'Run perdu…';
    const panneau = this.add
      .rectangle(LARGEUR_JEU / 2, 560, 560, 420, COULEURS.fond)
      .setStrokeStyle(6, COULEURS.trait)
      .setDepth(20);
    this.add
      .text(panneau.x, 440, titre, { fontFamily: M.police, fontSize: 64, color: COULEURS.texte })
      .setOrigin(0.5)
      .setDepth(21);
    if (run && defiReussi(this.combat)) {
      this.add
        .text(panneau.x, 488, `⚑ Défi réussi : +${SPECIAUX.defis.eclats} éclat, 2e choix`, {
          fontFamily: M.police,
          fontSize: 26,
          color: COULEURS.texte,
        })
        .setOrigin(0.5)
        .setDepth(21);
    }
    const fini = run?.etape === 'gagne' || run?.etape === 'perdu';
    if (fini) {
      const n = run.eclats ?? 0;
      this.add
        .text(
          panneau.x,
          520,
          `+${n} éclat${n > 1 ? 's' : ''}${this.niveauOuvert ? `\nNiveau ${this.niveauOuvert} ouvert !` : ''}`,
          { fontFamily: M.police, fontSize: 36, color: COULEURS.texte, align: 'center' },
        )
        .setOrigin(0.5)
        .setDepth(21);
    }
    const actions: [string, () => void][] = [];
    const recule = run?.boss === 'gardien' ? 'Il recule…' : 'Elle recule…';
    if (repit) actions.push([recule, () => this.scene.start('Boss', { run })]);
    if (run?.etape === 'draft')
      actions.push(['Récompense', () => this.scene.start('Draft', { run })]);
    if (!run) actions.push(['Recommencer', () => this.scene.restart()]);
    actions.push(['Menu', () => this.scene.start('Titre')]);
    actions.forEach(([libelle, action], k) => {
      const y = (this.niveauOuvert ? 645 : fini ? 620 : 560) + k * 130;
      const bouton = creerBouton(this, panneau.x, y, 360, 110, libelle, () => {}, 40);
      bouton.fond.setDepth(21).off(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN);
      bouton.cadre.setDepth(21);
      bouton.texte.setDepth(22);
      if (k === 0) bouton.fond.setFillStyle(COULEURS.boutonChoisi);
      // Au relâchement : l'appui qui a fini le combat ne doit pas déclencher le bouton.
      bouton.fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        jouerSon(this, 'bouton');
        action();
      });
    });
  }
}
