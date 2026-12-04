// Composition et lancement des sorts : saisie libre au clavier ou tuiles de mots.
// Un sort réussi peut recevoir un nom : le nom devient alors un mot du joueur.

import { lookup, normalize } from '../lang/lexicon';
import { canonicalText, checkSpellName, describeMishap, nameable } from '../lang/spell';
import type { CastRecord } from '../game/run';
import { h, toast } from './dom';
import { knownWords, learn, progress, save } from './store';
import { meaningLabel } from './grimoire';

export interface SpellPanel {
  el: HTMLElement;
  refreshTiles(): void;
  setEnabled(on: boolean): void;
  setText(text: string): void;
}

export interface SpellPanelOptions {
  /** Mots scellés (épreuve) : affichés mais barrés. */
  sealed?: string[];
}

export function spellPanel(onCast: (text: string) => CastRecord | null, opts: SpellPanelOptions = {}): SpellPanel {
  const sealed = opts.sealed ?? [];
  const input = h('input', {
    class: 'incantation',
    type: 'text',
    placeholder: 'Écris ton incantation…',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: false,
    'aria-label': 'Incantation',
  });
  const castBtn = h('button', { class: 'cast', text: 'Lancer ✦' });
  const tiles = h('div', { class: 'tiles' });
  const journal = h('ol', { class: 'journal' });

  const append = (text: string) => {
    input.value = (input.value.trim() + ' ' + text).trim() + ' ';
    input.focus();
  };

  const doCast = () => {
    const text = input.value.trim();
    const rec = onCast(text);
    if (!rec) return;
    const fresh: string[] = [];
    for (const t of rec.spell.tokens) if (t.word && learn(t.word.text, 'decouvert')) fresh.push(t.word.text);
    for (const w of fresh) toast(`Nouveau mot découvert : « ${w} »`, 'gold');
    if (fresh.length) refreshTiles();
    addJournal(rec, fresh);
    input.select();
  };

  const nameForm = (rec: CastRecord, li: HTMLElement, btn: HTMLButtonElement) => {
    btn.remove();
    const incantation = canonicalText(rec.spell);
    const field = h('input', { class: 'name-input', type: 'text', placeholder: 'flambo, gelix…', maxlength: 12, 'aria-label': 'Nom du sort' });
    const err = h('div', { class: 'j-note bad' });
    const submit = () => {
      const error = checkSpellName(field.value, progress.spells);
      if (error) {
        err.textContent = error;
        return;
      }
      const name = normalize(field.value);
      progress.spells[name] = incantation;
      save();
      form.replaceWith(h('div', { class: 'j-note named', text: `✦ Sort « ${name} » ajouté à ton grimoire.` }));
      toast(`Tu as créé le sort « ${name} »`, 'gold');
      refreshTiles();
    };
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
    const form = h(
      'div',
      { class: 'name-form' },
      h('span', { class: 'muted small', text: `Nommer « ${incantation} » :` }),
      h('div', { class: 'row' }, field, h('button', { class: 'secondary', text: 'Créer', onclick: submit })),
      err,
    );
    li.append(form);
    field.focus();
  };

  const addJournal = (rec: CastRecord, fresh: string[]) => {
    const words = h('div', { class: 'j-words' });
    if (rec.spell.tokens.length === 0) words.append(h('span', { class: 'muted', text: '(silence)' }));
    for (const t of rec.spell.tokens) {
      const label = t.word ? t.word.text : t.raw;
      const cls = !t.word ? 'w unknown' : fresh.includes(t.word.text) ? 'w fresh' : 'w';
      words.append(h('span', { class: cls, text: t.count > 1 ? `${label} ×${t.count}` : label }));
    }
    const notes = [...rec.spell.mishaps.map(describeMishap), ...rec.result.notes];
    const li = h(
      'li',
      {},
      words,
      h('span', { class: 'syll', text: `${rec.spell.syllables} syl.` }),
      ...notes.map((n) => h('div', { class: 'j-note', text: n })),
    );
    const named = Object.entries(progress.spells).find(([, inc]) => inc === canonicalText(rec.spell));
    if (nameable(rec.spell) && rec.result.notes.length === 0 && !named) {
      const btn = h('button', { class: 'linklike small', text: '✦ Donner un nom à ce sort' });
      btn.addEventListener('click', () => nameForm(rec, li, btn));
      li.append(btn);
    }
    journal.prepend(li);
    while (journal.children.length > 12) journal.lastChild?.remove();
  };

  const refreshTiles = () => {
    tiles.replaceChildren();
    const words = knownWords();
    if (words.length === 0) tiles.append(h('span', { class: 'muted', text: 'Aucun mot connu pour l’instant.' }));
    for (const text of words) {
      const w = lookup(text)!;
      const label = meaningLabel(w);
      const isSealed = sealed.includes(text);
      tiles.append(
        h('button', {
          class: `tile ${progress.known[text] === 'decouvert' ? 'found' : ''} ${isSealed ? 'sealed' : ''}`,
          text,
          title: isSealed ? `${text} — scellé pour cette épreuve` : label ? `${text} — ${label}` : `${text} (sens à découvrir)`,
          onclick: () => append(text),
        }),
      );
    }
    for (const [name, inc] of Object.entries(progress.spells)) {
      tiles.append(h('button', { class: 'tile custom', text: `✦ ${name}`, title: inc, onclick: () => append(name) }));
    }
    tiles.append(
      h('button', {
        class: 'tile ghost',
        text: '⌫',
        title: 'Effacer le dernier mot',
        onclick: () => {
          input.value = input.value.trim().split(/\s+/).slice(0, -1).join(' ') + ' ';
          input.focus();
        },
      }),
      h('button', {
        class: 'tile ghost',
        text: 'Effacer',
        onclick: () => {
          input.value = '';
          input.focus();
        },
      }),
    );
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doCast();
    }
  });
  castBtn.addEventListener('click', doCast);
  refreshTiles();

  const el = h(
    'section',
    { class: 'spell-panel' },
    h('div', { class: 'row' }, input, castBtn),
    h('p', { class: 'help', text: 'Vise en cliquant dans la scène. Tape les mots ou touche les tuiles. Entrée pour lancer.' }),
    tiles,
    h('h3', { text: 'Journal' }),
    journal,
  );
  return {
    el,
    refreshTiles,
    setEnabled(on) {
      input.disabled = !on;
      castBtn.disabled = !on;
    },
    setText(text) {
      input.value = text;
    },
  };
}
