/**
 * Formes propres des glyphes en SVG (choix entre deux formes ambiguës, modèles d'étalonnage).
 * Une forme seule, à l'encre de la feuille : jamais de nom ni de couleur (R3).
 */
import { boxOf, type P } from '../core/geometry';
import type { GlyphId } from '../core/glyphs';
import { referenceStrokes } from '../core/recognize';

export function linesSvg(lines: readonly (readonly P[])[], size = 44, pad = 6, label = ''): string {
  const b = boxOf(lines);
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY) || 1;
  const k = (size - 2 * pad) / span;
  const ox = pad + (size - 2 * pad - (b.maxX - b.minX) * k) / 2;
  const oy = pad + (size - 2 * pad - (b.maxY - b.minY) * k) / 2;
  const paths = lines
    .map((l) => `<polyline points="${l.map((p) => `${(ox + (p.x - b.minX) * k).toFixed(1)},${(oy + (p.y - b.minY) * k).toFixed(1)}`).join(' ')}"/>`)
    .join('');
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="ap-shape" ${a11y} width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export function shapeSvg(id: GlyphId, variant = 0, size = 44): string {
  return linesSvg(referenceStrokes(id, variant), size);
}
