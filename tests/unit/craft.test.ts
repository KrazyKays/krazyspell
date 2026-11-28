import { describe, expect, it } from 'vitest';
import { readSeal, meetsRequirement } from '../../src/core/spell';
import { MASTERY } from '../../src/data/mastery';
import { GLYPHS } from '../../src/data/glyphs';
import { WEATHERS } from '../../src/data/weather';
import { TOOLS } from '../../src/data/tools';
import { MATERIALS } from '../../src/data/world';
import { solve } from './solver';
import type { SealDraft } from '../../src/core/types';

const d = (core: string, ring: (string | null)[], circle = 'simple'): SealDraft => ({
  circle,
  core,
  ring: [...ring, null, null, null, null, null].slice(0, circle === 'simple' ? 3 : 5),
  ink: 'commune',
});

describe('jalon 0.2 — règles d’artisanat', () => {
  it('tête du sceau : la pénalité du glyphe au nord est divisée par deux', () => {
    const head = readSeal(d('souffle', ['spirale', null, 'rayon']));
    const tail = readSeal(d('souffle', ['rayon', null, 'spirale']));
    expect(head.stability - tail.stability).toBe(5 - 2); // Spirale −10 → +5 ; Rayon −5 → +2
  });
  it('un vecteur en tête l’emporte sur son contraire', () => {
    const e = readSeal(d('souffle', ['attraction', 'equilibre', 'elan']));
    expect(e.vectors).toEqual(['attraction']);
    const neutral = readSeal(d('souffle', ['equilibre', 'attraction', 'elan']));
    expect(neutral.vectors).toEqual([]);
  });
  it('une ligature tient deux glyphes dans un emplacement, adjacents entre eux', () => {
    const lig = readSeal(d('flamme', ['rayon+amplification', null, null]));
    const flat = readSeal(d('flamme', ['rayon', 'amplification', null]));
    expect(lig.form).toBe('rayon');
    expect(lig.power).toBe(flat.power);
    expect(lig.inkCost).toBe(flat.inkCost + 1);
    expect(lig.notes.some((n) => n.text.startsWith('Ligature'))).toBe(true);
    expect(lig.notes.some((n) => n.kind === 'harmonie' && n.text.includes('Rayon ⟷ Amplification'))).toBe(true);
  });
  it('une ligature permet cinq glyphes dans un cercle simple', () => {
    const e = readSeal(d('flamme', ['rayon+amplification', 'elan+ephemere', 'attenuation']));
    expect(e.vectors).toEqual(['elan']);
    expect(e.duration).toBe('instant');
  });
  it('un cœur ne se ligature pas', () => {
    expect(readSeal(d('onde', ['flamme+liaison', null, null])).status).toBe('echec');
  });
  it('faveur du jour : +10 stabilité et −1 encre sur le cœur favorisé', () => {
    const base = readSeal(d('onde', []));
    const fav = readSeal(d('onde', []), { favored: ['eau'] });
    expect(fav.stability - base.stability).toBe(Math.min(10, 100 - base.stability));
    expect(fav.inkCost).toBe(base.inkCost - 1);
    expect(readSeal(d('flamme', []), { favored: ['eau'] }).stability).toBe(readSeal(d('flamme', [])).stability);
  });
  it('outils : calame (formes −1 encre), compas (grand cercle), diapason (sans conflit)', () => {
    expect(readSeal(d('flamme', ['sphere']), { tools: { formInkDiscount: true } }).inkCost).toBe(readSeal(d('flamme', ['sphere'])).inkCost - 1);
    const dbl = d('flamme', [], 'double');
    expect(readSeal(dbl, { tools: { largeCircleStability: 5 } }).stability).toBe(readSeal(dbl).stability + 5);
    const clean = d('roche', ['rempart']);
    expect(readSeal(clean, { tools: { harmonyStability: 5 } }).stability).toBe(Math.min(100, readSeal(clean).stability + 5));
    const conflicted = d('flamme', ['onde', 'liaison']);
    expect(readSeal(conflicted, { tools: { harmonyStability: 5 } }).stability).toBe(readSeal(conflicted).stability);
  });
  it('virtuosité : +3 de stabilité par glyphe virtuose', () => {
    const draft = d('flamme', ['rayon']);
    expect(readSeal(draft, { glyphLevels: { flamme: 4, rayon: 4 } }).stability).toBe(readSeal(draft).stability + 6);
  });
});

describe('défis de virtuosité', () => {
  it('un défi par glyphe', () => {
    expect(new Set(MASTERY.map((m) => m.glyph))).toEqual(new Set(GLYPHS.map((g) => g.id)));
  });
  for (const m of MASTERY) {
    it(`« ${m.title} » (${m.glyph}) est réalisable`, () => {
      const draft = solve(m.requirement, { mustUse: m.glyph });
      expect(draft, m.glyph).not.toBeNull();
      expect(meetsRequirement(readSeal(draft!), m.requirement)).toBe(true);
    });
  }
});

describe('données météo et outils', () => {
  it('matériaux valides', () => {
    const mats = new Set(MATERIALS.map((m) => m.id));
    for (const t of TOOLS) for (const m of Object.keys(t.inputs)) expect(mats.has(m), `${t.id}:${m}`).toBe(true);
    for (const w of WEATHERS) for (const loc of Object.values(w.gatherBonus ?? {})) for (const m of Object.keys(loc)) expect(mats.has(m)).toBe(true);
  });
});
