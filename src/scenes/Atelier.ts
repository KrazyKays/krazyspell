import Phaser from 'phaser';
import {
  COLONNES,
  COULEURS,
  GRIMOIRE_DEPART,
  INVENTAIRE_SANDBOX,
  LARGEUR_JEU,
  MISE_EN_PAGE as M,
  MISE_EN_PAGE_ATELIER as A,
  RANGEES,
} from '../config';
import {
  type Case,
  coutSort,
  creerCombat,
  lancerSort,
  memeCase,
  plafondMana,
  puissance,
} from '../systems/combat';
import {
  type Grimoire,
  ajouter,
  deplacer,
  disponibles,
  estForme,
  jouable,
  retirer,
  sortValide,
  tournerDirection,
} from '../systems/grimoire';
import { type Run, allerAuBoss, elementairesBoss, enRouteVersBoss } from '../systems/run';
import {
  afficherFiche,
  creerBouton,
  descriptionRelique,
  ficheDevoreuse,
  nomMaillon,
  nomRelique,
  ficheGardien,
  nomBoss,
  resumeDevoreuse,
  resumeGardien,
  libeller,
} from './ui';
import { dessinerPiege } from './terrain';
import type { Reglages } from './Entrainement';

interface Donnees {
  grimoire?: Grimoire;
  /** Run en cours : son inventaire, et « Au siège » y retourne avec le grimoire réécrit. */
  run?: Run;
  emplacement?: number;
  selection?: number;
  /** Page de l'inventaire, quand il ne tient pas sur 2 lignes. */
  page?: number;
  /** Sandbox : ses réglages, rendus au retour. */
  entrainement?: Reglages;
}

/** Mannequin de l'aperçu, et case visée par un Impact (un Trait part de sa colonne). */
const CIBLE_APERCU: Case = { colonne: 2, rangee: 3 };
const AUTRE_APERCU: Case = { colonne: 0, rangee: 1 };

/**
 * Éditeur de sorts (GDD §4) : un onglet par emplacement, la chaîne à gauche, l'aperçu à droite,
 * l'inventaire en bas. Chaque modification relance la scène avec le nouvel état : l'écran est
 * toujours dessiné à partir des données, sans mise à jour partielle à maintenir.
 */
export class Atelier extends Phaser.Scene {
  grimoire: Grimoire = GRIMOIRE_DEPART;
  private emplacement = 0;
  private selection: number | undefined;
  private page = 0;
  private entrainement: Reglages | undefined;
  private run: Run | undefined;

  constructor() {
    super('Atelier');
  }

  init(data: Donnees): void {
    this.run = data.run;
    this.grimoire = data.grimoire ?? GRIMOIRE_DEPART;
    this.emplacement = data.emplacement ?? 0;
    this.selection = data.selection;
    this.page = data.page ?? 0;
    this.entrainement = data.entrainement;
  }

  create(): void {
    const style = { fontFamily: M.police, color: COULEURS.texte };
    // En run, retour au siège pour choisir le chemin à défendre, ou devant le boss après la 8e défense.
    const boss = this.run && enRouteVersBoss(this.run);
    const combattre = creerBouton(
      this,
      LARGEUR_JEU - 110,
      60,
      188,
      84,
      boss ? 'Le boss' : this.run ? 'Au siège' : 'Combattre',
      () => {
        // Sans sort lançable, le combat serait perdu d'avance (et un combat de run ne s'abandonne pas).
        if (!jouable(this.grimoire, this.manaMax())) {
          return afficherFiche(this, 'Aucun sort lançable', [
            'Chaque sort doit commencer par une forme (Impact ou Trait).',
            `Un sort ne doit pas coûter plus de ${this.manaMax()} mana.`,
            'Corrige au moins un sort avant de partir.',
          ]);
        }
        if (!this.run) {
          return this.scene.start('Sandbox', {
            grimoire: this.grimoire,
            entrainement: this.entrainement,
          });
        }
        const run = { ...this.run, grimoire: this.grimoire.map((s) => [...s]) };
        if (boss) this.scene.start('Boss', { run: allerAuBoss(run) });
        else this.scene.start('Siege', { run: { ...run, etape: 'siege' } });
      },
    );
    if (boss && this.run) {
      // À la place du titre : rappel de la fiche pendant qu'on réécrit ses sorts (GDD §8).
      const variante = allerAuBoss(this.run).variante;
      const regurgites = elementairesBoss(this.run);
      const gardien = this.run.boss === 'gardien';
      const largeur = LARGEUR_JEU - 188 - 3 * M.marge;
      const bandeau = creerBouton(
        this,
        M.marge + largeur / 2,
        60,
        largeur,
        84,
        gardien
          ? resumeGardien(variante, this.run.pvBoss !== undefined)
          : resumeDevoreuse(variante, regurgites),
        () =>
          afficherFiche(
            this,
            nomBoss(this.run ?? {}),
            gardien
              ? ficheGardien(variante, this.run?.pvBoss !== undefined, this.run?.niveau)
              : ficheDevoreuse(variante, regurgites, this.run?.niveau),
          ),
        22,
      );
      bandeau.fond.setFillStyle(COULEURS.caseCiblable);
    } else {
      this.add.text(M.marge * 2, 60, 'Grimoire', { ...style, fontSize: 48 }).setOrigin(0, 0.5);
    }
    // Libellé et couleur : l'info n'est pas portée par la couleur seule.
    if (jouable(this.grimoire, this.manaMax())) combattre.fond.setFillStyle(COULEURS.boutonChoisi);
    else {
      combattre.fond.setFillStyle(COULEURS.boutonInactif);
      libeller(combattre, 'Aucun sort\nlançable');
    }

    this.dessinerOnglets();
    this.dessinerChaine();
    this.dessinerApercu();
    this.dessinerActions();
    this.dessinerInventaire();
    this.dessinerReliques();
  }

  private reliques() {
    return this.run?.reliques ?? [];
  }

  private manaMax() {
    return plafondMana(this.reliques());
  }

  /** Sous l'aperçu : les reliques du run, détaillées à l'appui (rien au survol seul). */
  private dessinerReliques(): void {
    const reliques = this.reliques();
    if (reliques.length === 0) return;
    const largeur = COLONNES * A.caseApercu;
    creerBouton(
      this,
      A.xApercu + largeur / 2,
      A.yApercu + RANGEES * A.caseApercu + 60,
      largeur,
      80,
      `Reliques (${reliques.length})`,
      () =>
        afficherFiche(
          this,
          'Reliques',
          reliques.map((r) => `${nomRelique(r)} : ${descriptionRelique(r)}`),
        ),
      26,
    );
  }

  private modifier(
    grimoire: Grimoire,
    selection?: number,
    emplacement = this.emplacement,
    page = this.page,
  ): void {
    this.scene.restart({
      grimoire,
      emplacement,
      selection,
      run: this.run,
      page,
      entrainement: this.entrainement,
    } satisfies Donnees);
  }

  private dessinerOnglets(): void {
    const n = this.grimoire.length;
    const largeur = (LARGEUR_JEU - (n + 1) * M.marge) / n;
    this.grimoire.forEach((sort, i) => {
      const x = M.marge + largeur / 2 + i * (largeur + M.marge);
      const etat = sort.length === 0 ? 'vide' : `${coutSort(sort)} mana`;
      const onglet = creerBouton(this, x, A.yOnglets, largeur, A.hauteurOnglet, '', () =>
        this.modifier(this.grimoire, undefined, i),
      );
      // Onglet ouvert : couleur, trait épais et texte en gras (pas la couleur seule).
      const ouvert = i === this.emplacement;
      libeller(onglet, `Sort ${i + 1}\n${etat}`);
      onglet.texte.setFontStyle(ouvert ? 'bold' : '');
      if (ouvert) onglet.fond.setFillStyle(COULEURS.boutonChoisi).setStrokeStyle(8, COULEURS.trait);
    });
  }

  private inventaire() {
    return this.run?.inventaire ?? INVENTAIRE_SANDBOX;
  }

  private sort() {
    return this.grimoire[this.emplacement] ?? [];
  }

  private dessinerChaine(): void {
    const sort = this.sort();
    const x = A.xChaine + A.largeurChaine / 2;
    if (sort.length === 0) {
      this.add
        .text(x, A.yChaine + 60, 'Sort vide.\nTouche un maillon\nde l’inventaire.', {
          fontFamily: M.police,
          fontSize: 30,
          color: COULEURS.texte,
          align: 'center',
        })
        .setOrigin(0.5, 0);
      return;
    }
    sort.forEach((maillon, i) => {
      const y = A.yChaine + A.hauteurMaillon / 2 + i * (A.hauteurMaillon + A.ecartMaillon);
      const choisi = i === this.selection;
      const libelle = `${choisi ? '▸ ' : ''}${nomMaillon(maillon)}`;
      const tuile = creerBouton(
        this,
        x,
        y,
        A.largeurChaine,
        A.hauteurMaillon,
        libelle,
        () => this.modifier(this.grimoire, choisi ? undefined : i),
        28,
      );
      if (choisi) tuile.fond.setFillStyle(COULEURS.boutonChoisi);
    });
  }

  /** Aperçu fantôme : le sort lancé sur un mannequin, avec le trajet de son point d'effet. */
  private dessinerApercu(): void {
    const sort = this.sort();
    const c = A.caseApercu;
    const centre = (k: Case) =>
      new Phaser.Math.Vector2(A.xApercu + k.colonne * c + c / 2, A.yApercu + k.rangee * c + c / 2);
    const largeurGrille = COLONNES * c;
    const texte = (y: number, contenu: string) =>
      this.add
        .text(A.xApercu + largeurGrille / 2, y, contenu, {
          fontFamily: M.police,
          fontSize: 24,
          color: COULEURS.texte,
          align: 'center',
          wordWrap: { width: LARGEUR_JEU - A.xApercu - M.marge },
        })
        .setOrigin(0.5);

    const g = this.add.graphics();
    g.lineStyle(2, COULEURS.trait);
    for (let rangee = 0; rangee < RANGEES; rangee++) {
      for (let colonne = 0; colonne < COLONNES; colonne++) {
        g.fillStyle(COULEURS.case).fillRect(A.xApercu + colonne * c, A.yApercu + rangee * c, c, c);
        g.strokeRect(A.xApercu + colonne * c, A.yApercu + rangee * c, c, c);
      }
    }

    if (!sortValide(sort)) {
      texte(
        A.yChaine + 10,
        estForme(sort[0])
          ? 'Un seul Piège,\njamais en dernier'
          : 'Commence par une forme :\nImpact ou Trait',
      );
      return;
    }
    texte(
      A.yChaine + 10,
      `Coût ${coutSort(sort)} · Puissance ×${String(puissance(sort, this.reliques())).replace('.', ',')}`,
    );

    // Un second mannequin, à l'écart, montre où part un Rebond.
    const mannequins = [CIBLE_APERCU, AUTRE_APERCU];
    const combat = creerCombat(mannequins.map((m) => [m.colonne, m.rangee]));
    combat.mage.mana = coutSort(sort);
    combat.reliques = this.reliques();
    const { trajet, evenements, combat: apres } = lancerSort(combat, sort, CIBLE_APERCU);
    for (const p of apres.pieges ?? []) {
      const { x, y } = centre(p.lieu);
      dessinerPiege(g, p, x, y, c);
    }
    for (const m of mannequins) {
      const p = centre(m);
      g.fillStyle(COULEURS.mannequin, 0.35).fillCircle(p.x, p.y, c * 0.34);
    }
    // Cases frappées hors du trajet (branches d'un Éclat).
    for (const ev of evenements) {
      if (ev.type !== 'impact' || trajet.some((t) => memeCase(t, ev.lieu))) continue;
      const p = centre(ev.lieu);
      g.lineStyle(4, COULEURS.frappe, 0.8).strokeCircle(p.x, p.y, c * 0.2);
    }

    const points = trajet.map(centre);
    // Un Trait part du mage, sous la grille.
    if (sort[0]?.type === 'trait' && points[0]) {
      points.unshift(new Phaser.Math.Vector2(points[0].x, A.yApercu + RANGEES * c + c / 2));
    }
    g.lineStyle(6, COULEURS.frappe, 0.8).strokePoints(points);
    for (const p of points) g.fillStyle(COULEURS.frappe).fillCircle(p.x, p.y, 7);
    const fin = points[points.length - 1];
    if (fin) g.lineStyle(4, COULEURS.trait).strokeCircle(fin.x, fin.y, c * 0.34);
  }

  private dessinerActions(): void {
    const i = this.selection;
    const maillon = i === undefined ? undefined : this.sort()[i];
    if (i === undefined || !maillon) return;
    this.add
      .text(LARGEUR_JEU / 2, A.yActions - 80, `${nomMaillon(maillon)} :`, {
        fontFamily: M.police,
        fontSize: 30,
        color: COULEURS.texte,
      })
      .setOrigin(0.5);
    const e = this.emplacement;
    const actions: [string, Grimoire, number | undefined][] = [
      ['Monter', deplacer(this.grimoire, e, i, -1), i - 1],
      ['Descendre', deplacer(this.grimoire, e, i, 1), i + 1],
      ['Direction', tournerDirection(this.grimoire, e, i), i],
      ['Retirer', retirer(this.grimoire, e, i), undefined],
    ];
    const largeur = (LARGEUR_JEU - (actions.length + 1) * M.marge) / actions.length;
    actions.forEach(([libelle, resultat, selection], k) => {
      const x = M.marge + largeur / 2 + k * (largeur + M.marge);
      const possible = resultat !== this.grimoire;
      const bouton = creerBouton(this, x, A.yActions, largeur, A.hauteurAction, libelle, () => {
        if (possible) this.modifier(resultat, selection);
      });
      if (!possible) bouton.fond.setFillStyle(COULEURS.boutonInactif);
      if (!possible) bouton.texte.setAlpha(0.5);
    });
  }

  private dessinerInventaire(): void {
    const libres = disponibles(this.inventaire(), this.grimoire);
    this.add
      .text(LARGEUR_JEU / 2, A.yInventaire, 'Inventaire', {
        fontFamily: M.police,
        fontSize: 32,
        color: COULEURS.texte,
      })
      .setOrigin(0.5);
    if (libres.length === 0) {
      this.add
        .text(
          LARGEUR_JEU / 2,
          A.yInventaire + 80,
          'Tout le kit est dans tes sorts.\nRetire un maillon pour le déplacer.',
          {
            fontFamily: M.police,
            fontSize: 26,
            color: COULEURS.texte,
            align: 'center',
          },
        )
        .setOrigin(0.5, 0);
      return;
    }
    // Un exemplaire par type de maillon, avec le nombre restant.
    const groupes = new Map<string, { maillon: (typeof libres)[number]; nombre: number }>();
    for (const m of libres) {
      const g = groupes.get(nomMaillon(m));
      if (g) g.nombre++;
      else groupes.set(nomMaillon(m), { maillon: m, nombre: 1 });
    }
    // 2 lignes de 4 tuiles (≥ 44 px au doigt) ; au-delà, des pages, la dernière tuile tourne la page.
    const parLigne = 4;
    const cases = parLigne * 2;
    const tous = [...groupes.values()];
    const parPage = tous.length > cases ? cases - 1 : cases;
    const pages = Math.ceil(tous.length / parPage);
    const page = Math.min(this.page, pages - 1);
    const largeur = (LARGEUR_JEU - (parLigne + 1) * M.marge) / parLigne;
    const position = (k: number) => ({
      x: M.marge + largeur / 2 + (k % parLigne) * (largeur + M.marge),
      y:
        A.yInventaire +
        50 +
        A.hauteurInventaire / 2 +
        Math.floor(k / parLigne) * (A.hauteurInventaire + M.marge),
    });
    if (pages > 1) {
      const { x, y } = position(cases - 1);
      creerBouton(this, x, y, largeur, A.hauteurInventaire, `Suite ▸\n${page + 1}/${pages}`, () =>
        this.modifier(this.grimoire, this.selection, this.emplacement, (page + 1) % pages),
      );
    }
    tous.slice(page * parPage, (page + 1) * parPage).forEach(({ maillon, nombre }, k) => {
      const { x, y } = position(k);
      const resultat = ajouter(this.inventaire(), this.grimoire, this.emplacement, maillon);
      const possible = resultat !== this.grimoire;
      const libelle = `${nomMaillon(maillon)}${nombre > 1 ? ` ×${nombre}` : ''}`;
      const tuile = creerBouton(
        this,
        x,
        y,
        largeur,
        A.hauteurInventaire,
        libelle,
        () => {
          if (possible) this.modifier(resultat);
        },
        26,
      );
      // Une deuxième forme est refusée : tuile grisée et estompée.
      if (!possible) tuile.fond.setFillStyle(COULEURS.boutonInactif);
      if (!possible) tuile.texte.setAlpha(0.5);
    });
  }
}
