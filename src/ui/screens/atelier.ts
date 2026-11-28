import type { App, Screen, Route } from '../app';
import { h } from '../dom';
import { commissionCard, describeReward, nextSteps, screenHeader, section } from '../common';
import { MATERIALS, locationById } from '../../data/world';
import { inkById } from '../../data/glyphs';

export const atelierScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const s = g.state;
    const steps = nextSteps(app);
    const here = locationById.get('atelier')!;

    const guide = section(
      'Que faire maintenant ?',
      steps.length
        ? h(
            'ul',
            { class: 'next-steps' },
            ...steps.map((st) =>
              h('li', null, h('a', { href: `#/${st.route}${st.param ? '/' + st.param : ''}` }, st.text)),
            ),
          )
        : h('p', { class: 'muted' }, 'Rien ne presse. Expérimente à la table à dessin, explore la carte ou honore une commission.'),
    );

    const commissions = section(
      `Commissions du jour ${s.day}`,
      s.commissions.length
        ? h('div', { class: 'cards' }, ...s.commissions.map((c) => commissionCard(app, c)))
        : h('p', { class: 'muted' }, g.knownGlyphs().length ? 'Toutes les commissions du jour sont honorées. Reviens demain.' : 'Les villageois attendront que tu saches tracer ton premier glyphe.'),
      h('p', { class: 'muted small' }, `Commissions honorées en tout : ${s.commissionsDone}.`),
    );

    const recipes = g.recipes();
    const encrier = section(
      'L’encrier',
      h('p', { class: 'muted' }, 'Chaque lancer consomme de l’encre. Prépare-la à partir des matériaux récoltés dans la vallée.'),
      h(
        'div',
        { class: 'materials' },
        ...MATERIALS.map((m) =>
          h('span', { class: `chip${(s.materials[m.id] ?? 0) ? '' : ' empty'}`, title: m.description }, `${m.icon} ${m.name} × ${s.materials[m.id] ?? 0}`),
        ),
      ),
      h(
        'div',
        { class: 'recipes' },
        ...recipes.map((r) =>
          h(
            'div',
            { class: 'recipe' },
            h('div', null, h('strong', null, r.name), h('p', { class: 'small muted' }, r.summary)),
            h(
              'div',
              { class: 'recipe-inputs small' },
              Object.entries(r.inputs)
                .map(([m, n]) => `${n} ${MATERIALS.find((x) => x.id === m)?.name ?? m}`)
                .join(' + '),
            ),
            h('button', { class: 'btn small', type: 'button', disabled: !g.canCraft(r.id), onclick: () => g.craft(r.id) }, 'Préparer'),
          ),
        ),
      ),
      Object.keys(s.specialInks).length
        ? h('p', { class: 'small' }, 'Flacons : ', Object.entries(s.specialInks).map(([k, n]) => `${inkById.get(k)?.name} × ${n}`).join(', '))
        : null,
    );

    const day = section(
      'La journée',
      h('p', null, here.description),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'btn', type: 'button', disabled: !g.canGather('atelier'), onclick: () => g.gather('atelier') }, g.canGather('atelier') ? 'Racler la suie des lampes' : 'Suie déjà raclée aujourd’hui'),
        h(
          'button',
          {
            class: 'btn primary',
            type: 'button',
            onclick: () =>
              app.modal('Finir la journée ?', h('p', null, 'Tu vas dormir. La Source d’Encre te laissera sa ration, les récoltes et les commissions seront renouvelées.'), [
                { label: 'Annuler' },
                { label: 'Se reposer', primary: true, onClick: () => g.rest() },
              ]),
          },
          'Se reposer jusqu’à demain',
        ),
      ),
    );

    const quests = section(
      'Quêtes en cours',
      s.questsActive.length
        ? h(
            'ul',
            { class: 'quest-mini' },
            ...s.questsActive.map((id) => {
              const q = g.questDef(id)!;
              const done = q.objectives.filter((_, i) => g.objectiveDone(q, i)).length;
              return h('li', null, h('a', { href: '#/journal' }, q.title), h('span', { class: 'muted small' }, ` ${done}/${q.objectives.length} · ${describeReward(q.rewards)}`));
            }),
          )
        : h('p', { class: 'muted' }, 'Aucune quête en cours.'),
    );

    const log = section(
      'Carnet de bord',
      h('ul', { class: 'log' }, ...s.log.slice(0, 8).map((l) => h('li', null, h('span', { class: 'muted small' }, `J${l.day} `), l.text))),
    );

    return h(
      'div',
      { class: 'atelier' },
      screenHeader('Atelier de la Plume Haute', `Jour ${s.day} — ${g.rankDef().title}`),
      h('div', { class: 'grid-2' }, h('div', null, guide, quests, day), h('div', null, commissions, encrier, log)),
    );
  },
};

export const goto = (app: App, r: Route, p?: string) => app.go(r, p);
