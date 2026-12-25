import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M, RUN, SIEGE, SPECIAUX } from '../config';
import type { Element, Ennemi } from '../systems/combat';
import { regles } from '../systems/niveaux';
import { type Run, defendre } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { ELEMENTS, type Groupe, indexChampion } from '../systems/siege';
import { creerCorps, dessinerCouronne } from './ennemis';
import { jouerSon } from './sons';
import { stockage } from './stockage';
import { dessinerEtat } from './terrain';
import { DEFIS_TEXTE, REGLES_NIVEAUX, TEXTES_EVENEMENTS, afficherFiche, nomRecompense } from './ui';
import { applicable, prix } from '../systems/recompenses';

const VERS = ['le nord', "l'est", 'le sud', "l'ouest"] as const;
const A = ['au nord', "à l'est", 'au sud', "à l'ouest"] as const;
const DU = ['du nord', "de l'est", 'du sud', "de l'ouest"] as const;
/** Sens de chaque chemin depuis la tour, dans l'ordre des directions. */
const SENS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
const NOMS: Record<Element, string> = {
  flamme: 'Flamme',
  givre: 'Givre',
  seve: 'Sève',
  foudre: 'Foudre',
};
const CENTRE = { x: LARGEUR_JEU / 2, y: 556 };
/** Côté de l'illustration de la carte, distance au centre de la gemme (au pied de la tour
 * dessinée), puis pas entre deux étapes d'un chemin. */
const COTE_CARTE = 580;
const RAYON_GEMME = 126;
// Au moins 48 : un groupe à une étape ne doit pas cacher la gemme qu'il vise (rayons 26 + 22).
const PAS = 49;
/** Durée d'un départ avec une gemme volée (ms). */
const DUREE_VOL = 900;

/** Point d'un chemin à `r` du centre de la tour. */
const point = (chemin: number, r: number) => {
  const [dx, dy] = SENS[chemin] ?? [0, 0];
  return { x: CENTRE.x + dx * r, y: CENTRE.y + dy * r };
};

/**
 * Siège de la tour (GDD §7) : la tour au centre, une gemme et un chemin par point cardinal, le
 * butin du boss en haut ; en bas, une ligne par chemin pour le défendre ou rendre visite.
 */
export class Siege extends Phaser.Scene {
  run!: Run;
  /** Ligne sous l'appui en cours. */
  private appui: number | undefined;
  /** Chemin touché sur la carte, sous l'appui en cours. */
  private appuiCarte: number | undefined;
  /** Chemin sélectionné sur la carte : le toucher à nouveau, ou sa ligne, confirme. */
  private choisi: number | undefined;
  private lignes: Phaser.GameObjects.Rectangle[] = [];
  private textesLignes: Phaser.GameObjects.Text[] = [];
  private surbrillance!: Phaser.GameObjects.Graphics;
  private recit!: Phaser.GameObjects.Text;

  constructor() {
    super('Siege');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    this.appui = undefined;
    this.appuiCarte = undefined;
    this.choisi = undefined;
    this.lignes = [];
    this.textesLignes = [];
    ecrireRun(stockage(), this.run);
    const siege = this.run.siege;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    const x = LARGEUR_JEU / 2;
    this.add
      .text(x, 50, `Siège · défense ${this.run.numero + 1}/${RUN.combats}`, {
        ...style,
        fontSize: 40,
      })
      .setOrigin(0.5);
    const { niveau = 0 } = this.run;
    if (niveau > 0) {
      // Tout l'en-tête est tactile : le texte seul serait trop petit pour le pouce.
      this.add
        .zone(x, 65, LARGEUR_JEU, 130)
        .setInteractive()
        .on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
          jouerSon(this, 'bouton');
          afficherFiche(
            this,
            `Niveau ${niveau}`,
            REGLES_NIVEAUX.slice(0, niveau).map((r, i) => `${i + 1}. ${r}`),
          );
        });
    }
    const suffixe = niveau > 0 ? ` · Niveau ${niveau} ›` : '';
    this.add
      .text(x, 100, `PV ${this.run.pvMage}/${COMBAT.pvMage} · Or ${this.run.or}${suffixe}`, {
        ...style,
        fontSize: 28,
      })
      .setOrigin(0.5);

    // Le boss du sommet, annoncé dès le départ (GDD §8), et son butin : symbole + nombre par élément.
    const g = this.add.graphics();
    const boss = this.run.boss === 'gardien' ? 'Gardien' : 'Dévoreuse';
    this.add.text(M.marge * 2, 160, `Boss : ${boss}`, { ...style, fontSize: 26 }).setOrigin(0, 0.5);
    ELEMENTS.forEach((element, i) => {
      const bx = 300 + i * 105;
      dessinerEtat(g, element, bx, 160, 16);
      const n = siege.butin.filter((e) => e === element).length;
      this.add.text(bx + 24, 160, `×${n}`, { ...style, fontSize: 26 }).setOrigin(0, 0.5);
    });
    const dissipes = siege.dissipes ?? [];
    const recit = [
      ...siege.vols.map((v) => `Ce qui venait ${DU[v.chemin]} a volé la gemme ${NOMS[v.element]}`),
      ...dissipes.map((c) =>
        c === siege.sanctuaireDissipe
          ? `Le sanctuaire ${DU[c]} s'est effacé`
          : `L'événement ${DU[c]} s'est dissipé`,
      ),
    ];
    const texte = recit.length
      ? recit.join('\n')
      : siege.avancee > 0
        ? `La menace a avancé de ${siege.avancee} étape${siege.avancee > 1 ? 's' : ''}`
        : `La menace avance d'une étape tous les ${regles(niveau).toursParEtape} tours de combat`;
    this.recit = this.add
      .text(x, 230, texte, {
        ...style,
        fontFamily: M.policeTexte,
        fontSize: 24,
        wordWrap: { width: LARGEUR_JEU - 40 },
      })
      .setOrigin(0.5);

    // Sous la carte : le chemin sélectionné est surligné.
    this.surbrillance = this.add.graphics().setDepth(-1);
    this.dessinerCarte(g);
    this.dessinerChoix();
    this.ecouterCarte();
  }

  /**
   * Toucher la carte (un quart par chemin) sélectionne un chemin ; le toucher à nouveau confirme.
   * En deux temps : un appui involontaire au milieu de l'écran ne lance pas de combat.
   */
  private ecouterCarte(): void {
    const zone = this.add.zone(LARGEUR_JEU / 2, 555, LARGEUR_JEU, 590).setInteractive();
    const chemin = (p: Phaser.Input.Pointer) => {
      const dx = p.worldX - CENTRE.x;
      const dy = p.worldY - CENTRE.y;
      // Ordre de SENS : nord, est, sud, ouest.
      if (Math.abs(dy) >= Math.abs(dx)) return dy < 0 ? 0 : 2;
      return dx > 0 ? 1 : 3;
    };
    zone.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      this.appuiCarte = chemin(p);
    });
    zone.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, (p: Phaser.Input.Pointer) => {
      const i = chemin(p);
      if (this.appuiCarte !== i) return;
      this.appuiCarte = undefined;
      if (this.choisi === i) this.partir(i);
      else this.choisir(i);
    });
  }

  private choisir(i: number): void {
    jouerSon(this, 'bouton');
    this.choisi = i;
    const bout = point(i, RAYON_GEMME + (SIEGE.etapes + 0.6) * PAS);
    this.surbrillance
      .clear()
      .lineStyle(44, COULEURS.boutonChoisi)
      .lineBetween(CENTRE.x, CENTRE.y, bout.x, bout.y);
    // Pas la couleur seule : la ligne choisie a aussi un contour épais et son texte en gras.
    this.lignes.forEach((ligne, k) =>
      ligne
        .setFillStyle(k === i ? COULEURS.boutonChoisi : COULEURS.bouton)
        .setStrokeStyle(k === i ? 8 : 4, COULEURS.trait),
    );
    this.textesLignes.forEach((t, k) => t.setFontStyle(k === i ? 'bold' : ''));
    this.recit.setText(`Touche encore ce chemin, ou sa ligne, pour y aller`);
  }

  /** Défendre le chemin, ou rendre visite à ce qui s'y trouve. */
  private partir(i: number): void {
    jouerSon(this, 'bouton');
    const run = defendre(this.run, i);
    ecrireRun(stockage(), run);
    const scene =
      run.etape === 'marchand'
        ? 'Marchand'
        : run.etape === 'evenement'
          ? 'Evenement'
          : run.etape === 'sanctuaire'
            ? 'Sanctuaire'
            : 'Sandbox';
    this.scene.start(scene, { run });
  }

  private dessinerCarte(g: Phaser.GameObjects.Graphics): void {
    const siege = this.run.siege;
    // Sous la surbrillance du chemin choisi : la tour et ses 4 chemins sont dessinés.
    this.add.image(CENTRE.x, CENTRE.y, 'carte').setDisplaySize(COTE_CARTE, COTE_CARTE).setDepth(-2);
    SENS.forEach((_, i) => {
      for (let d = 1; d <= SIEGE.etapes; d++) {
        const p = point(i, RAYON_GEMME + d * PAS);
        g.fillStyle(COULEURS.case).fillCircle(p.x, p.y, 10);
        g.lineStyle(3, COULEURS.trait).strokeCircle(p.x, p.y, 10);
      }
      const gemme = siege.gemmes[i];
      const pied = point(i, RAYON_GEMME);
      if (gemme) dessinerEtat(g, gemme, pied.x, pied.y, 22);
    });

    // Ce qui est arrivé à la tour pendant le dernier tour repart (vol) ou s'efface (événement),
    // puis le nouveau groupe apparaît au bout de son chemin (GDD §7).
    const partis = new Set([...siege.vols.map((v) => v.chemin), ...(siege.dissipes ?? [])]);
    siege.vols.forEach((vol, k) => this.animerVol(vol.chemin, vol.element, k * DUREE_VOL));
    for (const chemin of siege.dissipes ?? []) this.animerDissipation(chemin);
    siege.chemins.forEach((groupe, i) => {
      const jeton = this.jeton(point(i, RAYON_GEMME + groupe.distance * PAS), groupe);
      if (!partis.has(i)) return;
      const attente = siege.vols.filter((v) => v.chemin <= i).length * DUREE_VOL;
      jeton.setAlpha(0);
      this.tweens.add({ targets: jeton, alpha: 1, delay: attente, duration: 400 });
    });
  }

  /** Le voleur part du pied de la tour avec la gemme et s'éloigne au bout de son chemin. */
  private animerVol(chemin: number, element: Element, delai: number): void {
    const depart = point(chemin, RAYON_GEMME);
    const arrivee = point(chemin, RAYON_GEMME + (SIEGE.etapes + 1) * PAS);
    const voleur = this.add.container(depart.x, depart.y).setAlpha(0);
    const corps = this.add.circle(0, 0, 26, COULEURS.jeton).setStrokeStyle(4, COULEURS.trait);
    const gemme = this.add.graphics();
    dessinerEtat(gemme, element, 0, -34, 14);
    voleur.add([corps, gemme]);
    this.time.delayedCall(delai, () => jouerSon(this, 'gemme'));
    this.tweens.chain({
      targets: voleur,
      delay: delai,
      tweens: [
        { alpha: 1, duration: 150 },
        { x: arrivee.x, y: arrivee.y, duration: DUREE_VOL - 300, ease: 'Quad.easeIn' },
        { alpha: 0, duration: 150 },
      ],
      onComplete: () => voleur.destroy(),
    });
  }

  /** L'événement ignoré s'efface au pied de la tour. */
  private animerDissipation(chemin: number): void {
    const pied = point(chemin, RAYON_GEMME + PAS * 0.6);
    const nature = chemin === this.run.siege.sanctuaireDissipe ? 'sanctuaire' : 'evenement';
    const fantome = this.jeton(pied, { distance: 0, ennemis: [], nature });
    this.tweens.add({
      targets: fantome,
      alpha: 0,
      scale: 1.6,
      delay: 300,
      duration: 900,
      onComplete: () => fantome.destroy(),
    });
  }

  /**
   * Groupe sur son chemin : nombre d'ennemis (couronne pour une élite), « M » pour le marchand,
   * « ? » pour un événement, l'image du sanctuaire.
   */
  private jeton(p: { x: number; y: number }, groupe: Groupe): Phaser.GameObjects.Container {
    const libelle =
      groupe.nature === 'marchand'
        ? 'M'
        : groupe.nature === 'evenement'
          ? '?'
          : groupe.nature === 'sanctuaire'
            ? ''
            : String(groupe.ennemis.length);
    const fond = groupe.nature === 'elite' || !groupe.nature ? COULEURS.jeton : COULEURS.bouton;
    const texte = groupe.nature === 'marchand' || groupe.nature === 'evenement';
    const jeton = this.add.container(p.x, p.y, [
      this.add.circle(0, 0, 26, fond).setStrokeStyle(4, COULEURS.trait),
      this.add
        .text(0, 0, libelle, {
          fontFamily: M.police,
          fontSize: 28,
          fontStyle: 'bold',
          color: texte ? COULEURS.texte : COULEURS.texteClair,
        })
        .setOrigin(0.5),
    ]);
    if (groupe.nature === 'sanctuaire')
      jeton.add(this.add.image(0, 0, 'sanctuaire').setDisplaySize(48, 48));
    if (groupe.nature === 'elite') {
      const couronne = this.add.graphics();
      dessinerCouronne(couronne, 0, -32, 30);
      jeton.add(couronne);
    }
    return jeton;
  }

  /** Une ligne par chemin : ce qui s'y trouve, distance, gemme ; appui = défendre ou visiter. */
  private dessinerChoix(): void {
    const siege = this.run.siege;
    const hauteur = 86;
    siege.chemins.forEach((groupe, i) => {
      const y = 900 + i * (hauteur + 10);
      const fond = this.add
        .rectangle(LARGEUR_JEU / 2, y, LARGEUR_JEU - 2 * M.marge, hauteur, COULEURS.bouton)
        .setStrokeStyle(4, COULEURS.trait)
        .setInteractive();
      // Appui puis relâchement sur la même ligne : le relâchement de l'appui qui a ouvert cet
      // écran (« Nouveau siège » est à la même hauteur) ne doit pas choisir un chemin.
      fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => (this.appui = i));
      fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        if (this.appui === i) this.partir(i);
      });
      this.lignes.push(fond);
      const coin = M.coinPanneau;
      this.add.nineslice(
        fond.x,
        y,
        'panneau',
        undefined,
        fond.width,
        hauteur,
        coin,
        coin,
        coin,
        coin,
      );
      this.textesLignes.push(
        this.add
          .text(M.marge * 3, y, this.ligne(groupe, i), {
            fontFamily: M.policeTexte,
            fontSize: 24,
            color: COULEURS.texte,
          })
          .setOrigin(0, 0.5),
      );
      const champion = groupe.nature === 'elite' ? indexChampion(groupe.ennemis) : -1;
      groupe.ennemis.forEach(([type, element], k) => {
        const ennemi: Ennemi = {
          id: 0,
          type,
          colonne: 0,
          rangee: 0,
          pv: 1,
          pvMax: 1,
          element,
          ...(k === champion && { champion: true }),
        };
        creerCorps(this, ennemi, 420 + k * 48, y).setScale(0.38);
      });
    });
  }

  /** Texte d'une ligne : 2 lignes courtes, l'or montré avant la visite du marchand (GDD §7). */
  private ligne(groupe: Groupe, i: number): string {
    const etapes = `à ${groupe.distance} étape${groupe.distance > 1 ? 's' : ''}`;
    const gemme = NOMS[this.run.siege.gemmes[i] ?? 'flamme'];
    switch (groupe.nature) {
      case 'elite':
        return `Élite ${A[i]} · ${etapes}\nGemme : ${gemme} · en vole ${SPECIAUX.volsElite}`;
      case 'marchand': {
        const offres = groupe.etal ?? [];
        // Seules les offres utiles comptent : une relique possédée ne sauve pas la gemme.
        const utiles = offres.filter((o) => applicable(this.run, o));
        const moinsCher = Math.min(SPECIAUX.prixSoin, ...utiles.map(prix));
        if (this.run.or < moinsCher)
          return `Marchand ${A[i]} · ${etapes} · Or ${this.run.or}\n⚠ Trop peu d'or : il volerait ta gemme`;
        const etal = offres.map((o) => `${nomRecompense(o)} ${prix(o)}`).join(', ');
        return `Marchand ${A[i]} · ${etapes} · Or ${this.run.or}\n${etal} · Soin ${SPECIAUX.prixSoin}`;
      }
      case 'sanctuaire':
        return `Sanctuaire ${A[i]} · ${etapes}\nRepos +${regles(this.run.niveau).soins.sanctuaire} PV, ou une amélioration`;
      case 'evenement': {
        const texte = TEXTES_EVENEMENTS[groupe.evenement ?? 'source'];
        return `Événement ${A[i]} · ${etapes}\n${texte.titre} : ${texte.resume}`;
      }
      default: {
        // Le défi tient sur la 2e ligne, à côté de la gemme : le symbole ⚑ le distingue.
        const defi = groupe.defi && ` · ⚑ ${DEFIS_TEXTE[groupe.defi][1]}`;
        return `Défendre ${VERS[i]} · ${etapes}\nGemme : ${gemme}${defi ?? ''}`;
      }
    }
  }
}
