// Constantes d'équilibrage et de mise en page (AGENTS.md §6 : pas de valeur magique ailleurs).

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
  caseActive: 0xf28c28,
  trait: 0x3b2a1e,
  texte: '#3b2a1e',
} as const;

/** Nombre max d'erreurs gardées par le mode debug (évite un rapport géant en boucle d'erreurs). */
export const DEBUG_MAX_ERREURS = 20;
