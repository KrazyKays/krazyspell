/**
 * Duels de sceaux (siège Game design) : chaque duel des actes 2 et 3 est gagnable par un joueur
 * qui lit et contre, et perdu par un joueur qui laisse tout passer.
 *
 * Le joueur simulé ne connaît que les glyphes de l’acte 1 (rangs 0 à 3) et ceux qu’exige
 * le duel (`requiresGlyphs`), au cercle simple ou double, à l’encre commune. À chaque passe,
 * il cherche avec le solveur borné un contre-sceau :
 *  - s’il n’y a aucune menace mais que l’adversaire trace un sceau différé, il prépare une
 *    GARDE (contre-sceau portant le Temps) qui l’attendra à la passe suivante ;
 *  - s’il y a plusieurs menaces, il tente une Sphère qui les contre toutes ;
 *  - sinon il contre la plus puissante.
 */
import { describe, expect, it } from 'vitest';
import type { DuelDef, Element, SealDraft, SpellRequirement } from '../../src/core/types';
import { readSeal } from '../../src/core/spell';
import { currentSeal, maxRounds, playRound, startDuel, threatsNow, type Threat } from '../../src/core/duel';
import { DUELS } from '../../src/data/duels';
import { COUNTERS } from '../../src/data/elements';
import { GLYPHS } from '../../src/data/glyphs';
import { solve } from './solver';

const ACT2_GLYPHS = ['echo', 'voile', 'memoire', 'temps'];
const ACT1_GLYPHS = GLYPHS.filter((g) => g.rank <= 3 && !ACT2_GLYPHS.includes(g.id)).map((g) => g.id);

const cache = new Map<string, SealDraft | null>();
function counterFor(req: SpellRequirement, glyphs: string[]): SealDraft | null {
  const key = JSON.stringify([req, glyphs]);
  if (!cache.has(key)) cache.set(key, solve(req, { glyphs, circles: ['simple', 'double'], maxRing: 3 }));
  return cache.get(key)!;
}

function counterReq(threats: Threat[], extra: SpellRequirement = {}): SpellRequirement | null {
  let els: Element[] | null = null;
  for (const t of threats) {
    const c = COUNTERS[t.effect.elements[0]] ?? [];
    els = els ? els.filter((e) => c.includes(e)) : [...c];
  }
  if (!els || !els.length) return null;
  return { element: els, minPower: Math.max(...threats.map((t) => t.effect.power)), ...extra };
}

/** Choisit le contre-sceau d’une passe (voir l’en-tête). */
function chooseAnswer(def: DuelDef, state: ReturnType<typeof startDuel>, glyphs: string[]): SealDraft | null {
  const threats = threatsNow(state, def);
  if (!threats.length) {
    const next = currentSeal(state, def);
    if (next.effect.delayed && glyphs.includes('temps')) {
      const req = counterReq([next], { delayed: true });
      return req ? counterFor(req, glyphs) : null;
    }
    return null;
  }
  if (threats.length > 1) {
    const req = counterReq(threats, { form: 'sphere' });
    const sphere = req && counterFor(req, glyphs);
    if (sphere) return sphere;
  }
  const strongest = [...threats].sort((a, b) => b.effect.power - a.effect.power);
  // Si une garde attend déjà l’une des menaces, contrer l’autre.
  const guarded = state.guard ? strongest.find((t) => (COUNTERS[t.effect.elements[0]] ?? []).includes(state.guard!.elements[0])) : undefined;
  for (const t of strongest.filter((x) => x !== guarded).concat(guarded ? [guarded] : [])) {
    const req = counterReq([t]);
    const d = req && counterFor(req, glyphs);
    if (d) return d;
  }
  return null;
}

function simulate(def: DuelDef, strategy: 'contre' | 'passe') {
  const glyphs = [...new Set([...ACT1_GLYPHS, ...def.requiresGlyphs])];
  const state = startDuel(def);
  const answers: string[] = [];
  for (let i = 0; i < maxRounds(def) + 1 && !state.outcome; i++) {
    const draft = strategy === 'contre' ? chooseAnswer(def, state, glyphs) : null;
    const effect = draft ? readSeal(draft) : null;
    const results = playRound(state, def, effect, draft);
    answers.push(`${draft ? `${draft.core}[${draft.ring.filter(Boolean).join(',')}]` : '—'} → ${results.map((r) => r.verdict).join('+') || 'rien'}`);
  }
  return { state, answers };
}

describe('duels des actes 2 et 3', () => {
  it('les 7 duels de la bible, aux bons lieux', () => {
    const loc = Object.fromEntries(DUELS.map((d) => [d.id, d.location]));
    expect(loc).toEqual({
      'd-oriane': 'atelier',
      'd-sentinelle': 'col',
      'd-copiste-gris': 'monastere',
      'd-gardien-cime': 'cime',
      'd-plume-grise': 'cime',
      'd-hameau': 'hameaux',
      'd-grand-archiviste': 'concile',
    });
    expect(DUELS.find((d) => d.id === 'd-grand-archiviste')!.opponent).toBe('archiviste');
    expect(DUELS.find((d) => d.id === 'd-oriane')!.friendly).toBe(true);
    expect(DUELS.find((d) => d.id === 'd-plume-grise')!.resolution).toBe(5);
  });

  for (const def of DUELS) {
    describe(def.id, () => {
      it('paramètres et textes', () => {
        expect(def.resolution).toBeGreaterThanOrEqual(2);
        expect(def.resolution).toBeLessThanOrEqual(def.id === 'd-grand-archiviste' ? 6 : 5);
        expect(def.concentration).toBeGreaterThanOrEqual(8);
        expect(def.concentration).toBeLessThanOrEqual(14);
        expect(def.seals.length).toBeGreaterThanOrEqual(3);
        expect(def.seals.length).toBeLessThanOrEqual(6);
        for (const t of [def.intro, def.outro, def.defeat]) expect(t.length).toBeGreaterThan(80);
        for (const g of def.requiresGlyphs) expect(GLYPHS.some((x) => x.id === g), g).toBe(true);
        expect(def.rewards.savoir ?? 0).toBeGreaterThanOrEqual(20);
        expect(def.rewards.savoir ?? 0).toBeLessThanOrEqual(60);
      });

      it('les sceaux adverses sont valides et contrables', () => {
        const glyphs = [...new Set([...ACT1_GLYPHS, ...def.requiresGlyphs])];
        for (const [i, s] of def.seals.entries()) {
          const e = readSeal(s.draft);
          expect(['stable', 'instable'], `${def.id} #${i} : ${e.notes.map((n) => n.text).join(' / ')}`).toContain(e.status);
          expect(s.draft.ink).toBe('commune');
          expect(s.line.length).toBeGreaterThan(10);
          const req = counterReq([{ effect: e, draft: s.draft, line: s.line, hidden: false, late: false }]);
          expect(req && counterFor(req, glyphs), `${def.id} #${i} : aucun contre`).not.toBeNull();
        }
      });

      it('un joueur qui lit et contre l’emporte', () => {
        const { state, answers } = simulate(def, 'contre');
        expect(state.outcome, `${def.id} : ${answers.join(' | ')} (concentration ${state.concentration})`).toBe('victoire');
        console.info(`${def.id} gagné en ${state.round} passes (concentration ${state.concentration}/${def.concentration}) : ${answers.join(' | ')}`);
      });

      it('un joueur qui laisse tout passer perd par épuisement de sa concentration', () => {
        const { state } = simulate(def, 'passe');
        expect(state.outcome).toBe('defaite');
        expect(state.concentration).toBe(0);
      });
    });
  }

  it('progression : lectures visibles, puis son, puis voilées, puis différées, puis tout à la fois', () => {
    const d = (id: string) => DUELS.find((x) => x.id === id)!;
    const effects = (id: string) => d(id).seals.map((s) => readSeal(s.draft));
    expect(d('d-oriane').seals.every((s) => !s.hidden)).toBe(true);
    expect(effects('d-oriane').every((e) => !e.delayed && !e.illusory)).toBe(true);
    expect(effects('d-sentinelle').filter((e) => ['son', 'silence', 'resonance', 'chant'].includes(e.elements[0])).length).toBeGreaterThanOrEqual(3);
    expect(d('d-copiste-gris').seals.filter((s) => s.hidden).length).toBeGreaterThanOrEqual(3);
    expect(effects('d-gardien-cime').filter((e) => e.delayed).length).toBeGreaterThanOrEqual(2);
    expect(effects('d-gardien-cime').some((e) => e.vectors.includes('spirale'))).toBe(true);
    const finale = effects('d-plume-grise');
    expect(new Set(finale.map((e) => e.elements[0])).size).toBeGreaterThanOrEqual(5);
    expect(finale.some((e) => e.delayed)).toBe(true);
    expect(d('d-plume-grise').seals.some((s) => s.hidden)).toBe(true);
  });

  it('acte 3 : le berger gris retourne tout, le Grand Archiviste combine voilé, différé et Résolution 5–6', () => {
    const d = (id: string) => DUELS.find((x) => x.id === id)!;
    const hameau = d('d-hameau');
    expect(hameau.seals.every((s) => s.draft.ring.includes('inversion'))).toBe(true);
    expect(hameau.seals.some((s) => s.hidden)).toBe(true);
    expect(hameau.seals.some((s) => readSeal(s.draft).delayed)).toBe(true);
    const arch = d('d-grand-archiviste');
    const effects = arch.seals.map((s) => readSeal(s.draft));
    expect(arch.resolution).toBeGreaterThanOrEqual(5);
    expect(arch.resolution).toBeLessThanOrEqual(6);
    expect(new Set(effects.map((e) => e.elements[0])).size).toBeGreaterThanOrEqual(5);
    expect(arch.seals.filter((s) => s.hidden).length).toBeGreaterThanOrEqual(2);
    expect(effects.filter((e) => e.delayed).length).toBeGreaterThanOrEqual(2);
    // Un sceau à la fois voilé et différé : il faut le lire, et le garder en tête une passe de plus.
    expect(arch.seals.some((s, i) => s.hidden && effects[i].delayed)).toBe(true);
    // Le premier sceau est le second ancrage lui-même : ancré et permanent.
    expect(effects[0].anchored && effects[0].duration === 'permanent').toBe(true);
  });

  it('gardien de la Cime : sans garde (Temps), deux sceaux arrivent ensemble et l’un passe', () => {
    const def = DUELS.find((x) => x.id === 'd-gardien-cime')!;
    const state = startDuel(def);
    playRound(state, def, null, null); // passe 0 : le sceau différé ne tombe pas encore
    expect(threatsNow(state, def).length).toBe(2);
  });
});
