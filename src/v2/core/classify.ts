/**
 * Classement d'un trait au jalon P0 (PROTOTYPE § 3.3, version réduite).
 *
 * P0 ne distingue que deux cas : un **contour** (trait fermé qui prend au moins une case)
 * et un trait **brut** (tout le reste : il n'est pas lu, il reste pâle sur la feuille).
 * La reconnaissance des glyphes et des flèches arrive en P1.
 */
import { Q, type Pt } from './grid';
import { pathLength } from './smooth';

/** Écart maximal entre le début et la fin d'un trait pour le considérer fermé. */
export const CLOSE_GAP_MIN = (3 * Q) / 4; // 0,75 case
export const CLOSE_GAP_RATIO = 0.15; // ou 15 % de la longueur du trait, si c'est plus
/** Longueur minimale d'un contour : un petit gribouillis n'en est pas un. */
export const MIN_CONTOUR_LENGTH = 2 * Q;

export function isClosed(pts: readonly Pt[]): boolean {
  if (pts.length < 4) return false;
  const len = pathLength(pts);
  if (len < MIN_CONTOUR_LENGTH) return false;
  const a = pts[0];
  const b = pts[pts.length - 1];
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const gap = Math.sqrt(dx * dx + dy * dy);
  return gap <= Math.max(CLOSE_GAP_MIN, CLOSE_GAP_RATIO * len);
}
