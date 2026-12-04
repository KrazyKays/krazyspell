// Infobulle des mots : au survol (ou au focus clavier) de tout élément portant
// data-word, on affiche les notes que le joueur a prises sur ce mot dans le grimoire.

import { lookup } from '../lang/lexicon';
import { h } from './dom';
import { progress } from './store';

const SOURCE = { cours: 'entendu en cours', decouvert: 'trouvé par toi-même', parchemin: 'lu sur un parchemin' } as const;

/** Une pastille de mot, avec infobulle si le mot est connu. */
export function wordChip(text: string, cls = 'w'): HTMLSpanElement {
  const w = lookup(text);
  return h('span', { class: cls, text, 'data-word': w ? w.text : undefined, tabindex: w ? 0 : undefined });
}

/** Une incantation affichée mot par mot. */
export function incantationChips(incantation: string, cls = 'w'): HTMLSpanElement {
  return h('span', { class: 'chips' }, ...incantation.split(/\s+/).filter(Boolean).map((t) => wordChip(t, cls)));
}

let tip: HTMLDivElement | null = null;
let anchor: HTMLElement | null = null;

function show(el: HTMLElement): void {
  const text = el.dataset.word!;
  const source = progress.known[text];
  // Un mot que le joueur ne connaît pas encore ne trahit rien.
  if (!source) return hide();
  const note = progress.notes[text]?.trim();
  tip ??= h('div', { class: 'word-tip', role: 'tooltip' });
  tip.replaceChildren(
    h('div', { class: 'wt-head' }, h('strong', { text }), h('span', { class: 'muted', text: SOURCE[source] })),
    note ? h('div', { class: 'wt-note', text: note }) : h('div', { class: 'wt-empty', text: 'Pas encore de note. Ajoute-en dans le Grimoire.' }),
  );
  document.body.append(tip);
  anchor = el;
  place();
}

function place(): void {
  if (!tip || !anchor) return;
  const r = anchor.getBoundingClientRect();
  const t = tip.getBoundingClientRect();
  const margin = 8;
  let left = r.left + r.width / 2 - t.width / 2;
  left = Math.max(margin, Math.min(left, window.innerWidth - t.width - margin));
  let top = r.top - t.height - margin;
  if (top < margin) top = r.bottom + margin;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function hide(): void {
  tip?.remove();
  anchor = null;
}

function target(e: Event): HTMLElement | null {
  return e.target instanceof Element ? (e.target.closest('[data-word]') as HTMLElement | null) : null;
}

export function installWordTips(): void {
  document.addEventListener('mouseover', (e) => {
    const el = target(e);
    if (el && el !== anchor) show(el);
    else if (!el && anchor) hide();
  });
  document.addEventListener('focusin', (e) => {
    const el = target(e);
    if (el) show(el);
  });
  document.addEventListener('focusout', () => hide());
  window.addEventListener('scroll', () => hide(), { passive: true });
  window.addEventListener('hashchange', () => hide());
}
