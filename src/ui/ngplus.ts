/** Bouton et confirmation de la Nouvelle partie + (jalon 0.6). */
import type { App } from './app';
import { h } from './dom';
import { t } from '../i18n';
import { saveState } from '../core/save';
import { canStartNewGamePlus, newGamePlusState } from '../core/newgameplus';

export function newGamePlusButton(app: App) {
  const s = app.game.state;
  if (!canStartNewGamePlus(s)) return null;
  const next = (s.cycle ?? 1) + 1;
  return h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: () =>
        app.modal(
          t('Nouvelle partie +'),
          h(
            'p',
            null,
            t('Recommencer l’apprentissage en gardant ce qui se transmet : ton grimoire et tes ex-libris, tes ligatures, le codex, tes énigmes faites main et ton classement. Tes glyphes reviendront au niveau de compréhension que tu avais atteint, et chaque lieu proposera des énigmes remixées.'),
          ),
          [
            { label: t('Annuler'), primary: true },
            {
              label: t('Commencer le cycle {n}', { n: next }),
              onClick: () => {
                saveState(newGamePlusState(app.game.state));
                location.hash = '';
                location.reload();
              },
            },
          ],
        ),
    },
    t('Nouvelle partie +'),
  );
}
