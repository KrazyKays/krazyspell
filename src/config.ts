// Constantes d'équilibrage et de mise en page (AGENTS.md §6 : pas de valeur magique ailleurs).
import type { Maillon, Sort } from './systems/combat';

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
  seve: 0x5cb83a,
  foudre: 0xf2d43a,
  /** Mouillé : bleu sourd, distinct du Givre (et goutte au lieu du losange). */
  mouille: 0x3f6f96,
  flaque: 0x8fb0bd,
  ravin: 0x2e2119,
  baril: 0x9a5b2e,
  rocher: 0x8f877b,
  herbes: 0x7d8f3c,
  brume: 0xf6eedc,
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
  largeurBoutonGrimoire: 160,
  marge: 16,
  police: 'Georgia, "Times New Roman", serif',
  /** Durée des déplacements et effets, en ms. */
  dureeAnimation: 250,
} as const;

/** Mise en page de l'éditeur de sorts (scène Atelier). */
export const MISE_EN_PAGE_ATELIER = {
  yOnglets: 180,
  hauteurOnglet: 90,
  /** Chaîne du sort, colonne de gauche. */
  xChaine: 32,
  largeurChaine: 380,
  yChaine: 270,
  hauteurMaillon: 80,
  ecartMaillon: 12,
  /** Aperçu fantôme, colonne de droite. */
  xApercu: 448,
  yApercu: 320,
  caseApercu: 48,
  yActions: 900,
  hauteurAction: 90,
  yInventaire: 1010,
  hauteurInventaire: 86,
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
  /** Dégâts aux voisins d'Embrasement, Surcharge et Éclats (non multipliés). */
  degatsVoisins: 2,
  /** Ronces gelées : tours d'immobilisation, dégâts à chaque tour où l'ennemi force. */
  toursRonces: 2,
  degatsRonces: 1,
  /** Tours joueur pendant lesquels un état reste après avoir été posé. */
  dureeEtat: 2,
  /** Gel prolongé (Mouillé + Givre) : durée de Gelé. */
  dureeGelProlonge: 4,
  /** Brume (Mouillé + Flamme) : tours pendant lesquels elle arrête les Traits. */
  toursBrume: 2,
  /** Explosion d'un baril, à chaque ennemi de la zone 3×3. */
  degatsBaril: 3,
  pvMannequin: 6,
  degatsMannequin: 2,
} as const;

/** Mannequins d'entraînement au début du sandbox : [colonne, rangée], rangée 0 en haut. */
export const POSITIONS_MANNEQUINS: readonly (readonly [number, number])[] = [
  [1, 0],
  [3, 1],
  [2, 2],
];

/**
 * Gabarit du sandbox (GDD §3 : grilles faites main), une ligne par rangée, rangée 0 en haut.
 * '.' vide, '~' flaque, 'V' ravin, 'B' baril, 'R' rocher, 'H' hautes herbes.
 * Pensé avec POSITIONS_MANNEQUINS : chaque décor est sur le chemin ou à portée d'un mannequin.
 */
export const GABARIT_SANDBOX: readonly string[] = [
  '.....',
  '..V.R',
  'HH...',
  'HH.~~',
  '...~~',
  'B....',
  '.....',
];

/** Kit de départ (GDD §4) : un exemplaire ne sert que dans un sort à la fois. */
export const KIT_DEPART: readonly Maillon[] = [
  { type: 'impact' },
  { type: 'impact' },
  { type: 'trait' },
  { type: 'element', element: 'flamme' },
  { type: 'element', element: 'givre' },
  { type: 'repousser', direction: 'haut' },
];

/** Inventaire du sandbox : le kit de départ, plus Sève et Foudre pour essayer toutes les réactions. */
export const INVENTAIRE_SANDBOX: readonly Maillon[] = [
  ...KIT_DEPART,
  { type: 'element', element: 'seve' },
  { type: 'element', element: 'foudre' },
];

/** Grimoire de départ, composé avec tout le kit ; 4 emplacements (GDD §4), le dernier vide. */
export const GRIMOIRE_DEPART: readonly Sort[] = [
  [{ type: 'impact' }, { type: 'element', element: 'flamme' }],
  [{ type: 'trait' }, { type: 'element', element: 'givre' }],
  [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }],
  [],
];
