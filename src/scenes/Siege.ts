import Phaser from 'phaser';
import { COMBAT, COULEURS, LARGEUR_JEU, MISE_EN_PAGE as M, RUN, SIEGE } from '../config';
import type { Element, Ennemi } from '../systems/combat';
import { type Run, defendre } from '../systems/run';
import { ecrireRun } from '../systems/sauvegarde';
import { ELEMENTS } from '../systems/siege';
import { dessinerCorps } from './ennemis';
import { stockage } from './stockage';
import { dessinerEtat } from './terrain';

const VERS = ['le nord', "l'est", 'le sud', "l'ouest"] as const;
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
const CENTRE = { x: LARGEUR_JEU / 2, y: 560 };
/** Distance au centre de la gemme, puis pas entre deux étapes d'un chemin. */
const RAYON_GEMME = 95;
const PAS = 55;

/**
 * Siège de la tour (GDD §7) : la tour au centre, une gemme et un chemin par point cardinal, le
 * butin du boss en haut ; en bas, une ligne par chemin pour le défendre.
 */
export class Siege extends Phaser.Scene {
  run!: Run;
  /** Ligne sous l'appui en cours. */
  private appui: number | undefined;

  constructor() {
    super('Siege');
  }

  init(data: { run: Run }): void {
    this.run = data.run;
  }

  create(): void {
    this.appui = undefined;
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
    this.add
      .text(x, 100, `PV ${this.run.pvMage}/${COMBAT.pvMage}`, { ...style, fontSize: 28 })
      .setOrigin(0.5);

    // Butin du boss : symbole + nombre par élément (jamais la couleur seule).
    const g = this.add.graphics();
    this.add.text(M.marge * 2, 160, 'Butin du boss', { ...style, fontSize: 26 }).setOrigin(0, 0.5);
    ELEMENTS.forEach((element, i) => {
      const bx = 300 + i * 105;
      dessinerEtat(g, element, bx, 160, 16);
      const n = siege.butin.filter((e) => e === element).length;
      this.add.text(bx + 24, 160, `×${n}`, { ...style, fontSize: 26 }).setOrigin(0, 0.5);
    });
    const recit = siege.vols.length
      ? siege.vols
          .map((v) => `Le groupe ${DU[v.chemin]} a volé la gemme ${NOMS[v.element]}`)
          .join('\n')
      : siege.avancee > 0
        ? `La menace a avancé de ${siege.avancee} étape${siege.avancee > 1 ? 's' : ''}`
        : `La menace avance d'une étape tous les ${SIEGE.toursParEtape} tours de combat`;
    this.add
      .text(x, 225, recit, { ...style, fontSize: 24, wordWrap: { width: LARGEUR_JEU - 40 } })
      .setOrigin(0.5);

    this.dessinerCarte(g);
    this.dessinerChoix();
  }

  private dessinerCarte(g: Phaser.GameObjects.Graphics): void {
    const siege = this.run.siege;
    const fin = RAYON_GEMME + SIEGE.etapes * PAS;
    SENS.forEach(([dx, dy], i) => {
      g.lineStyle(14, COULEURS.case).lineBetween(
        CENTRE.x,
        CENTRE.y,
        CENTRE.x + dx * fin,
        CENTRE.y + dy * fin,
      );
      for (let d = 1; d <= SIEGE.etapes; d++) {
        const r = RAYON_GEMME + d * PAS;
        g.fillStyle(COULEURS.case)
          .fillCircle(CENTRE.x + dx * r, CENTRE.y + dy * r, 10)
          .lineStyle(3, COULEURS.trait)
          .strokeCircle(CENTRE.x + dx * r, CENTRE.y + dy * r, 10);
      }
      const gemme = siege.gemmes[i];
      if (gemme)
        dessinerEtat(g, gemme, CENTRE.x + dx * RAYON_GEMME, CENTRE.y + dy * RAYON_GEMME, 22);
      const groupe = siege.chemins[i];
      if (groupe) {
        const r = RAYON_GEMME + groupe.distance * PAS;
        this.jeton(CENTRE.x + dx * r, CENTRE.y + dy * r, groupe.ennemis.length);
      }
    });
    // La tour du mage.
    g.fillStyle(COULEURS.rocher).fillCircle(CENTRE.x, CENTRE.y, 58);
    g.lineStyle(5, COULEURS.trait).strokeCircle(CENTRE.x, CENTRE.y, 58);
    this.add
      .text(CENTRE.x, CENTRE.y, 'Tour', {
        fontFamily: M.police,
        fontSize: 26,
        color: COULEURS.texte,
      })
      .setOrigin(0.5);
  }

  /** Groupe sur son chemin : un pion avec le nombre d'ennemis. */
  private jeton(x: number, y: number, nombre: number): void {
    this.add.circle(x, y, 26, COULEURS.fonceur).setStrokeStyle(4, COULEURS.trait);
    this.add
      .text(x, y, String(nombre), {
        fontFamily: M.police,
        fontSize: 28,
        fontStyle: 'bold',
        color: COULEURS.texteClair,
      })
      .setOrigin(0.5);
  }

  /** Une ligne par chemin : direction, distance, gemme, silhouettes du groupe ; appui = défendre. */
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
      // écran (« Nouveau run » est à la même hauteur) ne doit pas choisir un chemin.
      fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => (this.appui = i));
      fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        if (this.appui !== i) return;
        const run = defendre(this.run, i);
        ecrireRun(stockage(), run);
        this.scene.start('Sandbox', { run });
      });
      const gemme = siege.gemmes[i];
      const etapes = `${groupe.distance} étape${groupe.distance > 1 ? 's' : ''}`;
      this.add
        .text(
          M.marge * 3,
          y,
          `Défendre ${VERS[i]} · à ${etapes}\nGemme : ${gemme ? NOMS[gemme] : '—'}`,
          { fontFamily: M.police, fontSize: 24, color: COULEURS.texte },
        )
        .setOrigin(0, 0.5);
      groupe.ennemis.forEach(([type, element], k) => {
        const corps = this.add.graphics({ x: 420 + k * 48, y }).setScale(0.38);
        const ennemi: Ennemi = { id: 0, type, colonne: 0, rangee: 0, pv: 1, pvMax: 1, element };
        dessinerCorps(corps, ennemi);
      });
    });
  }
}
