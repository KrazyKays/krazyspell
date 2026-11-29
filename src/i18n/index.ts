/**
 * Traductions (jalon 0.5).
 *
 * - Interface : `t('Texte français')` — la phrase française sert de clé (à la manière de gettext),
 *   ce qui rend l’extraction automatique (`npm run i18n:extract`) et laisse le français lisible dans le code.
 * - Données du jeu : une surcouche par identifiant (glyphes, éléments, lieux, personnages…) est
 *   appliquée au démarrage. Ce qui n’est pas encore traduit reste en français.
 */
import { UI_EN } from './en/ui';
import { UI_EN_06 } from './en/ui-06';
import { CONTENT_EN } from './en/content';
import { applyContent } from './content';
import { DATA_EN, type DataOverlay } from './en/data';
import { GLYPHS, CIRCLES, INKS } from '../data/glyphs';
import { ELEMENTS } from '../data/elements';
import { INK_RECIPES, LOCATIONS, MATERIALS, RANKS } from '../data/world';
import { CHARACTERS } from '../data/characters';
import { TOOLS } from '../data/tools';
import { WEATHERS } from '../data/weather';
import type { Element } from '../core/types';

export type Lang = 'fr' | 'en';
let current: Lang = 'fr';

const DICTS: Record<Lang, Record<string, string>> = { fr: {}, en: { ...UI_EN, ...UI_EN_06 } };

/** Traduit une chaîne d’interface. `{x}` est remplacé par `vars.x`. */
export function t(fr: string, vars?: Record<string, string | number>): string {
  let out = (current !== 'fr' && DICTS[current][fr]) || fr;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

export const lang = () => current;

function patch<T extends { id: string }>(list: T[], overlay: Record<string, object> | undefined) {
  if (!overlay) return;
  for (const item of list) {
    const o = overlay[item.id];
    if (o) Object.assign(item, o);
  }
}

/** Applique la langue (à appeler avant le premier rendu ; changer de langue recharge la page). */
export function applyLanguage(l: Lang) {
  current = l;
  if (l === 'fr') return;
  applyContent(CONTENT_EN);
  const d: DataOverlay = DATA_EN;
  patch(GLYPHS, d.glyphs);
  patch(LOCATIONS, d.locations);
  patch(MATERIALS, d.materials);
  patch(CHARACTERS, d.characters);
  patch(TOOLS, d.tools);
  patch(WEATHERS, d.weathers);
  patch(CIRCLES, d.circles);
  patch(INKS, d.inks);
  patch(INK_RECIPES, d.recipes);
  for (const r of RANKS) if (d.ranks?.[r.level]) r.title = d.ranks[r.level];
  for (const [k, v] of Object.entries(d.elements ?? {})) Object.assign(ELEMENTS[k as Element], v);
}

/** Taux de couverture d’un dictionnaire (pour l’écran des réglages et les tests). */
export function coverage(keys: string[], l: Lang = 'en') {
  const dict = DICTS[l];
  const done = keys.filter((k) => dict[k]).length;
  return { done, total: keys.length };
}
