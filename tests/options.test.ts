import { describe, expect, it } from 'vitest';
import { lireOptions, ecrireOptions, vitesseSuivante, volumeSuivant } from '../src/systems/options';

function memoire(contenu?: string) {
  const m = new Map<string, string>();
  if (contenu !== undefined) m.set('krazyspell.options', contenu);
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

describe('options', () => {
  it('par défaut : vitesse ×1, volume moyen (stockage vide, corrompu ou d’une autre version)', () => {
    expect(lireOptions(memoire())).toEqual({ vitesse: 1, volume: 2, musique: 2 });
    expect(lireOptions(memoire('{pas du json'))).toEqual({ vitesse: 1, volume: 2, musique: 2 });
    expect(lireOptions(memoire('{"version":99,"data":{"vitesse":4}}'))).toEqual({
      vitesse: 1,
      volume: 2,
      musique: 2,
    });
    expect(lireOptions(memoire('{"version":1,"data":{"vitesse":3}}'))).toEqual({
      vitesse: 1,
      volume: 2,
      musique: 2,
    });
    expect(lireOptions(undefined)).toEqual({ vitesse: 1, volume: 2, musique: 2 });
  });

  it('relit ce qui a été écrit', () => {
    const stockage = memoire();
    ecrireOptions(stockage, { vitesse: 4, volume: 0, musique: 1 });
    expect(lireOptions(stockage)).toEqual({ vitesse: 4, volume: 0, musique: 1 });
  });

  it('un stockage qui refuse l’écriture ne fait pas planter le jeu', () => {
    const plein = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => ecrireOptions(plein, { vitesse: 2, volume: 2, musique: 2 })).not.toThrow();
  });

  it('la vitesse tourne ×1 → ×2 → ×4 → ×1', () => {
    expect([1, 2, 4].map((v) => vitesseSuivante(v as 1 | 2 | 4))).toEqual([2, 4, 1]);
  });

  it('des options d’avant le son gardent leur vitesse ; un volume invalide redevient moyen', () => {
    const lire = (data: string) => lireOptions(memoire(`{"version":1,"data":${data}}`));
    expect(lire('{"vitesse":4}')).toEqual({ vitesse: 4, volume: 2, musique: 2 });
    expect(lire('{"vitesse":4,"volume":7}')).toEqual({ vitesse: 4, volume: 2, musique: 2 });
  });

  it('le son coupé avant l’arrivée de la musique coupe aussi la musique, sauf réglage contraire', () => {
    const lire = (data: string) => lireOptions(memoire(`{"version":1,"data":${data}}`));
    expect(lire('{"vitesse":1,"volume":0}').musique).toBe(0);
    expect(lire('{"vitesse":1,"volume":0,"musique":3}').musique).toBe(3);
  });

  it('le volume tourne Fort → Moyen → Faible → Muet → Fort', () => {
    expect(([3, 2, 1, 0] as const).map(volumeSuivant)).toEqual([2, 1, 0, 3]);
  });
});
