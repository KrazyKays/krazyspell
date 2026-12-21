// Effets propres des états et paliers du Givre et de la Sève (GDD §5, tranche 5a).
import { describe, expect, it } from 'vitest';
import {
  type Combat,
  type Element,
  type Placement,
  type Sort,
  creerCombat,
  finDuTour,
  intention,
  lancerSort,
} from '../src/systems/combat';

const sort = (element: Element): Sort => [{ type: 'impact' }, { type: 'element', element }];

/** Combat avec mana plein et des ennemis assez solides pour encaisser plusieurs sorts. */
function combat(placements: Placement[], gabarit: string[] = [], pv = 30): Combat {
  const c = creerCombat(placements, gabarit);
  c.mage.mana = 10;
  for (const e of c.ennemis) {
    e.pv = pv;
    e.pvMax = pv;
  }
  return c;
}

function lancer(c: Combat, element: Element, colonne: number, rangee: number): Combat {
  return lancerSort(c, sort(element), { colonne, rangee }).combat;
}

describe('Givre à paliers', () => {
  it('un premier Givre pose Givré (palier 1), un second rend Gelé pour 1 tour', () => {
    let c = lancer(combat([[2, 2]]), 'givre', 2, 2);
    expect(c.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 2 });
    c = lancer(c, 'givre', 2, 2);
    expect(c.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 1, fort: true });
  });

  it('Gelé : ni déplacement ni attaque, puis il fond en Mouillé', () => {
    const c = lancer(lancer(combat([[2, 6]]), 'givre', 2, 6), 'givre', 2, 6);
    expect(intention(c, c.ennemis[0] as never)).toBe('gele');
    const { combat: apres, evenements } = finDuTour(c);
    expect(apres.mage.pv).toBe(10);
    expect(evenements.some((e) => e.type === 'frappe')).toBe(false);
    expect(apres.ennemis[0]).toMatchObject({ colonne: 2, rangee: 6 });
    expect(apres.ennemis[0]?.etat).toEqual({ element: 'mouille', tours: 2 });
  });

  it('un ennemi Gelé réagit encore comme le Givre (Choc thermique)', () => {
    const c = lancer(lancer(combat([[2, 2]]), 'givre', 2, 2), 'givre', 2, 2);
    const { evenements } = lancerSort(c, sort('flamme'), { colonne: 2, rangee: 2 });
    expect(evenements).toContainEqual(expect.objectContaining({ nom: 'Choc thermique' }));
  });

  it('une case vide reste au palier 1 : seul un ennemi peut être Gelé', () => {
    const c = lancer(lancer(combat([[0, 0]]), 'givre', 3, 3), 'givre', 3, 3);
    expect(c.terrain[3]?.[3]?.etat).toEqual({ element: 'givre', tours: 2 });
  });

  it('un Élémentaire de Givre garde Givré : son élément ne le fait pas monter de palier', () => {
    const c = lancer(combat([[2, 2, 'elementaire', 'givre']]), 'givre', 2, 2);
    expect(c.ennemis[0]?.etat?.fort).toBeUndefined();
  });

  it('la Dévoreuse gelée n’avance ni ne frappe', () => {
    let c = combat([[1, 5, 'devoreuse']]);
    c = lancer(lancer(c, 'givre', 1, 5), 'givre', 1, 5);
    expect(intention(c, c.ennemis[0] as never)).toBe('gele');
    expect(finDuTour(c).combat.mage.pv).toBe(10);
  });
});

describe('Sève à paliers', () => {
  it('une première Sève pose Enlacé, une seconde rend Entravé pour 2 tours', () => {
    let c = lancer(combat([[2, 2]]), 'seve', 2, 2);
    expect(c.ennemis[0]?.etat).toEqual({ element: 'seve', tours: 2 });
    c = lancer(c, 'seve', 2, 2);
    expect(c.ennemis[0]?.etat).toEqual({ element: 'seve', tours: 2, fort: true });
  });

  it('Entravé : le Fonceur n’avance plus que d’une case', () => {
    let c = combat([[2, 0, 'fonceur']]);
    c = lancer(lancer(c, 'seve', 2, 0), 'seve', 2, 0);
    expect(intention(c, c.ennemis[0] as never)).toBe('avancer');
    expect(finDuTour(c).combat.ennemis[0]).toMatchObject({ colonne: 2, rangee: 1 });
  });

  it('Entravé : plus de pas de côté, il attend devant l’obstacle', () => {
    let c = combat([[2, 2]], ['.....', '.....', '.....', '..R..']);
    expect(intention(c, c.ennemis[0] as never)).not.toBe('attendre');
    c = lancer(lancer(c, 'seve', 2, 2), 'seve', 2, 2);
    expect(intention(c, c.ennemis[0] as never)).toBe('attendre');
  });

  it('Entravé : le Tireur dont le tir est bloqué ne se décale plus', () => {
    let c = combat([[2, 0, 'tireur']], ['.....', '..R..']);
    c = lancer(lancer(c, 'seve', 2, 0), 'seve', 2, 0);
    expect(intention(c, c.ennemis[0] as never)).toBe('attendre');
  });

  it('Entravé en dernière rangée : il frappe encore', () => {
    let c = combat([[2, 6]]);
    c = lancer(lancer(c, 'seve', 2, 6), 'seve', 2, 6);
    expect(intention(c, c.ennemis[0] as never)).toBe('frapper');
  });
});

describe('Flaques : palier 2 direct', () => {
  // Un ennemi mouillé par une flaque (posé ici directement).
  function mouille(): Combat {
    const c = combat([[2, 2]]);
    for (const e of c.ennemis) e.etat = { element: 'mouille', tours: 2 };
    return c;
  }

  it('Mouillé + Givre : Gelé directement', () => {
    const c = lancer(mouille(), 'givre', 2, 2);
    expect(c.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 1, fort: true });
  });

  it('Mouillé + Sève : Entravé directement', () => {
    const { combat: c, evenements } = lancerSort(mouille(), sort('seve'), {
      colonne: 2,
      rangee: 2,
    });
    expect(evenements).toContainEqual(expect.objectContaining({ nom: 'Enlisement' }));
    expect(c.ennemis[0]?.etat).toEqual({ element: 'seve', tours: 2, fort: true });
  });
});

describe('Brûlé et Chargé', () => {
  it('Brûlé : 1 dégât au début du tour ennemi', () => {
    const c = lancer(combat([[2, 0]]), 'flamme', 2, 0);
    const pv = c.ennemis[0]?.pv ?? 0;
    expect(finDuTour(c).combat.ennemis[0]?.pv).toBe(pv - 1);
  });

  it('Chargé : +1 dégât sur chaque coup reçu (ici une collision)', () => {
    let c = lancer(combat([[0, 2]]), 'foudre', 0, 2);
    const pv = c.ennemis[0]?.pv ?? 0;
    c = lancerSort(c, [{ type: 'impact' }, { type: 'repousser', direction: 'gauche' }], {
      colonne: 0,
      rangee: 2,
    }).combat;
    expect(c.ennemis[0]?.pv).toBe(pv - 2);
  });
});

describe('cas limites relevés en revue', () => {
  it('un Élémentaire de Flamme ne se brûle pas lui-même', () => {
    const c = combat([[2, 0, 'elementaire', 'flamme']]);
    expect(finDuTour(c).combat.ennemis[0]?.pv).toBe(30);
  });

  it('un Élémentaire de Foudre ne subit pas le bonus de Chargé', () => {
    const c = lancerSort(
      combat([[0, 2, 'elementaire', 'foudre']]),
      [{ type: 'impact' }, { type: 'repousser', direction: 'gauche' }],
      { colonne: 0, rangee: 2 },
    ).combat;
    expect(c.ennemis[0]?.pv).toBe(29);
  });

  it('un ennemi tué par sa brûlure libère sa case avant que les autres bougent', () => {
    const c = combat([
      [2, 4],
      [2, 3],
    ]);
    for (const e of c.ennemis) e.etat = { element: 'flamme', tours: 2 };
    for (const e of c.ennemis.slice(0, 1)) e.pv = 1;
    const apres = finDuTour(c).combat;
    expect(apres.ennemis).toHaveLength(1);
    expect(apres.ennemis[0]).toMatchObject({ colonne: 2, rangee: 4 });
  });

  it('un Gel pris pendant le tour ennemi (flaque) immobilise bien au tour suivant', () => {
    let c = combat([[2, 1]], ['.....', '.....', '..~..']);
    c = lancer(c, 'givre', 2, 1);
    c = finDuTour(c).combat;
    expect(c.ennemis[0]).toMatchObject({ rangee: 2, etat: { element: 'givre', fort: true } });
    expect(intention(c, c.ennemis[0] as never)).toBe('gele');
  });

  it('un Fonceur gelé au premier pas de sa charge s’arrête', () => {
    let c = combat([[2, 0, 'fonceur']], ['.....', '..~..']);
    c = lancer(c, 'givre', 2, 0);
    c = finDuTour(c).combat;
    expect(c.ennemis[0]).toMatchObject({ colonne: 2, rangee: 1 });
  });

  it('un Élémentaire de Givre mouillé n’est pas gelé par le Givre', () => {
    const c = combat([[2, 2, 'elementaire', 'givre']]);
    for (const e of c.ennemis) e.etat = { element: 'mouille', tours: 2 };
    expect(lancer(c, 'givre', 2, 2).ennemis[0]?.etat?.fort).toBeUndefined();
  });
});

describe('pas de regel en boucle (Q27)', () => {
  function gele(): Combat {
    return lancer(lancer(combat([[2, 0]]), 'givre', 2, 0), 'givre', 2, 0);
  }

  it('un Givre sur un ennemi déjà Gelé ne prolonge pas le gel', () => {
    const c = finDuTour(lancer(gele(), 'givre', 2, 0)).combat;
    expect(c.ennemis[0]?.etat).toEqual({ element: 'mouille', tours: 2 });
  });

  it('au tour qui suit la fonte, le Givre ne pose que Givré, même deux fois', () => {
    let c = finDuTour(gele()).combat;
    c = lancer(lancer(c, 'givre', 2, 0), 'givre', 2, 0);
    expect(c.ennemis[0]?.etat?.fort).toBeUndefined();
    expect(intention(c, c.ennemis[0] as never)).not.toBe('gele');
  });

  it('un tour plus tard, il peut de nouveau être gelé', () => {
    let c = finDuTour(gele()).combat;
    c = finDuTour(c).combat;
    c = lancer(lancer(c, 'givre', 2, 1), 'givre', 2, 1);
    expect(c.ennemis[0]?.etat).toMatchObject({ element: 'givre', fort: true });
  });
});
