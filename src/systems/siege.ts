// Siège de la tour (GDD §7) : 4 chemins vers les gemmes ; ce qui arrive à la tour vole une gemme
// pour le boss. Pur : état → nouvel état ; le hasard est passé par l'appelant.
import { RUN, SIEGE, SPECIAUX } from '../config';
import type { Combat, Defi, Element, TypeEnnemi } from './combat';
import { tirerDefi } from './defis';
import { type Hasard, tirer } from './hasard';
import { regles } from './niveaux';
import { type Recompense, reserve, tirerRecompenses } from './recompenses';

export const ELEMENTS: readonly Element[] = ['flamme', 'givre', 'seve', 'foudre'];

/** Un ennemi du groupe : son rôle, et son élément pour un Élémentaire. */
export type Composant = readonly [TypeEnnemi, Element?];

/** Groupe spécial (GDD §7) ; absent = monstres ordinaires. */
export type Nature = 'elite' | 'marchand' | 'evenement' | 'sanctuaire';
export type NomEvenement = 'source' | 'autel' | 'eboulement';
const NATURES: readonly Nature[] = ['elite', 'marchand', 'evenement', 'sanctuaire'];
/** Ni l'événement ni le sanctuaire ne menacent la tour : arrivés, ils se dissipent sans voler. */
const paisible = (g: Groupe) => g.nature === 'evenement' || g.nature === 'sanctuaire';
const EVENEMENTS: readonly NomEvenement[] = ['source', 'autel', 'eboulement'];

export interface Groupe {
  /** Étapes avant la tour (1 = arrive à la prochaine avancée). */
  distance: number;
  /** Vide pour un marchand, un événement ou le sanctuaire. */
  ennemis: Composant[];
  nature?: Nature;
  /** Ce que vend le marchand, tiré à son apparition pour être montré sur la carte. */
  etal?: Recompense[];
  evenement?: NomEvenement;
  /** Le soin du marchand a déjà été acheté pendant sa visite. */
  soigne?: boolean;
  /** Défi d'un combat ordinaire (GDD §7) ; absent = aucun. */
  defi?: Defi;
}

/** Groupe ordinaire, avec un défi une fois sur N. */
function ordinaire(h: Hasard, numero: number, niveau: number, distance?: number): Groupe {
  const groupe = tirerGroupe(h, numero, distance);
  for (let n = regles(niveau).ennemisEnPlus; n > 0 && groupe.ennemis.length < RUN.maxEnnemis; n--)
    groupe.ennemis.push(tirerEnnemi(h, Infinity) ?? ['fonceur']);
  const defi = tirerDefi(h);
  return defi ? { ...groupe, defi } : groupe;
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
  /** Chemins dont l'événement a atteint la tour et s'est dissipé (absent avant la 3c). */
  dissipes?: number[];
  /** Un sanctuaire est déjà apparu dans ce run : au plus un (GDD §7). */
  sanctuaire?: true;
  /** Chemin dont le sanctuaire ignoré vient de se dissiper, pour l'annoncer. */
  sanctuaireDissipe?: number;
  avancee: number;
}

/** Un ennemi au hasard parmi ceux que le budget permet. */
function tirerEnnemi(h: Hasard, budget: number): Composant | undefined {
  const possibles = (Object.keys(RUN.couts) as TypeEnnemi[]).filter(
    (t) => RUN.couts[t] > 0 && RUN.couts[t] <= budget,
  );
  const type = possibles[tirer(h, possibles.length)];
  return type === 'elementaire' ? [type, gemme(h)] : type && [type];
}

/** Ennemis achetés avec le budget du numéro de défense (même règle que le run linéaire). */
export function tirerGroupe(h: Hasard, numero: number, distance: number = SIEGE.etapes): Groupe {
  let budget = Math.floor(RUN.budgetDepart + RUN.budgetParCombat * numero);
  const ennemis: Composant[] = [];
  while (ennemis.length < RUN.maxEnnemis) {
    const ennemi = tirerEnnemi(h, budget);
    if (!ennemi) break;
    budget -= RUN.couts[ennemi[0]];
    ennemis.push(ennemi);
  }
  return { distance, ennemis };
}

/** Le plus fort du groupe (coût le plus élevé, le premier en cas d'égalité) : le champion d'une élite. */
export function indexChampion(ennemis: readonly Composant[]): number {
  const couts = ennemis.map(([type]) => RUN.couts[type]);
  return couts.indexOf(Math.max(...couts));
}

/** N éléments distincts de `liste`, au hasard. */
export function piocher<T>(h: Hasard, liste: readonly T[], n: number): T[] {
  const reserve = [...liste];
  return Array.from({ length: Math.min(n, reserve.length) }, () =>
    reserve.splice(tirer(h, reserve.length), 1),
  ).flat();
}

/**
 * Groupe qui réapparaît au bout d'un chemin : spécial 1 fois sur N, d'une nature absente des
 * `autres` chemins (jamais deux du même type à la fois).
 */
/** Tire l'étal d'un marchand qui apparaît ; le run le tire selon ce que le joueur possède. */
export type TirerEtal = (h: Hasard) => Recompense[];
const etalParDefaut: TirerEtal = (h) =>
  tirerRecompenses(h, reserve(RUN.recompenses, []), SPECIAUX.tailleEtal);

function remplacant(
  h: Hasard,
  numero: number,
  autres: readonly Groupe[],
  tirerEtal: TirerEtal,
  sanctuaireVu: boolean,
  niveau: number,
): Groupe {
  if (tirer(h, SPECIAUX.uneChanceSur) !== 0) return ordinaire(h, numero, niveau);
  const libres = NATURES.filter(
    (n) => !autres.some((g) => g.nature === n) && !(n === 'sanctuaire' && sanctuaireVu),
  );
  // Niveau 2 : l'élite compte double dans le tirage.
  if (regles(niveau).champions && libres.includes('elite')) libres.push('elite');
  const nature = libres[tirer(h, libres.length)];
  if (nature === 'elite') return { ...tirerGroupe(h, numero), nature };
  if (nature === 'marchand') {
    return { distance: SIEGE.etapes, ennemis: [], nature, etal: tirerEtal(h) };
  }
  if (nature === 'evenement') {
    const evenement = EVENEMENTS[tirer(h, EVENEMENTS.length)] ?? 'source';
    return { distance: SIEGE.etapes, ennemis: [], nature, evenement };
  }
  if (nature === 'sanctuaire') return { distance: SIEGE.etapes, ennemis: [], nature };
  return ordinaire(h, numero, niveau);
}

function gemme(h: Hasard): Element {
  return ELEMENTS[tirer(h, ELEMENTS.length)] ?? 'flamme';
}

export function creerSiege(h: Hasard, numero: number, niveau = 0): Siege {
  const distances = [...SIEGE.distancesDepart];
  const chemins = SIEGE.distancesDepart.map(() =>
    ordinaire(h, numero, niveau, distances.splice(tirer(h, distances.length), 1)[0]),
  );
  // Niveau 2 : une élite dès le départ.
  if (regles(niveau).champions) {
    const chemin = tirer(h, chemins.length);
    const elite = tirerGroupe(h, numero, chemins[chemin]?.distance);
    chemins[chemin] = { ...elite, nature: 'elite' };
  }
  return {
    chemins,
    gemmes: SIEGE.distancesDepart.map(() => gemme(h)),
    butin: [],
    vols: [],
    avancee: 0,
  };
}

/** Étapes gagnées par la menace si le combat s'arrête maintenant (le tour en cours compte). */
export function avanceeMenace(combat: Combat): number {
  return Math.floor((combat.tour + 1) / regles(combat.niveau).toursParEtape);
}

/** Tours avant la prochaine étape de la menace, affichés pendant le combat. */
export function toursAvantAvancee(combat: Combat): number {
  const { toursParEtape } = regles(combat.niveau);
  return toursParEtape - ((combat.tour + 1) % toursParEtape);
}

/**
 * Après la défense du chemin `defendu` (combat ou visite) : il reçoit un groupe neuf, les autres
 * avancent de `etapes`. Ce qui atteint la tour vole sa gemme (2 pour une élite, remplacée au hasard
 * à chaque fois) ; un événement se dissipe sans voler. `numero` = défense à venir, pour la force des
 * nouveaux groupes.
 */
export function avancer(
  siege: Siege,
  h: Hasard,
  defendu: number,
  etapes: number,
  numero: number,
  tirerEtal: TirerEtal = etalParDefaut,
  niveau = 0,
): Siege {
  let suite: Siege = {
    ...siege,
    chemins: [...siege.chemins],
    vols: [],
    dissipes: [],
    sanctuaireDissipe: undefined,
    avancee: etapes,
  };
  siege.chemins.forEach((groupe, chemin) => {
    const autres = () => suite.chemins.filter((_, i) => i !== chemin);
    if (chemin !== defendu) {
      const distance = groupe.distance - etapes;
      if (distance > 0) {
        suite.chemins[chemin] = { ...groupe, distance };
        return;
      }
      if (paisible(groupe)) suite.dissipes?.push(chemin);
      if (groupe.nature === 'sanctuaire') suite.sanctuaireDissipe = chemin;
      const vols = groupe.nature === 'elite' ? SPECIAUX.volsElite : paisible(groupe) ? 0 : 1;
      for (let v = 0; v < vols; v++) suite = volerGemme(suite, h, chemin);
    }
    const nouveau = remplacant(h, numero, autres(), tirerEtal, Boolean(suite.sanctuaire), niveau);
    if (nouveau.nature === 'sanctuaire') suite.sanctuaire = true;
    suite.chemins[chemin] = nouveau;
  });
  return suite;
}

/** Le groupe du chemin emporte sa gemme pour le boss ; une nouvelle pousse à sa place. */
export function volerGemme(siege: Siege, h: Hasard, chemin: number): Siege {
  const element = siege.gemmes[chemin] ?? 'flamme';
  const gemmes = [...siege.gemmes];
  gemmes[chemin] = gemme(h);
  return {
    ...siege,
    gemmes,
    butin: [...siege.butin, element],
    vols: [...siege.vols, { chemin, element }],
  };
}

/** Éboulement : le groupe menaçant le plus proche de la tour (hors `exclu`) recule d'une étape. */
export function eboulement(siege: Siege, exclu: number): Siege {
  const menaces = siege.chemins
    .map((g, i) => ({ g, i }))
    .filter(({ g, i }) => i !== exclu && !paisible(g));
  const proche = menaces.reduce<(typeof menaces)[number] | undefined>(
    (best, m) => (!best || m.g.distance < best.g.distance ? m : best),
    undefined,
  );
  if (!proche) return siege;
  const chemins = [...siege.chemins];
  chemins[proche.i] = { ...proche.g, distance: Math.min(SIEGE.etapes, proche.g.distance + 1) };
  return { ...siege, chemins };
}
