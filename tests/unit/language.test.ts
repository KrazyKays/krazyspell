import { describe, expect, it } from 'vitest';
import { LEXICON, lookup } from '../../src/lang/lexicon';
import { analyze } from '../../src/lang/spell';

describe('lexique', () => {
  it('dérive les formes verlan par inversion des syllabes', () => {
    expect(lookup('ravo')?.meaning).toBe('glace');
    expect(lookup('rido')?.meaning).toBe('detruire');
    expect(lookup('véta')?.meaning).toBe('attirer');
    expect(lookup('lasté')?.meaning).toBe('sol');
    expect(lookup('niva')?.meaning).toBe('cendre');
  });
  it('accepte une saisie sans accents', () => {
    expect(lookup('selu')?.text).toBe('sélu');
    expect(lookup('MENU')?.text).toBe('ménu');
  });
  it("n'a pas de doublons", () => {
    const texts = LEXICON.map((w) => w.text);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('analyse des sorts', () => {
  it('lit un sort bien formé', () => {
    const s = analyze('dori vora pila');
    expect(s).toMatchObject({ verb: 'creer', essence: 'feu', forme: 'boule', magnitude: 1, fizzle: false, backfire: false });
    expect(s.syllables).toBe(6);
  });
  it('intensifie par redoublement', () => {
    expect(analyze('dori vora pila pila').magnitude).toBe(2);
    expect(analyze('dori-vora-vora pila-pila').magnitude).toBe(3);
  });
  it('devient instable au-delà', () => {
    const s = analyze('dori vora vora pila pila pila');
    expect(s.unstable).toBe(true);
  });
  it('retourne le sort si le geste ne vient pas en premier', () => {
    const s = analyze('vora dori pila');
    expect(s.backfire).toBe(true);
    expect(s.fizzle).toBe(false);
  });
  it("laisse échapper l'essence sans geste", () => {
    const s = analyze('vora pila');
    expect(s.fizzle).toBe(true);
    expect(s.leak).toEqual(['feu']);
  });
  it('signale les mots inconnus sans tout annuler', () => {
    const s = analyze('dori blop vora');
    expect(s.mishaps).toContainEqual({ kind: 'inconnu', raw: 'blop' });
    expect(s.essence).toBe('feu');
  });
  it('transforme dans le sens indiqué par mo', () => {
    expect(analyze('ménu sélu pila mo kami')).toMatchObject({ verb: 'transformer', essence: 'eau', into: 'pierre' });
    expect(analyze('ménu kami mo sélu')).toMatchObject({ essence: 'pierre', into: 'eau' });
  });
  it('rate une transformation sans destination', () => {
    const s = analyze('ménu sélu pila');
    expect(s.fizzle).toBe(true);
    expect(s.mishaps).toContainEqual({ kind: 'sansDestination' });
  });
});
