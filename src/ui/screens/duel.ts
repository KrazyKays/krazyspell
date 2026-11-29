import type { App, Screen } from '../app';
import type { DuelDef } from '../../core/types';
import { h, clear, rich, put } from '../dom';
import { clientName, describeReward, screenHeader, section } from '../common';
import { SealEditor } from '../sealEditor';
import { sealPreview } from '../sealPreview';
import { DUELS } from '../../data/duels';
import { ELEMENTS } from '../../data/elements';
import { locationById } from '../../data/world';
import { startDuel, threatsNow, currentSeal, playRound, maxRounds, type DuelState, type Threat } from '../../core/duel';
import { formName, vectorName, readSeal } from '../../core/spell';
import { t } from '../../i18n';

const runs = new Map<string, DuelState>();

function threatCard(th: Threat) {
  const e = th.effect;
  return h(
    'article',
    { class: `threat${th.late ? ' late' : ''}` },
    sealPreview(th.draft, 190, th.hidden ? t('Sceau adverse (lecture voilée)') : t('Sceau adverse : {element}', { element: ELEMENTS[e.elements[0]]?.name ?? '' })),
    th.hidden
      ? h('p', { class: 'small veiled-reading' }, t('🜄 Lecture voilée : lis le dessin toi-même — quel cœur, quelle forme, quels modulateurs ?'))
      : h(
          'dl',
          { class: 'stats small' },
          h('dt', null, t('Élément')),
          h('dd', null, e.elements.map((x) => ELEMENTS[x].name).join(' + ')),
          h('dt', null, t('Forme')),
          h('dd', null, formName(e.form)),
          h('dt', null, t('Vecteurs')),
          h('dd', null, e.vectors.length ? e.vectors.map(vectorName).join(', ') : '—'),
          h('dt', null, t('Puissance')),
          h('dd', null, String(e.power)),
        ),
    th.late ? h('p', { class: 'small tag-late' }, t('⧗ Arrive maintenant (différé à la passe précédente)')) : null,
  );
}

export const duelScreen: Screen = {
  render(app: App, id?: string) {
    const g = app.game;
    const def = DUELS.find((d) => d.id === id);
    if (!def) return h('div', { class: 'panel' }, t('Duel introuvable. '), h('a', { href: '#/carte' }, t('Retour à la carte')));
    if (!g.duelAvailable(def.id))
      return h('div', { class: 'panel' }, t('Tu n’es pas encore prêt·e pour ce duel. '), h('a', { href: `#/lieu/${def.location}` }, t('Retour')));
    let st = runs.get(def.id) ?? startDuel(def);
    runs.set(def.id, st);

    const oppHost = h('div', { class: 'duel-opponent' });
    const meHost = h('div', { class: 'duel-me' });
    const logHost = h('ol', { class: 'trail', 'aria-live': 'polite' });

    const pips = (n: number, max: number, cls: string) =>
      h('span', { class: `pips ${cls}`, 'aria-label': t('{n} sur {max}', { n, max }) }, ...Array.from({ length: max }, (_, i) => h('span', { class: i < n ? 'pip on' : 'pip' })));

    const renderState = () => {
      clear(oppHost);
      clear(meHost);
      clear(logHost);
      const cur = currentSeal(st, def);
      const threats = threatsNow(st, def);
      put(
        oppHost,
        h('h3', null, clientName(def.opponent)),
        h('p', { class: 'small' }, t('Résolution : '), pips(st.resolution, def.resolution, 'res')),
        st.outcome ? null : h('blockquote', { class: 'duel-line' }, rich(app.fill(cur.line))),
        st.outcome
          ? h('p', { class: 'muted' }, st.outcome === 'victoire' ? t('Désarmé·e.') : t('Le duel est terminé.'))
          : threats.length
            ? h('div', { class: 'threats' }, ...threats.map(threatCard))
            : h('p', { class: 'muted small' }, t('Rien ne t’atteindra à cette passe.')),
        !st.outcome && cur.effect.delayed
          ? h('p', { class: 'small tag-late' }, t('⧗ Son nouveau sceau porte le Temps : il ne s’abattra qu’à la passe suivante.'), h('br'), sealPreview(cur.draft, 120, t('Sceau différé')))
          : null,
      );
      put(
        meHost,
        h('h3', null, t('Toi')),
        h('p', { class: 'small' }, t('Concentration : {n} / {max}', { n: st.concentration, max: def.concentration })),
        h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: `width:${(st.concentration / def.concentration) * 100}%` })),
        h('p', { class: 'small muted' }, t('Passe {n} / {max}', { n: st.round + 1, max: maxRounds(def) })),
        st.guard ? h('p', { class: 'small' }, t('⧗ En garde : {element} (puissance {n}).', { element: ELEMENTS[st.guard.elements[0]].name, n: st.guard.power })) : null,
        st.memory && !st.outcome
          ? h('button', { class: 'btn small', type: 'button', onclick: () => respond(readSeal(st.memory!, g.readContext(false, st.memory!.ink)), null, true) }, t('❖ Rappeler le contre mémorisé (sans encre)'))
          : null,
        !st.outcome ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => respond(null, null, false) }, t('Laisser passer')) : null,
        h('button', { class: 'btn ghost small', type: 'button', onclick: () => { runs.set(def.id, startDuel(def)); app.renderScreen(); } }, t('Recommencer le duel')),
      );
      for (const l of st.log.slice(0, 12)) logHost.append(h('li', null, l));
    };

    const finish = () => {
      if (st.outcome === 'victoire') {
        const first = !g.state.duelsWon[def.id];
        g.winDuel(def.id);
        app.modal(
          t('Victoire : {title}', { title: def.title }),
          h('div', null, h('p', null, rich(app.fill(def.outro))), first ? h('p', { class: 'reward' }, t('Récompense : '), describeReward(def.rewards)) : null),
          [
            { label: t('Rejouer'), onClick: () => { runs.set(def.id, startDuel(def)); app.renderScreen(); } },
            { label: t('Retour au lieu'), primary: true, onClick: () => app.go('lieu', def.location) },
          ],
        );
      } else if (st.outcome === 'defaite') {
        app.modal(t('Tu cèdes…'), h('p', null, rich(app.fill(def.defeat))), [
          { label: t('Plus tard'), onClick: () => app.go('lieu', def.location) },
          { label: t('Réessayer'), primary: true, onClick: () => { runs.set(def.id, startDuel(def)); app.renderScreen(); } },
        ]);
      }
    };

    const respond = (eff: ReturnType<typeof readSeal> | null, draft: import('../../core/types').SealDraft | null, recalled: boolean) => {
      if (st.outcome) return;
      if (recalled) st.memory = null;
      const res = playRound(st, def, eff, draft);
      editor.showResult(res.map((r) => r.text), res.every((r) => r.concentrationLoss === 0));
      renderState();
      if (st.outcome) setTimeout(finish, 500);
    };

    const editor: SealEditor = new SealEditor({
      app,
      castLabel: t('Contrer'),
      blocker: () => (st.outcome ? t('Le duel est terminé.') : null),
      onCast: (draft) => {
        const res = g.cast(draft);
        if (res.error) {
          app.toast('erreur', res.error);
          return;
        }
        respond(res.effect, draft, false);
      },
    });
    renderState();

    const loc = locationById.get(def.location);
    return h(
      'div',
      { class: 'duel-screen' },
      screenHeader(def.title, `${loc?.name ?? ''} — ${def.friendly ? t('duel de sceaux (amical)') : t('duel de sceaux')}`),
      section(
        t('Le défi'),
        h('p', null, rich(app.fill(def.intro))),
        h(
          'details',
          { class: 'small' },
          h('summary', null, t('Rappel des règles du duel')),
          h(
            'ul',
            null,
            h('li', null, rich(t('**Contre** : un élément qui dissipe le sien (eau contre feu, vent contre brume, lumière contre ombre, silence contre son…), à puissance égale ou supérieure. Stabilité ≥ 90 : **contre parfait** (double).'))),
            h('li', null, rich(t('**Renvoi** : Miroir et même élément que lui, puissance ≥ : double effet.'))),
            h('li', null, rich(t('**Parade** : un Rempart assez puissant arrête tout… sauf une Spirale.'))),
            h('li', null, rich(t('**Leurre** : un sceau voilé (Voile) et stable détourne un sceau, une seule fois par duel.'))),
            h('li', null, rich(t('Une **Sphère** répond à toutes les menaces d’une passe. Un contre portant le **Temps** reste en garde une passe ; portant la **Mémoire**, il peut être rappelé sans encre.'))),
            h('li', null, rich(t('Bon élément mais trop faible : tu encaisses la moitié. Sinon, tu perds autant de Concentration que la puissance adverse.'))),
          ),
        ),
      ),
      h('div', { class: 'grid-2 duel-board' }, section(t('Ton adversaire'), oppHost), section(t('Ta garde'), meHost)),
      editor.el,
      section(t('Déroulé du duel'), logHost),
    );
  },
};

export function duelCard(app: App, d: DuelDef) {
  const g = app.game;
  const avail = g.duelAvailable(d.id);
  const wins = g.state.duelsWon[d.id] ?? 0;
  return h(
    'article',
    { class: `card duel-card${avail ? '' : ' locked'}` },
    h('header', null, h('strong', null, `⚔ ${d.title}`), h('span', { class: 'tag' }, wins ? t('Gagné ×{n}', { n: wins }) : d.friendly ? t('Amical') : t('Duel'))),
    h('p', { class: 'small' }, avail ? t('Contre {name}.', { name: clientName(d.opponent) }) : t('Il te manque encore des glyphes pour tenir ce duel.')),
    avail && !wins ? h('p', { class: 'small reward' }, `${t('Récompense : ')}${describeReward(d.rewards)}`) : null,
    avail ? h('a', { class: 'btn small primary', href: `#/duel/${d.id}` }, wins ? t('Rejouer') : t('Relever le duel')) : null,
  );
}
