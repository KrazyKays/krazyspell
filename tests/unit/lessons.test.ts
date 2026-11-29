import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../src/data/lessons';
import { GLYPHS, circleById, glyphById } from '../../src/data/glyphs';
import { meetsRequirement, readSeal, unmetRequirements } from '../../src/core/spell';
import type { LessonDef, SealDraft } from '../../src/core/types';

/** Tableau contractuel de docs/COUNCIL.md. */
const BIBLE: { id: string; rank: number; requires: string[]; teaches: string[]; flags?: string[] }[] = [
  { id: 'l-premier-trait', rank: 0, requires: [], teaches: ['flamme'] },
  { id: 'l-cercle-ferme', rank: 0, requires: ['l-premier-trait'], teaches: ['rayon'] },
  { id: 'l-onde-souffle', rank: 0, requires: ['l-cercle-ferme'], teaches: ['onde', 'souffle'] },
  { id: 'l-moduler', rank: 0, requires: ['l-onde-souffle'], teaches: ['amplification'] },
  { id: 'l-terre-lumiere', rank: 1, requires: ['l-moduler'], teaches: ['roche', 'lueur'] },
  { id: 'l-seve', rank: 1, requires: ['l-moduler'], teaches: ['seve', 'persistance'] },
  { id: 'l-mouvement', rank: 1, requires: ['l-terre-lumiere'], teaches: ['ascension', 'elan'] },
  { id: 'l-sphere-prudence', rank: 1, requires: ['l-seve'], teaches: ['sphere', 'attenuation'] },
  { id: 'l-givre', rank: 2, requires: ['l-sphere-prudence'], teaches: ['givre', 'ephemere'] },
  { id: 'l-double-cercle', rank: 2, requires: ['l-mouvement'], teaches: ['rempart', 'courant'] },
  { id: 'l-liaison', rank: 2, requires: ['l-givre'], teaches: ['liaison', 'equilibre'] },
  { id: 'l-miroir-attraction', rank: 2, requires: ['l-double-cercle'], teaches: ['miroir', 'attraction'] },
  { id: 'l-revers', rank: 3, requires: ['l-liaison'], teaches: ['inversion', 'spirale'] },
  { id: 'l-interdits', rank: 3, requires: ['l-revers'], teaches: ['ancrage', 'seuil'] },
  // Acte 2
  { id: 'l-echo-voile', rank: 3, requires: ['l-interdits'], teaches: ['echo', 'voile'], flags: ['chapitre-4'] },
  { id: 'l-duel', rank: 3, requires: ['l-echo-voile'], teaches: [], flags: ['chapitre-4'] },
  { id: 'l-memoire-temps', rank: 3, requires: ['l-echo-voile'], teaches: ['memoire', 'temps'], flags: ['chapitre-5'] },
];

const ACT1 = BIBLE.filter((b) => !b.flags).map((b) => b.id);
/**
 * Leçons garanties par un drapeau narratif : `chapitre-4` est posé par la fin de l’acte 1,
 * dont les quêtes principales exigent les 14 leçons ; `chapitre-5` suit `q4-depart`
 * (leçon `l-echo-voile`).
 */
const FLAG_GUARANTEES: Record<string, string[]> = {
  'chapitre-4': ACT1,
  'chapitre-5': [...ACT1, 'l-echo-voile'],
};

const CHARACTERS = [
  'ysaline', 'oriane', 'tibo', 'galoche', 'jessamine', 'basile', 'plume-grise', 'narrateur', 'joueur',
  // Acte 2
  'anselme', 'sentinelle', 'dormeur',
];

const SAVOIR_BY_RANK: Record<number, [number, number]> = { 0: [10, 14], 1: [14, 18], 2: [18, 22], 3: [22, 26] };
/** Leçons de l’acte 2 (conditionnées par un drapeau) : 24 à 30 de savoir. */
const SAVOIR_ACT2: [number, number] = [24, 30];
const isAct2 = (l: LessonDef) => (l.requiresFlags?.length ?? 0) > 0;

const S = (core: string, ...ring: string[]): SealDraft => ({
  circle: 'simple',
  core,
  ring: [...ring, null, null, null].slice(0, 3),
  ink: 'commune',
});
const D = (core: string, ...ring: (string | null)[]): SealDraft => ({
  circle: 'double',
  core,
  ring: [...ring, null, null, null, null, null].slice(0, 5),
  ink: 'commune',
});

/** Solution de référence de chaque défi : clé `${lessonId}#${indexDuChallenge}`. */
const SOLUTIONS: Record<string, SealDraft[]> = {
  'l-cercle-ferme#0': [S('flamme', 'rayon')],
  'l-cercle-ferme#1': [S('flamme')],
  'l-onde-souffle#0': [S('onde', 'rayon')],
  'l-onde-souffle#1': [S('souffle')],
  'l-moduler#0': [S('flamme', 'rayon', 'amplification')],
  'l-moduler#1': [S('onde', 'amplification')],
  'l-terre-lumiere#0': [S('roche', 'amplification')],
  'l-terre-lumiere#1': [S('lueur', 'rayon', 'amplification')],
  'l-seve#0': [S('seve', 'persistance')],
  'l-seve#1': [S('seve', 'amplification', 'persistance')],
  'l-mouvement#0': [S('souffle', 'ascension', 'amplification')],
  'l-mouvement#1': [S('souffle', 'rayon', 'elan')],
  'l-sphere-prudence#0': [S('flamme', 'sphere', 'attenuation')],
  'l-sphere-prudence#1': [S('seve', 'sphere', 'persistance')],
  'l-givre#0': [S('givre', 'sphere', 'persistance')],
  'l-givre#1': [S('flamme', 'rayon', 'ephemere')],
  'l-double-cercle#0': [D('roche', 'rempart', 'amplification')],
  'l-double-cercle#1': [D('onde', 'courant', 'amplification')],
  'l-liaison#0': [S('onde', 'givre', 'liaison')],
  'l-liaison#1': [S('onde', 'flamme', 'liaison', 'equilibre')],
  'l-miroir-attraction#0': [D('lueur', 'miroir')],
  'l-miroir-attraction#1': [S('onde', 'attraction', 'amplification')],
  'l-revers#0': [S('onde', 'inversion', 'sphere')],
  'l-revers#1': [S('onde', 'souffle', 'liaison', 'spirale')],
  'l-interdits#0': [S('givre', 'ancrage', 'persistance')],
  'l-interdits#1': [S('onde', 'seuil', 'ancrage', 'persistance')],
  // Acte 2
  'l-echo-voile#0': [S('echo', 'roche', 'liaison')],
  'l-echo-voile#1': [S('lueur', 'voile', 'miroir')],
  'l-duel#0': [S('givre', 'amplification'), D('onde', 'amplification')],
  'l-duel#1': [S('roche', 'inversion', 'equilibre'), D('echo', 'roche', 'liaison', 'equilibre')],
  'l-memoire-temps#0': [S('echo', 'memoire', 'sphere'), S('echo', 'sphere', 'memoire')],
  'l-memoire-temps#1': [S('lueur', 'temps', 'persistance')],
};

const byId = new Map(LESSONS.map((l) => [l.id, l]));

/** Leçons garanties terminées avant `l` (fermeture transitive de `requires` et des drapeaux requis). */
function ancestors(l: LessonDef, seen = new Set<string>()): Set<string> {
  const viaFlags = (l.requiresFlags ?? []).flatMap((f) => FLAG_GUARANTEES[f] ?? []);
  for (const r of [...l.requires, ...viaFlags]) {
    if (seen.has(r)) continue;
    seen.add(r);
    const p = byId.get(r);
    if (p) ancestors(p, seen);
  }
  return seen;
}

/** Glyphes connus pendant les défis de `l` : ceux des leçons requises + ceux de la leçon. */
function knownGlyphs(l: LessonDef): Set<string> {
  const known = new Set(l.teaches);
  for (const a of ancestors(l)) for (const g of byId.get(a)!.teaches) known.add(g);
  return known;
}

/** Cercles disponibles : simple ; double seulement si l-double-cercle est garanti (ou en cours, ou acte 2). */
function allowedCircles(l: LessonDef): Set<string> {
  const c = new Set(['simple']);
  if (l.id === 'l-double-cercle' || ancestors(l).has('l-double-cercle')) c.add('double');
  return c;
}

describe('leçons — conformité à la bible', () => {
  it('contient exactement les 17 leçons, dans l’ordre, avec rang, requires, drapeaux et teaches identiques', () => {
    expect(LESSONS).toHaveLength(17);
    expect(LESSONS.map((l) => l.id)).toEqual(BIBLE.map((b) => b.id));
    for (const b of BIBLE) {
      const l = byId.get(b.id)!;
      expect(l.rank, b.id).toBe(b.rank);
      expect(l.requires, b.id).toEqual(b.requires);
      expect(l.teaches, b.id).toEqual(b.teaches);
      expect(l.requiresFlags ?? [], b.id).toEqual(b.flags ?? []);
    }
  });

  it('enseigne chacun des 29 glyphes exactement une fois', () => {
    const taught = LESSONS.flatMap((l) => l.teaches);
    expect(GLYPHS).toHaveLength(29);
    expect(taught).toHaveLength(GLYPHS.length);
    expect(new Set(taught).size).toBe(taught.length);
    expect([...taught].sort()).toEqual(GLYPHS.map((g) => g.id).sort());
  });

  it('requires : leçons existantes, de rang inférieur ou égal, sans cycle', () => {
    for (const l of LESSONS) {
      for (const r of l.requires) {
        expect(byId.has(r), `${l.id} → ${r}`).toBe(true);
        expect(byId.get(r)!.rank, `${l.id} → ${r}`).toBeLessThanOrEqual(l.rank);
      }
      expect(ancestors(l).has(l.id), `cycle via ${l.id}`).toBe(false);
    }
  });

  it('mentor et interlocuteurs sont des personnages de la bible', () => {
    for (const l of LESSONS) {
      expect(CHARACTERS, l.id).toContain(l.mentor);
      for (const s of l.steps) if (s.type === 'dialogue') expect(CHARACTERS, l.id).toContain(s.speaker);
    }
  });

  it('récompenses : savoir selon le rang, sans glyphes enseignés', () => {
    for (const l of LESSONS) {
      const [min, max] = isAct2(l) ? SAVOIR_ACT2 : SAVOIR_BY_RANK[l.rank];
      expect(l.rewards.savoir, l.id).toBeGreaterThanOrEqual(min);
      expect(l.rewards.savoir, l.id).toBeLessThanOrEqual(max);
      if (l.rewards.ink !== undefined) {
        expect(l.rewards.ink).toBeGreaterThanOrEqual(6);
        expect(l.rewards.ink).toBeLessThanOrEqual(12);
      }
      for (const g of l.teaches) expect(l.rewards.glyphs ?? [], l.id).not.toContain(g);
    }
  });
});

describe('leçons — structure pédagogique', () => {
  it('8 à 14 étapes, textes non vides', () => {
    for (const l of LESSONS) {
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(8);
      expect(l.steps.length, l.id).toBeLessThanOrEqual(14);
      expect(l.title.length).toBeGreaterThan(0);
      expect(l.summary.length).toBeGreaterThan(0);
      for (const s of l.steps) {
        const text = s.type === 'quiz' ? s.question : s.text;
        expect(text.trim().length, `${l.id} ${s.type}`).toBeGreaterThan(10);
      }
    }
  });

  it('au moins un observe et un trace (1 à 3 répétitions) par glyphe enseigné, sur des glyphes enseignés', () => {
    for (const l of LESSONS) {
      for (const g of l.teaches) {
        expect(glyphById.has(g), g).toBe(true);
        expect(l.steps.some((s) => s.type === 'trace' && s.glyph === g), `${l.id} trace ${g}`).toBe(true);
        expect(l.steps.some((s) => s.type === 'observe' && s.glyph === g), `${l.id} observe ${g}`).toBe(true);
      }
      for (const s of l.steps) {
        if (s.type === 'trace' || s.type === 'observe') expect(l.teaches, l.id).toContain(s.glyph);
        if (s.type === 'trace' && s.repetitions !== undefined) {
          expect(s.repetitions).toBeGreaterThanOrEqual(1);
          expect(s.repetitions).toBeLessThanOrEqual(3);
        }
      }
    }
  });

  it('seule l-duel n’enseigne aucun glyphe : ni observe ni trace, mais des quiz et des défis', () => {
    const empty = LESSONS.filter((l) => l.teaches.length === 0);
    expect(empty.map((l) => l.id)).toEqual(['l-duel']);
    const duel = empty[0];
    expect(duel.mentor).toBe('oriane');
    expect(duel.steps.some((s) => s.type === 'trace' || s.type === 'observe')).toBe(false);
    expect(duel.steps.filter((s) => s.type === 'quiz').length).toBeGreaterThanOrEqual(3);
    expect(duel.steps.filter((s) => s.type === 'challenge')).toHaveLength(2);
  });

  it('acte 2 : 10 à 14 étapes, 3 ou 4 quiz, 2 défis', () => {
    for (const l of LESSONS.filter(isAct2)) {
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(10);
      expect(l.steps.length, l.id).toBeLessThanOrEqual(14);
      const quizzes = l.steps.filter((s) => s.type === 'quiz').length;
      expect(quizzes, l.id).toBeGreaterThanOrEqual(3);
      expect(quizzes, l.id).toBeLessThanOrEqual(4);
      expect(l.steps.filter((s) => s.type === 'challenge'), l.id).toHaveLength(2);
    }
  });

  it('un défi n’arrive qu’après le tracé de tous les glyphes enseignés', () => {
    for (const l of LESSONS) {
      const firstChallenge = l.steps.findIndex((s) => s.type === 'challenge');
      if (firstChallenge < 0) continue;
      for (const g of l.teaches) {
        const t = l.steps.findIndex((s) => s.type === 'trace' && s.glyph === g);
        expect(t, `${l.id} ${g}`).toBeLessThan(firstChallenge);
      }
    }
  });

  it('2 à 4 quiz par leçon, 3 ou 4 choix distincts, réponse dans les bornes, explication', () => {
    for (const l of LESSONS) {
      const quizzes = l.steps.filter((s) => s.type === 'quiz');
      expect(quizzes.length, l.id).toBeGreaterThanOrEqual(2);
      expect(quizzes.length, l.id).toBeLessThanOrEqual(4);
      for (const q of quizzes) {
        if (q.type !== 'quiz') continue;
        expect(q.choices.length, q.question).toBeGreaterThanOrEqual(3);
        expect(q.choices.length, q.question).toBeLessThanOrEqual(4);
        expect(new Set(q.choices).size, q.question).toBe(q.choices.length);
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        expect(q.explanation.length, q.question).toBeGreaterThan(40);
      }
    }
  });

  it('1 ou 2 défis par leçon à partir de la deuxième, avec un indice', () => {
    for (const l of LESSONS) {
      const challenges = l.steps.filter((s) => s.type === 'challenge');
      if (l.id === 'l-premier-trait') continue;
      expect(challenges.length, l.id).toBeGreaterThanOrEqual(1);
      expect(challenges.length, l.id).toBeLessThanOrEqual(2);
      for (const c of challenges) if (c.type === 'challenge') expect(c.hint.length).toBeGreaterThan(10);
    }
  });
});

describe('leçons — chaque défi a une solution de référence faisable', () => {
  const keys: string[] = [];
  for (const l of LESSONS) {
    let i = 0;
    for (const s of l.steps) if (s.type === 'challenge') keys.push(`${l.id}#${i++}`);
  }

  it('la table SOLUTIONS couvre exactement les défis', () => {
    expect(Object.keys(SOLUTIONS).sort()).toEqual([...keys].sort());
  });

  for (const l of LESSONS) {
    const challenges = l.steps.filter((s) => s.type === 'challenge');
    challenges.forEach((c, i) => {
      if (c.type !== 'challenge') return;
      const key = `${l.id}#${i}`;
      it(key, () => {
        const sols = SOLUTIONS[key];
        expect(sols?.length, key).toBeGreaterThan(0);
        const known = knownGlyphs(l);
        const circles = allowedCircles(l);
        for (const draft of sols) {
          expect(circles.has(draft.circle), `${key} cercle ${draft.circle}`).toBe(true);
          expect(draft.ring.length).toBe(circleById.get(draft.circle)!.slots);
          expect(draft.ink).toBe('commune');
          for (const g of [draft.core, ...draft.ring]) if (g) expect(known.has(g), `${key} glyphe ${g}`).toBe(true);
          const effect = readSeal(draft);
          expect(unmetRequirements(effect, c.requirement), key).toEqual([]);
          expect(meetsRequirement(effect, c.requirement)).toBe(true);
        }
      });
    });
  }
});
