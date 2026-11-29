import { describe, expect, it } from 'vitest';
import { ENDING_FRAGMENTS } from '../../src/data/endings';
import { STORY } from '../../src/data/story';
import { CHARACTERS } from '../../src/data/characters';
import { composeEnding, HAND_CANDIDATES } from '../../src/core/pact';

const SPEAKERS = new Set(CHARACTERS.map((c) => c.id));

/** Choix de scènes contractuels (docs/COUNCIL.md, acte 3). */
const BIBLE_CHOICES: Record<string, string[][]> = {
  's-plume-d-isaure': [['plume-rendue'], ['plume-gardee']],
  's-voix-de-jessamine': [['verite-repandue'], ['verite-reservee']],
  's-concile': [['voix-au-concile'], ['silence-au-concile']],
  's-plume-haute': [['oriane-maitresse'], ['ysaline-reste']],
};

const VOIES = ['pacte-consenti', 'second-ancrage', 'effacement'];

/** Groupes de fragments mutuellement exclusifs : au plus un fragment par groupe dans un épilogue. */
const EXCLUSIVE_GROUPS: string[][] = [
  ['ouverture-pacte', 'ouverture-ancrage', 'ouverture-effacement'],
  ['isaure-reconciliee', 'isaure-sans-plume', 'isaure-ancrage', 'isaure-au-bord'],
  ['oriane-maitresse', 'ysaline-reste', 'oriane-gardienne'],
  ['tibo-cime', 'tibo-plume-haute'],
  ['val-verite-repandue', 'val-verite-reservee'],
  ['ordre-voix', 'ordre-silence'],
  ['basile-main', 'basile-phare'],
  ['aubin-main', 'aubin-cloche'],
  ['interdits-intacts', 'interdits-froles', 'ouverture-ancrage'],
];
/** Groupes dont exactement un fragment doit toujours être joué. */
const ALWAYS_ONE: string[][] = EXCLUSIVE_GROUPS.slice(0, 8);

function* combinations() {
  const binaries = Object.values(BIBLE_CHOICES);
  for (const voie of VOIES)
    for (const left of HAND_CANDIDATES)
      for (let mask = 0; mask < 1 << binaries.length; mask++)
        for (const transgressions of [0, 1]) {
          const hands = HAND_CANDIDATES.filter((h) => h !== left);
          const choiceFlags = binaries.map((opts, i) => opts[(mask >> i) & 1]).flat();
          const flags = [voie, 'sceau-final-trace', 'fin-acte-3', 'sept-mains', ...hands.map((h) => `main:${h}`), ...choiceFlags];
          yield { label: `${voie} / sans ${left} / ${choiceFlags.join(',')} / t=${transgressions}`, state: { flags, hands, transgressions } };
        }
}

describe('épilogue composé — données', () => {
  it('ids uniques, 16 à 24 fragments de 3 à 7 répliques', () => {
    const ids = ENDING_FRAGMENTS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(16);
    expect(ids.length).toBeLessThanOrEqual(24);
    for (const f of ENDING_FRAGMENTS) {
      expect(f.lines.length, f.id).toBeGreaterThanOrEqual(3);
      expect(f.lines.length, f.id).toBeLessThanOrEqual(7);
    }
  });
  it('speakers valides (épilogue et scènes, répliques de choix comprises)', () => {
    for (const f of ENDING_FRAGMENTS) for (const l of f.lines) expect(SPEAKERS.has(l.speaker), `${f.id} : ${l.speaker}`).toBe(true);
    for (const s of STORY) {
      for (const l of s.lines) expect(SPEAKERS.has(l.speaker), `${s.id} : ${l.speaker}`).toBe(true);
      for (const o of s.choice?.options ?? []) for (const l of o.reply ?? []) expect(SPEAKERS.has(l.speaker), `${s.id}/${o.id} : ${l.speaker}`).toBe(true);
    }
  });
  it('les groupes exclusifs ne citent que des fragments existants', () => {
    const ids = new Set(ENDING_FRAGMENTS.map((f) => f.id));
    for (const g of EXCLUSIVE_GROUPS) for (const id of g) expect(ids.has(id), id).toBe(true);
  });
  it('une clôture inconditionnelle, jouée en dernier', () => {
    const last = ENDING_FRAGMENTS[ENDING_FRAGMENTS.length - 1];
    expect(Object.keys(last.when)).toEqual([]);
    expect(last.lines.map((l) => l.text).join(' ')).toMatch(/\{player\}/);
  });
});

describe('acte 3 — scènes de choix', () => {
  it('drapeaux de choix conformes à la bible', () => {
    for (const [id, expected] of Object.entries(BIBLE_CHOICES)) {
      const sc = STORY.find((s) => s.id === id);
      expect(sc, id).toBeDefined();
      const opts = sc!.choice!.options;
      expect(opts.map((o) => o.flags)).toEqual(expected);
      for (const o of opts) {
        expect(o.reply?.length ?? 0, `${id}/${o.id}`).toBeGreaterThanOrEqual(2);
        expect(o.reply?.length ?? 0, `${id}/${o.id}`).toBeLessThanOrEqual(4);
      }
      expect(new Set(opts.map((o) => o.id)).size).toBe(opts.length);
    }
  });
  it('scènes contractuelles : déclencheurs et drapeaux', () => {
    const byId = new Map(STORY.map((s) => [s.id, s]));
    expect(byId.get('s-acte-3')!.trigger).toEqual({ type: 'flag', flag: 'fin-acte-2' });
    expect(byId.get('s-acte-3')!.setsFlags).toContain('chapitre-7');
    expect(byId.get('s-le-sceau-final')!.trigger).toEqual({ type: 'flag', flag: 'sceau-final-trace' });
    expect(byId.get('s-le-sceau-final')!.setsFlags).toContain('fin-acte-3');
    const ends = new Map(STORY.filter((s) => s.trigger.type === 'questDone').map((s) => [(s.trigger as { quest: string }).quest, s]));
    for (const q of ['q7-retour', 'q7-hameaux-gris', 'q7-la-voix-de-jessamine', 'q8-concile', 'q8-le-grand-archiviste', 'q8-sept-mains', 'q9-la-source'])
      expect(ends.has(q), q).toBe(true);
    expect(ends.get('q7-la-voix-de-jessamine')!.setsFlags).toContain('chapitre-8');
    expect(ends.get('q8-sept-mains')!.setsFlags).toContain('chapitre-9');
    // Les choix sont joués avant le sceau final : aucun ne dépend de sceau-final-trace ni de fin-acte-3.
    for (const id of Object.keys(BIBLE_CHOICES)) {
      const t = byId.get(id)!.trigger;
      expect(t.type === 'flag' && ['sceau-final-trace', 'fin-acte-3'].includes(t.flag), id).toBe(false);
    }
    // Chaque drapeau déclencheur d’une scène d’acte 3 est posé par une autre scène (ou par le moteur).
    const posed = new Set(STORY.flatMap((s) => s.setsFlags ?? []).concat(['sceau-final-trace']));
    for (const s of STORY) if (s.trigger.type === 'flag') expect(posed.has(s.trigger.flag) || s.trigger.flag === 'premier-interdit', s.id).toBe(true);
  });
});

describe('épilogue composé — toutes les combinaisons', () => {
  it('3 voies × 8 mains laissées × 16 choix × transgressions 0/1 : cohérent', () => {
    let n = 0;
    for (const { label, state } of combinations()) {
      n++;
      const ids = composeEnding(ENDING_FRAGMENTS, state).map((f) => f.id);
      expect(ids.length, label).toBeGreaterThanOrEqual(6);
      for (const g of EXCLUSIVE_GROUPS) expect(g.filter((id) => ids.includes(id)).length, `${label} : ${g.join(' | ')}`).toBeLessThanOrEqual(1);
      for (const g of ALWAYS_ONE) expect(g.filter((id) => ids.includes(id)).length, `${label} : ${g[0]}…`).toBe(1);
      expect(ids[ids.length - 1], label).toBe('cloture-transmission');
    }
    expect(n).toBe(3 * 8 * 16 * 2);
  });
});
