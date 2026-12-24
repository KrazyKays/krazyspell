import { describe, expect, it } from 'vitest';
import { MUSIQUE } from '../src/config';
import {
  THEMES,
  composer,
  dureeTheme,
  frequenceNote,
  lireVoix,
  voixDe,
} from '../src/systems/musique';

describe('partitions', () => {
  it('lit attaques, tenues et silences', () => {
    expect(lireVoix('A4 - . | x Bb3 -')).toEqual({
      cases: 6,
      attaques: [
        [0, 'A4', 2],
        [3, 'x', 1],
        [4, 'Bb3', 2],
      ],
    });
    expect(frequenceNote('A4')).toBe(440);
    expect(frequenceNote('C4')).toBeCloseTo(261.63, 1);
    expect(() => frequenceNote('H4')).toThrow();
  });

  it.each(THEMES)('%s : boucle de 30 à 60 s, voix et mesures toutes complètes', (theme) => {
    expect(dureeTheme(theme)).toBeGreaterThanOrEqual(30);
    expect(dureeTheme(theme)).toBeLessThanOrEqual(60);
    const mesure = theme === 'calme' ? 6 : 8;
    const total = Math.max(...voixDe(theme).map((v) => lireVoix(v.notes).cases));
    for (const { notes } of voixDe(theme)) {
      for (const m of notes.split('|')) expect(lireVoix(m).cases, m).toBe(mesure);
      expect(total % lireVoix(notes).cases).toBe(0);
      expect(notes).not.toMatch(/\.[\s|]+-/); // une tenue après un silence serait une faute
    }
  });
});

describe('composition', () => {
  it.each(THEMES)('%s : sans saturation, et la boucle se referme sans clic', (theme) => {
    const s = composer(theme, 8000);
    const crete = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(crete).toBeLessThan(0.8);
    const moyen = Math.sqrt(s.reduce((t, v) => t + v * v, 0) / s.length);
    expect(moyen).toBeCloseTo(MUSIQUE.niveau, 4);
    expect(Math.abs((s[0] ?? 1) - (s.at(-1) ?? -1))).toBeLessThan(0.05);
  });
});
