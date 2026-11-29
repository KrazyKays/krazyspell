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
    if (!src) return h('div', { class: 'panel' }, 'Énigme introuvable. ', h('a', { href: '#/carte' }, 'Retour à la carte'));
    const p = src.puzzle;
    const back = backLink(src);
    if (src.kind === 'officielle' && !g.puzzleAvailable(p))
      return h('div', { class: 'panel' }, 'Tu ne connais pas encore les glyphes nécessaires à cette énigme. ', h('a', { href: `#/lieu/${p.location}` }, 'Retour'));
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
        h('div', { class: 'small' }, `Encre allouée à l’énigme : ${run.scene.inkLeft} / ${p.inkBudget} · élégance : ${p.parInk} ou moins · dépensée : ${run.scene.inkSpent}`),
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
        src.kind === 'officielle' ? !(g.state.puzzlesDone[p.id] > 0) : src.kind === 'jour' ? !g.state.dailyRecords[src.date!] : false;
      if (src.kind === 'officielle') g.completePuzzle(p.id, stars);
      else if (src.kind === 'jour')
        g.completeDaily(src.date!, { tier: src.tier!, ink: run.scene.inkSpent, casts: run.scene.casts, stars, par: p.parInk });
      app.modal(
        `Énigme résolue : ${p.title}`,
        h(
          'div',
          null,
          h('p', { class: 'stars', 'aria-label': `${stars} étoiles sur 3` }, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
          h('p', null, rich(app.fill(p.conclusion))),
          h('ul', { class: 'small muted' },
            h('li', null, '★ Résoudre l’énigme'),
            h('li', null, `★ Sans sceau rompu ni Interdit ${run.failed === 0 && !run.scene.transgression ? '✔' : '✘'}`),
            h('li', null, `★ Encre dépensée ≤ ${p.parInk} (${run.scene.inkSpent}) ${run.scene.inkSpent <= p.parInk ? '✔' : '✘'}`),
          ),
          first ? h('p', { class: 'reward' }, 'Récompense : ', describeReward(p.rewards)) : null,
        ),
        [
          { label: 'Rejouer', onClick: () => { runs.set(p.id, freshRun(p)); app.renderScreen(); } },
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
          } }, `❖ Rappeler la mémoire (${sc.memory.elements.map((e) => ELEMENTS[e].name).join('+')}) — sans encre`),
        );
      if (sc.pending.length)
        timeHost.append(
          h('button', { class: 'btn small', type: 'button', onclick: () => settle(passTime(sc, p.rules)) }, `⧗ Laisser passer le temps (${sc.pending.length} effet${sc.pending.length > 1 ? 's' : ''} en attente)`),
        );
    };

    editor = new SealEditor({
      app,
      castLabel: 'Lancer',
      blocker: (eff) =>
        run.solved
          ? 'Énigme résolue.'
          : eff.inkCost > run.scene.inkLeft
            ? `L’encre allouée à l’énigme ne suffit plus (${run.scene.inkLeft} restante) : recommence ou économise.`
            : null,
      onCast: (draft, effect) => {
        if (run.solved) return;
        if (effect.status !== 'echec' && needsTarget(effect) && !run.target) {
          app.toast('erreur', 'Choisis une cible dans la scène.');
          return;
        }
        const far = outOfReach(run.scene, effect, run.target);
        if (far) {
          app.toast('erreur', far);
          return;
        }
        if (effect.inkCost > run.scene.inkLeft) {
          app.toast('erreur', `L’encre allouée à cette énigme ne suffit pas (${run.scene.inkLeft} restante). Recommence ou économise.`);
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
      screenHeader(p.title, `${loc?.name ?? { officielle: '', jour: 'Défi du jour — commun à tous les joueurs de ton palier', aleatoire: 'Énigme générée — entraînement', perso: 'Énigme faite main' }[src.kind]}${best ? ` — meilleur résultat : ${'★'.repeat(best)}` : ''}`),
      h(
        'div',
        { class: 'grid-2 puzzle-top' },
        section('La situation', h('p', null, rich(app.fill(p.intro))), h('h3', null, 'Objectifs'), goalsHost, inkHost),
        section('La scène', sceneHost, timeHost),
      ),
      editor.el,
      section(
        'Déroulé',
        logHost,
        h(
          'div',
          { class: 'row' },
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { runs.set(p.id, freshRun(p)); app.renderScreen(); } }, 'Recommencer l’énigme'),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => app.modal('Un indice', h('p', null, rich(p.hint))) }, 'Demander un indice'),
          h('a', { class: 'btn ghost', href: back.href }, 'Quitter'),
        ),
        h('p', { class: 'muted small' }, 'Les lancers puisent dans ta réserve d’encre ; l’énigme limite en plus ce que tu peux y consacrer.'),
      ),
    );
  },
};
