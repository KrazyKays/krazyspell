import { describe, expect, it } from 'vitest';
import { readSeal } from '../../src/core/spell';
import { readPact, composeEnding, conditionMet, HAND_CANDIDATES } from '../../src/core/pact';
import { Game, newState } from '../../src/core/game';
import type { SealDraft } from '../../src/core/types';

export const PACT_DRAFT: SealDraft = { circle: 'etoile', core: 'echo', ring: ['seuil', 'temps', 'equilibre', 'miroir', 'attenuation', null, null], ink: 'commune' };

describe('acte 3 — le sceau final', () => {
  it('un pacte consenti est traçable dans le Cercle étoilé', () => {
    const e = readSeal(PACT_DRAFT);
    const r = readPact(PACT_DRAFT, e);
    expect(r.missing).toEqual([]);
    expect(r.kind).toBe('pacte');
  });
  it('sans Seuil ou avec Ancrage, ce n’est pas un pacte', () => {
    const noSeuil = { ...PACT_DRAFT, ring: ['temps', 'equilibre', 'miroir', 'attenuation', null, null, null] };
    expect(readPact(noSeuil, readSeal(noSeuil)).kind).toBeNull();
    expect(readPact(noSeuil, readSeal(noSeuil)).missing.join(' ')).toMatch(/Seuil/);
  });
  it('le second ancrage et l’effacement sont reconnus', () => {
    const anc: SealDraft = { circle: 'etoile', core: 'lueur', ring: ['ancrage', 'persistance', 'equilibre', null, null, null, null], ink: 'commune' };
    expect(readPact(anc, readSeal(anc)).kind).toBe('ancrage');
    const eff: SealDraft = { circle: 'etoile', core: 'echo', ring: ['inversion', 'equilibre', 'sphere', null, null, null, null], ink: 'commune' };
    expect(readPact(eff, readSeal(eff)).kind).toBe('effacement');
  });
});

describe('acte 3 — choix, sept mains, épilogue', () => {
  it('les sept mains : exactement 7 parmi 8', () => {
    const g = new Game(newState('T'));
    expect(g.setHands(HAND_CANDIDATES.slice(0, 6))).toMatch(/7/);
    expect(g.setHands(HAND_CANDIDATES.slice(0, 7))).toBeNull();
    expect(g.hasFlag('main:tibo')).toBe(false);
    expect(g.hasFlag('main:ysaline')).toBe(true);
  });
  it('transgressions comptées à chaque Interdit frôlé', () => {
    const g = new Game(newState('T'));
    g.discover('Le Premier Interdit');
    g.discover('Le Premier Interdit');
    expect(g.state.transgressions).toBe(2);
  });
  it('conditions d’épilogue', () => {
    const s = { flags: ['pacte-consenti'], hands: ['tibo'], transgressions: 0 };
    expect(conditionMet({ flags: ['pacte-consenti'], handsInclude: ['tibo'], maxTransgressions: 0 }, s)).toBe(true);
    expect(conditionMet({ notFlags: ['pacte-consenti'] }, s)).toBe(false);
    expect(composeEnding([{ id: 'a', when: {}, lines: [] }, { id: 'b', when: { minTransgressions: 1 }, lines: [] }], s).map((f) => f.id)).toEqual(['a']);
  });
  it('tracer le sceau final pose le drapeau de la voie choisie', () => {
    const g = new Game(newState('T'));
    for (const id of ['echo', 'seuil', 'temps', 'equilibre', 'miroir', 'attenuation']) g.learnGlyph(id);
    g.state.rank = 4;
    g.state.ink = 100;
    const r = g.traceFinalSeal(PACT_DRAFT);
    expect(r.kind).toBe('pacte');
    expect(g.hasFlag('pacte-consenti')).toBe(true);
    expect(g.traceFinalSeal(PACT_DRAFT).error).toBeTruthy();
  });
});
