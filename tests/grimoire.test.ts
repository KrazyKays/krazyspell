import { describe, expect, it } from 'vitest';
import { COMBAT } from '../src/config';
import {
  type Grimoire,
  ajouter,
  deplacer,
  disponibles,
  jouable,
  retirer,
  sortValide,
  tournerDirection,
} from '../src/systems/grimoire';
import type { Maillon } from '../src/systems/combat';

// Kit de départ du GDD §4 : 2 Impact, 1 Trait, 1 Flamme, 1 Givre, 1 Repousser ; 4 emplacements.
const IMPACT: Maillon = { type: 'impact' };
const TRAIT: Maillon = { type: 'trait' };
const FLAMME: Maillon = { type: 'element', element: 'flamme' };
const GIVRE: Maillon = { type: 'element', element: 'givre' };
const REPOUSSER: Maillon = { type: 'repousser', direction: 'haut' };
const KIT: readonly Maillon[] = [IMPACT, IMPACT, TRAIT, FLAMME, GIVRE, REPOUSSER];
const VIDE: Grimoire = [[], [], [], []];

describe('exemplaires', () => {
  it('un grimoire vide laisse tout le kit disponible', () => {
    expect(disponibles(KIT, VIDE)).toEqual(KIT);
  });

  it('un exemplaire placé dans un sort n’est plus disponible, quel que soit son réglage', () => {
    const grimoire: Grimoire = [[IMPACT, { type: 'repousser', direction: 'gauche' }], [], [], []];
    expect(disponibles(KIT, grimoire)).toEqual([IMPACT, TRAIT, FLAMME, GIVRE]);
  });

  it('on ne peut pas ajouter un maillon dont tous les exemplaires sont pris', () => {
    const grimoire = ajouter(KIT, VIDE, 0, FLAMME);
    expect(ajouter(KIT, grimoire, 1, FLAMME)).toBe(grimoire);
  });
});

describe('ajout', () => {
  it('un maillon s’ajoute en bas de la chaîne', () => {
    const g = ajouter(KIT, ajouter(KIT, ajouter(KIT, VIDE, 2, IMPACT), 2, GIVRE), 2, FLAMME);
    expect(g[2]).toEqual([IMPACT, GIVRE, FLAMME]);
  });

  it('une forme se place toujours en tête', () => {
    const g = ajouter(KIT, ajouter(KIT, VIDE, 0, FLAMME), 0, TRAIT);
    expect(g[0]).toEqual([TRAIT, FLAMME]);
  });

  it('un sort n’a qu’une seule forme', () => {
    const g = ajouter(KIT, VIDE, 0, IMPACT);
    expect(ajouter(KIT, g, 0, TRAIT)).toBe(g);
  });
});

describe('réglage de la chaîne', () => {
  const sort: Grimoire = [[IMPACT, FLAMME, REPOUSSER], [], [], []];

  it('retirer rend l’exemplaire à l’inventaire', () => {
    const g = retirer(sort, 0, 1);
    expect(g[0]).toEqual([IMPACT, REPOUSSER]);
    expect(disponibles(KIT, g)).toContainEqual(FLAMME);
  });

  it('déplacer échange un maillon avec son voisin', () => {
    expect(deplacer(sort, 0, 2, -1)[0]).toEqual([IMPACT, REPOUSSER, FLAMME]);
    expect(deplacer(sort, 0, 1, 1)[0]).toEqual([IMPACT, REPOUSSER, FLAMME]);
  });

  it('la forme ne bouge pas, et rien ne passe au-dessus d’elle ni hors de la chaîne', () => {
    expect(deplacer(sort, 0, 0, 1)).toBe(sort);
    expect(deplacer(sort, 0, 1, -1)).toBe(sort);
    expect(deplacer(sort, 0, 2, 1)).toBe(sort);
  });

  it('la direction de Repousser tourne : haut → droite → bas → gauche → haut', () => {
    const suite = [];
    let g = sort;
    for (let i = 0; i < 4; i++) {
      g = tournerDirection(g, 0, 2);
      const m = g[0]?.[2];
      suite.push(m?.type === 'repousser' ? m.direction : undefined);
    }
    expect(suite).toEqual(['droite', 'bas', 'gauche', 'haut']);
  });
});

describe('validité', () => {
  it('un sort se lance s’il commence par une forme', () => {
    expect(sortValide([IMPACT, FLAMME])).toBe(true);
    expect(sortValide([TRAIT])).toBe(true);
    expect(sortValide([])).toBe(false);
    expect(sortValide([FLAMME, REPOUSSER])).toBe(false);
  });
});

describe('grimoire jouable', () => {
  it('faux sans aucun sort qui commence par une forme', () => {
    expect(jouable([[FLAMME], [], [], []])).toBe(false);
  });

  it('vrai dès qu’un sort est lançable', () => {
    expect(jouable([[], [IMPACT, FLAMME], [], []])).toBe(true);
  });

  it('faux si le seul sort coûte plus que le mana maximum', () => {
    const long: Maillon[] = [TRAIT, ...Array<Maillon>(COMBAT.manaMax).fill(FLAMME)];
    expect(jouable([long, [], [], []])).toBe(false);
  });
});
