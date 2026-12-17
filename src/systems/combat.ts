// Règles du combat (GDD §3-5), sans rendu : état → nouvel état + événements à animer.
import { COLONNES, COMBAT, POSITIONS_MANNEQUINS, RANGEES } from '../config';

export type Element = 'flamme' | 'givre' | 'seve' | 'foudre';
export type Direction = 'haut' | 'bas' | 'gauche' | 'droite';

export type Maillon =
  | { type: 'impact' }
  | { type: 'trait' }
  | { type: 'element'; element: Element }
  | { type: 'repousser'; direction: Direction };

/** Chaîne de maillons lue de haut en bas ; le premier est une forme. */
export type Sort = readonly Maillon[];

export interface Case {
  colonne: number;
  rangee: number;
}

export interface Ennemi extends Case {
  id: number;
  pv: number;
  pvMax: number;
  etat?: { element: Element; tours: number };
  /** Tours restants immobilisé par Ronces gelées. */
  ronces?: number;
}

export interface Combat {
  mage: { pv: number; mana: number };
  ennemis: Ennemi[];
}

export type Evenement =
  | { type: 'degats'; id: number; montant: number }
  | { type: 'etat'; id: number; element: Element }
  | { type: 'reaction'; id: number; nom: string }
  | { type: 'deplacement'; id: number; vers: Case }
  | { type: 'collision'; id: number }
  | { type: 'mort'; id: number }
  | { type: 'frappe'; id: number; degats: number };

export interface Resultat {
  combat: Combat;
  evenements: Evenement[];
}

/** Résultat d'un sort : en plus, les cases parcourues par le point d'effet (aperçu de l'éditeur). */
export interface ResultatSort extends Resultat {
  trajet: Case[];
}

export type Intention = 'avancer' | 'attendre' | 'frapper' | 'retenu';

type Reaction = 'choc' | 'embrasement' | 'surcharge' | 'ronces' | 'eclats' | 'proliferation';

// Une réaction par paire d'éléments, quel que soit l'ordre (GDD §5).
const REACTIONS: Record<string, { nom: string; effet: Reaction }> = {
  'flamme+givre': { nom: 'Choc thermique', effet: 'choc' },
  'flamme+seve': { nom: 'Embrasement', effet: 'embrasement' },
  'flamme+foudre': { nom: 'Surcharge', effet: 'surcharge' },
  'givre+seve': { nom: 'Ronces gelées', effet: 'ronces' },
  'foudre+givre': { nom: 'Éclats', effet: 'eclats' },
  'foudre+seve': { nom: 'Prolifération', effet: 'proliferation' },
};

function reactionEntre(a: Element, b: Element) {
  return REACTIONS[[a, b].sort().join('+')];
}

const DECALAGES: Record<Direction, Case> = {
  haut: { colonne: 0, rangee: -1 },
  bas: { colonne: 0, rangee: 1 },
  gauche: { colonne: -1, rangee: 0 },
  droite: { colonne: 1, rangee: 0 },
};

export function creerCombat(positions = POSITIONS_MANNEQUINS): Combat {
  return {
    mage: { pv: COMBAT.pvMage, mana: COMBAT.manaParTour },
    ennemis: positions.map(([colonne, rangee], i) => ({
      id: i + 1,
      colonne,
      rangee,
      pv: COMBAT.pvMannequin,
      pvMax: COMBAT.pvMannequin,
    })),
  };
}

export function coutSort(sort: Sort): number {
  return sort.length * COMBAT.coutMaillon;
}

export function multiplicateur(sort: Sort): number {
  return 1 + COMBAT.bonusParMaillon * (sort.length - 1);
}

/** Ennemi vivant sur la case : un ennemi tué en cours de sort ne bloque plus et n'est plus touché. */
function ennemiEn(combat: Combat, c: Case): Ennemi | undefined {
  return combat.ennemis.find((e) => e.pv > 0 && e.colonne === c.colonne && e.rangee === c.rangee);
}

function dansGrille(c: Case): boolean {
  return c.colonne >= 0 && c.colonne < COLONNES && c.rangee >= 0 && c.rangee < RANGEES;
}

function voisins(combat: Combat, c: Case): Ennemi[] {
  return Object.values(DECALAGES).flatMap((d) => {
    const e = ennemiEn(combat, { colonne: c.colonne + d.colonne, rangee: c.rangee + d.rangee });
    return e ? [e] : [];
  });
}

/** Déplace d'une case ; contre le bord ou un autre ennemi : collision (dégâts, pas de déplacement). */
function pousser(combat: Combat, ennemi: Ennemi, d: Case, ev: Evenement[]): boolean {
  const vers = { colonne: ennemi.colonne + d.colonne, rangee: ennemi.rangee + d.rangee };
  if (!dansGrille(vers) || ennemiEn(combat, vers)) {
    ev.push({ type: 'collision', id: ennemi.id });
    blesser(ennemi, COMBAT.degatsCollision, ev);
    return false;
  }
  Object.assign(ennemi, vers);
  ev.push({ type: 'deplacement', id: ennemi.id, vers });
  return true;
}

function poserEtat(ennemi: Ennemi, element: Element, ev: Evenement[]): void {
  ennemi.etat = { element, tours: COMBAT.dureeEtat };
  ev.push({ type: 'etat', id: ennemi.id, element });
}

/** Effet d'une réaction ; il ne déclenche pas d'autre réaction (pas de chaîne). */
function reagir(combat: Combat, cible: Ennemi, effet: Reaction, ev: Evenement[]): void {
  const autour = voisins(combat, cible);
  switch (effet) {
    case 'choc':
      blesser(cible, COMBAT.degatsReaction, ev);
      break;
    case 'embrasement':
      for (const v of autour) {
        blesser(v, COMBAT.degatsVoisins, ev);
        poserEtat(v, 'flamme', ev);
      }
      break;
    case 'surcharge':
      for (const v of autour) {
        blesser(v, COMBAT.degatsVoisins, ev);
        pousser(
          combat,
          v,
          { colonne: v.colonne - cible.colonne, rangee: v.rangee - cible.rangee },
          ev,
        );
      }
      break;
    case 'ronces':
      cible.ronces = COMBAT.toursRonces;
      break;
    case 'eclats':
      for (const v of autour) blesser(v, COMBAT.degatsVoisins, ev);
      break;
    case 'proliferation':
      for (const v of autour) poserEtat(v, 'seve', ev);
      break;
  }
}

function blesser(ennemi: Ennemi, montant: number, ev: Evenement[]): void {
  ennemi.pv = Math.max(0, ennemi.pv - montant);
  ev.push({ type: 'degats', id: ennemi.id, montant });
}

/** Lance un sort (cible = case choisie, ou colonne de départ pour un Trait). Lève une erreur si le mana manque. */
export function lancerSort(combat: Combat, sort: Sort, cible: Case): ResultatSort {
  const cout = coutSort(sort);
  if (cout > combat.mage.mana) throw new Error('Mana insuffisant');
  const etat = structuredClone(combat);
  const ev: Evenement[] = [];
  etat.mage.mana -= cout;
  const puissance = multiplicateur(sort);

  let point: Case = { ...cible };
  const [forme, ...suite] = sort;
  if (forme?.type === 'trait') {
    let rangee = RANGEES - 1;
    while (rangee > 0 && !ennemiEn(etat, { colonne: cible.colonne, rangee })) rangee--;
    point = { colonne: cible.colonne, rangee };
  }
  const trajet = [point];

  for (const maillon of suite) {
    const cibleCourante = ennemiEn(etat, point);
    if (!cibleCourante) continue;
    if (maillon.type === 'element') {
      blesser(cibleCourante, Math.floor(COMBAT.degatsElement * puissance), ev);
      const avant = cibleCourante.etat?.element;
      const reaction = avant && reactionEntre(avant, maillon.element);
      if (reaction) {
        ev.push({ type: 'reaction', id: cibleCourante.id, nom: reaction.nom });
        delete cibleCourante.etat;
        reagir(etat, cibleCourante, reaction.effet, ev);
      } else {
        poserEtat(cibleCourante, maillon.element, ev);
      }
    } else if (maillon.type === 'repousser') {
      if (pousser(etat, cibleCourante, DECALAGES[maillon.direction], ev)) {
        point = { colonne: cibleCourante.colonne, rangee: cibleCourante.rangee };
        trajet.push(point);
      }
    }
  }

  for (const e of etat.ennemis) if (e.pv <= 0) ev.push({ type: 'mort', id: e.id });
  etat.ennemis = etat.ennemis.filter((e) => e.pv > 0);
  return { combat: etat, evenements: ev, trajet };
}

/** Ce que l'ennemi fera au prochain tour ennemi ; affiché au joueur et suivi à la lettre. */
export function intention(combat: Combat, ennemi: Ennemi): Intention {
  if (ennemi.rangee === RANGEES - 1) return 'frapper';
  if (ennemiEn(combat, { colonne: ennemi.colonne, rangee: ennemi.rangee + 1 })) return 'attendre';
  return ennemi.ronces ? 'retenu' : 'avancer';
}

/** Tour ennemi, usure des états d'un cran, recharge du mana. */
export function finDuTour(combat: Combat): Resultat {
  const etat = structuredClone(combat);
  const ev: Evenement[] = [];
  // Du bas vers le haut : celui de devant libère la place avant que celui de derrière bouge.
  const ordre = [...etat.ennemis].sort((a, b) => b.rangee - a.rangee);
  for (const ennemi of ordre) {
    const choix = intention(etat, ennemi);
    if (choix === 'frapper') {
      etat.mage.pv = Math.max(0, etat.mage.pv - COMBAT.degatsMannequin);
      ev.push({ type: 'frappe', id: ennemi.id, degats: COMBAT.degatsMannequin });
    } else if (choix === 'retenu') {
      blesser(ennemi, COMBAT.degatsRonces, ev);
    } else if (choix === 'avancer') {
      ennemi.rangee++;
      ev.push({
        type: 'deplacement',
        id: ennemi.id,
        vers: { colonne: ennemi.colonne, rangee: ennemi.rangee },
      });
    }
  }
  for (const ennemi of etat.ennemis) {
    if (ennemi.etat && --ennemi.etat.tours <= 0) delete ennemi.etat;
    if (ennemi.ronces && --ennemi.ronces <= 0) delete ennemi.ronces;
  }
  for (const e of etat.ennemis) if (e.pv <= 0) ev.push({ type: 'mort', id: e.id });
  etat.ennemis = etat.ennemis.filter((e) => e.pv > 0);
  etat.mage.mana = Math.min(COMBAT.manaMax, etat.mage.mana + COMBAT.manaParTour);
  return { combat: etat, evenements: ev };
}

export function issue(combat: Combat): 'en cours' | 'victoire' | 'defaite' {
  if (combat.mage.pv <= 0) return 'defaite';
  return combat.ennemis.length === 0 ? 'victoire' : 'en cours';
}
