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
    const code = h('textarea', { class: 'code', rows: 4, readonly: true, 'aria-label': t('Code de sauvegarde') }, exportState(s));
    const importArea = h('textarea', { class: 'code', rows: 4, placeholder: t('Colle ici un code de sauvegarde…'), 'aria-label': t('Importer') });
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
      screenHeader(t('Réglages')),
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
            h('option', { value: 'en', selected: s.settings.lang === 'en' }, s.settings.lang === 'en' ? 'English (partial translation)' : 'English (traduction partielle)'),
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
        t('Sauvegarde'),
        h('p', { class: 'muted' }, t('La partie est enregistrée automatiquement dans ce navigateur. Pour la transférer, copie ce code :')),
        code,
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { (code as HTMLTextAreaElement).select(); navigator.clipboard?.writeText((code as HTMLTextAreaElement).value); app.toast('info', t('Code copié.')); } }, t('Copier'))),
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
                  app.toast('erreur', t('Ce code de sauvegarde est illisible.'));
                  return;
                }
                app.modal(
                  t('Remplacer la partie ?'),
                  h('p', null, t('La partie en cours ({name}, jour {day}) sera remplacée par celle de {other}, jour {otherDay}.', { name: s.playerName, day: s.day, other: st.playerName, otherDay: st.day })),
                  [
                    { label: t('Annuler'), primary: true },
                    { label: t('Importer'), onClick: () => { saveState(st); location.hash = ''; location.reload(); } },
                  ],
                );
              },
            },
            t('Importer'),
          ),
        ),
      ),
      section(
        t('Recommencer'),
        h('p', { class: 'muted' }, t('Efface définitivement la partie en cours.')),
        h(
          'button',
          {
            class: 'btn danger',
            type: 'button',
            onclick: () =>
              app.modal(t('Effacer la partie ?'), h('p', null, t('Ton grimoire, tes glyphes et ta progression seront perdus.')), [
                { label: t('Annuler'), primary: true },
                { label: t('Tout effacer'), onClick: () => { clearState(); location.hash = ''; location.reload(); } },
              ]),
          },
          t('Nouvelle partie'),
        ),
      ),
      section(t('À propos'), h('p', { class: 'small muted' }, t('L’Atelier des Sceaux — un RPG éducatif sur la magie dessinée. Code source et documentation dans le dépôt du projet.'))),
    );
  },
};
