import type { App, Screen } from '../app';
import { h } from '../dom';
import { newGamePlusButton } from '../ngplus';
import { describeReward, screenHeader, section } from '../common';
import { QUESTS } from '../../data/quests';
import { t } from '../../i18n';

export const journalScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const s = g.state;
    const active = s.questsActive.map((id) => g.questDef(id)!).filter(Boolean);
    const card = (id: string, done: boolean) => {
      const q = g.questDef(id)!;
      return h(
        'article',
        { class: `card quest${q.main ? ' main' : ''}${done ? ' done' : ''}` },
        h('header', null, h('strong', null, q.title), h('span', { class: 'tag' }, q.main ? t('Chapitre {n}', { n: q.chapter }) : t('Secondaire'))),
        h('p', null, app.fill(q.description)),
        done
          ? h('p', { class: 'epilogue' }, app.fill(q.epilogue))
          : h(
              'ul',
              { class: 'objectives' },
              ...q.objectives.map((o, i) => {
                const ok = g.objectiveDone(q, i);
                const p = g.objectiveProgress(q, i);
                return h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'check', 'aria-hidden': 'true' }, ok ? '✔' : '○'), o.text, p.target > 1 ? h('span', { class: 'muted small' }, ` (${p.current}/${p.target})`) : null);
              }),
            ),
        h('p', { class: 'reward small' }, t('Récompense : '), describeReward(q.rewards)),
      );
    };
    const main = active.filter((q) => q.main);
    const side = active.filter((q) => !q.main);
    const doneList = QUESTS.filter((q) => s.questsDone.includes(q.id));
    return h(
      'div',
      null,
      screenHeader(t('Journal'), s.questsDone.length > 1 ? t('{n} quêtes accomplies sur {total}', { n: s.questsDone.length, total: QUESTS.length }) : t('{n} quête accomplie sur {total}', { n: s.questsDone.length, total: QUESTS.length })),
      section(t('Fil principal'), main.length ? h('div', { class: 'cards' }, ...main.map((q) => card(q.id, false))) : h('p', { class: 'muted' }, t('Le fil principal reprendra bientôt.'))),
      section(t('Quêtes secondaires'), side.length ? h('div', { class: 'cards' }, ...side.map((q) => card(q.id, false))) : h('p', { class: 'muted' }, t('Aucune pour le moment.'))),
      g.hasFlag('chapitre-8')
        ? section(
            t('Le Nouveau Pacte'),
            h(
              'div',
              { class: 'row' },
              h('a', { class: 'btn', href: '#/mains' }, s.hands.length ? t('Les sept mains (choisies)') : t('Choisir les sept mains')),
              g.hasFlag('sept-mains') ? h('a', { class: 'btn', href: '#/pacte' }, g.hasFlag('sceau-final-trace') ? t('Le sceau final (tracé)') : t('Tracer le sceau final')) : null,
              s.ending ? h('button', { class: 'btn primary', type: 'button', onclick: () => app.playEpilogue() }, t('Relire l’épilogue')) : null,
              newGamePlusButton(app),
            ),
            h('p', { class: 'small muted' }, t('Interdits frôlés au cours de ton apprentissage : {n}.', { n: s.transgressions })),
          )
        : null,
      doneList.length ? section(t('Accomplies'), h('details', null, h('summary', null, t('Relire ({n})', { n: doneList.length })), h('div', { class: 'cards' }, ...doneList.map((q) => card(q.id, true))))) : null,
    );
  },
};
