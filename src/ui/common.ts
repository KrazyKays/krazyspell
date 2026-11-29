import type { App } from './app';
import type { Commission, Reward } from '../core/types';
import { h, trapFocus } from './dom';
import { materialById, locationById } from '../data/world';
import { glyphById } from '../data/glyphs';
import { describeRequirement, meetsRequirement } from '../core/spell';
import { SealEditor } from './sealEditor';
import { LESSONS } from '../data/lessons';
import { CHARACTERS } from '../data/characters';
import { t } from '../i18n';

/** Le client d’une commission est un id de personnage ou un nom libre. */
export const clientName = (c: string) => CHARACTERS.find((x) => x.id === c)?.name ?? c;

export function describeReward(r: Reward): string {
  const parts: string[] = [];
  if (r.savoir) parts.push(t('{n} savoir', { n: r.savoir }));
  if (r.ink) parts.push(t('{n} encre', { n: r.ink }));
  for (const [m, n] of Object.entries(r.materials ?? {})) parts.push(`${n} ${materialById.get(m)?.name ?? m}`);
  for (const g of r.glyphs ?? []) parts.push(t('glyphe {name}', { name: glyphById.get(g)?.name ?? g }));
  for (const l of r.locations ?? []) parts.push(t('lieu : {name}', { name: locationById.get(l)?.name ?? l }));
  if (r.lore?.length) parts.push(r.lore.length > 1 ? t('{n} pages de codex', { n: r.lore.length }) : t('1 page de codex'));
  return parts.join(' · ');
}

export function section(title: string, ...children: (Node | string | null | false)[]) {
  return h('section', { class: 'panel' }, h('h2', null, title), ...children);
}

export function screenHeader(title: string, subtitle?: string) {
  return h('div', { class: 'screen-header' }, h('h1', null, title), subtitle ? h('p', { class: 'subtitle' }, subtitle) : null);
}

/** Fiche de commission, avec bouton pour l’honorer via la table à dessin. */
export function commissionCard(app: App, c: Commission) {
  const loc = locationById.get(c.location);
  return h(
    'article',
    { class: 'card commission' },
    h('header', null, h('strong', null, clientName(c.client)), h('span', { class: 'muted' }, loc?.name ?? '')),
    h('p', null, c.text),
    h('p', { class: 'req' }, '✦ ', describeRequirement(c.requirement)),
    h('p', { class: 'reward' }, t('Récompense : '), describeReward(c.reward)),
    h('button', { class: 'btn primary small', type: 'button', onclick: () => openCommission(app, c) }, t('Préparer le sceau')),
  );
}

export function openCommission(app: App, c: Commission) {
  const wrap = h('div', { class: 'commission-editor' }, h('p', { class: 'muted' }, c.text));
  let overlay: HTMLElement;
  const editor = new SealEditor({
    app,
    requirement: c.requirement,
    castLabel: t('Remettre le sceau'),
    blocker: (eff) => (meetsRequirement(eff, c.requirement) ? null : t('Le sceau ne répond pas encore à la demande (voir les exigences ci-dessus).')),
    onCast: (draft) => {
      const res = app.game.fulfillCommission(c.id, draft);
      app.toast(res.ok ? 'quete' : 'erreur', res.message);
      if (res.ok) setTimeout(() => close(), 700);
    },
  });
  wrap.append(editor.el);
  overlay = h(
    'div',
    { class: 'overlay' },
    h(
      'div',
      { class: 'modal wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Commission de {client}', { client: clientName(c.client) }) },
      h('h2', null, t('Commission de {client}', { client: clientName(c.client) })),
      wrap,
      h('div', { class: 'modal-actions' }, h('button', { class: 'btn', type: 'button', onclick: () => close() }, t('Fermer'))),
    ),
  );
  // Accessibilité : le focus entre dans la boîte, et revient au bouton d’origine à la fermeture.
  const opener = document.activeElement as HTMLElement | null;
  const close = () => {
    overlay.remove();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  };
  overlay.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  trapFocus(overlay.querySelector('.modal')!);
  document.body.append(overlay);
  overlay.querySelector<HTMLElement>('.palette-glyph, button')?.focus();
}

/** Suggestion contextuelle « que faire maintenant ? » — guide le joueur sans le contraindre. */
export function nextSteps(app: App): { text: string; route: string; param?: string }[] {
  const g = app.game;
  const s = g.state;
  const out: { text: string; route: string; param?: string }[] = [];
  const avail = LESSONS.filter((l) => g.lessonStatus(l) === 'disponible');
  for (const id of s.questsActive) {
    const q = g.questDef(id);
    if (!q) continue;
    const i = q.objectives.findIndex((_, k) => !g.objectiveDone(q, k));
    if (i < 0) continue;
    const o = q.objectives[i];
    const target =
      o.type === 'lesson' ? { route: 'lecon', param: o.lesson }
      : o.type === 'puzzle' ? { route: 'enigme', param: o.puzzle }
      : o.type === 'duel' ? { route: 'duel', param: o.duel }
      : o.type === 'flag' && o.flag === 'sept-mains' ? { route: 'mains' }
      : o.type === 'flag' && o.flag === 'sceau-final-trace' ? { route: 'pacte' }
      : o.type === 'visit' ? { route: 'lieu', param: o.location }
      : o.type === 'cast' || o.type === 'saveSpell' || o.type === 'discover' ? { route: 'table' }
      : o.type === 'commissions' || o.type === 'craft' ? { route: 'atelier' }
      : { route: 'journal' };
    out.push({ text: `${q.title} — ${o.text}`, ...target });
    if (out.length >= 3) break;
  }
  if (avail.length && !out.some((o) => o.route === 'lecon')) out.push({ text: t('Leçon disponible : {title}', { title: avail[0].title }), route: 'lecon', param: avail[0].id });
  return out;
}
