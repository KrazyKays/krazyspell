import { describe, expect, it } from 'vitest';
import { lireOptions, ecrireOptions, vitesseSuivante } from '../src/systems/options';

function memoire(contenu?: string) {
  const m = new Map<string, string>();
  if (contenu !== undefined) m.set('krazyspell.options', contenu);
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

describe('options', () => {
  it('par défaut : vitesse ×1 (stockage vide, corrompu ou d’une autre version)', () => {
    expect(lireOptions(memoire())).toEqual({ vitesse: 1 });
    expect(lireOptions(memoire('{pas du json'))).toEqual({ vitesse: 1 });
    expect(lireOptions(memoire('{"version":99,"data":{"vitesse":4}}'))).toEqual({ vitesse: 1 });
    expect(lireOptions(memoire('{"version":1,"data":{"vitesse":3}}'))).toEqual({ vitesse: 1 });
    expect(lireOptions(undefined)).toEqual({ vitesse: 1 });
  });

  it('relit ce qui a été écrit', () => {
    const stockage = memoire();
    ecrireOptions(stockage, { vitesse: 4 });
    expect(lireOptions(stockage)).toEqual({ vitesse: 4 });
  });

  it('un stockage qui refuse l’écriture ne fait pas planter le jeu', () => {
    const plein = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => ecrireOptions(plein, { vitesse: 2 })).not.toThrow();
  });

  it('la vitesse tourne ×1 → ×2 → ×4 → ×1', () => {
    expect([1, 2, 4].map((v) => vitesseSuivante(v as 1 | 2 | 4))).toEqual([2, 4, 1]);
  });
});
