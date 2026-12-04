// Écrans : accueil (liste des cours), cours (démonstration), exercice, laboratoire.

import { COURSES, LAB, type Course, type Exercise } from '../game/content';
import { Run } from '../game/run';
import { h, toast } from './dom';
import { SandboxView } from './sandbox';
import { spellPanel } from './spellPanel';
import { learn, progress, save } from './store';
import { checkSpellName } from '../lang/spell';
import { normalize } from '../lang/lexicon';
import { incantationChips, wordChip } from './wordTip';

export function courseDone(c: Course): boolean {
  return c.exercises.every((e) => progress.done[e.id]);
}
export function courseUnlocked(i: number): boolean {
  return i === 0 || courseDone(COURSES[i - 1]!);
}

// --- Accueil -----------------------------------------------------------------

export function homeScreen(): HTMLElement {
  const list = h('div', { class: 'courses' });
  COURSES.forEach((c, i) => {
    const open = courseUnlocked(i);
    const done = c.exercises.filter((e) => progress.done[e.id]).length;
    const stars = c.exercises.filter((e) => progress.done[e.id]?.star).length;
    list.append(
      h(
        'a',
        { class: `course-card ${open ? '' : 'locked'}`, href: open ? `#/cours/${c.id}` : undefined },
        h('div', { class: 'cc-title' }, h('strong', { text: c.title }), h('span', { text: c.subtitle })),
        h('div', { class: 'cc-meta', text: open ? `${done}/${c.exercises.length} exercices · ${'★'.repeat(stars)}${'☆'.repeat(c.exercises.length - stars)}` : '🔒 Termine le cours précédent' }),
      ),
    );
  });
  return h(
    'div',
    { class: 'home' },
    h('h2', { text: "L'Académie" }),
    h('p', {
      class: 'lede',
      text: "Ici, personne ne te dira ce que veulent dire les mots. Écoute les professeurs, regarde ce que font leurs sorts, puis essaie toi-même. Note tes hypothèses dans le grimoire. Et n'aie pas peur de rater : un sort raté en dit souvent long.",
    }),
    list,
    h('p', { class: 'muted small', text: 'Astuce : les mots ne s’arrêtent pas à ceux qu’on t’enseigne…' }),
  );
}

// --- Cours : démonstration du professeur ----------------------------------------

export function courseScreen(course: Course): HTMLElement {
  const caption = h('div', { class: 'caption' });
  const run0 = new Run(course.demo.scene);
  const view = new SandboxView(run0, { actor: 'professeur', interactive: false });
  const replay = h('button', { class: 'secondary', text: '↻ Revoir la démonstration' });
  const exList = h('div', { class: 'ex-list' });

  let stepIdx = 0;
  let wait = 40;
  let phase: 'say' | 'cast' | 'wait' | 'end' = 'say';
  const play = () => {
    view.setRun(new Run(course.demo.scene));
    stepIdx = 0;
    wait = 40;
    phase = 'say';
    caption.replaceChildren(h('em', { text: course.intro }));
  };
  view.onStep = () => {
    if (phase === 'end') return;
    if (--wait > 0) return;
    const step = course.demo.steps[stepIdx];
    if (!step) {
      phase = 'end';
      finish();
      return;
    }
    if (phase === 'say') {
      caption.replaceChildren(h('span', { class: 'prof', text: 'Professeur : ' }), `« ${step.say ?? '…'} »`);
      view.target = step.target;
      phase = 'cast';
      wait = 75;
    } else if (phase === 'cast') {
      caption.append(h('div', { class: 'demo-words' }, incantationChips(step.words, 'dw')));
      const rec = view.run.cast(step.words, step.target);
      view.flash(rec.result);
      for (const n of rec.result.notes) caption.append(h('div', { class: 'j-note', text: n }));
      phase = 'say';
      wait = step.wait ?? 90;
      stepIdx++;
    }
  };
  const finish = () => {
    const fresh = course.teaches.filter((w) => learn(w, 'cours'));
    if (!progress.demosSeen.includes(course.id)) {
      progress.demosSeen.push(course.id);
      save();
    }
    caption.replaceChildren(
      h('span', { class: 'prof', text: 'Professeur : ' }),
      course.demo.steps.length ? '« À toi, maintenant. »' : `« ${course.intro} »`,
      ...(course.teaches.length
        ? [h('div', { class: 'learned' }, 'Mots entendus : ', ...course.teaches.map((w) => wordChip(w)))]
        : []),
    );
    if (fresh.length) toast(`${fresh.length} mots ajoutés à ton grimoire`, 'gold');
    renderExercises();
  };
  replay.addEventListener('click', play);

  const renderExercises = () => {
    exList.replaceChildren();
    if (!progress.demosSeen.includes(course.id)) {
      exList.append(h('p', { class: 'muted', text: 'Les exercices apparaîtront à la fin de la démonstration.' }));
      return;
    }
    course.exercises.forEach((e, i) => {
      const d = progress.done[e.id];
      exList.append(
        h(
          'a',
          { class: `ex-card ${d ? 'done' : ''}`, href: `#/ex/${e.id}` },
          h('span', { class: 'ex-num', text: String(i + 1) }),
          h('span', { class: 'ex-title' }, h('strong', { text: e.title }), h('small', { text: e.brief })),
          h('span', { class: 'ex-state', text: d ? (d.star ? '★' : '✓') : '' }),
        ),
      );
    });
  };

  play();
  renderExercises();
  view.start();
  return h(
    'div',
    { class: 'course' },
    h('a', { class: 'back', href: '#/', text: '← Académie' }),
    h('h2', {}, `${course.title} — `, h('span', { class: 'sub', text: course.subtitle })),
    view.el,
    caption,
    h('div', { class: 'row' }, replay),
    h('h3', { text: 'Exercices' }),
    exList,
  );
}

// --- Exercice ------------------------------------------------------------------

export function exerciseScreen(course: Course, ex: Exercise, index: number): HTMLElement {
  let run = new Run(ex.scene, ex);
  const view = new SandboxView(run, { actor: 'eleve', interactive: true, zones: ex.zones });
  const status = h('div', { class: 'status' });
  const banner = h('div', { class: 'banner hidden' });
  const panel = spellPanel(
    (text) => {
      if (run.verdict !== null) return null;
      const rec = run.cast(text, view.target, progress.spells);
      view.flash(rec.result);
      return rec;
    },
    { sealed: ex.forbidden },
  );

  let shown = false;
  const restart = () => {
    run = new Run(ex.scene, ex);
    view.setRun(run);
    shown = false;
    banner.className = 'banner hidden';
    panel.setEnabled(true);
  };
  view.onStep = () => {
    status.textContent = ex.status?.(run.world, run.state) ?? '';
    if (run.verdict === null || shown) return;
    shown = true;
    panel.setEnabled(false);
    if (run.verdict === 'win') onWin();
    else onFail();
  };

  const onWin = () => {
    const star = run.syllables <= ex.par;
    const prev = progress.done[ex.id];
    const wasDone = courseDone(course);
    progress.done[ex.id] = {
      star: star || !!prev?.star,
      syllables: prev ? Math.min(prev.syllables, run.syllables) : run.syllables,
    };
    save();
    const next = course.exercises[index + 1];
    banner.className = 'banner win';
    banner.replaceChildren(
      h('strong', { text: 'Réussi !' }),
      h('span', { text: star ? ` ★ Élégant : ${run.syllables} syllabes (objectif ${ex.par})` : ` ${run.syllables} syllabes — l'élégance demande ${ex.par} syllabes au plus.` }),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'secondary', text: 'Refaire', onclick: restart }),
        next ? h('a', { class: 'button', href: `#/ex/${next.id}`, text: 'Exercice suivant →' }) : h('a', { class: 'button', href: `#/cours/${course.id}`, text: 'Retour au cours' }),
      ),
    );
    if (!wasDone && courseDone(course) && course.reward && !progress.rewards.includes(course.id)) {
      progress.rewards.push(course.id);
      learn(course.reward.word, 'parchemin');
      save();
      panel.refreshTiles();
      showParchment(course.reward.text, course.reward.icon);
    }
  };
  const onFail = () => {
    banner.className = 'banner fail';
    banner.replaceChildren(
      h('strong', { text: 'Raté.' }),
      h('span', { text: ' ' + (ex.failText ?? '') }),
      h('div', { class: 'row' }, h('button', { text: 'Recommencer', onclick: restart })),
    );
  };

  const sealedNote = ex.forbidden?.length
    ? h('p', { class: 'sealed-note' }, 'Mots scellés : ', ...ex.forbidden.map((w) => wordChip(w, 'w sealed')))
    : null;
  const hint = ex.hint
    ? h('details', { class: 'hint' }, h('summary', { text: 'Un indice ?' }), h('p', { text: ex.hint }))
    : null;

  view.start();
  return h(
    'div',
    { class: 'exercise' },
    h('a', { class: 'back', href: `#/cours/${course.id}`, text: `← ${course.title} — ${course.subtitle}` }),
    h('h2', { text: ex.title }),
    h('p', { class: 'brief', text: ex.brief }),
    sealedNote,
    hint,
    h('div', { class: 'stage' }, view.el, status, banner),
    h('div', { class: 'row' }, h('button', { class: 'secondary', text: '↻ Recommencer', onclick: restart }), h('span', { class: 'muted small', text: `Élégance : ${ex.par} syllabes au plus` })),
    panel.el,
  );
}

function showParchment(text: string, icon: string): void {
  const dlg = h(
    'div',
    { class: 'modal' },
    h('div', { class: 'parchment' }, h('h3', { text: 'Un parchemin' }), h('p', { text: text }), h('div', { class: 'sprout', text: icon }), h('button', { text: 'Le ranger dans le grimoire', onclick: () => dlg.remove() })),
  );
  document.body.append(dlg);
}

// --- Laboratoire -----------------------------------------------------------------

export function labScreen(shared?: { name: string; incantation: string }): HTMLElement {
  let run = new Run(LAB, undefined, Date.now() & 0xffff);
  const view = new SandboxView(run, { actor: 'eleve', interactive: true });
  const panel = spellPanel((text) => {
    const rec = run.cast(text, view.target, progress.spells);
    view.flash(rec.result);
    return rec;
  });
  const sharedBox = shared ? sharedSpellBox(shared, panel) : null;
  const reset = () => {
    run = new Run(LAB, undefined, Date.now() & 0xffff);
    view.setRun(run);
  };
  view.start();
  return h(
    'div',
    { class: 'lab' },
    h('h2', { text: 'Laboratoire' }),
    h('p', { class: 'lede', text: 'Un bac à sable pour tester tes hypothèses. Rien à réussir ici : essaie, observe, note. Quand un sort te plaît, donne-lui un nom.' }),
    sharedBox,
    view.el,
    h('div', { class: 'row' }, h('button', { class: 'secondary', text: '↻ Remettre en ordre', onclick: reset })),
    panel.el,
  );
}

/** Encart d'un sort reçu par lien : on peut l'essayer et l'adopter. */
function sharedSpellBox(shared: { name: string; incantation: string }, panel: { setText(t: string): void; refreshTiles(): void }): HTMLElement {
  const name = normalize(shared.name);
  panel.setText(shared.incantation);
  const already = progress.spells[name] === shared.incantation;
  const error = already ? null : checkSpellName(name, progress.spells);
  const box = h(
    'div',
    { class: 'shared' },
    h('div', {}, 'Sort partagé : ', h('strong', { text: `✦ ${name}` }), ' = ', incantationChips(shared.incantation)),
    h('div', { class: 'muted small', text: 'Il est prêt à être lancé ci-dessous : vise, puis Entrée.' }),
  );
  if (already) box.append(h('div', { class: 'muted small', text: 'Il est déjà dans ton grimoire.' }));
  else if (error) box.append(h('div', { class: 'muted small', text: `Impossible de l’adopter sous ce nom : ${error}` }));
  else
    box.append(
      h('button', {
        class: 'secondary',
        text: 'L’ajouter à mes sorts',
        onclick: (e: MouseEvent) => {
          progress.spells[name] = shared.incantation;
          save();
          panel.refreshTiles();
          toast(`« ${name} » rejoint ton grimoire`, 'gold');
          (e.currentTarget as HTMLElement).remove();
        },
      }),
    );
  return box;
}
