/**
 * Mise en page de référence : téléphone en portrait, 390 px CSS de large (PROTOTYPE § 3.2).
 * La feuille occupe toute la largeur ; une marge étroite autour de la grille permet de
 * tracer un contour qui englobe les cases du bord.
 */
export const SHEET_MAX_WIDTH = 520;
/** Marge autour de la grille, en px CSS (le contour d'une case du bord passe dedans). */
export const SHEET_MARGIN = 14;

export function sheetWidth(): number {
  const vw = Math.min(document.documentElement.clientWidth || window.innerWidth, window.innerWidth);
  return Math.min(vw, SHEET_MAX_WIDTH);
}

/** Taille d'une case en px CSS pour une grille n×n à la largeur actuelle. */
export function cellPx(n: number, width = sheetWidth()): number {
  return (width - 2 * SHEET_MARGIN) / n;
}
