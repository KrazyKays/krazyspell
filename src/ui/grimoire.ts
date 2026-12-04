// Le grimoire : le joueur associe chaque mot à son sens supposé.
// Une page n'est validée que lorsque toutes ses cases sont justes — sans dire lesquelles clochent.

import { lookup, type Word } from '../lang/lexicon';
import { h, toast } from './dom';
import { knownWords, progress, save, shareLink } from './store';

interface Slot {
  meaning: Word['meaning'];
  icon: string;
  label: string;
}
interface Page {
  id: string;
  title: string;
  slots: Slot[];
}

export const PAGES: Page[] = [
  {
    id: 'essences-1',
    title: 'Essences — I',
    slots: [
      { meaning: 'feu', icon: '🔥', label: 'feu' },
      { meaning: 'glace', icon: '❄️', label: 'glace' },
      { meaning: 'eau', icon: '💧', label: 'eau' },
      { meaning: 'sable', icon: '⏳', label: 'sable' },
    ],
  },
  {
    id: 'essences-2',
    title: 'Essences — II',
    slots: [
      { meaning: 'pierre', icon: '🪨', label: 'pierre' },
      { meaning: 'nuage', icon: '☁️', label: 'nuage' },
      { meaning: 'vie', icon: '🌱', label: 'plante' },
      { meaning: 'cendre', icon: '⚱️', label: 'cendre' },
    ],
  },
  {
    id: 'essences-3',
    title: 'Essences — III',
    slots: [
      { meaning: 'lumiere', icon: '☀️', label: 'lumière' },
      { meaning: 'ombre', icon: '🌑', label: 'ombre' },
    ],
  },
  {
    id: 'gestes',
    title: 'Gestes',
    slots: [
      { meaning: 'creer', icon: '✨', label: 'faire apparaître' },
      { meaning: 'detruire', icon: '💨', label: 'faire disparaître' },
      { meaning: 'projeter', icon: '☄️', label: 'lancer au loin' },
      { meaning: 'attirer', icon: '🧲', label: 'attirer à soi' },
    ],
  },
  {
    id: 'formes',
    title: 'Formes',
    slots: [
      { meaning: 'boule', icon: '⬤', label: 'boule' },
      { meaning: 'anneau', icon: '◯', label: 'anneau' },
      { meaning: 'mur', icon: '▮', label: 'mur dressé' },
      { meaning: 'sol', icon: '▬', label: 'trait couché' },
    ],
  },
  {
    id: 'metamorphoses',
    title: 'Métamorphoses',
    slots: [
      { meaning: 'transformer', icon: '🔀', label: 'changer en…' },
      { meaning: 'retablir', icon: '↩️', label: 'changer à rebours' },
      { meaning: 'vers', icon: '➡️', label: 'en / vers' },
    ],
  },
];

/** Sens d'un mot, uniquement si sa page du grimoire est validée. */
export function meaningLabel(w: Word): string | undefined {
  for (const p of PAGES) {
    if (!progress.validated.includes(p.id)) continue;
    const s = p.slots.find((x) => x.meaning === w.meaning);
    if (s) return `${s.icon} ${s.label}`;
  }
  return undefined;
}

const SOURCE_LABEL = { cours: 'entendu en cours', decouvert: 'trouvé par toi-même', parchemin: 'lu sur un parchemin' } as const;

export function grimoireScreen(): HTMLElement {
  const root = h('div', { class: 'grimoire' });
  const render = () => {
    root.replaceChildren();
    const words = knownWords();
    root.append(
      h('h2', { text: 'Grimoire' }),
      h('p', {
        class: 'lede',
        text: "Associe chaque mot à ce que tu crois qu'il signifie. Quand une page entière est juste, elle se scelle — mais le grimoire ne te dira jamais quelle case est fausse.",
      }),
    );
    const pages = h('div', { class: 'pages' });
    for (const page of PAGES) {
      const sealed = progress.validated.includes(page.id);
      const card = h('div', { class: `page ${sealed ? 'sealed' : ''}` }, h('h3', {}, page.title, sealed ? h('span', { class: 'seal', text: ' ✓ scellée' }) : null));
      for (const slot of page.slots) {
        const current = progress.grimoire[slot.meaning] ?? '';
        let control: HTMLElement;
        if (sealed) {
          control = h('strong', { class: 'sealed-word', text: current });
        } else {
          const sel = h('select', { 'aria-label': slot.label });
          sel.append(h('option', { value: '', text: '…' }));
          for (const w of words) sel.append(h('option', { value: w, text: w, selected: w === current }));
          sel.addEventListener('change', () => {
            if (sel.value) progress.grimoire[slot.meaning] = sel.value;
            else delete progress.grimoire[slot.meaning];
            save();
            checkPage(page, card);
          });
          control = sel;
        }
        card.append(h('div', { class: 'slot' }, h('span', { class: 'icon', text: slot.icon }), h('span', { class: 'slot-label', text: slot.label }), control));
      }
      pages.append(card);
    }
    root.append(pages);

    root.append(h('h2', { text: 'Mes mots' }));
    if (words.length === 0) root.append(h('p', { class: 'muted', text: 'Suis le premier cours pour entendre tes premiers mots.' }));
    const list = h('div', { class: 'words' });
    for (const text of words) {
      const w = lookup(text)!;
      const meaning = meaningLabel(w);
      const notes = h('textarea', { placeholder: 'Tes notes…', rows: 2 });
      notes.value = progress.notes[text] ?? '';
      notes.addEventListener('input', () => {
        progress.notes[text] = notes.value;
        save();
      });
      list.append(
        h(
          'div',
          { class: 'word-card' },
          h('div', { class: 'wc-head' }, h('strong', { text }), h('span', { class: 'muted', text: SOURCE_LABEL[progress.known[text]!] })),
          meaning ? h('div', { class: 'wc-meaning', text: meaning }) : null,
          notes,
        ),
      );
    }
    root.append(list);

    root.append(
      h('h2', { text: 'Mes sorts' }),
      h('p', {
        class: 'lede',
        text: "Les sorts que tu as inventés. Leur nom s'emploie comme un mot : seul, ou avec d'autres mots (« flambo pila »). Dans les épreuves, ils comptent toutes leurs syllabes.",
      }),
    );
    const spells = Object.entries(progress.spells);
    if (spells.length === 0)
      root.append(h('p', { class: 'muted', text: 'Aucun pour l’instant. Dans le journal, après un sort réussi, choisis « Donner un nom à ce sort ».' }));
    const sl = h('div', { class: 'my-spells' });
    for (const [name, inc] of spells) {
      const link = shareLink(name, inc);
      const linkField = h('input', { class: 'share-field', type: 'text', readonly: true, value: link, 'aria-label': 'Lien de partage' });
      sl.append(
        h(
          'div',
          { class: 'spell-card' },
          h('div', { class: 'wc-head' }, h('strong', { text: `✦ ${name}` }), h('span', { class: 'w', text: inc })),
          h(
            'div',
            { class: 'row' },
            h('button', {
              class: 'secondary',
              text: 'Copier le lien',
              onclick: async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  toast('Lien copié : envoie-le à un autre apprenti !', 'gold');
                } catch {
                  linkField.select();
                  toast('Sélectionne et copie le lien ci-dessous.');
                }
              },
            }),
            h('a', { class: 'button secondary-link', href: link.slice(link.indexOf('#')), text: 'Essayer au labo' }),
            h('button', {
              class: 'linklike',
              text: 'Oublier',
              onclick: () => {
                if (!confirm(`Oublier le sort « ${name} » ?`)) return;
                delete progress.spells[name];
                save();
                render();
              },
            }),
          ),
          linkField,
        ),
      );
    }
    root.append(sl);
  };

  const checkPage = (page: Page, card: HTMLElement) => {
    const filled = page.slots.every((s) => progress.grimoire[s.meaning]);
    if (!filled) return;
    const ok = page.slots.every((s) => lookup(progress.grimoire[s.meaning]!)?.meaning === s.meaning);
    if (ok) {
      progress.validated.push(page.id);
      save();
      toast(`La page « ${page.title} » se scelle !`, 'gold');
      render();
    } else {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
      toast('Quelque chose cloche sur cette page…');
    }
  };

  render();
  return root;
}
