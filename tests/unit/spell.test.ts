import { describe, expect, it } from 'vitest';
import { readSeal, meetsRequirement, unmetRequirements, signatureOf } from '../../src/core/spell';
import { GLYPHS, CIRCLES } from '../../src/data/glyphs';
import type { SealDraft } from '../../src/core/types';

const d = (core: string | null, ring: (string | null)[], circle = 'simple', ink = 'commune'): SealDraft => {
  const slots = CIRCLES.find((c) => c.id === circle)!.slots;
  return { circle, core, ring: [...ring, ...Array(slots).fill(null)].slice(0, slots), ink };
};

describe('lecture des sceaux', () => {
  it('un sceau sans cœur est incomplet', () => {
    expect(readSeal(d(null, [])).status).toBe('incomplet');
  });
  it('un modulateur ne peut pas occuper le centre', () => {
    expect(readSeal(d('amplification', [])).status).toBe('echec');
  });
  it('une Flamme seule : feu au contact, puissance 3, stable', () => {
    const e = readSeal(d('flamme', []));
    expect(e).toMatchObject({ status: 'stable', elements: ['feu'], form: 'contact', power: 3, duration: 'bref', inkCost: 2, stability: 85 });
  });
  it('les harmonies adjacentes et avec le cœur sont comptées', () => {
    const e = readSeal(d('flamme', ['rayon', 'amplification']));
    // 90 −5 (flamme) −5 (rayon) −15 (ampli) +8 (rayon⟷ampli) +5 +5 (cœur) +2 (Rayon en tête : −5/2)
    expect(e.stability).toBe(85);
    expect(e.power).toBe(5);
    expect(e.form).toBe('rayon');
  });
  it('un emplacement vide rompt l’adjacence', () => {
    const a = readSeal(d('onde', ['rayon', 'sphere', null]));
    const b = readSeal(d('onde', ['rayon', null, 'sphere'], 'double'));
    expect(a.status).toBe('echec'); // deux formes
    expect(b.notes.some((n) => n.kind === 'conflit' && n.text.includes('Rayon'))).toBe(false);
  });
  it('deux formes sont fatales', () => {
    const e = readSeal(d('onde', ['rayon', 'sphere']));
    expect(e.status).toBe('echec');
    expect(e.notes.some((n) => n.text.includes('Formes rivales'))).toBe(true);
  });
  it('un second cœur sans Liaison déchire le sceau', () => {
    expect(readSeal(d('onde', ['flamme'])).status).toBe('echec');
  });
  it('Feu + Eau liés donnent la Vapeur ; l’Équilibre la stabilise', () => {
    const raw = readSeal(d('flamme', ['onde', 'liaison']));
    expect(raw.elements).toEqual(['vapeur']);
    expect(raw.status).toBe('instable');
    const balanced = readSeal(d('onde', ['flamme', 'liaison', 'equilibre']));
    expect(balanced.elements).toEqual(['vapeur']);
    expect(balanced.status).toBe('stable');
  });
  it('deux cœurs sans fusion connue produisent une dissonance', () => {
    const e = readSeal(d('lueur', ['seve', 'liaison', 'equilibre'], 'double'));
    expect(e.notes.some((n) => n.text.startsWith('Dissonance'))).toBe(true);
  });
  it('l’Inversion change le Givre en Feu', () => {
    expect(readSeal(d('givre', ['inversion', 'equilibre'])).elements).toEqual(['feu']);
  });
  it('Persistance + Ancrage = permanent ; Éphémère = instantané ; Courant au moins durable', () => {
    expect(readSeal(d('lueur', ['persistance', 'ancrage'])).duration).toBe('permanent');
    expect(readSeal(d('flamme', ['ephemere'])).duration).toBe('instant');
    expect(readSeal(d('souffle', ['courant'])).duration).toBe('durable');
  });
  it('Amplification et Atténuation se contredisent', () => {
    const e = readSeal(d('flamme', ['amplification', null, 'attenuation']));
    expect(e.notes.some((n) => n.kind === 'contradiction')).toBe(true);
  });
  it('le cercle double ajoute 1 de puissance et multiplie l’encre par 1,5', () => {
    const e = readSeal(d('flamme', [], 'double'));
    expect(e.power).toBe(4);
    expect(e.inkCost).toBe(3);
  });
  it('un glyphe maîtrisé coûte 1 encre de moins', () => {
    expect(readSeal(d('roche', []), { glyphLevels: { roche: 3 } }).inkCost).toBe(2);
  });
  it('la lecture est déterministe', () => {
    const draft = d('souffle', ['spirale', 'elan', 'amplification'], 'double');
    expect(readSeal(draft)).toEqual(readSeal(draft));
  });
  it('la signature ignore la puissance', () => {
    const a = readSeal(d('flamme', ['rayon']));
    const b = readSeal(d('flamme', ['rayon', 'amplification']));
    expect(signatureOf(a)).toBe(signatureOf(b));
  });
  it('vérifie les exigences', () => {
    const e = readSeal(d('flamme', ['rayon']));
    expect(meetsRequirement(e, { element: 'feu', form: 'rayon' })).toBe(true);
    expect(unmetRequirements(e, { minPower: 6 })).toHaveLength(1);
  });
});

describe('cohérence des glyphes', () => {
  it('ids uniques, relations vers des glyphes existants, tracés non vides', () => {
    const ids = new Set(GLYPHS.map((g) => g.id));
    expect(ids.size).toBe(GLYPHS.length);
    for (const g of GLYPHS) {
      for (const r of [...(g.harmonies ?? []), ...(g.conflicts ?? [])]) expect(ids.has(r), `${g.id} → ${r}`).toBe(true);
      expect(g.path.length).toBeGreaterThan(10);
      expect(g.properties).toHaveLength(3);
      if (g.family === 'coeur') expect(g.element).toBeDefined();
    }
  });
  it('aucune paire n’est à la fois en harmonie et en conflit', () => {
    for (const a of GLYPHS)
      for (const b of GLYPHS) {
        const harm = a.harmonies?.includes(b.id) || b.harmonies?.includes(a.id);
        const conf = a.conflicts?.includes(b.id) || b.conflicts?.includes(a.id);
        expect(harm && conf, `${a.id}/${b.id}`).toBeFalsy();
      }
  });
});
