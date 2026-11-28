import { describe, expect, it } from 'vitest';
import { Game, newState, migrate, LIGATURE_FORGE_INK } from '../../src/core/game';
import { MASTERY } from '../../src/data/mastery';
import { solve } from './solver';
import { RANKS } from '../../src/data/world';

const fresh = () => {
  const g = new Game(newState('Testeur'));
  g.boot();
  return g;
};

describe('jalon 0.2 — partie', () => {
  it('une sauvegarde de la version 0.1 se charge avec les nouveaux champs', () => {
    const old = { ...newState('Ancien') } as Record<string, unknown>;
    delete old.tools;
    delete old.equipped;
    delete old.ligatures;
    const s = migrate(old);
    expect(s.tools).toEqual([]);
    expect(s.equipped).toEqual([]);
    expect(s.ligatures).toEqual([]);
  });

  it('la météo est reproductible et le jour 1 est brumeux', () => {
    const a = fresh();
    const b = fresh();
    expect(a.weather().id).toBe('brume');
    const days = Array.from({ length: 20 }, (_, i) => i + 2);
    expect(days.map((d) => a.weatherOf(d).id)).toEqual(days.map((d) => b.weatherOf(d).id));
    expect(new Set(days.map((d) => a.weatherOf(d).id)).size).toBeGreaterThan(2);
  });

  it('la faveur du jour s’applique hors leçons, pas en leçon', () => {
    const g = fresh();
    g.learnGlyph('onde');
    const draft = { circle: 'simple', core: 'onde', ring: [null, null, null], ink: 'commune' };
    expect(g.read(draft).inkCost).toBe(1);
    expect(g.read(draft, true).inkCost).toBe(2);
  });

  it('outils : fabrication, pupitre limité, effets', () => {
    const g = fresh();
    g.state.materials = { resine: 9, 'noix-galle': 9, suie: 9, 'plume-heron': 9, graines: 9 };
    g.state.rank = 1;
    g.buildTool('bocal-resine');
    g.buildTool('calame-heron');
    g.buildTool('loupe-lumen');
    expect(g.state.tools).toHaveLength(3);
    expect(g.state.equipped).toEqual(['bocal-resine', 'calame-heron']);
    expect(g.toggleTool('loupe-lumen')).toMatch(/pupitre/);
    const before = g.state.ink;
    g.craft('r-commune');
    expect(g.state.ink).toBe(before + 12 + 4);
    g.learnGlyph('flamme');
    g.learnGlyph('rayon');
    expect(g.read({ circle: 'simple', core: 'flamme', ring: ['rayon', null, null], ink: 'commune' }, true).inkCost).toBe(3);
  });

  it('ligatures : conditions, forge, usage', () => {
    const g = fresh();
    for (const id of ['flamme', 'rayon', 'amplification']) g.learnGlyph(id);
    expect(g.ligatureBlocker('rayon', 'amplification')).toMatch(/rang/);
    g.state.rank = 2;
    expect(g.ligatureBlocker('rayon', 'amplification')).toMatch(/étudiés/);
    g.state.glyphs.rayon = 2;
    g.state.glyphs.amplification = 2;
    expect(g.ligatureBlocker('flamme', 'rayon')).toMatch(/cœur/);
    const ink = g.state.ink;
    expect(g.forgeLigature('rayon', 'amplification')).toBeNull();
    expect(g.state.ink).toBe(ink - LIGATURE_FORGE_INK);
    const draft = { circle: 'simple', core: 'flamme', ring: ['rayon+amplification', null, null], ink: 'commune' };
    const res = g.cast(draft);
    expect(res.error).toBeUndefined();
    expect(g.state.glyphUses.amplification).toBe(1);
    expect(g.cannotPay({ ...draft, ring: ['amplification+rayon', null, null] }, g.read(draft))).toMatch(/tracer/);
  });

  it('virtuosité : un défi réussi fait passer le glyphe au niveau 4', () => {
    const g = fresh();
    const m = MASTERY.find((x) => x.glyph === 'flamme')!;
    const draft = solve(m.requirement, { mustUse: 'flamme' })!;
    for (const id of [draft.core, ...draft.ring]) if (id) for (const p of id.split('+')) g.learnGlyph(p);
    g.state.rank = 2;
    g.state.lessonsDone.push('l-double-cercle');
    expect(g.attemptMastery('flamme', draft).ok).toBe(false); // pas encore maîtrisé
    g.state.glyphs.flamme = 3;
    g.state.ink = 100;
    const savoir = g.state.savoir;
    const r = g.attemptMastery('flamme', draft);
    expect(r.ok, r.message).toBe(true);
    expect(g.state.glyphs.flamme).toBe(4);
    expect(g.state.savoir).toBeGreaterThanOrEqual(savoir + m.savoir);
    expect(RANKS.length).toBe(5);
  });

  it('le repos tient compte de la pierre à encre', () => {
    const g = fresh();
    g.state.tools = ['pierre-a-encre'];
    g.state.equipped = ['pierre-a-encre'];
    const ink = g.state.ink;
    g.rest();
    expect(g.state.ink).toBe(ink + 8 + 3);
  });
});
