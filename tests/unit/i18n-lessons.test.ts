/**
 * Traduction anglaise des leçons (siège Traduction) : complétude, fidélité des chiffres,
 * application de la surcouche.
 */
import { describe, expect, it, vi } from 'vitest';
import { LESSONS } from '../../src/data/lessons';
import { LESSONS_EN } from '../../src/i18n/en/lessons';
import type { StepText } from '../../src/i18n/content';

const FIELDS = ['text', 'question', 'explanation', 'hint'] as const;

/** Multiensemble des nombres d’un texte (les ordinaux « 5e » / “5th” donnent 5). */
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b);

const containsMultiset = (big: number[], small: number[]) => {
  const pool = [...big];
  return small.every((n) => {
    const i = pool.indexOf(n);
    if (i < 0) return false;
    pool.splice(i, 1);
    return true;
  });
};

describe('LESSONS_EN', () => {
  it('couvre exactement les 18 leçons, avec titre et résumé', () => {
    expect(LESSONS).toHaveLength(18);
    expect(Object.keys(LESSONS_EN).sort()).toEqual(LESSONS.map((l) => l.id).sort());
    for (const l of LESSONS) {
      expect(LESSONS_EN[l.id].title?.trim(), l.id).toBeTruthy();
      expect(LESSONS_EN[l.id].summary?.trim(), l.id).toBeTruthy();
    }
  });

  for (const l of LESSONS) {
    it(`${l.id} : chaque étape est traduite, chiffres et {player} conservés`, () => {
      const steps = LESSONS_EN[l.id].steps ?? [];
      expect(steps.length, 'nombre d’étapes').toBe(l.steps.length);
      l.steps.forEach((step, i) => {
        const fr = step as unknown as Record<string, unknown>;
        const en = steps[i] as StepText | null;
        const where = `${l.id}#${i} (${step.type})`;
        expect(en, where).toBeTruthy();
        for (const k of FIELDS) {
          if (typeof fr[k] !== 'string') continue;
          const src = fr[k] as string;
          const dst = en?.[k];
          expect(dst?.trim(), `${where}.${k}`).toBeTruthy();
          expect(dst, `${where}.${k}`).not.toBe(src);
          expect(containsMultiset(numbers(dst!), numbers(src)), `${where}.${k} : nombres ${numbers(src)} / ${numbers(dst!)}`).toBe(true);
          if (src.includes('{player}')) expect(dst, `${where}.${k}`).toContain('{player}');
        }
        if (step.type === 'quiz') {
          expect(en?.choices?.length, `${where}.choices`).toBe(step.choices.length);
          step.choices.forEach((c, j) => {
            const t = en!.choices![j];
            expect(t?.trim(), `${where}.choices[${j}]`).toBeTruthy();
            expect(containsMultiset(numbers(t), numbers(c)), `${where}.choices[${j}] : ${c} / ${t}`).toBe(true);
          });
        } else {
          expect(en?.choices, `${where}.choices`).toBeUndefined();
        }
        // Aucun champ superflu pour le type d’étape.
        for (const k of FIELDS) if (en?.[k] !== undefined) expect(k in fr, `${where}.${k} superflu`).toBe(true);
      });
    });
  }
});

describe('applyContent({ lessons: LESSONS_EN })', () => {
  it('met les leçons en anglais (modules rechargés, mutation isolée)', async () => {
    vi.resetModules();
    const { applyContent } = await import('../../src/i18n/content');
    const fresh = (await import('../../src/data/lessons')).LESSONS;
    const { LESSONS_EN: overlay } = await import('../../src/i18n/en/lessons');
    applyContent({ lessons: overlay });
    const first = fresh.find((l) => l.id === 'l-premier-trait')!;
    expect(first.title).toBe('The First Stroke');
    const quiz = first.steps.find((s) => s.type === 'quiz')!;
    expect(quiz.type === 'quiz' && quiz.question).toMatch(/drawing table/);
    for (const l of fresh) {
      expect(l.title).toBe(overlay[l.id].title);
      l.steps.forEach((s, i) => {
        const en = overlay[l.id].steps![i]!;
        if (s.type === 'quiz') {
          expect(s.question).toBe(en.question);
          expect(s.choices).toEqual(en.choices);
        } else expect(s.text).toBe(en.text);
      });
    }
    // Le module importé statiquement (graphe initial) reste en français.
    expect(LESSONS[0].title).toBe('Le Premier Trait');
    vi.resetModules();
  });
});
