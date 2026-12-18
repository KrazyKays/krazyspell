// Siège de la tour (GDD §7) : 4 chemins vers les gemmes ; ce qui arrive à la tour vole une gemme
// pour le boss. Pur : état → nouvel état ; le hasard est passé par l'appelant.
import { RUN, SIEGE } from '../config';
import type { Combat, Element, TypeEnnemi } from './combat';
import { type Hasard, tirer } from './hasard';

export const ELEMENTS: readonly Element[] = ['flamme', 'givre', 'seve', 'foudre'];

/** Un ennemi du groupe : son rôle, et son élément pour un Élémentaire. */
export type Composant = readonly [TypeEnnemi, Element?];

export interface Groupe {
  /** Étapes avant la tour (1 = arrive à la prochaine avancée). */
  distance: number;
  ennemis: Composant[];
}

export interface Siege {
  /** Nord, est, sud, ouest. */
  chemins: Groupe[];
  /** Gemme exposée au pied de chaque chemin. */
  gemmes: Element[];
  /** Gemmes volées depuis le début du run : le boss s'en nourrira (GDD §8). */
  butin: Element[];
  /** Ce qui s'est passé pendant le dernier combat, pour l'annoncer au retour au siège. */
  vols: { chemin: number; element: Element }[];
  avancee: number;
}

/** Ennemis achetés avec le budget du numéro de défense (même règle que le run linéaire). */
export function tirerGroupe(h: Hasard, numero: number, distance: number = SIEGE.etapes): Groupe {
  let budget = Math.floor(RUN.budgetDepart + RUN.budgetParCombat * numero);
  const ennemis: Composant[] = [];
  while (ennemis.length < RUN.maxEnnemis) {
    const possibles = (Object.keys(RUN.couts) as TypeEnnemi[]).filter(
      (t) => RUN.couts[t] > 0 && RUN.couts[t] <= budget,
    );
    if (possibles.length === 0) break;
    const type = possibles[tirer(h, possibles.length)] ?? 'fonceur';
    budget -= RUN.couts[type];
    ennemis.push(type === 'elementaire' ? [type, gemme(h)] : [type]);
  }
  return { distance, ennemis };
}

function gemme(h: Hasard): Element {
  return ELEMENTS[tirer(h, ELEMENTS.length)] ?? 'flamme';
}

export function creerSiege(h: Hasard, numero: number): Siege {
  const distances = [...SIEGE.distancesDepart];
  return {
    chemins: SIEGE.distancesDepart.map(() =>
      tirerGroupe(h, numero, distances.splice(tirer(h, distances.length), 1)[0]),
    ),
    gemmes: SIEGE.distancesDepart.map(() => gemme(h)),
    butin: [],
    vols: [],
    avancee: 0,
  };
}

/** Étapes gagnées par la menace si le combat s'arrête maintenant (le tour en cours compte). */
export function avanceeMenace(combat: Combat): number {
  return Math.floor((combat.tour + 1) / SIEGE.toursParEtape);
}

/** Tours avant la prochaine étape de la menace, affichés pendant le combat. */
export function toursAvantAvancee(combat: Combat): number {
  return SIEGE.toursParEtape - ((combat.tour + 1) % SIEGE.toursParEtape);
}

/**
 * Après une victoire sur le chemin `defendu` : il reçoit un groupe neuf, les autres avancent de
 * `etapes` ; un groupe qui atteint la tour vole sa gemme (remplacée au hasard) et laisse la place
 * à un groupe neuf. `numero` = défense à venir, pour la force des nouveaux groupes.
 */
export function avancer(
  siege: Siege,
  h: Hasard,
  defendu: number,
  etapes: number,
  numero: number,
): Siege {
  const gemmes = [...siege.gemmes];
  const butin = [...siege.butin];
  const vols: Siege['vols'] = [];
  const chemins = siege.chemins.map((groupe, chemin) => {
    if (chemin === defendu) return tirerGroupe(h, numero);
    const distance = groupe.distance - etapes;
    if (distance > 0) return { ...groupe, distance };
    const element = gemmes[chemin] ?? 'flamme';
    butin.push(element);
    vols.push({ chemin, element });
    gemmes[chemin] = gemme(h);
    return tirerGroupe(h, numero);
  });
  return { chemins, gemmes, butin, vols, avancee: etapes };
}
