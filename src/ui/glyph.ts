import { s } from './dom';
import { glyphById } from '../data/glyphs';
import { t } from '../i18n';

export const FAMILY_COLORS: Record<string, string> = {
  coeur: 'var(--c-coeur)',
  forme: 'var(--c-forme)',
  vecteur: 'var(--c-vecteur)',
  modulateur: 'var(--c-modulateur)',
};

export const FAMILY_NAMES: Record<string, string> = {
  coeur: 'Cœurs',
  forme: 'Formes',
  vecteur: 'Vecteurs',
  modulateur: 'Modulateurs',
};

/** Nom de famille de glyphes dans la langue courante (les libellés français servent de clés). */
export const familyName = (f: string) => t(FAMILY_NAMES[f] ?? f);

/** Icône SVG d’un glyphe (viewBox 0 0 100 100). */
export function glyphIcon(id: string, size = 40, color?: string): SVGSVGElement {
  const g = glyphById.get(id);
  return s(
    'svg',
    { viewBox: '0 0 100 100', width: size, height: size, class: 'glyph-icon', 'aria-hidden': 'true' },
    s('path', {
      d: g?.path ?? '',
      fill: 'none',
      stroke: color ?? FAMILY_COLORS[g?.family ?? 'coeur'],
      'stroke-width': 6,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
  );
}
