import type { App, Screen } from '../app';
import { h, clear } from '../dom';
import { screenHeader, section } from '../common';
import { SealEditor } from '../sealEditor';
import { outOfReach, sceneView } from '../sceneView';
import { createScene, castInScene, needsTarget, type SceneState } from '../../core/world';
import { BENCH_ENTITIES } from '../../data/bench';
import type { SealDraft } from '../../core/types';
import { t } from '../../i18n';

let bench: SceneState = freshBench();
let target: string | undefined;
let lastDraft: SealDraft | undefined;
const trail: string[] = [];

function freshBench() {
  return createScene({ entities: BENCH_ENTITIES, inkBudget: Number.MAX_SAFE_INTEGER });
}

/** Permet de pré-charger un sort depuis le grimoire. */
export function openInTable(app: App, draft: SealDraft) {
  lastDraft = structuredClone(draft);
  app.go('table');
}

export const tableScreen: Screen = {
  render(app: App) {
    const g = app.game;
    const benchHost = h('div', { class: 'bench' });
    const trailHost = h('ol', { class: 'trail', 'aria-live': 'polite' });
    let editor: SealEditor;

    const renderBench = () => {
      clear(benchHost);
      benchHost.append(
        sceneView({
          scene: bench,
          selected: target,
          effect: editor?.effect(),
          onSelect: (id) => {
            target = target === id ? undefined : id;
            renderBench();
          },
        }),
      );
      clear(trailHost);
      for (const line of trail.slice(0, 12)) trailHost.append(h('li', null, line));
    };

    editor = new SealEditor({
      app,
      draft: lastDraft,
      allowSave: true,
      castLabel: t('Lancer sur le banc'),
      onCast: (draft, effect) => {
        lastDraft = draft;
        if (effect.status !== 'echec' && needsTarget(effect) && !target) {
          app.toast('erreur', t('Choisis d’abord une cible sur le banc d’essai.'));
          return;
        }
        const far = outOfReach(bench, effect, target);
        if (far) {
          app.toast('erreur', far);
          return;
        }
        const res = g.cast(draft);
        if (res.error) {
          app.toast('erreur', res.error);
          return;
        }
        const out = castInScene(bench, res.effect, target);
        editor.showResult(out.lines, out.ok);
        trail.unshift(...[...out.lines].reverse());
        for (const d of out.discoveries) g.discover(d);
        renderBench();
      },
    });
    // La sélection de cible dépend de la forme : on rafraîchit le banc quand le sceau change.
    editor.el.addEventListener('click', () => setTimeout(renderBench, 0));
    editor.el.addEventListener('change', () => setTimeout(renderBench, 0));
    editor.el.addEventListener('drop', () => setTimeout(renderBench, 0));
    renderBench();

    return h(
      'div',
      { class: 'table-screen' },
      screenHeader(t('Table à dessin'), t('Compose un sceau : un cœur au centre, des glyphes dans l’anneau. La lecture se met à jour à chaque trait.')),
      g.knownGlyphs().length === 0
        ? h('p', { class: 'panel' }, t('Tu ne connais encore aucun glyphe. '), h('a', { href: '#/lecons' }, t('Commence par la première leçon.')))
        : null,
      editor.el,
      section(
        t('Banc d’essai'),
        h('p', { class: 'muted small' }, t('Sélectionne une cible (les objets hors de portée du sceau actuel sont estompés), puis lance. Chaque réaction inédite est consignée au carnet d’expériences.')),
        benchHost,
        h('div', { class: 'row' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { bench = freshBench(); target = undefined; trail.length = 0; renderBench(); } }, t('Remettre le banc en ordre'))),
        h('h3', null, t('Ce qui s’est passé')),
        trailHost,
      ),
    );
  },
};
