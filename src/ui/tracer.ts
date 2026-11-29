/**
 * Exercice de tracé : le joueur reproduit un glyphe au doigt ou à la souris
 * par-dessus un modèle en pointillés. Le score vient de `core/trace.ts`.
 */
import { h, s } from './dom';
import { glyphById } from '../data/glyphs';
import { scoreTrace, MIN_COVERAGE, MAX_INK_RATIO, type Pt, type TraceScore } from '../core/trace';
import { t } from '../i18n';

export function sampleGlyph(id: string, step = 2): Pt[] {
  const g = glyphById.get(id);
  if (!g) return [];
  const path = s('path', { d: g.path }) as SVGPathElement;
  const svg = s('svg', { width: 0, height: 0, style: 'position:absolute;visibility:hidden' }, path);
  document.body.append(svg);
  const pts: Pt[] = [];
  try {
    const len = path.getTotalLength();
    for (let d = 0; d <= len; d += step) {
      const p = path.getPointAtLength(d);
      pts.push({ x: p.x, y: p.y });
    }
  } finally {
    svg.remove();
  }
  return pts;
}

export function tracer(glyphId: string, onResult: (r: TraceScore) => void): HTMLElement {
  const g = glyphById.get(glyphId)!;
  const model = sampleGlyph(glyphId);
  const size = 280;
  const canvas = h('canvas', { width: size * 2, height: size * 2, class: 'trace-canvas', 'aria-label': t('Zone de tracé du glyphe {name}', { name: g.name }) });
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  let strokes: Pt[][] = [];
  let current: Pt[] | null = null;

  const toLocal = (e: PointerEvent): Pt => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const redraw = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--ink').trim() || '#2b2440';
    ctx.lineWidth = 7;
    for (const st of strokes) {
      ctx.beginPath();
      st.forEach((p, i) => (i ? ctx.lineTo((p.x * size) / 100, (p.y * size) / 100) : ctx.moveTo((p.x * size) / 100, (p.y * size) / 100)));
      ctx.stroke();
    }
  };
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    current = [toLocal(e)];
    strokes.push(current);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!current) return;
    current.push(toLocal(e));
    redraw();
  });
  const end = () => {
    current = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const guide = s(
    'svg',
    { viewBox: '0 0 100 100', class: 'trace-guide', 'aria-hidden': 'true' },
    s('path', { d: g.path, class: 'trace-model' }),
  );
  const feedback = h('p', { class: 'trace-feedback', 'aria-live': 'polite' });
  const check = h('button', {
    class: 'btn primary',
    type: 'button',
    onclick: () => {
      const r = scoreTrace(model, strokes);
      feedback.textContent = r.passed
        ? t('Tracé juste ({n} %).', { n: Math.round(r.score * 100) })
        : r.inkRatio > MAX_INK_RATIO
          ? t('Trop d’encre : on dirait un gribouillis. Efface et trace le glyphe une seule fois, en suivant le modèle.')
          : r.coverage < MIN_COVERAGE
          ? t('Il manque des traits (couverture {n} %). Suis tout le modèle.', { n: Math.round(r.coverage * 100) })
          : t('Trop de traits à côté du modèle (précision {n} %). Sois plus soigneux.', { n: Math.round(r.precision * 100) });
      feedback.className = `trace-feedback ${r.passed ? 'ok' : 'ko'}`;
      onResult(r);
      if (r.passed) {
        strokes = [];
        setTimeout(redraw, 600);
      }
    },
  }, t('Vérifier le tracé'));
  const reset = h('button', { class: 'btn ghost', type: 'button', onclick: () => { strokes = []; redraw(); feedback.textContent = ''; } }, t('Effacer'));
  return h('div', { class: 'tracer' }, h('div', { class: 'trace-pad' }, guide, canvas), feedback, h('div', { class: 'row' }, reset, check));
}
