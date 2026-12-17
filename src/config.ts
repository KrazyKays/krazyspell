// Constantes d'équilibrage et de mise en page (AGENTS.md §6 : pas de valeur magique ailleurs).
import type { Sort } from './systems/combat';

/** Taille logique du jeu, portrait ; le canvas est mis à l'échelle (FIT). */
export const LARGEUR_JEU = 720;
export const HAUTEUR_JEU = 1280;

/** Grille de combat (GDD §3). */
export const COLONNES = 5;
export const RANGEES = 7;
export const TAILLE_CASE = 128;

/** Palette provisoire : tons terreux, les couleurs vives sont réservées à la magie (GDD §11). */
export const COULEURS = {
  fond: 0xe8dcc2,
  case: 0xd4c29c,
  caseCiblable: 0xe6d3a8,
  trait: 0x3b2a1e,
  texte: '#3b2a1e',
  texteClair: '#f6eedc',
  mannequin: 0x8a6a48,
  frappe: 0xa8322a,
  flamme: 0xf28c28,
  givre: 0x7cc6e8,
  bouton: 0xd4c29c,
  boutonChoisi: 0xf2c46a,
  boutonInactif: 0xb8a988,
} as const;

/** Mise en page du sandbox (coordonnées du jeu logique 720×1280). */
export const MISE_EN_PAGE = {
  hautGrille: 120,
  ecartCase: 6,
  yMage: 1050,
  ySorts: 1170,
  hauteurBouton: 150,
  marge: 16,
  police: 'Georgia, "Times New Roman", serif',
  /** Durée des déplacements et effets, en ms. */
  dureeAnimation: 250,
} as const;

/** Nombre max d'erreurs gardées par le mode debug (évite un rapport géant en boucle d'erreurs). */
export const DEBUG_MAX_ERREURS = 20;

/** Combat (GDD §3-5). Ordres de grandeur à régler dans le sandbox. */
export const COMBAT = {
  pvMage: 10,
  manaParTour: 3,
  manaMax: 10,
  /** Coût de chaque maillon ; un sort coûte la somme. */
  coutMaillon: 1,
  /** Chaque maillon au-delà du premier ajoute ce bonus au multiplicateur de puissance. */
  bonusParMaillon: 0.5,
  degatsElement: 2,
  degatsReaction: 4,
  degatsCollision: 1,
  /** Tours joueur pendant lesquels un état reste après avoir été posé. */
  dureeEtat: 2,
  pvMannequin: 6,
  degatsMannequin: 2,
} as const;

/** Mannequins d'entraînement au début du sandbox : [colonne, rangée], rangée 0 en haut. */
export const POSITIONS_MANNEQUINS: readonly (readonly [number, number])[] = [
  [1, 0],
  [3, 1],
  [2, 2],
];

/** Grimoire de départ, composé avec le kit (GDD §4 : 2 Impact, 1 Trait, 1 Flamme, 1 Givre, 1 Repousser). */
export const GRIMOIRE_DEPART: readonly Sort[] = [
  [{ type: 'impact' }, { type: 'element', element: 'flamme' }],
  [{ type: 'trait' }, { type: 'element', element: 'givre' }],
  [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }],
];
