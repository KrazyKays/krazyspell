import type { App, Screen } from '../app';
import { h } from '../dom';
import { describeReward, screenHeader, section } from '../common';
import { QUESTS } from '../../data/quests';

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
        h('header', null, h('strong', null, q.title), h('span', { class: 'tag' }, q.main ? `Chapitre ${q.chapter}` : 'Secondaire')),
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
        h('p', { class: 'reward small' }, 'Récompense : ', describeReward(q.rewards)),
      );
    };
    const main = active.filter((q) => q.main);
    const side = active.filter((q) => !q.main);
    const doneList = QUESTS.filter((q) => s.questsDone.includes(q.id));
    return h(
      'div',
      null,
      screenHeader('Journal', `${s.questsDone.length} quête${s.questsDone.length > 1 ? 's' : ''} accomplie${s.questsDone.length > 1 ? 's' : ''} sur ${QUESTS.length}`),
      section('Fil principal', main.length ? h('div', { class: 'cards' }, ...main.map((q) => card(q.id, false))) : h('p', { class: 'muted' }, 'Le fil principal reprendra bientôt.')),
      section('Quêtes secondaires', side.length ? h('div', { class: 'cards' }, ...side.map((q) => card(q.id, false))) : h('p', { class: 'muted' }, 'Aucune pour le moment.')),
      g.hasFlag('chapitre-8')
        ? section(
            'Le Nouveau Pacte',
            h(
              'div',
              { class: 'row' },
              h('a', { class: 'btn', href: '#/mains' }, s.hands.length ? 'Les sept mains (choisies)' : 'Choisir les sept mains'),
              g.hasFlag('sept-mains') ? h('a', { class: 'btn', href: '#/pacte' }, g.hasFlag('sceau-final-trace') ? 'Le sceau final (tracé)' : 'Tracer le sceau final') : null,
              s.ending ? h('button', { class: 'btn primary', type: 'button', onclick: () => app.playEpilogue() }, 'Relire l’épilogue') : null,
            ),
            h('p', { class: 'small muted' }, `Interdits frôlés au cours de ton apprentissage : ${s.transgressions}.`),
          )
        : null,
      doneList.length ? section('Accomplies', h('details', null, h('summary', null, `Relire (${doneList.length})`), h('div', { class: 'cards' }, ...doneList.map((q) => card(q.id, true))))) : null,
    );
  },
};
