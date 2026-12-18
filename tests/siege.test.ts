import { describe, expect, it } from 'vitest';
import { RUN, SIEGE } from '../src/config';
import { creerCombat, finDuTour } from '../src/systems/combat';
import { creerHasard } from '../src/systems/hasard';
import {
  type Siege,
  avanceeMenace,
  avancer,
  creerSiege,
  toursAvantAvancee,
  tirerGroupe,
} from '../src/systems/siege';

const ELEMENTS = ['flamme', 'givre', 'seve', 'foudre'];

/** Siège fixe : groupes d'un fonceur aux distances données, gemmes connues. */
function siege(distances: number[]): Siege {
  return {
    chemins: distances.map((distance) => ({ distance, ennemis: [['fonceur']] })),
    gemmes: ['flamme', 'givre', 'seve', 'foudre'],
    butin: [],
    vols: [],
    avancee: 0,
  };
}

describe('siège', () => {
  it('commence avec 4 groupes aux distances de départ mélangées et 4 gemmes', () => {
    const s = creerSiege(creerHasard(1), 0);
    expect(s.chemins.map((c) => c.distance).sort()).toEqual([...SIEGE.distancesDepart].sort());
    expect(s.gemmes).toHaveLength(4);
    for (const g of s.gemmes) expect(ELEMENTS).toContain(g);
    expect(s.butin).toEqual([]);
    for (const c of s.chemins) expect(c.ennemis.length).toBeGreaterThan(0);
  });

  it('un groupe tiré plus tard dans le run est plus fort (budget croissant)', () => {
    const cout = (numero: number) =>
      tirerGroupe(creerHasard(4), numero).ennemis.reduce((t, [type]) => t + RUN.couts[type], 0);
    expect(cout(RUN.combats - 1)).toBeGreaterThan(cout(0));
  });

  it('la menace avance d’une étape tous les N tours de combat', () => {
    let combat = creerCombat([[2, 0]]);
    expect([avanceeMenace(combat), toursAvantAvancee(combat)]).toEqual([0, 2]);
    combat = finDuTour(combat).combat; // tour 2
    expect([avanceeMenace(combat), toursAvantAvancee(combat)]).toEqual([0, 1]);
    combat = finDuTour(combat).combat; // tour 3
    expect([avanceeMenace(combat), toursAvantAvancee(combat)]).toEqual([1, 3]);
  });

  it('le chemin défendu reçoit un nouveau groupe au bout ; les autres avancent', () => {
    const s = avancer(siege([1, 2, 3, 3]), creerHasard(2), 0, 1, 1);
    expect(s.chemins.map((c) => c.distance)).toEqual([SIEGE.etapes, 1, 2, 2]);
    expect(s.vols).toEqual([]);
    expect(s.avancee).toBe(1);
  });

  it('combat expédié : rien ne bouge sauf le chemin défendu', () => {
    const s = avancer(siege([1, 1, 1, 1]), creerHasard(2), 2, 0, 1);
    expect(s.chemins.map((c) => c.distance)).toEqual([1, 1, SIEGE.etapes, 1]);
  });

  it('un groupe qui atteint la tour vole sa gemme, remplacée au hasard, puis un groupe neuf arrive', () => {
    const s = avancer(siege([3, 1, 2, 3]), creerHasard(2), 0, 2, 1);
    // Est (distance 1) et sud (distance 2) arrivent ; ouest passe à 1.
    expect(s.butin).toEqual(['givre', 'seve']);
    expect(s.vols).toEqual([
      { chemin: 1, element: 'givre' },
      { chemin: 2, element: 'seve' },
    ]);
    expect(s.chemins.map((c) => c.distance)).toEqual([SIEGE.etapes, SIEGE.etapes, SIEGE.etapes, 1]);
    for (const g of s.gemmes) expect(ELEMENTS).toContain(g);
    expect(s.gemmes[0]).toBe('flamme');
    expect(s.gemmes[3]).toBe('foudre');
  });

  it('le butin s’accumule d’un combat à l’autre', () => {
    let s = avancer(siege([3, 1, 3, 3]), creerHasard(2), 0, 1, 1);
    s = avancer(
      { ...s, chemins: s.chemins.map((c) => ({ ...c, distance: 1 })) },
      creerHasard(3),
      0,
      1,
      2,
    );
    expect(s.butin).toHaveLength(4);
  });
});
