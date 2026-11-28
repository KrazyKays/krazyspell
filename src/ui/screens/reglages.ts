import type { App, Screen } from '../app';
import { h } from '../dom';
import { screenHeader, section } from '../common';
import { clearState, exportState, importState, saveState } from '../../core/save';

export const reglagesScreen: Screen = {
  render(app: App) {
    const s = app.game.state;
    const code = h('textarea', { class: 'code', rows: 4, readonly: true, 'aria-label': 'Code de sauvegarde' }, exportState(s));
    const importArea = h('textarea', { class: 'code', rows: 4, placeholder: 'Colle ici un code de sauvegarde…', 'aria-label': 'Importer' });
    const motion = h('input', {
      type: 'checkbox',
      checked: s.settings.reducedMotion,
      onchange: (e: Event) => {
        s.settings.reducedMotion = (e.target as HTMLInputElement).checked;
        document.documentElement.classList.toggle('reduced-motion', s.settings.reducedMotion);
        saveState(s);
      },
    });
    return h(
      'div',
      null,
      screenHeader('Réglages'),
      section(
        'Confort',
        h('label', { class: 'check-row' }, motion, ' Réduire les animations'),
      ),
      section(
        'Sauvegarde',
        h('p', { class: 'muted' }, 'La partie est enregistrée automatiquement dans ce navigateur. Pour la transférer, copie ce code :'),
        code,
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { (code as HTMLTextAreaElement).select(); navigator.clipboard?.writeText((code as HTMLTextAreaElement).value); app.toast('info', 'Code copié.'); } }, 'Copier')),
        importArea,
        h(
          'div',
          { class: 'row' },
          h(
            'button',
            {
              class: 'btn',
              type: 'button',
              onclick: () => {
                let st: ReturnType<typeof importState>;
                try {
                  st = importState((importArea as HTMLTextAreaElement).value);
                } catch {
                  app.toast('erreur', 'Ce code de sauvegarde est illisible.');
                  return;
                }
                app.modal(
                  'Remplacer la partie ?',
                  h('p', null, `La partie en cours (${s.playerName}, jour ${s.day}) sera remplacée par celle de ${st.playerName}, jour ${st.day}.`),
                  [
                    { label: 'Annuler', primary: true },
                    { label: 'Importer', onClick: () => { saveState(st); location.hash = ''; location.reload(); } },
                  ],
                );
              },
            },
            'Importer',
          ),
        ),
      ),
      section(
        'Recommencer',
        h('p', { class: 'muted' }, 'Efface définitivement la partie en cours.'),
        h(
          'button',
          {
            class: 'btn danger',
            type: 'button',
            onclick: () =>
              app.modal('Effacer la partie ?', h('p', null, 'Ton grimoire, tes glyphes et ta progression seront perdus.'), [
                { label: 'Annuler', primary: true },
                { label: 'Tout effacer', onClick: () => { clearState(); location.hash = ''; location.reload(); } },
              ]),
          },
          'Nouvelle partie',
        ),
      ),
      section('À propos', h('p', { class: 'small muted' }, 'L’Atelier des Sceaux — un RPG éducatif sur la magie dessinée. Code source et documentation dans le dépôt du projet.')),
    );
  },
};
