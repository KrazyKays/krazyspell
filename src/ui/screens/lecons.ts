import type { App, Screen } from '../app';
import type { LessonDef } from '../../core/types';
import { h, clear, rich, put } from '../dom';
import { describeReward, screenHeader, section } from '../common';
import { glyphIcon, familyName } from '../glyph';
import { t } from '../../i18n';
import { tracer } from '../tracer';
import { SealEditor } from '../sealEditor';
import { LESSONS } from '../../data/lessons';
import { CHARACTERS } from '../../data/characters';
import { RANKS } from '../../data/world';
import { glyphById } from '../../data/glyphs';
import { describeRequirement, meetsRequirement, unmetRequirements } from '../../core/spell';

const charById = new Map(CHARACTERS.map((c) => [c.id, c]));

export const leconsScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const byRank = new Map<number, LessonDef[]>();
    for (const l of LESSONS) byRank.set(l.rank, [...(byRank.get(l.rank) ?? []), l]);
    return h(
      'div',
      null,
      screenHeader(t('Leçons'), t('{n} / {total} leçons suivies', { n: g.state.lessonsDone.length, total: LESSONS.length })),
      ...[...byRank.entries()].map(([rank, list]) =>
        section(
          `${t('Rang {n} — {title}', { n: rank, title: RANKS[rank]?.title ?? '' })}${g.state.rank < rank ? t(' (à {n} savoir)', { n: RANKS[rank]?.savoir ?? 0 }) : ''}`,
          h(
            'div',
            { class: 'cards' },
            ...list.map((l) => {
              const st = g.lessonStatus(l);
              const mentor = charById.get(l.mentor);
              return h(
                'article',
                { class: `card lesson lesson-${st}` },
                h('header', null, h('strong', null, l.title), h('span', { class: 'tag' }, st === 'faite' ? t('Suivie') : st === 'disponible' ? t('Disponible') : t('Verrouillée'))),
                h('p', { class: 'small' }, l.summary),
                h('div', { class: 'lesson-glyphs' }, ...l.teaches.map((id) => h('span', { class: 'chip' }, glyphIcon(id, 20), glyphById.get(id)?.name ?? id))),
                h('p', { class: 'small muted' }, mentor ? t('Avec {name}', { name: mentor.name }) : '', ' · ', describeReward(l.rewards)),
                st === 'verrouillee'
                  ? h('p', { class: 'small muted' }, l.requires.length ? t('Requiert : {list}', { list: l.requires.map((r) => LESSONS.find((x) => x.id === r)?.title).join(', ') }) : '', g.state.rank < l.rank ? t(' · rang {title}', { title: RANKS[l.rank]?.title ?? '' }) : '')
                  : h('a', { class: `btn small${st === 'disponible' ? ' primary' : ''}`, href: `#/lecon/${l.id}` }, st === 'faite' ? t('Revoir') : t('Commencer')),
              );
            }),
          ),
        ),
      ),
    );
  },
};

export const leconScreen: Screen = {
  render(app: App, id?: string) {
    const g = app.game;
    const lesson = LESSONS.find((l) => l.id === id);
    if (!lesson) return h('div', { class: 'panel' }, t('Leçon introuvable.'));
    if (g.lessonStatus(lesson) === 'verrouillee') return h('div', { class: 'panel' }, t('Cette leçon n’est pas encore accessible. '), h('a', { href: '#/lecons' }, t('Retour')));
    const replay = g.lessonStatus(lesson) === 'faite';
    let i = 0;
    const stepHost = h('div', { class: 'lesson-step' });
    const progress = h('div', { class: 'lesson-progress' });
    const mentor = charById.get(lesson.mentor);

    const nextBtn = (label = t('Continuer'), enabled = true) =>
      h('button', { class: 'btn primary', type: 'button', disabled: !enabled, onclick: () => { i++; show(); } }, label);

    const show = () => {
      clear(stepHost);
      clear(progress);
      lesson.steps.forEach((_, k) => progress.append(h('span', { class: `pdot${k < i ? ' done' : k === i ? ' cur' : ''}` })));
      const step = lesson.steps[i];
      if (!step) {
        if (!replay) g.completeLesson(lesson.id);
        put(
          stepHost,
          h('h2', null, t('Leçon terminée')),
          h('div', { class: 'lesson-glyphs big' }, ...lesson.teaches.map((gid) => h('div', { class: 'learned' }, glyphIcon(gid, 64), h('strong', null, glyphById.get(gid)?.name), h('span', { class: 'small muted' }, glyphById.get(gid)?.summary)))),
          !replay ? h('p', { class: 'reward' }, t('Récompense : '), describeReward(lesson.rewards)) : null,
          h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/lecons' }, t('Retour aux leçons')), h('a', { class: 'btn primary', href: '#/table' }, t('Essayer à la table à dessin'))),
        );
        return;
      }
      switch (step.type) {
        case 'dialogue': {
          const ch = charById.get(step.speaker);
          const narr = step.speaker === 'narrateur';
          put(
            stepHost,
            !narr ? h('p', { class: 'speaker', style: ch ? `--who:${ch.color}` : '' }, step.speaker === 'joueur' ? g.state.playerName : ch?.name ?? '') : null,
            h('p', { class: `line${narr ? ' narration' : ''}` }, rich(app.fill(step.text))),
            h('div', { class: 'row end' }, nextBtn()),
          );
          break;
        }
        case 'observe': {
          const gl = glyphById.get(step.glyph)!;
          put(
            stepHost,
            h(
              'div',
              { class: 'observe' },
              h('div', { class: 'observe-glyph' }, glyphIcon(step.glyph, 160)),
              h(
                'div',
                null,
                h('h3', null, `${gl.name} `, h('span', { class: 'rune' }, `« ${gl.runeName} »`)),
                h('p', { class: 'small muted' }, `${familyName(gl.family).replace(/s$/, '')} · ${t('encre {n}', { n: gl.ink })} · ${t('stabilité {n}', { n: `${gl.stability >= 0 ? '+' : ''}${gl.stability}` })}${gl.power ? ` · ${t('puissance {n}', { n: `${gl.power > 0 ? '+' : ''}${gl.power}` })}` : ''}`),
                h('p', null, rich(app.fill(step.text))),
              ),
            ),
            h('div', { class: 'row end' }, nextBtn()),
          );
          break;
        }
        case 'trace': {
          const reps = step.repetitions ?? 1;
          let done = 0;
          const counter = h('p', { class: 'small muted' }, t('Tracés réussis : {n} / {total}', { n: 0, total: reps }));
          const btn = nextBtn(t('Continuer'), false);
          put(
            stepHost,
            h('p', null, rich(app.fill(step.text))),
            tracer(step.glyph, (r) => {
              if (!r.passed) return;
              done++;
              counter.textContent = t('Tracés réussis : {n} / {total}', { n: Math.min(done, reps), total: reps });
              if (done >= reps) {
                (btn as HTMLButtonElement).disabled = false;
                g.learnGlyph(step.glyph);
                g.changed();
              }
            }),
            counter,
            h('div', { class: 'row end' }, h('button', { class: 'btn ghost small', type: 'button', title: t('Pour les personnes qui ne peuvent pas tracer'), onclick: () => { g.learnGlyph(step.glyph); g.changed(); i++; show(); } }, t('Passer le tracé')), btn),
          );
          break;
        }
        case 'quiz': {
          const expl = h('div', { class: 'explanation', 'aria-live': 'polite' });
          const btn = nextBtn(t('Continuer'), false);
          const choices = h(
            'div',
            { class: 'choices' },
            ...step.choices.map((c, k) =>
              h(
                'button',
                {
                  class: 'choice',
                  type: 'button',
                  onclick: (e: Event) => {
                    const ok = k === step.answer;
                    (e.currentTarget as HTMLElement).classList.add(ok ? 'right' : 'wrong');
                    clear(expl);
                    put(expl, h('strong', null, ok ? t('Exact. ') : t('Pas tout à fait. ')), rich(ok ? step.explanation : t('Réfléchis encore : relis les règles du sceau et réessaie.')));
                    if (ok) {
                      (btn as HTMLButtonElement).disabled = false;
                      choices.querySelectorAll('button').forEach((b) => ((b as HTMLButtonElement).disabled = true));
                    }
                  },
                },
                c,
              ),
            ),
          );
          put(stepHost, h('h3', null, rich(app.fill(step.question))), choices, expl, h('div', { class: 'row end' }, btn));
          break;
        }
        case 'challenge': {
          const status = h('div', { class: 'explanation', 'aria-live': 'polite' });
          const btn = nextBtn(t('Continuer'), false);
          const editor = new SealEditor({
            app,
            requirement: step.requirement,
            free: true,
            indoors: true,
            castLabel: t('Présenter le sceau à {name}', { name: mentor?.name.split(' ').slice(-1)[0] ?? t('ton mentor') }),
            compact: true,
            onCast: (_d, eff) => {
              clear(status);
              if (meetsRequirement(eff, step.requirement)) {
                put(status, h('strong', null, t('Réussi ! ')), t('Ce sceau répond exactement à la demande.'));
                status.className = 'explanation ok';
                (btn as HTMLButtonElement).disabled = false;
              } else {
                status.className = 'explanation ko';
                put(status, h('strong', null, t('Pas encore. ')), unmetRequirements(eff, step.requirement).join(' '));
              }
            },
          });
          put(
            stepHost,
            h('h3', null, t('Défi')),
            h('p', null, rich(app.fill(step.text))),
            h('p', { class: 'req' }, '✦ ', describeRequirement(step.requirement)),
            editor.el,
            status,
            h('div', { class: 'row end' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => app.modal(t('Un indice'), h('p', null, rich(step.hint))) }, t('Indice')), btn),
          );
          break;
        }
      }
      stepHost.querySelector<HTMLElement>('.btn.primary:not([disabled])')?.focus({ preventScroll: true });
    };
    show();
    return h(
      'div',
      { class: 'lesson-screen' },
      screenHeader(lesson.title, `${mentor ? mentor.name + ' — ' : ''}${lesson.summary}`),
      progress,
      h('div', { class: 'panel lesson-panel' }, stepHost),
      h('p', null, h('a', { href: '#/lecons', class: 'small' }, t('← Quitter la leçon (la progression de la leçon n’est pas conservée)'))),
    );
  },
};
