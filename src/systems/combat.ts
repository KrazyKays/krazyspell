// Règles du combat (GDD §3-5), sans rendu : état → nouvel état + événements à animer.
import {
  AMELIORATION,
  BOSS,
  COLONNES,
  COMBAT,
  ENNEMIS,
  GARDIEN,
  RANGEES,
  RELIQUES,
  SPECIAUX,
} from '../config';

import { regles } from './niveaux';

export type Element = 'flamme' | 'givre' | 'seve' | 'foudre';
/** États posés sur les ennemis et les cases ; Mouillé vient des flaques (GDD §5). */
export type Etat = Element | 'mouille';
/** `socle` : on y encastre un rocher (`encastre`, obstacle) pour assommer le Gardien (GDD §8). */
export type Decor = 'flaque' | 'ravin' | 'baril' | 'rocher' | 'herbes' | 'socle' | 'encastre';
/**
 * Rôles d'ennemis (GDD §6) ; le mannequin d'entraînement avance d'une case ; la Dévoreuse et le
 * Gardien sont les boss, le garde escorte le Gardien (§8).
 */
export type TypeEnnemi =
  'mannequin' | 'fonceur' | 'tireur' | 'volant' | 'elementaire' | 'devoreuse' | 'gardien' | 'garde';
/** [colonne, rangée, type (mannequin par défaut), élément d'un élémentaire]. */
export type Placement = readonly [number, number, TypeEnnemi?, Element?];
export type Direction = 'haut' | 'bas' | 'gauche' | 'droite';

export type Relique = keyof typeof RELIQUES;

/** `plus` : exemplaire amélioré (GDD §7). */
export type Maillon = (
  | { type: 'impact' }
  | { type: 'trait' }
  | { type: 'element'; element: Element }
  | { type: 'repousser'; direction: Direction }
  | { type: 'rebond' }
  | { type: 'eclat' }
  | { type: 'attirer' }
  /** Modificateurs : agissent sur le maillon (non modificateur) juste au-dessus. */
  | { type: 'amplifier' }
  | { type: 'elargir' }
  | { type: 'piege' }
) & { plus?: true };

/** Chaîne de maillons lue de haut en bas ; le premier est une forme. */
export type Sort = readonly Maillon[];

export interface Case {
  colonne: number;
  rangee: number;
}

export interface EtatPose {
  element: Etat;
  tours: number;
  /** Palier 2 du Givre (Gelé) ou de la Sève (Entravé), sur un ennemi seulement (GDD §5). */
  fort?: true;
}

export interface Ennemi extends Case {
  id: number;
  type: TypeEnnemi;
  /**
   * Élément d'un élémentaire : insensible à ses dégâts, il le porte et le laisse derrière lui.
   * Variante de la Dévoreuse : insensible, ne prend pas cet état, le laisse derrière elle.
   */
  element?: Element;
  pv: number;
  pvMax: number;
  etat?: EtatPose;
  /** Tours restants immobilisé par Ronces gelées. */
  ronces?: number;
  /** Vient de fondre : ne peut pas être regelé avant la fin du prochain tour ennemi (GDD §5). */
  degel?: number;
  /** Le plus fort d'une élite (GDD §7) : PV doublés à la création, un dégât de plus. */
  champion?: boolean;
  /** Gardien : tours ennemis avant la relève de ses gardes ; présent = serrure ouverte, blessable. */
  serrure?: number;
  /** Gardien : variante, l'élément auquel ses gardes (et ceux qu'il relève) sont insensibles. */
  escorte?: Element;
  /** Gardien : tours restants assommé par un rocher encastré (blessable, ne frappe pas). */
  assomme?: number;
  /** Gardien en phase 2 : ses gardes reviennent plus vite. */
  phase2?: true;
}

/** Une case du terrain : son décor, l'état laissé par un élément (case vide), la brume. */
export interface CaseTerrain {
  decor?: Decor;
  etat?: EtatPose;
  /** Tours restants de brume, qui arrête les Traits. */
  brume?: number;
}

export interface Combat {
  mage: { pv: number; mana: number };
  ennemis: Ennemi[];
  /** Indexé [rangée][colonne]. */
  terrain: CaseTerrain[][];
  /** Tours ennemis déjà joués : le siège avance selon la durée du combat (GDD §7). */
  tour: number;
  /** Niveau de difficulté du run (rythme de la menace et du boss) ; absent = niveau de base. */
  niveau?: number;
  /** Pièges actifs, du plus ancien au plus récent (absent dans les sauvegardes d'avant les pièges). */
  pieges?: Piege[];
  /** Reliques du run (absent au sandbox). */
  reliques?: Relique[];
  /** Sorts lancés pendant ce tour du joueur (Écho). */
  lances?: number;
  /** Emplacements du grimoire déjà lancés ce tour : chacun une fois par tour. */
  emplacements?: number[];
  /** Numéro du sort en train d'être lancé (absent hors lancer, au tour ennemi). */
  sortEnCours?: number;
  /** Par id d'ennemi : numéro du sort de ce tour qui a posé son état (Enchaînement). */
  poses?: Record<number, number>;
  /** Défi du combat (GDD §7) et ce qu'il faut compter pour le suivre ; absent = aucun. */
  defi?: SuiviDefi;
}

export type Defi = 'eclair' | 'alchimiste' | 'intact' | 'virtuose';

export interface SuiviDefi {
  nom: Defi;
  /** PV du mage au début du combat (Intact). */
  pv: number;
  reactions: number;
  enchainements: number;
}

export const ENCHAINEMENT = 'Enchaînement !';

/** Réactions et Enchaînements d'une action, comptés pour le défi du combat. */
function compterDefi(etat: Combat, ev: readonly Evenement[]): void {
  if (!etat.defi) return;
  for (const e of ev) {
    if (e.type !== 'reaction') continue;
    if (e.nom === ENCHAINEMENT) etat.defi.enchainements++;
    else etat.defi.reactions++;
  }
}

/** Suite d'un sort en attente sur une case, déclenchée par le premier ennemi qui y entre. */
export interface Piege {
  lieu: Case;
  chaine: Sort;
  /** Dégâts d'élément figés au lancement, d'un élément simple et d'un élément+. */
  degats: number;
  degatsPlus?: number;
  concis?: number;
}

export type Evenement =
  | { type: 'degats'; id: number; montant: number }
  | { type: 'etat'; id: number; element: Etat; fort?: true }
  | { type: 'reaction'; lieu: Case; nom: string }
  /** Effet du décor : Explosion, Incendie, Pousse, Chute. */
  | { type: 'terrain'; lieu: Case; nom: string }
  | { type: 'deplacement'; id: number; vers: Case }
  | { type: 'collision'; id: number }
  | { type: 'mort'; id: number }
  | { type: 'frappe'; id: number; degats: number }
  | { type: 'insensible'; id: number }
  /** Un maillon d'élément atteint une case : début de son animation (GDD §11). */
  | { type: 'impact'; lieu: Case; element: Element };

export interface Resultat {
  combat: Combat;
  evenements: Evenement[];
}

/** Résultat d'un sort : en plus, les cases parcourues par le point d'effet (aperçu de l'éditeur). */
export interface ResultatSort extends Resultat {
  trajet: Case[];
}

export type Intention =
  | 'avancer'
  | 'foncer'
  /** Pas de côté pour contourner le décor. */
  | 'gauche'
  | 'droite'
  | 'attendre'
  | 'frapper'
  | 'tirer'
  /** Dévoreuse éveillée : elle crache, puis descend. */
  | 'avancerTirer'
  | 'retenu'
  /** Gelé : ni déplacement ni attaque ce tour-ci. */
  | 'gele';

type Reaction =
  | 'choc'
  | 'embrasement'
  | 'surcharge'
  | 'ronces'
  | 'eclats'
  | 'proliferation'
  | 'brume'
  | 'conduction'
  | 'gel'
  | 'enlisement';

// Une réaction par paire d'éléments, quel que soit l'ordre (GDD §5).
const REACTIONS: Record<string, { nom: string; effet: Reaction }> = {
  'flamme+givre': { nom: 'Choc thermique', effet: 'choc' },
  'flamme+seve': { nom: 'Embrasement', effet: 'embrasement' },
  'flamme+foudre': { nom: 'Surcharge', effet: 'surcharge' },
  'givre+seve': { nom: 'Ronces gelées', effet: 'ronces' },
  'foudre+givre': { nom: 'Éclats', effet: 'eclats' },
  'foudre+seve': { nom: 'Prolifération', effet: 'proliferation' },
  'flamme+mouille': { nom: 'Brume', effet: 'brume' },
  'foudre+mouille': { nom: 'Conduction', effet: 'conduction' },
  'givre+mouille': { nom: 'Gel', effet: 'gel' },
  'mouille+seve': { nom: 'Enlisement', effet: 'enlisement' },
};

/** Les réactions du carnet (GDD §5) : paire et nom, dans l'ordre du tableau des règles. */
export const REACTIONS_CARNET: readonly { paire: [Etat, Etat]; nom: string }[] = Object.entries(
  REACTIONS,
).map(([cle, { nom }]) => ({ paire: cle.split('+') as [Etat, Etat], nom }));

function reactionEntre(a: Etat, b: Etat) {
  return REACTIONS[[a, b].sort().join('+')];
}

/** Durée du palier 2 : Gelé (Givre) ou Entravé (Sève). */
const TOURS_FORT: Partial<Record<Etat, number>> = {
  givre: COMBAT.toursGele,
  seve: COMBAT.toursEntrave,
};

/** L'ennemi subit l'effet de cet état : pas l'Élémentaire, qui porte le sien sans en souffrir. */
const subit = (e: Ennemi, element: Etat) => e.etat?.element === element && e.element !== element;
const estGele = (e: Ennemi) => e.etat?.element === 'givre' && e.etat.fort === true;
const estEntrave = (e: Ennemi) => e.etat?.element === 'seve' && e.etat.fort === true;

const DECALAGES: Record<Direction, Case> = {
  haut: { colonne: 0, rangee: -1 },
  bas: { colonne: 0, rangee: 1 },
  gauche: { colonne: -1, rangee: 0 },
  droite: { colonne: 1, rangee: 0 },
};

const DECORS: Record<string, Decor> = {
  '~': 'flaque',
  V: 'ravin',
  B: 'baril',
  R: 'rocher',
  H: 'herbes',
  S: 'socle',
};

/** Le gabarit est une ligne de texte par rangée (voir GABARIT_SANDBOX), sans décor par défaut. */
export function creerCombat(
  placements: readonly Placement[],
  gabarit: readonly string[] = [],
): Combat {
  return {
    terrain: Array.from({ length: RANGEES }, (_, rangee) =>
      Array.from({ length: COLONNES }, (_, colonne) => {
        const decor = DECORS[gabarit[rangee]?.[colonne] ?? '.'];
        return decor ? { decor } : {};
      }),
    ),
    mage: { pv: COMBAT.pvMage, mana: COMBAT.manaDepart },
    tour: 0,
    ennemis: placements.map(([colonne, rangee, type = 'mannequin', element], i) =>
      nouvelEnnemi(i + 1, colonne, rangee, type, element),
    ),
  };
}

function nouvelEnnemi(
  id: number,
  colonne: number,
  rangee: number,
  type: TypeEnnemi,
  element?: Element,
): Ennemi {
  const base = { id, type, colonne, rangee, pv: ENNEMIS[type].pv, pvMax: ENNEMIS[type].pv };
  if (!element) return base;
  // L'élément du Gardien est celui de ses gardes ; il n'y est pas insensible lui-même.
  if (type === 'gardien') return { ...base, escorte: element };
  // L'élémentaire porte son élément dès le départ ; la Dévoreuse et les gardes, jamais (GDD §8).
  return blinde(base)
    ? { ...base, element }
    : { ...base, element, etat: { element, tours: COMBAT.dureeEtat } };
}

/** Insensible à son élément sans le porter : ne prend pas cet état (variantes des boss, GDD §8). */
function blinde(e: { type: TypeEnnemi }): boolean {
  return e.type === 'devoreuse' || e.type === 'garde';
}

export function coutSort(sort: Sort): number {
  return sort.reduce((t, m) => {
    const base = m.type === 'trait' ? COMBAT.coutTrait : COMBAT.coutMaillon;
    const reduction = m.plus && m.type !== 'element' ? AMELIORATION.reductionCout : 0;
    return t + Math.max(0, base - reduction);
  }, 0);
}

const possede = (combat: Combat, r: Relique) => combat.reliques?.includes(r) ?? false;

/** Coût réel au lancement : Écho retire 1 au premier sort du tour. */
export function coutLancer(combat: Combat, sort: Sort): number {
  const echo = possede(combat, 'echo') && !combat.lances ? RELIQUES.echo.reduction : 0;
  return Math.max(0, coutSort(sort) - echo);
}

export function manaMax(combat: Combat): number {
  return plafondMana(combat.reliques);
}

export function manaDepart(reliques: readonly Relique[] = []): number {
  return reliques.includes('reservoir') ? RELIQUES.reservoir.manaDepart : COMBAT.manaDepart;
}

export function dejaLance(combat: Combat, emplacement: number): boolean {
  return combat.emplacements?.includes(emplacement) ?? false;
}

export function plafondMana(reliques: readonly Relique[] = []): number {
  return reliques.includes('reservoir') ? RELIQUES.reservoir.manaMax : COMBAT.manaMax;
}

/** Multiplicateur, plus le bonus de Grand œuvre pour les longs sorts. */
export function puissance(sort: Sort, reliques: readonly Relique[] = []): number {
  const oeuvre = reliques.includes('grandOeuvre') && sort.length >= RELIQUES.grandOeuvre.maillons;
  return multiplicateur(sort) + (oeuvre ? RELIQUES.grandOeuvre.puissance : 0);
}

/** Modificateurs et Piège n'ajoutent pas de puissance : leur effet est déjà leur gain (GDD §4). */
const sansBonus = (m: Maillon) =>
  m.type === 'amplifier' || m.type === 'elargir' || m.type === 'piege';

export function multiplicateur(sort: Sort): number {
  return 1 + COMBAT.bonusParMaillon * (sort.filter((m) => !sansBonus(m)).length - 1);
}

/** Côté du carré occupé : la Dévoreuse tient 2×2 cases, repérée par sa case en haut à gauche. */
export function taille(e: { type: TypeEnnemi }): number {
  return e.type === 'devoreuse' || e.type === 'gardien' ? 2 : 1;
}

/** Cases occupées par l'ennemi. */
function casesDe(e: Ennemi): Case[] {
  const t = taille(e);
  return Array.from({ length: t * t }, (_, i) => ({
    colonne: e.colonne + (i % t),
    rangee: e.rangee + Math.floor(i / t),
  }));
}

export function occupe(e: Ennemi, c: Case): boolean {
  const t = taille(e);
  return (
    c.colonne >= e.colonne &&
    c.colonne < e.colonne + t &&
    c.rangee >= e.rangee &&
    c.rangee < e.rangee + t
  );
}

/** Ennemi vivant sur la case : un ennemi tué en cours de sort ne bloque plus et n'est plus touché. */
function ennemiEn(combat: Combat, c: Case): Ennemi | undefined {
  return combat.ennemis.find((e) => e.pv > 0 && occupe(e, c));
}

function terrainEn(combat: Combat, c: Case): CaseTerrain | undefined {
  return combat.terrain[c.rangee]?.[c.colonne];
}

function dansGrille(c: Case): boolean {
  return c.colonne >= 0 && c.colonne < COLONNES && c.rangee >= 0 && c.rangee < RANGEES;
}

const lieu = (c: Case): Case => ({ colonne: c.colonne, rangee: c.rangee });
export const memeCase = (a: Case, b: Case) => a.colonne === b.colonne && a.rangee === b.rangee;

/** Rocher et baril bloquent la marche, les poussées et les Traits. */
function obstacle(combat: Combat, c: Case): boolean {
  const decor = terrainEn(combat, c)?.decor;
  return decor === 'rocher' || decor === 'baril' || decor === 'encastre';
}

/**
 * Le rocher de la case glisse d'une case (Repousser, Attirer) si l'arrivée est libre : ni ennemi,
 * ni décor, sauf un socle, où il s'encastre et assomme le Gardien.
 */
function glisserRocher(combat: Combat, de: Case, d: Case, ev: Evenement[]): boolean {
  const vers = { colonne: de.colonne + d.colonne, rangee: de.rangee + d.rangee };
  const depart = terrainEn(combat, de);
  const arrivee = terrainEn(combat, vers);
  if (depart?.decor !== 'rocher' || !arrivee || ennemiEn(combat, vers)) return false;
  if (arrivee.decor && arrivee.decor !== 'socle') return false;
  delete depart.decor;
  if (arrivee.decor === 'socle') {
    arrivee.decor = 'encastre';
    ev.push({ type: 'terrain', lieu: lieu(vers), nom: 'Encastré' });
    const gardien = combat.ennemis.find((e) => e.type === 'gardien' && e.pv > 0);
    if (gardien) {
      gardien.assomme = GARDIEN.toursAssomme;
      ev.push({ type: 'terrain', lieu: lieu(gardien), nom: 'Assommé' });
    }
  } else {
    arrivee.decor = 'rocher';
    ev.push({ type: 'terrain', lieu: lieu(vers), nom: 'Glisse' });
  }
  return true;
}

function adjacentes(c: Case): Case[] {
  return Object.values(DECALAGES)
    .map((d) => ({ colonne: c.colonne + d.colonne, rangee: c.rangee + d.rangee }))
    .filter(dansGrille);
}

/** Ennemis des cases voisines, chacun une fois (la Dévoreuse en couvre plusieurs), sans celui de c. */
function voisins(combat: Combat, c: Case): Ennemi[] {
  const ici = ennemiEn(combat, c);
  const autour = adjacentes(c).flatMap((a) => {
    const e = ennemiEn(combat, a);
    return e && e !== ici ? [e] : [];
  });
  return [...new Set(autour)];
}

/** Cases reliées côté à côté qui portent le décor de la case de départ (elle comprise). */
function massif(combat: Combat, depart: Case, decor: Decor): Case[] {
  if (terrainEn(combat, depart)?.decor !== decor) return [];
  const cases = [lieu(depart)];
  for (let i = 0; i < cases.length; i++) {
    for (const a of adjacentes(cases[i] as Case)) {
      if (terrainEn(combat, a)?.decor === decor && !cases.some((c) => memeCase(c, a))) {
        cases.push(a);
      }
    }
  }
  return cases;
}

/** Déplace d'une case ; contre le bord, un obstacle ou un autre ennemi : collision (dégâts, pas de déplacement). */
function pousser(combat: Combat, ennemi: Ennemi, d: Case, ev: Evenement[]): boolean {
  // Trop lourde : rien ne la déplace ; un ennemi tué en cours de sort non plus.
  if (taille(ennemi) > 1 || ennemi.pv <= 0) return false;
  const vers = { colonne: ennemi.colonne + d.colonne, rangee: ennemi.rangee + d.rangee };
  if (!dansGrille(vers) || ennemiEn(combat, vers) || obstacle(combat, vers)) {
    ev.push({ type: 'collision', id: ennemi.id });
    blesser(ennemi, COMBAT.degatsCollision, ev);
    return false;
  }
  deplacer(combat, ennemi, vers, ev);
  return true;
}

/** Un pas, de lui-même ou poussé : l'élémentaire laisse son élément sur la case quittée. */
function deplacer(combat: Combat, ennemi: Ennemi, vers: Case, ev: Evenement[]): void {
  const avant = casesDe(ennemi);
  Object.assign(ennemi, vers);
  ev.push({ type: 'deplacement', id: ennemi.id, vers: lieu(vers) });
  // Le garde d'une variante ne sème pas son élément : seuls l'élémentaire et la Dévoreuse le font.
  const element = ennemi.type === 'garde' ? undefined : ennemi.element;
  if (element) {
    for (const c of avant) if (!occupe(ennemi, c)) poser(combat, c, element, COMBAT.dureeEtat, ev);
  }
  entrer(combat, ennemi, ev, avant);
}

/** Ce qui arrive à un ennemi qui entre sur une case : chute, état laissé sur la case, flaque. */
function entrer(combat: Combat, ennemi: Ennemi, ev: Evenement[], quittees: Case[]): void {
  entrerSol(combat, ennemi, ev);
  declencher(combat, ennemi, ev, quittees);
}

/** États au sol, flaque et ravin de la case où l'ennemi arrive. */
function entrerSol(combat: Combat, ennemi: Ennemi, ev: Evenement[]): void {
  if (taille(ennemi) > 1) {
    // Trop grosse pour tomber ; chacune de ses cases peut lui transmettre un état.
    for (const c of casesDe(ennemi)) {
      const t = terrainEn(combat, c);
      if (t?.etat) {
        const { element } = t.etat;
        delete t.etat;
        appliquer(combat, c, element, ev, ennemi);
      }
      if (t?.decor === 'flaque') appliquer(combat, c, 'mouille', ev, ennemi);
    }
    return;
  }
  const t = terrainEn(combat, ennemi);
  if (!t) return;
  // Le volant survole ravins et flaques.
  const auSol = ennemi.type !== 'volant';
  if (t.decor === 'ravin' && auSol) {
    ennemi.pv = 0;
    ev.push({ type: 'terrain', lieu: lieu(ennemi), nom: 'Chute' });
    return;
  }
  if (t.etat) {
    const { element } = t.etat;
    delete t.etat;
    appliquer(combat, lieu(ennemi), element, ev);
  }
  if (t.decor === 'flaque' && auSol) appliquer(combat, lieu(ennemi), 'mouille', ev);
}

/**
 * Pose un état sur l'occupant de la case, ou sur la case si elle est vide (sans réaction).
 * `fort` : palier 2, sur un ennemi seulement (une case reste au palier 1).
 */
function poser(
  combat: Combat,
  c: Case,
  element: Etat,
  tours: number,
  ev: Evenement[],
  fort = false,
): void {
  const occupant = ennemiEn(combat, c);
  // La Dévoreuse et les gardes ne prennent jamais l'état de leur variante (GDD §8).
  if (occupant && blinde(occupant) && occupant.element === element) return;
  if (occupant) {
    // Un Élémentaire ne monte jamais de palier avec son propre élément ; pas de regel juste après
    // la fonte ; un palier 2 ne se prolonge pas (sinon un Givre par tour gèlerait en boucle).
    const palier2 =
      fort &&
      TOURS_FORT[element] !== undefined &&
      occupant.element !== element &&
      !(element === 'givre' && occupant.degel);
    if (palier2 && occupant.etat?.element === element && occupant.etat.fort) return;
    occupant.etat = palier2
      ? { element, tours: TOURS_FORT[element] ?? tours, fort: true }
      : { element, tours };
    if (combat.sortEnCours !== undefined) (combat.poses ??= {})[occupant.id] = combat.sortEnCours;
    else delete combat.poses?.[occupant.id];
    ev.push({ type: 'etat', id: occupant.id, element, ...(palier2 && { fort: true as const }) });
  } else {
    const t = terrainEn(combat, c);
    if (t) t.etat = { element, tours };
  }
}

/**
 * Applique un état à la cible (l'occupant, ou la case vide, qui est mouillée par une flaque) :
 * réaction si elle porte déjà un autre état, sinon l'état est posé.
 */
function appliquer(
  combat: Combat,
  c: Case,
  element: Etat,
  ev: Evenement[],
  cible = ennemiEn(combat, c),
): void {
  if (cible && blinde(cible) && cible.element === element) return;
  const t = terrainEn(combat, c);
  const avant = cible
    ? cible.etat?.element
    : (t?.etat?.element ?? (t?.decor === 'flaque' ? 'mouille' : undefined));
  const reaction = avant && reactionEntre(avant, element);
  if (!reaction) {
    // Givre ou Sève sur le même état : palier 2 (GDD §5).
    poser(combat, c, element, COMBAT.dureeEtat, ev, avant === element);
    return;
  }
  ev.push({ type: 'reaction', lieu: lieu(c), nom: reaction.nom });
  const posePar = cible && combat.poses?.[cible.id];
  if (cible) delete combat.poses?.[cible.id];
  if (cible) delete cible.etat;
  else delete t?.etat;
  reagir(combat, c, cible, reaction.effet, ev);
  const enchaine = posePar !== undefined && posePar !== combat.sortEnCours;
  if (cible && enchaine && combat.sortEnCours !== undefined && cible.pv > 0) {
    ev.push({ type: 'reaction', lieu: lieu(c), nom: ENCHAINEMENT });
    blesser(cible, COMBAT.degatsEnchainement, ev);
  }
}

/** Effet d'une réaction, centrée sur une case ; elle ne déclenche pas d'autre réaction (pas de chaîne). */
function reagir(
  combat: Combat,
  c: Case,
  cible: Ennemi | undefined,
  effet: Reaction,
  ev: Evenement[],
): void {
  const autour = voisins(combat, c);
  const catalyse = possede(combat, 'catalyseur') ? RELIQUES.catalyseur.degats : 0;
  const reactionVoisins = COMBAT.degatsVoisins + catalyse;
  switch (effet) {
    case 'choc':
      if (cible) blesser(cible, COMBAT.degatsReaction + catalyse, ev);
      break;
    case 'embrasement':
      for (const v of autour) {
        blesser(v, reactionVoisins, ev);
        poser(combat, v, 'flamme', COMBAT.dureeEtat, ev);
      }
      break;
    case 'surcharge':
      for (const v of autour) {
        blesser(v, reactionVoisins, ev);
        pousser(combat, v, { colonne: v.colonne - c.colonne, rangee: v.rangee - c.rangee }, ev);
      }
      break;
    case 'ronces':
      if (cible) cible.ronces = COMBAT.toursRonces;
      break;
    case 'eclats':
      for (const v of autour) blesser(v, reactionVoisins, ev);
      break;
    case 'proliferation':
      for (const v of autour) poser(combat, v, 'seve', COMBAT.dureeEtat, ev);
      break;
    case 'brume': {
      const t = terrainEn(combat, c);
      if (t) t.brume = COMBAT.toursBrume;
      break;
    }
    case 'conduction': {
      const touches = new Set(massif(combat, c, 'flaque').map((k) => ennemiEn(combat, k)));
      for (const e of touches) if (e && e !== cible) blesser(e, reactionVoisins, ev);
      break;
    }
    case 'gel':
      poser(combat, c, 'givre', COMBAT.dureeEtat, ev, true);
      break;
    case 'enlisement':
      poser(combat, c, 'seve', COMBAT.dureeEtat, ev, true);
      break;
  }
}

function blesser(ennemi: Ennemi, coup: number, ev: Evenement[]): void {
  // Serrure fermée : rien n'entame le Gardien, réactions et explosions comprises (GDD §8).
  if (ennemi.type === 'gardien' && ennemi.serrure === undefined && !ennemi.assomme) {
    ev.push({ type: 'insensible', id: ennemi.id });
    return;
  }
  // Chargé : chaque coup reçu fait un dégât de plus (GDD §5).
  const montant = coup + (subit(ennemi, 'foudre') ? COMBAT.bonusCharge : 0);
  ennemi.pv = Math.max(0, ennemi.pv - montant);
  ev.push({ type: 'degats', id: ennemi.id, montant });
}

/**
 * Retire les morts ; un boss qui tombe emporte ses Élémentaires ou ses gardes (GDD §8). Le dernier
 * garde tombé, la serrure du Gardien s'ouvre.
 */
function enterrer(combat: Combat, ev: Evenement[]): void {
  if (combat.ennemis.some((e) => taille(e) > 1 && e.pv <= 0)) {
    for (const e of combat.ennemis) e.pv = 0;
  }
  for (const e of combat.ennemis) if (e.pv <= 0) ev.push({ type: 'mort', id: e.id });
  combat.ennemis = combat.ennemis.filter((e) => e.pv > 0);
  const gardien = combat.ennemis.find((e) => e.type === 'gardien');
  if (gardien && gardien.serrure === undefined && !combat.ennemis.some((e) => e.type === 'garde')) {
    const { toursOuverte, toursOuvertePhase2 } = regles(combat.niveau);
    gardien.serrure = gardien.phase2 ? toursOuvertePhase2 : toursOuverte;
    ev.push({ type: 'terrain', lieu: lieu(gardien), nom: 'Serrure ouverte' });
  }
}

/** Fin du temps ouvert : la serrure se referme, et 2 gardes reviennent sur les premières places libres. */
function relever(combat: Combat, gardien: Ennemi, ev: Evenement[]): void {
  delete gardien.serrure;
  ev.push({ type: 'terrain', lieu: lieu(gardien), nom: 'Gardes relevés' });
  const libres = GARDIEN.releve
    .map(([colonne, rangee]) => ({ colonne, rangee }))
    .filter(
      (c) =>
        !ennemiEn(combat, c) && !obstacle(combat, c) && terrainEn(combat, c)?.decor !== 'ravin',
    );
  for (const c of libres.slice(0, GARDIEN.gardes.length)) {
    const id = Math.max(0, ...combat.ennemis.map((e) => e.id)) + 1;
    const garde = nouvelEnnemi(id, c.colonne, c.rangee, 'garde', gardien.escorte);
    combat.ennemis.push(garde);
    // Apparaître sur une case, c'est y entrer : état au sol, flaque, piège.
    entrer(combat, garde, ev, []);
  }
}

/** Baril touché par le feu : explosion en 3×3, qui fait sauter les barils de la zone. */
function exploser(combat: Combat, c: Case, ev: Evenement[]): void {
  const t = terrainEn(combat, c);
  if (t) delete t.decor;
  ev.push({ type: 'terrain', lieu: lieu(c), nom: 'Explosion' });
  const zone: Case[] = [];
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) zone.push({ colonne: c.colonne + dc, rangee: c.rangee + dr });
  }
  // Une fois par ennemi, même s'il couvre plusieurs cases de la zone.
  for (const e of new Set(zone.map((k) => ennemiEn(combat, k)))) {
    if (e) blesser(e, COMBAT.degatsBaril, ev);
  }
  for (const k of zone) if (terrainEn(combat, k)?.decor === 'baril') exploser(combat, k, ev);
}

/** Un élément atteint une case : décor d'abord (baril, herbes), puis l'occupant ou la case. */
/** `applications` : 2 pour un Givre ou une Sève amplifiés (palier 2 d'un coup). */
function frapper(
  combat: Combat,
  c: Case,
  element: Element,
  degats: number,
  ev: Evenement[],
  applications = 1,
): void {
  ev.push({ type: 'impact', lieu: lieu(c), element });
  const t = terrainEn(combat, c);
  if (t?.decor === 'baril' && element === 'flamme') {
    exploser(combat, c, ev);
    return;
  }
  // Capturée avant les dégâts : une cible tuée par le coup réagit quand même.
  const cible = ennemiEn(combat, c);
  // Carapace de la Dévoreuse : il faut un état déjà posé pour la blesser (GDD §8).
  const carapace = cible?.type === 'devoreuse' && !cible.etat;
  if (cible && (cible.element === element || carapace)) {
    ev.push({ type: 'insensible', id: cible.id });
  } else if (cible) blesser(cible, degats, ev);
  if (t?.decor === 'herbes' && element === 'flamme') {
    // Tout le massif brûle et disparaît ; le feu reste au sol (la case touchée reçoit la Flamme ci-dessous).
    // Une fois par ennemi, même s'il couvre plusieurs cases du massif ; la cible a déjà reçu le coup.
    const brules = new Set([cible]);
    for (const k of massif(combat, c, 'herbes')) {
      delete terrainEn(combat, k)?.decor;
      if (memeCase(k, c)) continue;
      const e = ennemiEn(combat, k);
      if (e && !brules.has(e)) blesser(e, COMBAT.degatsVoisins, ev);
      brules.add(e);
      poser(combat, k, 'flamme', COMBAT.dureeEtat, ev);
    }
    ev.push({ type: 'terrain', lieu: lieu(c), nom: 'Incendie' });
  } else if (t?.decor === 'herbes' && element === 'seve') {
    // Les herbes poussent sur les cases voisines sans décor et entravent qui s'y trouve.
    for (const k of adjacentes(c)) {
      const voisine = terrainEn(combat, k);
      if (!voisine || voisine.decor) continue;
      voisine.decor = 'herbes';
      if (ennemiEn(combat, k)) poser(combat, k, 'seve', COMBAT.dureeEtat, ev);
    }
    ev.push({ type: 'terrain', lieu: lieu(c), nom: 'Pousse' });
  }
  for (let k = 0; k < applications; k++) {
    // La 2e application d'un Givre ou d'une Sève amplifiés ne tombe pas au sol si la cible est morte.
    if (k > 0 && cible && cible.pv <= 0) break;
    appliquer(combat, c, element, ev, cible);
  }
}

/**
 * Lance un sort (cible = case choisie, ou colonne de départ pour un Trait), depuis l'emplacement
 * du grimoire donné (absent pour l'aperçu). Lève une erreur si le mana manque ou s'il a déjà servi.
 */
export function lancerSort(
  combat: Combat,
  sort: Sort,
  cible: Case,
  emplacement?: number,
): ResultatSort {
  const cout = coutLancer(combat, sort);
  if (cout > combat.mage.mana) throw new Error('Mana insuffisant');
  if (emplacement !== undefined && dejaLance(combat, emplacement)) throw new Error('Déjà lancé');
  const etat = structuredClone(combat);
  const ev: Evenement[] = [];
  etat.mage.mana -= cout;
  etat.lances = (etat.lances ?? 0) + 1;
  if (emplacement !== undefined) etat.emplacements = [...(etat.emplacements ?? []), emplacement];
  etat.sortEnCours = etat.lances;
  const force = puissance(sort, etat.reliques);
  const concis =
    possede(etat, 'concision') && sort.length <= RELIQUES.concision.maillons
      ? RELIQUES.concision.degats
      : 0;
  const degats = (base: number) => Math.floor(base * force);

  const [forme, ...suite] = sort;
  const departs = forme?.type === 'trait' ? colonneDuTrait(etat, cible.colonne) : [{ ...cible }];
  // Un ennemi déjà touché (repoussé plus loin sur la colonne d'un Trait, voisin d'un Éclat, cible
  // d'un Rebond) ne l'est pas deux fois.
  const lancer: Lancer = {
    trajet: [],
    touches: new Set(),
    eclatees: new Set(),
    ev,
    degats: degats(COMBAT.degatsElement),
    degatsPlus: degats(COMBAT.degatsElement + AMELIORATION.degatsElement),
    concis,
  };

  for (const depart of departs) {
    const occupant = ennemiEn(etat, depart);
    if (occupant && lancer.touches.has(occupant)) continue;
    if (occupant) lancer.touches.add(occupant);
    lancer.trajet.push(depart);
    derouler(etat, suite, depart, lancer);
  }

  enterrer(etat, ev);
  delete etat.sortEnCours;
  compterDefi(etat, ev);
  return { combat: etat, evenements: ev, trajet: lancer.trajet };
}

interface Lancer {
  trajet: Case[];
  touches: Set<Ennemi>;
  /** Cases déjà atteintes par un Éclat (centres compris). */
  eclatees: Set<string>;
  ev: Evenement[];
  degats: number;
  degatsPlus: number;
  /** Bonus de Concision, ajouté une fois par élément, après Amplifier. */
  concis: number;
}

/** Applique la chaîne depuis le point ; Éclat la recopie sur chaque voisine, Rebond déplace le point. */
function derouler(etat: Combat, chaine: Sort, depart: Case, lancer: Lancer): void {
  const { ev } = lancer;
  let point = depart;
  for (const [i, maillon] of chaine.entries()) {
    // Modificateurs qui suivent ce maillon : chaque Amplifier double, Élargir ajoute les voisines.
    let fois = 1;
    let large = false;
    for (const m of chaine.slice(i + 1)) {
      if (m.type === 'amplifier') fois *= 2;
      else if (m.type === 'elargir') large = true;
      else break;
    }
    if (maillon.type === 'element') {
      const applications = fois > 1 && (maillon.element === 'givre' || maillon.element === 'seve');
      const cases = large ? [point, ...voisinesLibres(etat, point, lancer.touches)] : [point];
      for (const c of cases) {
        const coup = maillon.plus ? lancer.degatsPlus : lancer.degats;
        frapper(etat, c, maillon.element, coup * fois + lancer.concis, ev, applications ? 2 : 1);
      }
    } else if (maillon.type === 'repousser') {
      const d = DECALAGES[maillon.direction];
      const centre = ennemiEn(etat, point);
      const autour = large
        ? voisinesLibres(etat, point, lancer.touches).flatMap((c) => ennemiEn(etat, c) ?? [])
        : [];
      // Le plus avancé dans la direction d'abord : le groupe glisse sans se cogner.
      const avance = (e: Ennemi) => e.colonne * d.colonne + e.rangee * d.rangee;
      const pousses = [...(centre ? [centre] : []), ...autour].sort(
        (a, b) => avance(b) - avance(a),
      );
      for (const e of pousses) {
        for (let k = 0; k < fois && pousser(etat, e, d, ev); k++) {
          if (e !== centre) continue;
          point = lieu(centre);
          lancer.trajet.push(point);
        }
      }
      // Sans ennemi, le rocher de la case glisse ; le point d'effet le suit (GDD §8).
      for (let k = 0; !centre && k < fois && glisserRocher(etat, point, d, ev); k++) {
        point = { colonne: point.colonne + d.colonne, rangee: point.rangee + d.rangee };
        lancer.trajet.push(point);
      }
    } else if (maillon.type === 'rebond') {
      const saut = plusProche(etat, point, lancer.touches);
      if (!saut) return;
      lancer.touches.add(saut.ennemi);
      point = saut.lieu;
      lancer.trajet.push(point);
    } else if (maillon.type === 'eclat') {
      // Chaque case ne reçoit la suite qu'une fois par sort : sans ça, n Éclats imbriqués font 4^n branches.
      lancer.eclatees.add(cle(point));
      const voisines = adjacentes(point).filter((v) => !lancer.eclatees.has(cle(v)));
      for (const v of voisines) lancer.eclatees.add(cle(v));
      // Les branches n'allongent pas le trajet : leurs points ne se suivent pas.
      const branche = { ...lancer, trajet: [] };
      for (const voisine of voisines) {
        const occupant = ennemiEn(etat, voisine);
        if (occupant && lancer.touches.has(occupant)) continue;
        if (occupant) lancer.touches.add(occupant);
        derouler(etat, chaine.slice(i + 1), voisine, branche);
      }
      return;
    } else if (maillon.type === 'attirer') {
      const avant = ennemiEn(etat, point);
      for (let k = 0; k < fois; k++) attirer(etat, point, ev);
      // Un ennemi tiré jusque sur le point reçoit la suite, sauf s'il a déjà été touché.
      const arrive = ennemiEn(etat, point);
      if (arrive && arrive !== avant) {
        if (lancer.touches.has(arrive)) return;
        lancer.touches.add(arrive);
      }
    } else if (maillon.type === 'piege') {
      const pieges = (etat.pieges ??= []);
      const { degats, degatsPlus, concis } = lancer;
      pieges.push({ lieu: lieu(point), chaine: chaine.slice(i + 1), degats, degatsPlus, concis });
      const max = possede(etat, 'chaussetrappe') ? RELIQUES.chaussetrappe.pieges : COMBAT.piegesMax;
      if (pieges.length > max) pieges.shift();
      return;
    }
  }
}

/**
 * Cases voisines du point pour Élargir : celles d'un ennemi déjà touché sont sautées, les autres
 * occupants comptent désormais comme touchés.
 */
function voisinesLibres(combat: Combat, point: Case, touches: Set<Ennemi>): Case[] {
  return adjacentes(point).filter((c) => {
    const e = ennemiEn(combat, c);
    if (!e) return true;
    if (touches.has(e)) return false;
    touches.add(e);
    return true;
  });
}

/** Un ennemi entre sur la case d'un piège : il le déclenche (une fois), suite du sort comprise. */
function declencher(combat: Combat, ennemi: Ennemi, ev: Evenement[], quittees: Case[]): void {
  // Une case déjà couverte avant le pas (la Dévoreuse en couvre 4) ne compte pas comme une entrée.
  const entre = (c: Case) => occupe(ennemi, c) && !quittees.some((q) => memeCase(q, c));
  for (;;) {
    if (ennemi.pv <= 0) return;
    const i = combat.pieges?.findIndex((p) => entre(p.lieu)) ?? -1;
    if (i < 0) return;
    const [piege] = combat.pieges?.splice(i, 1) ?? [];
    if (!piege) return;
    ev.push({ type: 'terrain', lieu: lieu(piege.lieu), nom: 'Piège' });
    derouler(combat, piege.chaine, piege.lieu, {
      trajet: [],
      touches: new Set([ennemi]),
      eclatees: new Set(),
      ev,
      degats: piege.degats,
      degatsPlus: piege.degatsPlus ?? piege.degats,
      concis: piege.concis ?? 0,
    });
  }
}

const cle = (c: Case) => `${c.colonne},${c.rangee}`;
const distance = (a: Case, b: Case) =>
  Math.abs(a.colonne - b.colonne) + Math.abs(a.rangee - b.rangee);

/** Ennemi vivant pas encore touché le plus proche (en cases) ; à égalité le plus bas, puis le plus à gauche. */
function plusProche(
  combat: Combat,
  point: Case,
  touches: Set<Ennemi>,
): { ennemi: Ennemi; lieu: Case } | undefined {
  let meilleur: { ennemi: Ennemi; lieu: Case; d: number } | undefined;
  for (const ennemi of combat.ennemis) {
    if (ennemi.pv <= 0 || touches.has(ennemi)) continue;
    for (const c of casesDe(ennemi)) {
      const d = distance(point, c);
      const mieux =
        !meilleur ||
        d < meilleur.d ||
        (d === meilleur.d &&
          (c.rangee > meilleur.lieu.rangee ||
            (c.rangee === meilleur.lieu.rangee && c.colonne < meilleur.lieu.colonne)));
      if (mieux) meilleur = { ennemi, lieu: c, d };
    }
  }
  return meilleur && { ennemi: meilleur.ennemi, lieu: meilleur.lieu };
}

/**
 * Les ennemis et les rochers de la ligne et de la colonne du point glissent d'une case vers lui,
 * le plus proche d'abord.
 */
function attirer(combat: Combat, point: Case, ev: Evenement[]): void {
  const ici = ennemiEn(combat, point);
  const ennemis = combat.ennemis
    .filter((e) => e.pv > 0 && e !== ici)
    .flatMap((e) => {
      // Case de l'ennemi la plus proche du point, s'il est sur sa ligne ou sa colonne.
      const surLigne = casesDe(e).filter(
        (c) => c.colonne === point.colonne || c.rangee === point.rangee,
      );
      const proche = surLigne.sort((a, b) => distance(point, a) - distance(point, b))[0];
      return proche ? [{ e, c: proche }] : [];
    });
  const rochers = combat.terrain.flatMap((ligne, rangee) =>
    ligne.flatMap((t, colonne) => {
      const c = { colonne, rangee };
      const aligne = colonne === point.colonne || rangee === point.rangee;
      return t.decor === 'rocher' && aligne && !memeCase(c, point) ? [{ e: undefined, c }] : [];
    }),
  );
  const alignes = [...ennemis, ...rochers].sort(
    (a, b) => distance(point, a.c) - distance(point, b.c),
  );
  for (const { e, c } of alignes) {
    const d = {
      colonne: Math.sign(point.colonne - c.colonne),
      rangee: Math.sign(point.rangee - c.rangee),
    };
    if (e) pousser(combat, e, d, ev);
    else glisserRocher(combat, c, d, ev);
  }
}

/**
 * Cases traversées par un Trait, du mage vers le haut, fixées avant ses effets (ce que montre
 * l'aperçu) : il s'arrête sur un obstacle, un nuage de brume ou la Dévoreuse, trop grosse.
 */
function colonneDuTrait(combat: Combat, colonne: number): Case[] {
  const cases: Case[] = [];
  for (let rangee = RANGEES - 1; rangee >= 0; rangee--) {
    const c = { colonne, rangee };
    cases.push(c);
    if (
      obstacle(combat, c) ||
      terrainEn(combat, c)?.brume ||
      taille(ennemiEn(combat, c) ?? { type: 'mannequin' }) > 1
    )
      break;
  }
  return cases;
}

/** Le décor laisse passer cet ennemi : ni obstacle, ni ravin (sauf pour un volant). */
function passable(combat: Combat, ennemi: Ennemi, c: Case): boolean {
  if (!dansGrille(c) || obstacle(combat, c)) return false;
  return ennemi.type === 'volant' || terrainEn(combat, c)?.decor !== 'ravin';
}

/**
 * Pas restants jusqu'à la dernière rangée, en descendant ou en allant de côté, autour du décor.
 * Les autres ennemis sont ignorés (ils bougent : on les attend plutôt que de les contourner), sauf
 * le Tireur, qui reste en place tant qu'il peut tirer et se contourne comme un rocher.
 */
function distances(combat: Combat, ennemi: Ennemi): number[][] {
  const praticable = (combat: Combat, ennemi: Ennemi, c: Case) =>
    passable(combat, ennemi, c) && ennemiEn(combat, c)?.type !== 'tireur';
  const dist = Array.from({ length: RANGEES }, () => Array<number>(COLONNES).fill(Infinity));
  const file: Case[] = [];
  for (let colonne = 0; colonne < COLONNES; colonne++) {
    const c = { colonne, rangee: RANGEES - 1 };
    if (!praticable(combat, ennemi, c)) continue;
    (dist[c.rangee] as number[])[colonne] = 0;
    file.push(c);
  }
  for (let i = 0; i < file.length; i++) {
    const c = file[i] as Case;
    const d = (dist[c.rangee]?.[c.colonne] ?? 0) + 1;
    // Cases d'où l'on rejoint c en un pas : au-dessus, à gauche, à droite.
    for (const p of [
      { colonne: c.colonne, rangee: c.rangee - 1 },
      { colonne: c.colonne - 1, rangee: c.rangee },
      { colonne: c.colonne + 1, rangee: c.rangee },
    ]) {
      const ligne = dist[p.rangee];
      if (!ligne || !praticable(combat, ennemi, p) || (ligne[p.colonne] ?? 0) <= d) continue;
      ligne[p.colonne] = d;
      file.push(p);
    }
  }
  return dist;
}

/**
 * Prochaine case du plus court chemin vers le mage : descendre d'abord, sinon le côté le plus
 * proche du centre (à égalité : la gauche). Rien si le décor ferme tout passage.
 */
function prochainPas(dist: number[][], ennemi: Ennemi): Case | undefined {
  const ici = dist[ennemi.rangee]?.[ennemi.colonne] ?? Infinity;
  if (ici === Infinity) return undefined;
  const centre = (COLONNES - 1) / 2;
  const cotes = [-1, 1].sort(
    (a, b) => Math.abs(ennemi.colonne + a - centre) - Math.abs(ennemi.colonne + b - centre),
  );
  return [devant(ennemi), ...cotes.map((dc) => ({ ...ennemi, colonne: ennemi.colonne + dc }))]
    .map(({ colonne, rangee }) => ({ colonne, rangee }))
    .find((c) => dist[c.rangee]?.[c.colonne] === ici - 1);
}

/** Case libre pour avancer : ni ennemi, ni obstacle, ni ravin (sauf pour un volant). */
function peutEntrer(combat: Combat, ennemi: Ennemi, c: Case): boolean {
  // Un ennemi au sol ne s'engage pas de lui-même dans un ravin.
  return passable(combat, ennemi, c) && !ennemiEn(combat, c);
}

/** Le tir descend la colonne jusqu'au mage ; rochers, barils et brume l'arrêtent, pas les ennemis. */
function tirLibre(combat: Combat, depuis: Case): boolean {
  for (let rangee = depuis.rangee + 1; rangee < RANGEES; rangee++) {
    const c = { colonne: depuis.colonne, rangee };
    if (obstacle(combat, c) || terrainEn(combat, c)?.brume) return false;
  }
  return true;
}

/**
 * Tir bloqué : côté de la colonne d'où le Tireur pourrait tirer, la plus proche en longeant sa
 * rangée sans obstacle (à égalité, vers le centre). Rien si aucune n'est atteignable.
 */
function coteDeTir(combat: Combat, tireur: Ennemi): 'gauche' | 'droite' | undefined {
  const centre = (COLONNES - 1) / 2;
  let meilleur: { cote: 'gauche' | 'droite'; d: number; versCentre: boolean } | undefined;
  for (const [dc, cote] of [
    [-1, 'gauche'],
    [1, 'droite'],
  ] as const) {
    for (let d = 1; ; d++) {
      const c = { colonne: tireur.colonne + dc * d, rangee: tireur.rangee };
      if (!peutEntrer(combat, tireur, c)) break;
      if (!tirLibre(combat, c)) continue;
      const versCentre = Math.abs(tireur.colonne + dc - centre) < Math.abs(tireur.colonne - centre);
      if (!meilleur || d < meilleur.d || (d === meilleur.d && versCentre))
        meilleur = { cote, d, versCentre };
      break;
    }
  }
  return meilleur?.cote;
}

const devant = (e: Case, pas = 1): Case => ({ colonne: e.colonne, rangee: e.rangee + pas });

/** Ce que l'ennemi fera au prochain tour ennemi ; affiché au joueur et suivi à la lettre. */
export function intention(combat: Combat, ennemi: Ennemi): Intention {
  if (estGele(ennemi)) return 'gele';
  if (ennemi.type === 'devoreuse') return intentionDevoreuse(combat, ennemi);
  // Immobile ; il frappe le sol à sa cadence, sauf Entravé (Gelé : vu juste au-dessus).
  if (ennemi.type === 'gardien') {
    const coup =
      (combat.tour + 1) % GARDIEN.cadence === 0 && !estEntrave(ennemi) && !ennemi.assomme;
    return coup ? 'frapper' : 'attendre';
  }
  if (ennemi.rangee === RANGEES - 1) return 'frapper';
  if (ennemi.type === 'tireur') {
    if (tirLibre(combat, ennemi)) return 'tirer';
    const cote = estEntrave(ennemi) ? undefined : coteDeTir(combat, ennemi);
    if (!cote) return 'attendre';
    return ennemi.ronces ? 'retenu' : cote;
  }
  // Entravé : seulement tout droit, d'une case, sans contourner (GDD §5).
  if (estEntrave(ennemi)) {
    if (!peutEntrer(combat, ennemi, devant(ennemi))) return 'attendre';
    return ennemi.ronces ? 'retenu' : 'avancer';
  }
  const dist = distances(combat, ennemi);
  const pas = prochainPas(dist, ennemi);
  if (!pas || !peutEntrer(combat, ennemi, pas)) return 'attendre';
  if (ennemi.ronces) return 'retenu';
  if (pas.colonne !== ennemi.colonne) return pas.colonne < ennemi.colonne ? 'gauche' : 'droite';
  // La charge ne finit jamais dans un cul-de-sac : la 2e case doit rester sur un plus court chemin.
  const loin = devant(ennemi, 2);
  const enChemin =
    dist[loin.rangee]?.[loin.colonne] === (dist[ennemi.rangee]?.[ennemi.colonne] ?? 0) - 2;
  const charge = ennemi.type === 'fonceur' || ennemi.type === 'garde';
  return charge && enChemin && peutEntrer(combat, ennemi, loin) ? 'foncer' : 'avancer';
}

/**
 * Lente : une rangée tous les N tours, sauf si un ennemi est dessous. Elle crache un tour sur deux :
 * d'habitude ceux où elle ne descend pas ; éveillée (niveau 5), elle fait les deux le même tour.
 */
function intentionDevoreuse(combat: Combat, ennemi: Ennemi): Intention {
  if (ennemi.rangee + taille(ennemi) >= RANGEES) return 'frapper';
  const crache = combat.tour % BOSS.toursParCrachat === 0 && crachatLibre(combat, ennemi);
  const surPlace = crache ? 'tirer' : 'attendre';
  if ((combat.tour + 1) % regles(combat.niveau).toursParRangee !== 0) return surPlace;
  // Les Ronces gelées arrêtent sa descente, pas son crachat.
  if (ennemi.ronces) return crache ? 'tirer' : 'retenu';
  const dessous = [0, 1].map((dc) => ({
    colonne: ennemi.colonne + dc,
    rangee: ennemi.rangee + taille(ennemi),
  }));
  if (dessous.some((c) => ennemiEn(combat, c))) return surPlace;
  return crache ? 'avancerTirer' : 'avancer';
}

/** Le crachat passe au-dessus du décor ; une brume sous elle, sur l'une de ses colonnes, l'arrête. */
function crachatLibre(combat: Combat, ennemi: Ennemi): boolean {
  for (let dc = 0; dc < taille(ennemi); dc++) {
    for (let rangee = ennemi.rangee + taille(ennemi); rangee < RANGEES; rangee++) {
      if (terrainEn(combat, { colonne: ennemi.colonne + dc, rangee })?.brume) return false;
    }
  }
  return true;
}

/** La Dévoreuse écrase le décor de la rangée où elle entre ; un baril explose sur elle. */
function ecraser(combat: Combat, ennemi: Ennemi, ev: Evenement[]): void {
  for (let dc = 0; dc < taille(ennemi); dc++) {
    const c = { colonne: ennemi.colonne + dc, rangee: ennemi.rangee + taille(ennemi) };
    const t = terrainEn(combat, c);
    if (t?.decor === 'baril') exploser(combat, c, ev);
    else if (t?.decor === 'rocher' || t?.decor === 'herbes') {
      delete t.decor;
      ev.push({ type: 'terrain', lieu: c, nom: 'Écrasé' });
    }
  }
}

/** Tour ennemi, usure des états d'un cran, recharge du mana. */
export function finDuTour(combat: Combat): Resultat {
  const etat = structuredClone(combat);
  const ev: Evenement[] = [];
  // Brûlé : la brûlure mord au début du tour ennemi (GDD §5).
  for (const ennemi of etat.ennemis) {
    if (subit(ennemi, 'flamme')) blesser(ennemi, COMBAT.degatsBrule, ev);
  }
  // Un état pris pendant ce tour (flaque, case piégée) ne s'use pas tout de suite : il dure ses tours.
  const etatsAvant = new Map(etat.ennemis.map((e) => [e.id, e.etat]));
  // Du bas vers le haut : celui de devant libère la place avant que celui de derrière bouge.
  const ordre = [...etat.ennemis].sort((a, b) => b.rangee - a.rangee);
  for (const ennemi of ordre) {
    // Le terrain (réaction en entrant sur une case) peut tuer un ennemi avant qu'il agisse.
    if (ennemi.pv <= 0) continue;
    const choix = intention(etat, ennemi);
    if (choix === 'frapper' || choix === 'tirer' || choix === 'avancerTirer') {
      const crachat = ennemi.type === 'devoreuse' && choix !== 'frapper';
      const degats = crachat
        ? BOSS.crachat
        : ENNEMIS[ennemi.type].degats + (ennemi.champion ? SPECIAUX.champion.degats : 0);
      etat.mage.pv = Math.max(0, etat.mage.pv - degats);
      ev.push({ type: 'frappe', id: ennemi.id, degats });
    }
    if (ennemi.type === 'devoreuse' && (choix === 'avancer' || choix === 'avancerTirer')) {
      ecraser(etat, ennemi, ev);
      if (ennemi.pv > 0) deplacer(etat, ennemi, devant(ennemi), ev);
    } else if (choix === 'retenu') {
      blesser(ennemi, COMBAT.degatsRonces, ev);
    } else if (choix === 'avancer' || choix === 'foncer') {
      // Revérifié à chaque pas : la case traversée peut avoir déplacé ou tué quelqu'un.
      for (let pas = choix === 'foncer' ? 2 : 1; pas > 0; pas--) {
        // Ronces gelées prises en chemin arrêtent la charge.
        if (
          ennemi.pv <= 0 ||
          ennemi.ronces ||
          estGele(ennemi) ||
          !peutEntrer(etat, ennemi, devant(ennemi))
        )
          break;
        deplacer(etat, ennemi, devant(ennemi), ev);
      }
    } else if (choix === 'gauche' || choix === 'droite') {
      const cote = {
        colonne: ennemi.colonne + (choix === 'gauche' ? -1 : 1),
        rangee: ennemi.rangee,
      };
      if (peutEntrer(etat, ennemi, cote)) deplacer(etat, ennemi, cote, ev);
    }
  }
  for (const ennemi of etat.ennemis) {
    // Avant la fonte de ce tour : le dégel posé ci-dessous vaut pour tout le tour suivant.
    if (ennemi.degel && --ennemi.degel <= 0) delete ennemi.degel;
    const fond = estGele(ennemi);
    const ancien = ennemi.etat === etatsAvant.get(ennemi.id);
    if (ennemi.etat && ancien && --ennemi.etat.tours <= 0) delete ennemi.etat;
    // La glace fond : Gelé devient Mouillé (GDD §5).
    if (fond && !ennemi.etat) {
      poser(etat, ennemi, 'mouille', COMBAT.dureeEtat, ev);
      ennemi.degel = 1;
    }
    if (ennemi.ronces && --ennemi.ronces <= 0) delete ennemi.ronces;
    // L'élémentaire retrouve son état (consommé par une réaction ou usé).
    if (!ennemi.etat && ennemi.element) {
      poser(etat, ennemi, ennemi.element, COMBAT.dureeEtat, ev);
    }
    // Une flaque mouille ceux qui s'y trouvent.
    const flaque =
      ennemi.type !== 'volant' &&
      casesDe(ennemi).some((c) => terrainEn(etat, c)?.decor === 'flaque');
    if (!ennemi.etat && ennemi.pv > 0 && flaque) {
      poser(etat, ennemi, 'mouille', COMBAT.dureeEtat, ev);
    }
  }
  for (const t of etat.terrain.flat()) {
    if (t.etat && --t.etat.tours <= 0) delete t.etat;
    if (t.brume && --t.brume <= 0) delete t.brume;
  }
  const gardien = etat.ennemis.find((e) => e.type === 'gardien' && e.pv > 0);
  if (gardien?.serrure !== undefined && --gardien.serrure <= 0) relever(etat, gardien, ev);
  if (gardien?.assomme && --gardien.assomme <= 0) delete gardien.assomme;
  enterrer(etat, ev);
  etat.mage.mana = Math.min(manaMax(etat), etat.mage.mana + COMBAT.manaParTour);
  delete etat.lances;
  delete etat.emplacements;
  // L'Enchaînement ne vaut que dans le tour où l'état a été posé.
  delete etat.poses;
  // À la fin : l'intention affichée pendant le tour du joueur est celle qui s'exécute.
  etat.tour += 1;
  compterDefi(etat, ev);
  return { combat: etat, evenements: ev };
}

export function issue(combat: Combat): 'en cours' | 'victoire' | 'defaite' {
  if (combat.mage.pv <= 0) return 'defaite';
  return combat.ennemis.length === 0 ? 'victoire' : 'en cours';
}
