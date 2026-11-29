import type { App, Screen } from '../app';
import { h, s } from '../dom';
import { commissionCard, describeReward, screenHeader, section } from '../common';
import { LOCATIONS, locationById, materialById } from '../../data/world';
import { CHARACTERS } from '../../data/characters';
import { duelCard } from './duel';
import { remixPuzzle, REMIX_PER_LOCATION } from '../../core/newgameplus';
import { t } from '../../i18n';

export const carteScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const known = new Set(g.state.locations);
    const map = s(
      'svg',
      { viewBox: '0 0 100 100', class: 'map-svg', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': t('Carte du Val de Vélin') },
      // Rivière Vélise : de la Cime vers l'étang et le confluent
      s('path', { d: 'M88 10 C80 20 70 24 62 34 C54 44 52 50 46 56 C40 62 34 64 30 68 C26 74 30 80 40 84 C52 88 64 84 74 80', class: 'river' }),
      s('path', { d: 'M18 30 C24 34 30 32 36 38', class: 'forest' }),
      ...LOCATIONS.filter((l) => known.has(l.id)).slice(1).map((l) => {
        const a = locationById.get('atelier')!;
        return s('line', { x1: a.x, y1: a.y, x2: l.x, y2: l.y, class: 'road' });
      }),
    );
    const pins = LOCATIONS.map((l) => {
      const open = known.has(l.id);
      const puzzles = g.puzzlesAt(l.id);
      const todo = puzzles.filter((p) => g.puzzleAvailable(p) && !g.state.puzzlesDone[p.id]).length;
      return open
        ? h(
            'a',
            { class: 'pin', href: `#/lieu/${l.id}`, style: `left:${l.x}%;top:${l.y}%`, title: l.description },
            h('span', { class: 'pin-dot' }),
            h('span', { class: 'pin-label' }, l.name, todo ? h('span', { class: 'badge' }, String(todo)) : null),
          )
        : h('span', { class: 'pin locked', style: `left:${l.x}%;top:${l.y}%`, title: t('Lieu encore inconnu') }, h('span', { class: 'pin-dot' }), h('span', { class: 'pin-label' }, '?'));
    });
    return h(
      'div',
      null,
      screenHeader(t('Le Val de Vélin'), t('Chaque lieu offre ses matériaux, ses habitants et ses énigmes. La récolte se renouvelle chaque jour.')),
      h('div', { class: 'map' }, map, ...pins),
    );
  },
};

const charById = new Map(CHARACTERS.map((c) => [c.id, c]));

export const lieuScreen: Screen = {
  live: true,
  render(app: App, id?: string) {
    const g = app.game;
    const l = id ? locationById.get(id) : undefined;
    if (!l || !g.state.locations.includes(l.id)) return h('div', { class: 'panel' }, t('Ce lieu t’est encore inconnu. '), h('a', { href: '#/carte' }, t('Retour à la carte')));
    if (!g.hasFlag(`visite:${l.id}`)) queueMicrotask(() => g.visit(l.id));
    const npc = l.npc ? charById.get(l.npc) : undefined;
    const puzzles = g.puzzlesAt(l.id);
    const comms = g.state.commissions.filter((c) => c.location === l.id);
    const duels = g.duelsAt(l.id).filter((d) => g.duelAvailable(d.id) || (g.state.duelsWon[d.id] ?? 0) > 0);
    return h(
      'div',
      null,
      screenHeader(l.name),
      h(
        'div',
        { class: 'grid-2' },
        h(
          'div',
          null,
          section(
            t('Le lieu'),
            h('p', null, l.description),
            npc ? h('p', { class: 'npc' }, h('strong', { class: 'who', style: `--who:${npc.color}` }, npc.name), ` — ${npc.title}`) : null,
            h(
              'div',
              { class: 'row' },
              h(
                'button',
                { class: 'btn', type: 'button', disabled: !g.canGather(l.id), onclick: () => g.gather(l.id) },
                g.canGather(l.id)
                  ? t('Récolter : {list}', { list: Object.entries(l.gather).map(([m, n]) => `${n} ${materialById.get(m)?.name}`).join(', ') })
                  : t('Déjà récolté aujourd’hui'),
              ),
            ),
          ),
          comms.length ? section(t('Commissions ici'), h('div', { class: 'cards' }, ...comms.map((c) => commissionCard(app, c)))) : null,
          remixSection(app, l.id),
          duels.length ? section(t('Duels de sceaux'), h('div', { class: 'cards' }, ...duels.map((d) => duelCard(app, d)))) : null,
        ),
        section(
          t('Énigmes'),
          puzzles.length
            ? h(
                'div',
                { class: 'cards' },
                ...puzzles.map((p) => {
                  const avail = g.puzzleAvailable(p);
                  const stars = g.state.puzzlesDone[p.id] ?? 0;
                  return h(
                    'article',
                    { class: `card puzzle-card${avail ? '' : ' locked'}` },
                    h('header', null, h('strong', null, p.title), h('span', { class: 'stars small' }, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '')),
                    h('p', { class: 'small' }, avail ? app.fill(p.intro).slice(0, 180) + (p.intro.length > 180 ? '…' : '') : t('Il te manque encore des glyphes pour comprendre ce qui se passe ici.')),
                    avail ? h('p', { class: 'small reward' }, stars ? t('Déjà résolue — tente une solution plus élégante.') : `${t('Récompense : ')}${describeReward(p.rewards)}`) : null,
                    avail ? h('a', { class: 'btn small primary', href: `#/enigme/${p.id}` }, stars ? t('Rejouer') : t('Examiner')) : null,
                  );
                }),
              )
            : h('p', { class: 'muted' }, t('Aucune énigme ici pour l’instant.')),
        ),
      ),
    );
  },
};


/** Nouvelle partie + : deux énigmes remixées par lieu, différentes à chaque cycle. */
function remixSection(app: App, location: string) {
  const g = app.game;
  const cycle = g.state.cycle ?? 1;
  if (cycle < 2 || !g.puzzlesAt(location).length) return null;
  const tier = g.dailyTier();
  if (!tier) return section(t('Énigmes remixées'), h('p', { class: 'muted small' }, t('Réapprends les glyphes du palier Apprenti·e pour débloquer les variations de ce cycle.')));
  const cards = Array.from({ length: REMIX_PER_LOCATION }, (_, i) => remixPuzzle(cycle, location, i + 1, tier)).filter((p): p is NonNullable<typeof p> => !!p);
  return section(
    t('Énigmes remixées — cycle {n}', { n: cycle }),
    h(
      'div',
      { class: 'cards' },
      ...cards.map((p) => {
        const stars = g.state.remixDone?.[p.id] ?? 0;
        return h(
          'article',
          { class: 'card puzzle-card' },
          h('header', null, h('strong', null, p.title), h('span', { class: 'stars small' }, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '')),
          h('p', { class: 'small' }, p.goals.map((goal) => goal.text).join(' · ')),
          h('a', { class: 'btn small primary', href: `#/enigme/${p.id}` }, stars ? t('Rejouer') : t('Examiner')),
        );
      }),
    ),
  );
}
