// Rebond, Éclat, Attirer (GDD §4, tranche 5b).
import { describe, expect, it } from 'vitest';
import {
  type Combat,
  type Maillon,
  type Placement,
  coutSort,
  creerCombat,
  lancerSort,
  multiplicateur,
} from '../src/systems/combat';

const FLAMME: Maillon = { type: 'element', element: 'flamme' };
const GIVRE: Maillon = { type: 'element', element: 'givre' };
const IMPACT: Maillon = { type: 'impact' };
const REBOND: Maillon = { type: 'rebond' };
const ECLAT: Maillon = { type: 'eclat' };
const ATTIRER: Maillon = { type: 'attirer' };

function combat(placements: Placement[], pv = 30): Combat {
  const c = creerCombat(placements);
  c.mage.mana = 10;
  for (const e of c.ennemis) {
    e.pv = pv;
    e.pvMax = pv;
  }
  return c;
}

const ici = (colonne: number, rangee: number) => ({ colonne, rangee });

describe('coût', () => {
  it('Rebond, Éclat et Attirer coûtent 1 et comptent dans le multiplicateur', () => {
    const sort = [IMPACT, REBOND, ECLAT, ATTIRER];
    expect(coutSort(sort)).toBe(4);
    expect(multiplicateur(sort)).toBe(2.5);
  });
});

describe('Rebond', () => {
  it('saute vers l’ennemi le plus proche et ne lui applique que la suite', () => {
    const c = combat([
      [2, 3],
      [4, 3],
      [2, 0],
    ]);
    const { combat: apres, trajet } = lancerSort(c, [IMPACT, GIVRE, REBOND, FLAMME], ici(2, 3));
    expect(apres.ennemis[0]?.etat?.element).toBe('givre');
    expect(apres.ennemis[1]?.etat?.element).toBe('flamme');
    expect(apres.ennemis[2]?.etat).toBeUndefined();
    expect(trajet).toEqual([ici(2, 3), ici(4, 3)]);
  });

  it('à égalité de distance, il prend le plus bas (le plus proche du mage)', () => {
    const c = combat([
      [2, 3],
      [2, 1],
      [2, 5],
    ]);
    const { trajet } = lancerSort(c, [IMPACT, REBOND, FLAMME], ici(2, 3));
    expect(trajet[1]).toEqual(ici(2, 5));
  });

  it('sans ennemi pas encore touché, la suite du sort s’arrête', () => {
    const c = combat([
      [2, 3],
      [3, 3],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, REBOND, REBOND, FLAMME], ici(2, 3));
    expect(apres.ennemis.every((e) => e.etat === undefined)).toBe(true);
  });
});

describe('Éclat', () => {
  it('applique la suite aux 4 cases voisines, pas au centre', () => {
    const c = combat([
      [2, 3],
      [2, 2],
      [3, 3],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, ECLAT, FLAMME], ici(2, 3));
    expect(apres.ennemis[0]?.etat).toBeUndefined();
    expect(apres.ennemis[1]?.etat?.element).toBe('flamme');
    expect(apres.ennemis[2]?.etat?.element).toBe('flamme');
    // Cases voisines vides : l'état reste au sol.
    expect(apres.terrain[4]?.[2]?.etat?.element).toBe('flamme');
    expect(apres.terrain[3]?.[1]?.etat?.element).toBe('flamme');
  });

  it('la Dévoreuse visée n’est pas touchée par ses propres cases voisines', () => {
    // Elle couvre (2, 1) à (3, 2) : (3, 1) et (2, 2) sont voisines du centre (2, 1).
    const c = combat([[2, 1, 'devoreuse']]);
    for (const e of c.ennemis) e.etat = { element: 'seve', tours: 2 };
    const { evenements } = lancerSort(c, [IMPACT, ECLAT, GIVRE], ici(2, 1));
    expect(evenements.filter((e) => e.type === 'reaction')).toHaveLength(0);
  });

  it('chaque voisin reçoit la suite entière, y compris un Rebond', () => {
    const c = combat([
      [2, 2],
      [0, 0],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, ECLAT, REBOND, FLAMME], ici(2, 3));
    // Le premier voisin (2, 2) touché ne peut plus être la cible d'un rebond.
    expect(apres.ennemis[0]?.etat).toBeUndefined();
    expect(apres.ennemis[1]?.etat?.element).toBe('flamme');
  });
});

describe('Éclats imbriqués', () => {
  it('chaque case ne reçoit la suite qu’une fois, quel que soit le nombre d’Éclats', () => {
    const c = combat([]);
    const sort = [IMPACT, ECLAT, ECLAT, ECLAT, ECLAT, FLAMME];
    const { evenements } = lancerSort(c, sort, ici(2, 3));
    const frappes = evenements.filter((e) => e.type === 'impact');
    const cases = new Set(
      frappes.map((e) => (e.type === 'impact' ? `${e.lieu.colonne},${e.lieu.rangee}` : '')),
    );
    expect(frappes).toHaveLength(cases.size);
  });
});

describe('Attirer', () => {
  it('un ennemi déjà touché, tiré sur le point d’une autre branche, n’est pas frappé deux fois', () => {
    const c = combat([[2, 1]]);
    const { evenements } = lancerSort(c, [IMPACT, ECLAT, ATTIRER, FLAMME], ici(2, 3));
    const coups = evenements.filter((e) => e.type === 'degats' && e.id === 1);
    expect(coups).toHaveLength(1);
  });

  it('les ennemis de la ligne et de la colonne glissent d’une case vers le point', () => {
    const c = combat([
      [2, 0],
      [0, 3],
      [4, 4],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, ATTIRER], ici(2, 3));
    expect(apres.ennemis[0]).toMatchObject(ici(2, 1));
    expect(apres.ennemis[1]).toMatchObject(ici(1, 3));
    expect(apres.ennemis[2]).toMatchObject(ici(4, 4));
  });

  it('un ennemi bloqué par l’occupant du point subit une collision', () => {
    const c = combat([
      [2, 3],
      [2, 2],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, ATTIRER], ici(2, 3));
    expect(apres.ennemis[1]).toMatchObject({ ...ici(2, 2), pv: 29 });
  });

  it('deux ennemis alignés avancent tous les deux, le plus proche d’abord', () => {
    const c = combat([
      [2, 1],
      [2, 0],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, ATTIRER], ici(2, 3));
    expect(apres.ennemis.map((e) => e.rangee)).toEqual([2, 1]);
  });
});
