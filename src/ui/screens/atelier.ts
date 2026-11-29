import type { App, Screen, Route } from '../app';
import { h } from '../dom';
import { commissionCard, describeReward, nextSteps, screenHeader, section } from '../common';
import { MATERIALS, locationById } from '../../data/world';
import { inkById } from '../../data/glyphs';
import { INK_AGING } from '../../core/game';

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
      Object.values(s.specialInks).some((n) => n > 0)
        ? h(
            'ul',
            { class: 'flasks small' },
            ...Object.entries(s.specialInks)
              .filter(([, n]) => n > 0)
              .map(([k, n]) => {
                const age = g.inkAge(k);
                const fx = g.inkAgeEffect(k);
                const rule = INK_AGING[k];
                return h(
                  'li',
                  null,
                  h('strong', null, `${inkById.get(k)?.name} × ${n}`),
                  age !== null ? ` — le plus ancien a ${age} jour${age > 1 ? 's' : ''}` : '',
                  fx ? h('span', { class: 'ok-text' }, ` · ${fx.label}`) : rule ? h('span', { class: 'muted' }, ` · ${rule.text}`) : null,
                );
              }),
          )
        : null,
    );

    const w = g.weather();
    const ELN: Record<string, string> = { feu: 'Flamme', eau: 'Onde', vent: 'Souffle', pierre: 'Roche', lumiere: 'Lueur', seve: 'Sève', givre: 'Givre' };
    const day = section(
      'La journée',
      h('p', null, here.description),
      h(
        'div',
        { class: 'weather-card' },
        h('span', { class: 'weather-icon', 'aria-hidden': 'true' }, w.icon),
        h(
          'div',
          null,
          h('strong', null, w.name),
          h('p', { class: 'small' }, w.text),
          h('p', { class: 'small muted' }, `Humeur de l’encre : ${w.favored.map((e) => ELN[e]).join(' et ')} au cœur d’un sceau → +10 stabilité, −1 encre (hors leçons).`),
        ),
      ),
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

    const slots = g.toolSlots();
    const pupitre = section(
      `Le pupitre (${s.equipped.length} / ${slots} outils posés)`,
      h('p', { class: 'muted small' }, 'Fabrique des outils avec tes matériaux, puis choisis ceux que tu poses sur ton pupitre : ils orientent ton style de tracé.'),
      h(
        'div',
        { class: 'tools' },
        ...g.availableTools().map((t) => {
          const owned = s.tools.includes(t.id);
          const on = s.equipped.includes(t.id);
          return h(
            'div',
            { class: `tool${on ? ' on' : ''}${owned ? '' : ' unbuilt'}` },
            h('span', { class: 'tool-icon', 'aria-hidden': 'true' }, t.icon),
            h('div', null, h('strong', null, t.name), h('p', { class: 'small' }, t.effectText), h('p', { class: 'small muted' }, owned ? t.description : `Matériaux : ${Object.entries(t.inputs).map(([m, n]) => `${n} ${MATERIALS.find((x) => x.id === m)?.name ?? m}`).join(' + ')}`)),
            owned
              ? h('button', { class: `btn small${on ? ' primary' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: () => { const err = g.toggleTool(t.id); if (err) app.toast('erreur', err); } }, on ? 'Posé' : 'Poser')
              : h('button', { class: 'btn small', type: 'button', disabled: !g.canBuild(t.id), onclick: () => g.buildTool(t.id) }, 'Fabriquer'),
          );
        }),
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
      h('div', { class: 'grid-2' }, h('div', null, guide, quests, day, pupitre), h('div', null, commissions, encrier, log)),
    );
  },
};

export const goto = (app: App, r: Route, p?: string) => app.go(r, p);
