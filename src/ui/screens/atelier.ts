import type { App, Screen, Route } from '../app';
import { h } from '../dom';
import { commissionCard, describeReward, nextSteps, screenHeader, section } from '../common';
import { MATERIALS, locationById } from '../../data/world';
import { inkById } from '../../data/glyphs';
import { INK_AGING } from '../../core/game';
import { t } from '../../i18n';

export const atelierScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const s = g.state;
    const steps = nextSteps(app);
    const here = locationById.get('atelier')!;

    const guide = section(
      t('Que faire maintenant ?'),
      steps.length
        ? h(
            'ul',
            { class: 'next-steps' },
            ...steps.map((st) =>
              h('li', null, h('a', { href: `#/${st.route}${st.param ? '/' + st.param : ''}` }, st.text)),
            ),
          )
        : h('p', { class: 'muted' }, t('Rien ne presse. Expérimente à la table à dessin, explore la carte ou honore une commission.')),
    );

    const commissions = section(
      t('Commissions du jour {n}', { n: s.day }),
      s.commissions.length
        ? h('div', { class: 'cards' }, ...s.commissions.map((c) => commissionCard(app, c)))
        : h('p', { class: 'muted' }, g.knownGlyphs().length ? t('Toutes les commissions du jour sont honorées. Reviens demain.') : t('Les villageois attendront que tu saches tracer ton premier glyphe.')),
      h('p', { class: 'muted small' }, t('Commissions honorées en tout : {n}.', { n: s.commissionsDone })),
    );

    const recipes = g.recipes();
    const encrier = section(
      t('L’encrier'),
      h('p', { class: 'muted' }, t('Chaque lancer consomme de l’encre. Prépare-la à partir des matériaux récoltés dans la vallée.')),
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
            h('button', { class: 'btn small', type: 'button', disabled: !g.canCraft(r.id), onclick: () => g.craft(r.id) }, t('Préparer')),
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
                  age !== null ? (age > 1 ? t(' — le plus ancien a {n} jours', { n: age }) : t(' — le plus ancien a {n} jour', { n: age })) : '',
                  fx ? h('span', { class: 'ok-text' }, ` · ${fx.label}`) : rule ? h('span', { class: 'muted' }, ` · ${rule.text}`) : null,
                );
              }),
          )
        : null,
    );

    const w = g.weather();
    const ELN: Record<string, string> = { feu: t('Flamme'), eau: t('Onde'), vent: t('Souffle'), pierre: t('Roche'), lumiere: t('Lueur'), seve: t('Sève'), givre: t('Givre') };
    const day = section(
      t('La journée'),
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
          h('p', { class: 'small muted' }, t('Humeur de l’encre : {glyphs} au cœur d’un sceau → +10 stabilité, −1 encre (hors leçons).', { glyphs: w.favored.map((e) => ELN[e]).join(t(' et ')) })),
        ),
      ),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'btn', type: 'button', disabled: !g.canGather('atelier'), onclick: () => g.gather('atelier') }, g.canGather('atelier') ? t('Racler la suie des lampes') : t('Suie déjà raclée aujourd’hui')),
        h(
          'button',
          {
            class: 'btn primary',
            type: 'button',
            onclick: () =>
              app.modal(t('Finir la journée ?'), h('p', null, t('Tu vas dormir. La Source d’Encre te laissera sa ration, les récoltes et les commissions seront renouvelées.')), [
                { label: t('Annuler') },
                { label: t('Se reposer'), primary: true, onClick: () => g.rest() },
              ]),
          },
          t('Se reposer jusqu’à demain'),
        ),
      ),
    );

    const slots = g.toolSlots();
    const pupitre = section(
      t('Le pupitre ({n} / {max} outils posés)', { n: s.equipped.length, max: slots }),
      h('p', { class: 'muted small' }, t('Fabrique des outils avec tes matériaux, puis choisis ceux que tu poses sur ton pupitre : ils orientent ton style de tracé.')),
      h(
        'div',
        { class: 'tools' },
        ...g.availableTools().map((tool) => {
          const owned = s.tools.includes(tool.id);
          const on = s.equipped.includes(tool.id);
          return h(
            'div',
            { class: `tool${on ? ' on' : ''}${owned ? '' : ' unbuilt'}` },
            h('span', { class: 'tool-icon', 'aria-hidden': 'true' }, tool.icon),
            h('div', null, h('strong', null, tool.name), h('p', { class: 'small' }, tool.effectText), h('p', { class: 'small muted' }, owned ? tool.description : t('Matériaux : {list}', { list: Object.entries(tool.inputs).map(([m, n]) => `${n} ${MATERIALS.find((x) => x.id === m)?.name ?? m}`).join(' + ') }))),
            owned
              ? h('button', { class: `btn small${on ? ' primary' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: () => { const err = g.toggleTool(tool.id); if (err) app.toast('erreur', err); } }, on ? t('Posé') : t('Poser'))
              : h('button', { class: 'btn small', type: 'button', disabled: !g.canBuild(tool.id), onclick: () => g.buildTool(tool.id) }, t('Fabriquer')),
          );
        }),
      ),
    );

    const quests = section(
      t('Quêtes en cours'),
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
        : h('p', { class: 'muted' }, t('Aucune quête en cours.')),
    );

    const log = section(
      t('Carnet de bord'),
      h('ul', { class: 'log' }, ...s.log.slice(0, 8).map((l) => h('li', null, h('span', { class: 'muted small' }, t('J{n} ', { n: l.day })), l.text))),
    );

    return h(
      'div',
      { class: 'atelier' },
      screenHeader(t('Atelier de la Plume Haute'), t('Jour {n} — {rank}', { n: s.day, rank: g.rankDef().title })),
      h('div', { class: 'grid-2' }, h('div', null, guide, quests, day, pupitre), h('div', null, commissions, encrier, log)),
    );
  },
};

export const goto = (app: App, r: Route, p?: string) => app.go(r, p);
