// Le grimoire : les mots connus, avec les notes du joueur, et ses sorts inventés.
// Les notes s'affichent ensuite en infobulle partout où le mot apparaît (voir wordTip.ts).

import { h, toast } from './dom';
import { knownWords, progress, save, shareLink } from './store';
import { incantationChips } from './wordTip';

const SOURCE_LABEL = { cours: 'entendu en cours', decouvert: 'trouvé par toi-même', parchemin: 'lu sur un parchemin' } as const;

export function grimoireScreen(): HTMLElement {
  const root = h('div', { class: 'grimoire' });
  const render = () => {
    root.replaceChildren();
    const words = knownWords();
    root.append(
      h('h2', { text: 'Mes mots' }),
      h('p', {
        class: 'lede',
        text: "Note ici ce que tu penses que chaque mot veut dire. Tes notes s'afficheront quand tu passeras la souris sur le mot, partout dans le jeu.",
      }),
    );
    if (words.length === 0) root.append(h('p', { class: 'muted', text: 'Suis le premier cours pour entendre tes premiers mots.' }));
    const list = h('div', { class: 'words' });
    for (const text of words) {
      const notes = h('textarea', { placeholder: 'Tes notes…', rows: 2 });
      notes.value = progress.notes[text] ?? '';
      notes.addEventListener('input', () => {
        if (notes.value.trim()) progress.notes[text] = notes.value;
        else delete progress.notes[text];
        save();
      });
      list.append(
        h(
          'div',
          { class: 'word-card' },
          h('div', { class: 'wc-head' }, h('strong', { text }), h('span', { class: 'muted', text: SOURCE_LABEL[progress.known[text]!] })),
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
          h('div', { class: 'wc-head' }, h('strong', { text: `✦ ${name}` }), incantationChips(inc)),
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

  render();
  return root;
}
