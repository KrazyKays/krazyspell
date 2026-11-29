import type { App, Screen } from '../app';
import { h } from '../dom';
import { screenHeader, section } from '../common';
import { clearState, exportState, importState, saveState } from '../../core/save';
import { applySettings } from '../settings';
import { audio } from '../audio';
import { t } from '../../i18n';

export const reglagesScreen: Screen = {
  render(app: App) {
    const s = app.game.state;
    type Flag = 'highContrast' | 'voice' | 'sound' | 'music';
    const toggle = (key: Flag, label: string) =>
      h(
        'label',
        { class: 'check-row' },
        h('input', {
          type: 'checkbox',
          checked: !!s.settings[key],
          onchange: (e: Event) => {
            s.settings[key] = (e.target as HTMLInputElement).checked;
            applySettings(s.settings);
            if (key === 'music' || key === 'sound') audio.unlock();
            saveState(s);
          },
        }),
        ' ',
        label,
      );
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
        t('Confort et accessibilité'),
        h('label', { class: 'check-row' }, motion, ' ', t('Réduire les animations')),
        toggle('highContrast', t('Contraste renforcé')),
        toggle('voice', t('Lire les dialogues à voix haute (synthèse vocale du navigateur)')),
        h(
          'label',
          { class: 'check-row' },
          t('Langue') + ' : ',
          h(
            'select',
            {
              onchange: (e: Event) => {
                s.settings.lang = (e.target as HTMLSelectElement).value as 'fr' | 'en';
                try { localStorage.setItem('atelier-des-sceaux/lang', s.settings.lang); } catch { /* */ }
                saveState(s);
                location.reload();
              },
            },
            h('option', { value: 'fr', selected: (s.settings.lang ?? 'fr') === 'fr' }, 'Français'),
            h('option', { value: 'en', selected: s.settings.lang === 'en' }, 'English (traduction partielle)'),
          ),
        ),
      ),
      section(
        t('Son'),
        toggle('sound', t('Bruitages (plume, sceaux, pages)')),
        toggle('music', t('Musique d’ambiance')),
        h(
          'label',
          { class: 'check-row' },
          t('Volume') + ' ',
          h('input', {
            type: 'range',
            min: 0,
            max: 1,
            step: 0.05,
            value: s.settings.volume ?? 0.5,
            'aria-label': t('Volume'),
            oninput: (e: Event) => {
              s.settings.volume = Number((e.target as HTMLInputElement).value);
              applySettings(s.settings);
              saveState(s);
            },
          }),
        ),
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
