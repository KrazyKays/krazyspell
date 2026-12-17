import Phaser from 'phaser';
import {
  COLONNES,
  COULEURS,
  GRIMOIRE_DEPART,
  LARGEUR_JEU,
  MISE_EN_PAGE as M,
  RANGEES,
  TAILLE_CASE,
} from '../config';
import {
  type Combat,
  type Element,
  type Ennemi,
  type Evenement,
  type Maillon,
  type Sort,
  coutSort,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
} from '../systems/combat';

const GAUCHE_GRILLE = (LARGEUR_JEU - COLONNES * TAILLE_CASE) / 2;
const LARGEUR_BOUTON = (LARGEUR_JEU - 5 * M.marge) / 4;

function nomMaillon(m: Maillon): string {
  switch (m.type) {
    case 'impact':
      return 'Impact';
    case 'trait':
      return 'Trait';
    case 'element':
      return m.element === 'flamme' ? 'Flamme' : 'Givre';
    case 'repousser':
      return `Repousser (${m.direction})`;
  }
}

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

interface Bouton {
  fond: Phaser.GameObjects.Rectangle;
  texte: Phaser.GameObjects.Text;
}

/** Sandbox (GDD §10) : combat d'entraînement contre des mannequins avec le grimoire de départ. */
export class Sandbox extends Phaser.Scene {
  combat!: Combat;
  private sortChoisi: number | undefined;
  private occupe = false;
  private vues = new Map<number, VueEnnemi>();
  private boutonsSorts: Bouton[] = [];
  private consigne!: Phaser.GameObjects.Text;
  private infosMage!: Phaser.GameObjects.Text;
  private cases: Phaser.GameObjects.Rectangle[] = [];

  constructor() {
    super('Sandbox');
  }

  create(): void {
    this.combat = creerCombat();
    this.sortChoisi = undefined;
    this.occupe = false;
    this.vues = new Map();
    this.boutonsSorts = [];
    this.cases = [];
    const style = { fontFamily: M.police, color: COULEURS.texte };

    this.consigne = this.add
      .text(LARGEUR_JEU / 2, M.hautGrille / 2, '', { ...style, fontSize: 36, align: 'center' })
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

    this.infosMage = this.add
      .text(LARGEUR_JEU / 2, M.yMage, '', { ...style, fontSize: 34 })
      .setOrigin(0.5);

    GRIMOIRE_DEPART.forEach((sort, i) => {
      const bouton = this.creerBouton(i, sort.map(nomMaillon).join('\n'), () =>
        this.choisirSort(i),
      );
      this.boutonsSorts.push(bouton);
    });
    this.creerBouton(3, 'Fin du\ntour', () => this.terminerTour());

    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, (e: KeyboardEvent) => {
      // Une touche maintenue se répète : sans ce filtre, Espace enchaînerait plusieurs tours.
      if (e.repeat) return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index < GRIMOIRE_DEPART.length) this.choisirSort(index);
      if (e.key === ' ' || e.key === 'Enter') this.terminerTour();
    });

    this.synchroniser();
  }

  private creerBouton(index: number, libelle: string, action: () => void): Bouton {
    const x = M.marge + LARGEUR_BOUTON / 2 + index * (LARGEUR_BOUTON + M.marge);
    const fond = this.add
      .rectangle(x, M.ySorts, LARGEUR_BOUTON, M.hauteurBouton, COULEURS.bouton)
      .setStrokeStyle(4, COULEURS.trait)
      .setInteractive();
    const texte = this.add
      .text(x, M.ySorts, libelle, {
        fontFamily: M.police,
        fontSize: 24,
        color: COULEURS.texte,
        align: 'center',
        wordWrap: { width: LARGEUR_BOUTON - 12 },
      })
      .setOrigin(0.5);
    fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, action);
    return { fond, texte };
  }

  private sortCourant(): Sort | undefined {
    return this.sortChoisi === undefined ? undefined : GRIMOIRE_DEPART[this.sortChoisi];
  }

  private choisirSort(index: number): void {
    if (this.occupe) return;
    const sort = GRIMOIRE_DEPART[index];
    if (!sort) return;
    if (coutSort(sort) > this.combat.mage.mana) {
      this.consigne.setText('Pas assez de mana');
      return;
    }
    this.sortChoisi = this.sortChoisi === index ? undefined : index;
    this.synchroniser();
  }

  private toucherCase(colonne: number, rangee: number): void {
    const sort = this.sortCourant();
    if (this.occupe || !sort) return;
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
      const vue = this.vues.get(ev.id);
      if (ev.type === 'reaction' && vue) {
        this.texteFlottant(vue.conteneur.x, vue.conteneur.y - 90, ev.nom, COULEURS.trait);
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

    this.boutonsSorts.forEach((b, i) => {
      const s = GRIMOIRE_DEPART[i];
      const abordable = s !== undefined && coutSort(s) <= mage.mana;
      const couleur =
        i === this.sortChoisi
          ? COULEURS.boutonChoisi
          : abordable
            ? COULEURS.bouton
            : COULEURS.boutonInactif;
      b.fond.setFillStyle(couleur);
      b.texte.setText(`${s?.map(nomMaillon).join('\n')}\n${s ? coutSort(s) : 0} mana`);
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
    dessinerEtat(vue.etat, ennemi.etat?.element);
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

/** État : couleur + forme (jamais la couleur seule) : triangle pour Flamme, losange pour Givre. */
function dessinerEtat(g: Phaser.GameObjects.Graphics, element: Element | undefined): void {
  g.clear();
  if (!element) return;
  const cx = TAILLE_CASE * 0.3;
  const cy = -TAILLE_CASE * 0.3;
  const r = 18;
  g.fillStyle(element === 'flamme' ? COULEURS.flamme : COULEURS.givre).lineStyle(4, COULEURS.trait);
  if (element === 'flamme') {
    g.fillTriangle(cx, cy - r, cx - r, cy + r, cx + r, cy + r).strokeTriangle(
      cx,
      cy - r,
      cx - r,
      cy + r,
      cx + r,
      cy + r,
    );
  } else {
    const points = [
      new Phaser.Math.Vector2(cx, cy - r),
      new Phaser.Math.Vector2(cx + r, cy),
      new Phaser.Math.Vector2(cx, cy + r),
      new Phaser.Math.Vector2(cx - r, cy),
    ];
    g.fillPoints(points, true).strokePoints(points, true);
  }
}

/** Intention sous l'ennemi : flèche vers le bas (avancer), étoile rouge (frapper le mage), rien (attendre). */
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
  }
}
