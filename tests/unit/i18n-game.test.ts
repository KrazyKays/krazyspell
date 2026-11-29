/**
 * Traduction anglaise du contenu de jeu (siège Traduction) : quêtes, énigmes, duels,
 * commissions, défis de virtuosité, objets du générateur, banc d’essai, réactions.
 * Couverture complète, placeholders et nombres conservés, application isolée.
 */
import { describe, expect, it, vi } from 'vitest';
import { QUESTS } from '../../src/data/quests';
import { PUZZLES } from '../../src/data/puzzles';
import { DUELS } from '../../src/data/duels';
import { COMMISSION_TEMPLATES } from '../../src/data/commissions';
import { MASTERY } from '../../src/data/mastery';
import { ARCHETYPES } from '../../src/data/archetypes';
import { BENCH_ENTITIES } from '../../src/data/bench';
import { REACTIONS } from '../../src/data/reactions';
import { CHARACTERS } from '../../src/data/characters';
import { QUESTS_EN, PUZZLES_EN, DUELS_EN, COMMISSIONS_EN } from '../../src/i18n/en/game';
import { MASTERY_EN, ARCHETYPES_EN, BENCH_EN, REACTIONS_EN } from '../../src/i18n/en/misc';

const CHARACTER_IDS = new Set(CHARACTERS.map((c) => c.id));

const filled = (s: unknown): s is string => typeof s === 'string' && s.trim().length > 0;

/** Paires (français, anglais) de tout le contenu couvert, avec un libellé pour les messages d’erreur. */
function pairs(): [string, string, string | undefined][] {
  const out: [string, string, string | undefined][] = [];
  const add = (label: string, fr: string | undefined, en: string | undefined) => {
    if (filled(fr)) out.push([label, fr, en]);
  };
  for (const q of QUESTS) {
    const t = QUESTS_EN[q.id];
    add(`${q.id}.title`, q.title, t?.title);
    add(`${q.id}.description`, q.description, t?.description);
    add(`${q.id}.epilogue`, q.epilogue, t?.epilogue);
    q.objectives.forEach((o, i) => add(`${q.id}.objectives[${i}]`, o.text, t?.objectives?.[i] ?? undefined));
  }
  for (const p of PUZZLES) {
    const t = PUZZLES_EN[p.id];
    add(`${p.id}.title`, p.title, t?.title);
    add(`${p.id}.intro`, p.intro, t?.intro);
    add(`${p.id}.conclusion`, p.conclusion, t?.conclusion);
    add(`${p.id}.hint`, p.hint, t?.hint);
    for (const e of p.entities) {
      add(`${p.id}.${e.id}.name`, e.name, t?.entities?.[e.id]?.name);
      add(`${p.id}.${e.id}.description`, e.description, t?.entities?.[e.id]?.description);
    }
    p.goals.forEach((g, i) => add(`${p.id}.goals[${i}]`, g.text, t?.goals?.[i] ?? undefined));
    for (const r of p.rules ?? []) add(`${p.id}.rules.${r.id}`, r.text, t?.rules?.[r.id]);
  }
  for (const d of DUELS) {
    const t = DUELS_EN[d.id];
    add(`${d.id}.title`, d.title, t?.title);
    add(`${d.id}.intro`, d.intro, t?.intro);
    add(`${d.id}.outro`, d.outro, t?.outro);
    add(`${d.id}.defeat`, d.defeat, t?.defeat);
    if (!CHARACTER_IDS.has(d.opponent)) add(`${d.id}.opponent`, d.opponent, t?.opponent);
    d.seals.forEach((s, i) => add(`${d.id}.lines[${i}]`, s.line, t?.lines?.[i] ?? undefined));
  }
  for (const c of COMMISSION_TEMPLATES) {
    const t = COMMISSIONS_EN[c.id];
    add(`${c.id}.text`, c.text, t?.text);
    if (!CHARACTER_IDS.has(c.client)) add(`${c.id}.client`, c.client, t?.client);
  }
  for (const m of MASTERY) {
    add(`mastery.${m.glyph}.title`, m.title, MASTERY_EN[m.glyph]?.title);
    add(`mastery.${m.glyph}.text`, m.text, MASTERY_EN[m.glyph]?.text);
  }
  for (const a of ARCHETYPES) {
    const t = ARCHETYPES_EN[a.id];
    add(`archetype.${a.id}.name`, a.name, t?.name);
    add(`archetype.${a.id}.description`, a.description, t?.description);
    a.goals.forEach((g, i) => add(`archetype.${a.id}.goals[${i}]`, g.text, t?.goals?.[i] ?? undefined));
  }
  for (const b of BENCH_ENTITIES) {
    add(`bench.${b.id}.name`, b.name, BENCH_EN[b.id]?.name);
    add(`bench.${b.id}.description`, b.description, BENCH_EN[b.id]?.description);
  }
  for (const r of REACTIONS) add(`reaction.${r.id}`, r.text, REACTIONS_EN[r.id]?.text);
  return out;
}

const placeholders = (s: string) => (s.match(/\{[a-z]+\}/g) ?? []).sort();
const numbers = (s: string) => (s.match(/\d+/g) ?? []).sort();
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe('Traduction anglaise du contenu de jeu', () => {
  it('chaque texte (titre, objectif, but, entité, règle propre, réplique…) a sa traduction non vide', () => {
    const missing = pairs()
      .filter(([, , en]) => !filled(en))
      .map(([label]) => label);
    expect(missing).toEqual([]);
  });

  it('aucun id inconnu dans les surcouches (pas de traduction orpheline)', () => {
    const orphans: string[] = [];
    const check = (name: string, overlay: object, ids: string[]) => {
      for (const k of Object.keys(overlay)) if (!ids.includes(k)) orphans.push(`${name}.${k}`);
    };
    check('quests', QUESTS_EN, QUESTS.map((q) => q.id));
    check('puzzles', PUZZLES_EN, PUZZLES.map((p) => p.id));
    check('duels', DUELS_EN, DUELS.map((d) => d.id));
    check('commissions', COMMISSIONS_EN, COMMISSION_TEMPLATES.map((c) => c.id));
    check('mastery', MASTERY_EN, MASTERY.map((m) => m.glyph));
    check('archetypes', ARCHETYPES_EN, ARCHETYPES.map((a) => a.id));
    check('bench', BENCH_EN, BENCH_ENTITIES.map((b) => b.id));
    check('reactions', REACTIONS_EN, REACTIONS.map((r) => r.id));
    for (const p of PUZZLES) {
      const t = PUZZLES_EN[p.id];
      if (!t) continue;
      check(`${p.id}.entities`, t.entities ?? {}, p.entities.map((e) => e.id));
      check(`${p.id}.rules`, t.rules ?? {}, (p.rules ?? []).map((r) => r.id));
      if ((t.goals?.length ?? 0) > p.goals.length) orphans.push(`${p.id}.goals`);
    }
    for (const q of QUESTS) if ((QUESTS_EN[q.id]?.objectives?.length ?? 0) > q.objectives.length) orphans.push(`${q.id}.objectives`);
    for (const d of DUELS) if ((DUELS_EN[d.id]?.lines?.length ?? 0) > d.seals.length) orphans.push(`${d.id}.lines`);
    for (const a of ARCHETYPES) if ((ARCHETYPES_EN[a.id]?.goals?.length ?? 0) > a.goals.length) orphans.push(`${a.id}.goals`);
    expect(orphans).toEqual([]);
  });

  it('les placeholders ({player}, {power}, {name}) et la mise en forme Markdown sont conservés', () => {
    const bad = pairs()
      .filter(([, fr, en]) => filled(en))
      .filter(
        ([, fr, en]) =>
          placeholders(fr).join() !== placeholders(en!).join() ||
          count(fr, /\*\*/g) !== count(en!, /\*\*/g) ||
          count(fr, /\*/g) !== count(en!, /\*/g),
      )
      .map(([label]) => label);
    expect(bad).toEqual([]);
  });

  it('aucun nombre n’est modifié', () => {
    const bad = pairs()
      .filter(([, fr, en]) => filled(en) && numbers(fr).join() !== numbers(en!).join())
      .map(([label, fr, en]) => `${label}: ${numbers(fr)} ≠ ${numbers(en!)}`);
    expect(bad).toEqual([]);
  });

  it('un opponent ou un client qui est un id de personnage n’est jamais traduit ici', () => {
    const bad: string[] = [];
    for (const d of DUELS) if (CHARACTER_IDS.has(d.opponent) && DUELS_EN[d.id]?.opponent !== undefined) bad.push(d.id);
    for (const c of COMMISSION_TEMPLATES) if (CHARACTER_IDS.has(c.client) && COMMISSIONS_EN[c.id]?.client !== undefined) bad.push(c.id);
    expect(bad).toEqual([]);
  });

  it('les placeholders des textes de commission restent utilisables', () => {
    for (const c of COMMISSION_TEMPLATES) {
      if (c.text.includes('{power}')) expect(COMMISSIONS_EN[c.id]?.text).toContain('{power}');
    }
  });
});

describe('Application de la surcouche (modules isolés)', () => {
  it('applyContent remplace les textes français par l’anglais, sans toucher aux ids de personnage', async () => {
    vi.resetModules();
    const { applyContent } = await import('../../src/i18n/content');
    const game = await import('../../src/i18n/en/game');
    const misc = await import('../../src/i18n/en/misc');
    const quests = (await import('../../src/data/quests')).QUESTS;
    const puzzles = (await import('../../src/data/puzzles')).PUZZLES;
    const duels = (await import('../../src/data/duels')).DUELS;
    const commissions = (await import('../../src/data/commissions')).COMMISSION_TEMPLATES;
    const mastery = (await import('../../src/data/mastery')).MASTERY;
    const archetypes = (await import('../../src/data/archetypes')).ARCHETYPES;
    const bench = (await import('../../src/data/bench')).BENCH_ENTITIES;
    const reactions = (await import('../../src/data/reactions')).REACTIONS;

    applyContent({
      quests: game.QUESTS_EN,
      puzzles: game.PUZZLES_EN,
      duels: game.DUELS_EN,
      commissions: game.COMMISSIONS_EN,
      mastery: misc.MASTERY_EN,
      archetypes: misc.ARCHETYPES_EN,
      bench: misc.BENCH_EN,
      reactions: misc.REACTIONS_EN,
    });

    for (const q of quests) {
      expect(q.title).toBe(game.QUESTS_EN[q.id].title);
      q.objectives.forEach((o, i) => expect(o.text).toBe(game.QUESTS_EN[q.id].objectives![i]));
    }
    for (const p of puzzles) {
      const t = game.PUZZLES_EN[p.id];
      expect(p.intro).toBe(t.intro);
      for (const e of p.entities) expect(e.name).toBe(t.entities![e.id].name);
      p.goals.forEach((g, i) => expect(g.text).toBe(t.goals![i]));
      for (const r of p.rules ?? []) if (r.text) expect(r.text).toBe(t.rules![r.id]);
    }
    for (const d of duels) {
      expect(d.title).toBe(game.DUELS_EN[d.id].title);
      d.seals.forEach((s, i) => expect(s.line).toBe(game.DUELS_EN[d.id].lines![i]));
      // L’adversaire reste un id de personnage quand il en est un.
      if (!game.DUELS_EN[d.id].opponent) expect(CHARACTER_IDS.has(d.opponent)).toBe(true);
    }
    for (const c of commissions) {
      expect(c.text).toBe(game.COMMISSIONS_EN[c.id].text);
      if (!game.COMMISSIONS_EN[c.id].client) expect(CHARACTER_IDS.has(c.client)).toBe(true);
    }
    for (const m of mastery) expect(m.title).toBe(misc.MASTERY_EN[m.glyph].title);
    for (const a of archetypes) expect(a.name).toBe(misc.ARCHETYPES_EN[a.id].name);
    for (const b of bench) expect(b.name).toBe(misc.BENCH_EN[b.id].name);
    for (const r of reactions) expect(r.text).toBe(misc.REACTIONS_EN[r.id].text);
    vi.resetModules();
  });
});
