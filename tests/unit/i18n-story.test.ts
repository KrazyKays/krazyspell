import { describe, it, expect, vi } from 'vitest';
import { LORE } from '../../src/data/lore';
import { STORY } from '../../src/data/story';
import { ENDING_FRAGMENTS } from '../../src/data/endings';
import { LORE_EN } from '../../src/i18n/en/lore';
import { STORY_EN, ENDINGS_EN } from '../../src/i18n/en/story';

const count = (s: string, needle: string) => s.split(needle).length - 1;
const filled = (s: string | null | undefined): s is string => typeof s === 'string' && s.trim().length > 0;

/** Même nombre de `{player}` et de marques de mise en forme que l’original. */
function sameMarkers(fr: string, en: string, where: string) {
  expect(count(en, '{player}'), `{player} — ${where}`).toBe(count(fr, '{player}'));
  expect(count(en, '**'), `**gras** — ${where}`).toBe(count(fr, '**'));
  expect(count(en, '\n'), `retours à la ligne — ${where}`).toBe(count(fr, '\n'));
}

describe('traduction anglaise du codex', () => {
  it('chaque entrée a un titre et un texte non vides', () => {
    for (const e of LORE) {
      const t = LORE_EN[e.id];
      expect(t, e.id).toBeDefined();
      expect(filled(t?.title), `${e.id}.title`).toBe(true);
      expect(filled(t?.text), `${e.id}.text`).toBe(true);
      sameMarkers(e.text, t!.text!, e.id);
    }
  });

  it('aucune entrée inconnue', () => {
    const ids = new Set(LORE.map((e) => e.id));
    expect(Object.keys(LORE_EN).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe('traduction anglaise des scènes', () => {
  it('chaque scène, réplique, choix et réponse est traduit, au même nombre', () => {
    for (const sc of STORY) {
      const t = STORY_EN[sc.id];
      expect(t, sc.id).toBeDefined();
      expect(filled(t?.title), `${sc.id}.title`).toBe(true);
      expect(t!.lines?.length, `${sc.id}.lines`).toBe(sc.lines.length);
      sc.lines.forEach((l, i) => {
        const en = t!.lines![i];
        expect(filled(en), `${sc.id}.lines[${i}]`).toBe(true);
        sameMarkers(l.text, en!, `${sc.id}.lines[${i}]`);
      });
      if (!sc.choice) {
        expect(t!.choice, `${sc.id}.choice`).toBeUndefined();
        continue;
      }
      expect(filled(t!.choice?.prompt), `${sc.id}.choice.prompt`).toBe(true);
      sameMarkers(sc.choice.prompt, t!.choice!.prompt!, `${sc.id}.choice.prompt`);
      expect(Object.keys(t!.choice!.options ?? {}).sort()).toEqual(sc.choice.options.map((o) => o.id).sort());
      for (const opt of sc.choice.options) {
        const ot = t!.choice!.options![opt.id];
        expect(filled(ot.text), `${sc.id}.${opt.id}.text`).toBe(true);
        sameMarkers(opt.text, ot.text!, `${sc.id}.${opt.id}.text`);
        expect(ot.reply?.length ?? 0, `${sc.id}.${opt.id}.reply`).toBe(opt.reply?.length ?? 0);
        opt.reply?.forEach((r, i) => {
          expect(filled(ot.reply![i]), `${sc.id}.${opt.id}.reply[${i}]`).toBe(true);
          sameMarkers(r.text, ot.reply![i]!, `${sc.id}.${opt.id}.reply[${i}]`);
        });
      }
    }
  });

  it('aucune scène inconnue', () => {
    const ids = new Set(STORY.map((s) => s.id));
    expect(Object.keys(STORY_EN).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe('traduction anglaise de l’épilogue', () => {
  it('chaque fragment est traduit, au même nombre de répliques', () => {
    for (const f of ENDING_FRAGMENTS) {
      const t = ENDINGS_EN[f.id];
      expect(t, f.id).toBeDefined();
      if (f.title) expect(filled(t?.title), `${f.id}.title`).toBe(true);
      expect(t!.lines?.length, `${f.id}.lines`).toBe(f.lines.length);
      f.lines.forEach((l, i) => {
        expect(filled(t!.lines![i]), `${f.id}.lines[${i}]`).toBe(true);
        sameMarkers(l.text, t!.lines![i]!, `${f.id}.lines[${i}]`);
      });
    }
  });

  it('aucun fragment inconnu', () => {
    const ids = new Set(ENDING_FRAGMENTS.map((f) => f.id));
    expect(Object.keys(ENDINGS_EN).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe('applyContent avec le codex, les scènes et l’épilogue anglais', () => {
  it('remplace les textes français (modules rechargés : la mutation reste isolée)', async () => {
    vi.resetModules();
    const { applyContent } = await import('../../src/i18n/content');
    const lore = await import('../../src/data/lore');
    const story = await import('../../src/data/story');
    const endings = await import('../../src/data/endings');
    // Les imports statiques de ce fichier ne sont pas touchés.
    expect(lore.LORE).not.toBe(LORE);

    applyContent({ lore: LORE_EN, story: STORY_EN, endings: ENDINGS_EN });

    expect(lore.loreById.get('lore-trois-interdits')?.title).toBe('The Three Interdicts');
    const prologue = story.sceneById.get('s-prologue')!;
    expect(prologue.title).toBe('The night the Source murmured');
    expect(prologue.lines[3].text).toContain('{player}');
    expect(prologue.lines[3].speaker).toBe('oriane');
    const concile = story.sceneById.get('s-concile')!;
    expect(concile.choice?.prompt).toBe('The Council is waiting. What do you do?');
    expect(concile.choice?.options.find((o) => o.id === 'parler')?.reply?.[2].text).toContain('Mathurin');
    expect(endings.ENDING_FRAGMENTS.find((f) => f.id === 'cloture-transmission')?.title).toBe('What is passed on');

    // Plus aucun texte français : tout a été remplacé par la surcouche.
    const all = [
      ...lore.LORE.flatMap((e) => [e.title, e.text]),
      ...story.STORY.flatMap((s) => [
        s.title,
        ...s.lines.map((l) => l.text),
        ...(s.choice ? [s.choice.prompt, ...s.choice.options.flatMap((o) => [o.text, ...(o.reply ?? []).map((r) => r.text)])] : []),
      ]),
      ...endings.ENDING_FRAGMENTS.flatMap((f) => [f.title ?? '', ...f.lines.map((l) => l.text)]),
    ];
    const french = all.filter((s) => /\b(les|des|une|est|pas|qu’|c’est|vous|nous)\b/i.test(s));
    expect(french).toEqual([]);
  });
});
