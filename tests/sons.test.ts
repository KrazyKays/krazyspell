import { describe, expect, it } from 'vitest';
import { SON } from '../src/config';
import { ENCHAINEMENT } from '../src/systems/combat';
import { SONS, hauteur, sonAnnonce, synthetiser } from '../src/systems/sons';

describe('synthèse des sons', () => {
  it.each(SONS)('%s : court, sans saturation, sans clic au début ni à la fin', (son) => {
    const s = synthetiser(son, SON.frequence);
    const crete = Math.max(...s.map(Math.abs));
    expect(crete).toBeGreaterThan(0.2);
    expect(crete).toBeLessThanOrEqual(0.71);
    expect(s.length / SON.frequence).toBeLessThan(1.5);
    expect(Math.abs(s[0] ?? 1)).toBeLessThan(0.01);
    expect(Math.abs(s.at(-1) ?? 1)).toBeLessThan(0.01);
  });
});

describe('sons d’un sort', () => {
  it('chaque élément monte d’une note, puis la montée plafonne à l’octave', () => {
    const notes = [0, 1, 2, 3, 4, 5, 6, 20].map(hauteur);
    expect(notes).toEqual([0, 200, 400, 700, 900, 1200, 1200, 1200]);
  });

  it('les annonces ont leur son, l’Enchaînement le sien', () => {
    expect(sonAnnonce('reaction', ENCHAINEMENT)).toBe('enchainement');
    expect(sonAnnonce('reaction', 'Surcharge')).toBe('reaction');
    expect(sonAnnonce('terrain', 'Explosion')).toBe('explosion');
    expect(sonAnnonce('terrain', 'Encastré')).toBe('collision');
  });
});
