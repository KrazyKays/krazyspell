/** Rendu en lecture seule d’un sceau (sceaux adverses en duel, grimoire). */
import { s } from './dom';
import { circleById, inkById } from '../data/glyphs';
import { parseEntry } from '../core/spell';
import type { SealDraft } from '../core/types';
import { t } from '../i18n';

export function sealPreview(draft: SealDraft, size = 260, label = t('Sceau')): SVGSVGElement {
  const VB = 400;
  const C = VB / 2;
  const R = 118;
  const circle = circleById.get(draft.circle) ?? circleById.get('simple')!;
  const ink = inkById.get(draft.ink) ?? inkById.get('commune')!;
  const stroke = `var(--seal-ink-${ink.id}, ${ink.color})`;
  const n = circle.slots;
  const svg = s('svg', { viewBox: `0 0 ${VB} ${VB}`, width: size, height: size, class: 'seal-preview', role: 'img', 'aria-label': label });
  const g = s('g', { style: `stroke:${stroke}`, fill: 'none' });
  g.append(s('circle', { cx: C, cy: C, r: 178, 'stroke-width': 4 }));
  if (circle.slots >= 5) g.append(s('circle', { cx: C, cy: C, r: 166, 'stroke-width': 2 }));
  g.append(s('circle', { cx: C, cy: C, r: R, 'stroke-width': 1, 'stroke-dasharray': '3 6', opacity: 0.5 }));
  const glyph = (id: string, x: number, y: number, r: number) => {
    const parts = parseEntry(id);
    const k = parts.length;
    const scale = (r * (k > 1 ? 0.95 : 1.45)) / 100;
    parts.forEach((gp, i) => {
      const dx = k > 1 ? (i === 0 ? -r * 0.42 : r * 0.42) : 0;
      g.append(
        s('path', {
          d: gp.path,
          transform: `translate(${x + dx} ${y}) scale(${scale}) translate(-50 -50)`,
          'stroke-width': 6 / scale / 1.6,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
      );
    });
  };
  if (draft.core) glyph(draft.core, C, C, 48);
  draft.ring.slice(0, n).forEach((id, i) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    const x = C + R * Math.cos(a);
    const y = C + R * Math.sin(a);
    g.append(s('circle', { cx: x, cy: y, r: 36, 'stroke-width': 1, opacity: 0.35 }));
    if (id) glyph(id, x, y, 36);
  });
  svg.append(g);
  return svg;
}
