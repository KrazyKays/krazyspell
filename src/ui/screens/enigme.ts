import type { App, Screen } from '../app';
import type { PuzzleDef } from '../../core/types';
import { h, clear, rich } from '../dom';
import { describeReward, screenHeader, section } from '../common';
import { SealEditor } from '../sealEditor';
import { outOfReach, sceneView } from '../sceneView';
import { castInScene, recallMemory, passTime, type CastOutcome, createScene, goalMet, needsTarget, puzzleSolved, starsFor, type SceneState } from '../../core/world';
import { resolvePuzzle, backLink } from '../puzzleSource';
import { locationById } from '../../data/world';
import { ELEMENTS } from '../../data/elements';
import { t } from '../../i18n';

interface Run {
  scene: SceneState;
  failed: number;
  log: string[];
  target?: string;
  solved: boolean;
}
const runs = new Map<string, Run>();

function freshRun(p: PuzzleDef): Run {
  return { scene: createScene(p), failed: 0, log: [], solved: false };
}

export const enigmeScreen: Screen = {
  render(app: App, id?: string) {
    const g = app.game;
    const src = resolvePuzzle(app, id);
    if (!src) return h('div', { class: 'panel' }, t('Énigme introuvable. '), h('a', { href: '#/carte' }, t('Retour à la carte')));
    const p = src.puzzle;
    const back = backLink(src);
    if (src.kind === 'officielle' && !g.puzzleAvailable(p))
      return h('div', { class: 'panel' }, t('Tu ne connais pas encore les glyphes nécessaires à cette énigme. '), h('a', { href: `#/lieu/${p.location}` }, t('Retour')));
    let run = runs.get(p.id) ?? freshRun(p);
    runs.set(p.id, run);

    const goalsHost = h('ul', { class: 'goals' });
    const inkHost = h('div', { class: 'ink-budget' });
    const sceneHost = h('div', null);
    const logHost = h('ol', { class: 'trail', 'aria-live': 'polite' });
    let editor: SealEditor;

    const renderState = () => {
      clear(goalsHost);
      for (const goal of p.goals) {
        const ok = goalMet(run.scene, goal);
        goalsHost.append(h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'check', 'aria-hidden': 'true' }, ok ? '✔' : '○'), goal.text));
      }
      clear(inkHost);
      const pct = (run.scene.inkLeft / p.inkBudget) * 100;
      inkHost.append(
        h('div', { class: 'small' }, t('Encre allouée à l’énigme : {left} / {budget} · élégance : {par} ou moins · dépensée : {spent}', { left: run.scene.inkLeft, budget: p.inkBudget, par: p.parInk, spent: run.scene.inkSpent })),
        h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: `width:${pct}%` }), h('div', { class: 'bar-mark', style: `left:${(p.parInk / p.inkBudget) * 100}%` })),
      );
      clear(sceneHost);
      sceneHost.append(
        sceneView({
          scene: run.scene,
          selected: run.target,
          effect: editor?.effect(),
          onSelect: (eid) => {
            run.target = run.target === eid ? undefined : eid;
            renderState();
          },
          highlight: new Set(p.goals.flatMap((x) => x.hasTags ?? [])),
        }),
      );
      clear(logHost);
      for (const l of run.log.slice(0, 14)) logHost.append(h('li', null, l));
      renderTime();
    };

    const settle = (out: CastOutcome) => {
    editor.showResult(out.lines, out.ok);
    run.log.unshift(...[...out.lines].reverse());
    for (const d of out.discoveries) g.discover(d);
    if (puzzleSolved(run.scene, p)) {
      run.solved = true;
      const stars = starsFor(run.scene, p, run.failed);
      const first =
        src.kind === 'officielle' ? !(g.state.puzzlesDone[p.id] > 0) : src.kind === 'jour' ? !g.state.dailyRecords[src.date!] : src.kind === 'remix' ? !g.state.remixDone?.[p.id] : false;
      if (src.kind === 'officielle') g.completePuzzle(p.id, stars);
      else if (src.kind === 'remix') g.completeRemix(p.id, stars, p.rewards);
      else if (src.kind === 'jour')
        g.completeDaily(src.date!, { tier: src.tier!, ink: run.scene.inkSpent, casts: run.scene.casts, stars, par: p.parInk });
      app.modal(
        t('Énigme résolue : {title}', { title: p.title }),
        h(
          'div',
          null,
          h('p', { class: 'stars', 'aria-label': t('{n} étoiles sur 3', { n: stars }) }, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
          h('p', null, rich(app.fill(p.conclusion))),
          h('ul', { class: 'small muted' },
            h('li', null, t('★ Résoudre l’énigme')),
            h('li', null, `${t('★ Sans sceau rompu ni Interdit')} ${run.failed === 0 && !run.scene.transgression ? '✔' : '✘'}`),
            h('li', null, `${t('★ Encre dépensée ≤ {par} ({spent})', { par: p.parInk, spent: run.scene.inkSpent })} ${run.scene.inkSpent <= p.parInk ? '✔' : '✘'}`),
          ),
          first ? h('p', { class: 'reward' }, t('Récompense : '), describeReward(p.rewards)) : null,
        ),
        [
          { label: t('Rejouer'), onClick: () => { runs.set(p.id, freshRun(p)); app.renderScreen(); } },
          { label: back.label, primary: true, onClick: () => { location.hash = back.href; } },
        ],
      );
    }
    renderState();
    };

    /** Actions sans encre : rappel de la Mémoire, passage du Temps. */
    const timeHost = h('div', { class: 'row time-actions' });
    const renderTime = () => {
      clear(timeHost);
      const sc = run.scene;
      if (sc.memory)
        timeHost.append(
          h('button', { class: 'btn small', type: 'button', onclick: () => {
            const out = recallMemory(sc, run.target, p.rules);
            if (!out.ok) { app.toast('erreur', out.lines.join(' ')); return; }
            settle(out);
          } }, t('❖ Rappeler la mémoire ({elements}) — sans encre', { elements: sc.memory.elements.map((e) => ELEMENTS[e].name).join('+') })),
        );
      if (sc.pending.length)
        timeHost.append(
          h('button', { class: 'btn small', type: 'button', onclick: () => settle(passTime(sc, p.rules)) }, sc.pending.length > 1 ? t('⧗ Laisser passer le temps ({n} effets en attente)', { n: sc.pending.length }) : t('⧗ Laisser passer le temps ({n} effet en attente)', { n: sc.pending.length })),
        );
    };

    editor = new SealEditor({
      app,
      castLabel: t('Lancer'),
      blocker: (eff) =>
        run.solved
          ? t('Énigme résolue.')
          : eff.inkCost > run.scene.inkLeft
            ? t('L’encre allouée à l’énigme ne suffit plus ({n} restante) : recommence ou économise.', { n: run.scene.inkLeft })
            : null,
      onCast: (draft, effect) => {
        if (run.solved) return;
        if (effect.status !== 'echec' && needsTarget(effect) && !run.target) {
          app.toast('erreur', t('Choisis une cible dans la scène.'));
          return;
        }
        const far = outOfReach(run.scene, effect, run.target);
        if (far) {
          app.toast('erreur', far);
          return;
        }
        if (effect.inkCost > run.scene.inkLeft) {
          app.toast('erreur', t('L’encre allouée à cette énigme ne suffit pas ({n} restante). Recommence ou économise.', { n: run.scene.inkLeft }));
          return;
        }
        const res = g.cast(draft);
        if (res.error) {
          app.toast('erreur', res.error);
          return;
        }
        const out = castInScene(run.scene, res.effect, run.target, p.rules);
        if (!out.ok || res.effect.status === 'echec') run.failed += 1;
        settle(out);
        renderState();
      },
    });
    for (const ev of ['click', 'change', 'drop']) editor.el.addEventListener(ev, () => setTimeout(renderState, 0));
    renderState();

    const loc = src.kind === 'officielle' ? locationById.get(p.location) : undefined;
    const best = src.kind === 'officielle' ? g.state.puzzlesDone[p.id] ?? 0 : src.kind === 'jour' ? g.state.dailyRecords[src.date!]?.stars ?? 0 : 0;
    return h(
      'div',
      { class: 'puzzle-screen' },
      screenHeader(p.title, `${loc?.name ?? { officielle: '', jour: t('Défi du jour — commun à tous les joueurs de ton palier'), aleatoire: t('Énigme générée — entraînement'), perso: t('Énigme faite main'), remix: t('Énigme remixée — Nouvelle partie +') }[src.kind]}${best ? t(' — meilleur résultat : {stars}', { stars: '★'.repeat(best) }) : ''}`),
      h(
        'div',
        { class: 'grid-2 puzzle-top' },
        section(t('La situation'), h('p', null, rich(app.fill(p.intro))), h('h3', null, t('Objectifs')), goalsHost, inkHost),
        section(t('La scène'), sceneHost, timeHost),
      ),
      editor.el,
      section(
        t('Déroulé'),
        logHost,
        h(
          'div',
          { class: 'row' },
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { runs.set(p.id, freshRun(p)); app.renderScreen(); } }, t('Recommencer l’énigme')),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => app.modal(t('Un indice'), h('p', null, rich(p.hint))) }, t('Demander un indice')),
          h('a', { class: 'btn ghost', href: back.href }, t('Quitter')),
        ),
        h('p', { class: 'muted small' }, t('Les lancers puisent dans ta réserve d’encre ; l’énigme limite en plus ce que tu peux y consacrer.')),
      ),
    );
  },
};
