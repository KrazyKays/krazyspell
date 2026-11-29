/**
 * Surcouches de CONTENU (jalon 0.6) : leçons, codex, scènes, épilogues, quêtes,
 * énigmes, duels, commissions, défis de virtuosité, objets du générateur, banc d’essai,
 * textes des réactions.
 *
 * Chaque surcouche est indexée par identifiant ; les listes (répliques, étapes,
 * objectifs…) sont indexées par POSITION. Un champ absent reste en français : on
 * peut traduire progressivement. `applyContent` mute les données en place au démarrage.
 */
import type { LessonStep } from '../core/types';
import { LESSONS } from '../data/lessons';
import { LORE } from '../data/lore';
import { STORY } from '../data/story';
import { ENDING_FRAGMENTS } from '../data/endings';
import { QUESTS } from '../data/quests';
import { PUZZLES } from '../data/puzzles';
import { DUELS } from '../data/duels';
import { COMMISSION_TEMPLATES } from '../data/commissions';
import { MASTERY } from '../data/mastery';
import { ARCHETYPES } from '../data/archetypes';
import { BENCH_ENTITIES } from '../data/bench';
import { REACTIONS } from '../data/reactions';

/** Champs textuels d’une étape de leçon (selon son type). */
export interface StepText {
  text?: string;
  question?: string;
  choices?: string[];
  explanation?: string;
  hint?: string;
}

export interface ContentOverlay {
  lessons?: Record<string, { title?: string; summary?: string; steps?: (StepText | null)[] }>;
  lore?: Record<string, { title?: string; text?: string }>;
  story?: Record<
    string,
    { title?: string; lines?: (string | null)[]; choice?: { prompt?: string; options?: Record<string, { text?: string; reply?: (string | null)[] }> } }
  >;
  endings?: Record<string, { title?: string; lines?: (string | null)[] }>;
  quests?: Record<string, { title?: string; description?: string; epilogue?: string; objectives?: (string | null)[] }>;
  puzzles?: Record<
    string,
    {
      title?: string;
      intro?: string;
      conclusion?: string;
      hint?: string;
      entities?: Record<string, { name?: string; description?: string }>;
      goals?: (string | null)[];
      /** Textes des règles propres à l’énigme, par id de règle. */
      rules?: Record<string, string>;
    }
  >;
  duels?: Record<string, { title?: string; opponent?: string; intro?: string; outro?: string; defeat?: string; lines?: (string | null)[] }>;
  commissions?: Record<string, { client?: string; text?: string }>;
  mastery?: Record<string, { title?: string; text?: string }>;
  archetypes?: Record<string, { name?: string; description?: string; goals?: (string | null)[] }>;
  bench?: Record<string, { name?: string; description?: string }>;
  /** Textes des règles globales de réaction (`{name}` conservé). */
  reactions?: Record<string, { text?: string }>;
}

const set = <T extends object>(obj: T, patch: Partial<T> | undefined) => {
  if (!patch) return;
  for (const [k, v] of Object.entries(patch)) if (v !== undefined && v !== null && typeof v !== 'object') (obj as Record<string, unknown>)[k] = v;
};

export function applyContent(o: ContentOverlay) {
  for (const l of LESSONS) {
    const t = o.lessons?.[l.id];
    if (!t) continue;
    set(l, { title: t.title, summary: t.summary });
    t.steps?.forEach((st, i) => {
      const step = l.steps[i] as LessonStep & Record<string, unknown>;
      if (!st || !step) return;
      for (const k of ['text', 'question', 'explanation', 'hint'] as const) if (st[k] && k in step) step[k] = st[k];
      if (st.choices && step.type === 'quiz' && st.choices.length === step.choices.length) step.choices = [...st.choices];
    });
  }
  for (const e of LORE) set(e, o.lore?.[e.id]);
  for (const sc of STORY) {
    const t = o.story?.[sc.id];
    if (!t) continue;
    if (t.title) sc.title = t.title;
    t.lines?.forEach((line, i) => line && sc.lines[i] && (sc.lines[i].text = line));
    if (sc.choice && t.choice) {
      if (t.choice.prompt) sc.choice.prompt = t.choice.prompt;
      for (const opt of sc.choice.options) {
        const ot = t.choice.options?.[opt.id];
        if (!ot) continue;
        if (ot.text) opt.text = ot.text;
        ot.reply?.forEach((r, i) => r && opt.reply?.[i] && (opt.reply[i].text = r));
      }
    }
  }
  for (const f of ENDING_FRAGMENTS) {
    const t = o.endings?.[f.id];
    if (!t) continue;
    if (t.title) f.title = t.title;
    t.lines?.forEach((line, i) => line && f.lines[i] && (f.lines[i].text = line));
  }
  for (const q of QUESTS) {
    const t = o.quests?.[q.id];
    if (!t) continue;
    set(q, { title: t.title, description: t.description, epilogue: t.epilogue });
    t.objectives?.forEach((txt, i) => txt && q.objectives[i] && (q.objectives[i].text = txt));
  }
  for (const p of PUZZLES) {
    const t = o.puzzles?.[p.id];
    if (!t) continue;
    set(p, { title: t.title, intro: t.intro, conclusion: t.conclusion, hint: t.hint });
    for (const e of p.entities) set(e, t.entities?.[e.id]);
    t.goals?.forEach((txt, i) => txt && p.goals[i] && (p.goals[i].text = txt));
    for (const r of p.rules ?? []) if (t.rules?.[r.id]) r.text = t.rules[r.id];
  }
  for (const d of DUELS) {
    const t = o.duels?.[d.id];
    if (!t) continue;
    set(d, { title: t.title, intro: t.intro, outro: t.outro, defeat: t.defeat });
    if (t.opponent) d.opponent = t.opponent;
    t.lines?.forEach((txt, i) => txt && d.seals[i] && (d.seals[i].line = txt));
  }
  for (const c of COMMISSION_TEMPLATES) set(c, o.commissions?.[c.id]);
  for (const m of MASTERY) set(m, o.mastery?.[m.glyph]);
  for (const a of ARCHETYPES) {
    const t = o.archetypes?.[a.id];
    if (!t) continue;
    set(a, { name: t.name, description: t.description });
    t.goals?.forEach((txt, i) => txt && a.goals[i] && (a.goals[i].text = txt));
  }
  for (const b of BENCH_ENTITIES) set(b, o.bench?.[b.id]);
  for (const r of REACTIONS) {
    const t = o.reactions?.[r.id];
    if (t?.text) r.text = t.text;
    // Les noms de découvertes restent en français dans la sauvegarde (ils servent d’identifiants) :
    // leur traduction passe par `t()` à l’affichage.
  }
}
