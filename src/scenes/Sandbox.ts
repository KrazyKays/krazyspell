import Phaser from 'phaser';
import {
  COLONNES,
  COULEURS,
  GABARIT_SANDBOX,
  GRIMOIRE_DEPART,
  LARGEUR_JEU,
  MISE_EN_PAGE as M,
  POSITIONS_MANNEQUINS,
  RANGEES,
  TAILLE_CASE,
} from '../config';
import {
  type Combat,
  type Ennemi,
  type Evenement,
  type Sort,
  coutSort,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
} from '../systems/combat';
import { type Grimoire, sortValide } from '../systems/grimoire';
import { dessinerCase, dessinerEtat } from './terrain';
import { type Bouton, creerBouton, descriptionCase, nomMaillon } from './ui';

const GAUCHE_GRILLE = (LARGEUR_JEU - COLONNES * TAILLE_CASE) / 2;
// 4 emplacements de sorts + « Fin du tour ».
const LARGEUR_BOUTON = (LARGEUR_JEU - 6 * M.marge) / 5;

function centreCase(colonne: number, rangee: number): { x: number; y: number } {
  return {
    x: GAUCHE_GRILLE + colonne * TAILLE_CASE + TAILLE_CASE / 2,
    y: M.hautGrille + rangee * TAILLE_CASE + TAILLE_CASE / 2,
  };
}

interface VueEnnemi {
  conteneur: Phaser.GameObjects.Container;
  pv: Phaser.GameObjects.Text;
  etat: Phaser.GameObjects.Graphics;
  intention: Phaser.GameObjects.Graphics;
}

/** Sandbox (GDD §10) : combat d'entraînement contre des mannequins avec le grimoire du joueur. */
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
  private cases: Phaser.GameObjects.Rectangle[] = [];
  private terrain!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Sandbox');
  }

  init(data: { grimoire?: Grimoire }): void {
    this.grimoire = data.grimoire ?? GRIMOIRE_DEPART;
  }

  create(): void {
    this.combat = creerCombat(POSITIONS_MANNEQUINS, GABARIT_SANDBOX);
    this.sortChoisi = undefined;
    this.occupe = false;
    this.vues = new Map();
    this.boutonsSorts = [];
    this.cases = [];
    const style = { fontFamily: M.police, color: COULEURS.texte };

    // À droite du bouton Grimoire ; les descriptions du terrain tiennent sur 2-3 lignes.
    const largeurConsigne = LARGEUR_JEU - M.largeurBoutonGrimoire - 3 * M.marge;
    this.consigne = this.add
      .text(LARGEUR_JEU - M.marge - largeurConsigne / 2, M.hautGrille / 2, '', {
        ...style,
        fontSize: 30,
        align: 'center',
        wordWrap: { width: largeurConsigne },
      })
      .setOrigin(0.5);

    for (let rangee = 0; rangee < RANGEES; rangee++) {
      for (let colonne = 0; colonne < COLONNES; colonne++) {
        const { x, y } = centreCase(colonne, rangee);
        const taille = TAILLE_CASE - M.ecartCase;
        const caseGrille = this.add
          .rectangle(x, y, taille, taille, COULEURS.case)
          .setStrokeStyle(3, COULEURS.trait)
          .setInteractive();
        caseGrille.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () =>
          this.toucherCase(colonne, rangee),
        );
        this.cases.push(caseGrille);
      }
    }
    // Au-dessus des cases, sous les ennemis (créés ensuite).
    this.terrain = this.add.graphics();

    this.infosMage = this.add
      .text(LARGEUR_JEU / 2, M.yMage, '', { ...style, fontSize: 34 })
      .setOrigin(0.5);

    this.grimoire.forEach((_, i) => {
      this.boutonsSorts.push(this.creerBoutonBas(i, '', () => this.choisirSort(i)));
    });
    this.creerBoutonBas(this.grimoire.length, 'Fin du\ntour', () => this.terminerTour());
    // Réécrire le grimoire relance le combat : il ne change qu'entre deux combats (GDD §4).
    const g = M.largeurBoutonGrimoire;
    creerBouton(this, M.marge + g / 2, M.hautGrille / 2, g, 80, 'Grimoire', () => {
      const fini = issue(this.combat) !== 'en cours';
      if (!this.occupe || fini) this.scene.start('Atelier', { grimoire: this.grimoire });
    });

    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, (e: KeyboardEvent) => {
      // Une touche maintenue se répète : sans ce filtre, Espace enchaînerait plusieurs tours.
      if (e.repeat) return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index < this.grimoire.length) this.choisirSort(index);
      if (e.key === ' ' || e.key === 'Enter') this.terminerTour();
    });

    this.synchroniser();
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
    if (coutSort(sort) > this.combat.mage.mana) {
      this.consigne.setText('Pas assez de mana');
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
      const t = this.combat.terrain[rangee]?.[colonne];
      this.consigne.setText((t && descriptionCase(t)) || 'Choisis un sort');
      return;
    }
    const resultat = lancerSort(this.combat, sort, { colonne, rangee });
    this.combat = resultat.combat;
    if (coutSort(sort) > this.combat.mage.mana) this.sortChoisi = undefined;
    this.jouer(resultat.evenements);
  }

  private terminerTour(): void {
    if (this.occupe || issue(this.combat) !== 'en cours') return;
    this.sortChoisi = undefined;
    const resultat = finDuTour(this.combat);
    this.combat = resultat.combat;
    this.jouer(resultat.evenements);
  }

  /** Anime les événements, puis remet l'affichage en phase avec l'état. */
  private jouer(evenements: Evenement[]): void {
    this.occupe = true;
    // Un total par cible : plusieurs nombres au même endroit seraient illisibles.
    const degats = new Map<number, number>();
    let frappes = 0;
    for (const ev of evenements) {
      if (ev.type === 'degats') degats.set(ev.id, (degats.get(ev.id) ?? 0) + ev.montant);
      if (ev.type === 'frappe') frappes += ev.degats;
      if (ev.type === 'reaction' || ev.type === 'terrain') {
        const { x, y } = centreCase(ev.lieu.colonne, ev.lieu.rangee);
        this.texteFlottant(x, y - 90, ev.nom, COULEURS.trait);
      }
    }
    for (const [id, total] of degats) {
      const vue = this.vues.get(id);
      if (vue)
        this.texteFlottant(vue.conteneur.x, vue.conteneur.y - 50, `-${total}`, COULEURS.frappe);
    }
    if (frappes > 0) {
      this.texteFlottant(LARGEUR_JEU - 90, M.yMage, `-${frappes} PV`, COULEURS.frappe);
      this.cameras.main.shake(M.dureeAnimation, 0.004);
    }
    this.synchroniser();
    this.time.delayedCall(M.dureeAnimation, () => {
      this.occupe = false;
      this.afficherIssue();
    });
  }

  private texteFlottant(x: number, y: number, texte: string, couleur: number): void {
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
    this.infosMage.setText(`Mage   PV ${mage.pv}   Mana ${mage.mana}`);

    const sort = this.sortCourant();
    if (!sort) this.consigne.setText('Choisis un sort');
    else if (sort[0]?.type === 'trait') this.consigne.setText('Touche une colonne');
    else this.consigne.setText('Touche une case');
    for (const c of this.cases) c.setFillStyle(sort ? COULEURS.caseCiblable : COULEURS.case);
    this.terrain.clear();
    this.combat.terrain.forEach((ligne, rangee) =>
      ligne.forEach((t, colonne) => {
        const { x, y } = centreCase(colonne, rangee);
        dessinerCase(this.terrain, t, x, y);
      }),
    );

    this.boutonsSorts.forEach((b, i) => {
      const s = this.grimoire[i] ?? [];
      const abordable = sortValide(s) && coutSort(s) <= mage.mana;
      const couleur =
        i === this.sortChoisi
          ? COULEURS.boutonChoisi
          : abordable
            ? COULEURS.bouton
            : COULEURS.boutonInactif;
      b.fond.setFillStyle(couleur);
      if (s.length === 0) b.texte.setText('Vide');
      else if (!sortValide(s)) b.texte.setText('Sans forme');
      else b.texte.setText(`${s.map(nomMaillon).join('\n')}\n${coutSort(s)} mana`);
    });

    const vivants = new Set(ennemis.map((e) => e.id));
    for (const [id, vue] of this.vues) {
      if (vivants.has(id)) continue;
      this.vues.delete(id);
      this.tweens.add({
        targets: vue.conteneur,
        alpha: 0,
        scale: 0.5,
        duration: M.dureeAnimation,
        onComplete: () => vue.conteneur.destroy(),
      });
    }
    for (const ennemi of ennemis) this.dessinerEnnemi(ennemi);
  }

  private dessinerEnnemi(ennemi: Ennemi): void {
    let vue = this.vues.get(ennemi.id);
    const { x, y } = centreCase(ennemi.colonne, ennemi.rangee);
    if (!vue) {
      const corps = this.add
        .circle(0, 0, TAILLE_CASE * 0.34, COULEURS.mannequin)
        .setStrokeStyle(5, COULEURS.trait);
      const pv = this.add
        .text(0, 0, '', {
          fontFamily: M.police,
          fontSize: 34,
          fontStyle: 'bold',
          color: COULEURS.texteClair,
        })
        .setOrigin(0.5);
      const etat = this.add.graphics();
      const intentionG = this.add.graphics();
      const conteneur = this.add.container(x, y, [corps, pv, etat, intentionG]);
      vue = { conteneur, pv, etat, intention: intentionG };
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
      dessinerEtat(vue.etat, ennemi.etat.element, TAILLE_CASE * 0.3, -TAILLE_CASE * 0.3, 18);
    dessinerIntention(vue.intention, intention(this.combat, ennemi));
  }

  private afficherIssue(): void {
    const fin = issue(this.combat);
    if (fin === 'en cours') return;
    this.occupe = true;
    const titre = fin === 'victoire' ? 'Victoire !' : 'Défaite…';
    const panneau = this.add
      .rectangle(LARGEUR_JEU / 2, 560, 560, 320, COULEURS.fond)
      .setStrokeStyle(6, COULEURS.trait)
      .setDepth(20);
    this.add
      .text(panneau.x, 480, titre, { fontFamily: M.police, fontSize: 64, color: COULEURS.texte })
      .setOrigin(0.5)
      .setDepth(21);
    const bouton = this.add
      .rectangle(panneau.x, 620, 360, 110, COULEURS.boutonChoisi)
      .setStrokeStyle(4, COULEURS.trait)
      .setDepth(21)
      .setInteractive();
    this.add
      .text(panneau.x, 620, 'Recommencer', {
        fontFamily: M.police,
        fontSize: 40,
        color: COULEURS.texte,
      })
      .setOrigin(0.5)
      .setDepth(22);
    bouton.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.scene.restart());
  }
}

/**
 * Intention sous l'ennemi : flèche vers le bas (avancer), étoile rouge (frapper le mage),
 * croix de ronces verte (retenu), rien (attendre).
 */
function dessinerIntention(
  g: Phaser.GameObjects.Graphics,
  choix: ReturnType<typeof intention>,
): void {
  g.clear();
  const y = TAILLE_CASE * 0.42;
  if (choix === 'avancer') {
    g.fillStyle(COULEURS.trait).fillTriangle(-14, y - 8, 14, y - 8, 0, y + 8);
  } else if (choix === 'frapper') {
    const branches = 8;
    const points = Array.from({ length: branches * 2 }, (_, i) => {
      const r = i % 2 === 0 ? 20 : 9;
      const a = (i * Math.PI) / branches;
      return new Phaser.Math.Vector2(r * Math.sin(a), y - r * Math.cos(a));
    });
    g.fillStyle(COULEURS.frappe).lineStyle(3, COULEURS.trait);
    g.fillPoints(points, true).strokePoints(points, true);
  } else if (choix === 'retenu') {
    for (const [epaisseur, couleur] of [
      [10, COULEURS.trait],
      [5, COULEURS.seve],
    ] as const) {
      g.lineStyle(epaisseur, couleur);
      g.lineBetween(-14, y - 12, 14, y + 12).lineBetween(-14, y + 12, 14, y - 12);
    }
  }
}
