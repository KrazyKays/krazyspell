import { describe, expect, it } from 'vitest';
import {
  type Combat,
  type Element,
  type Sort,
  creerCombat,
  finDuTour,
  intention,
  lancerSort,
} from '../src/systems/combat';

// Gabarit : '.' vide, '~' flaque, 'V' ravin, 'B' baril, 'R' rocher, 'H' hautes herbes.
const VIDE = ['.....', '.....', '.....', '.....', '.....', '.....', '.....'];
function gabarit(lignes: Record<number, string>): string[] {
  return VIDE.map((l, i) => lignes[i] ?? l);
}
const frapper = (element: Element): Sort => [{ type: 'impact' }, { type: 'element', element }];
const POUSSER = (direction: 'haut' | 'bas' | 'gauche' | 'droite'): Sort => [
  { type: 'impact' },
  { type: 'repousser', direction },
];
function avecMana(combat: Combat): Combat {
  return { ...combat, mage: { ...combat.mage, mana: 10 } };
}

describe('gabarit', () => {
  it('place le décor de chaque case', () => {
    const combat = creerCombat([], gabarit({ 0: '~VBRH' }));
    expect(combat.terrain[0]?.map((c) => c.decor)).toEqual([
      'flaque',
      'ravin',
      'baril',
      'rocher',
      'herbes',
    ]);
    expect(combat.terrain[1]?.[0]).toEqual({});
  });
});

describe('états des cases', () => {
  it('un élément sur une case vide y laisse son état, qui s’use en 2 tours', () => {
    let combat = creerCombat([[0, 0]]);
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    expect(combat.terrain[3]?.[2]?.etat).toEqual({ element: 'givre', tours: 2 });
    combat = finDuTour(combat).combat;
    combat = finDuTour(combat).combat;
    expect(combat.terrain[3]?.[2]?.etat).toBeUndefined();
  });

  it('un élément sur un ennemi ne marque pas sa case', () => {
    const combat = creerCombat([[2, 3]]);
    const apres = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    expect(apres.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 2 });
    expect(apres.terrain[3]?.[2]?.etat).toBeUndefined();
  });

  it('un ennemi qui entre sur une case prend son état, et la case est vidée', () => {
    let combat = creerCombat([[2, 2]]);
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]).toMatchObject({ rangee: 3, etat: { element: 'givre' } });
    expect(combat.terrain[3]?.[2]?.etat).toBeUndefined();
  });

  it('un état différent sur la case déclenche la réaction en entrant', () => {
    let combat = avecMana(creerCombat([[2, 2]]));
    combat = lancerSort(combat, frapper('seve'), { colonne: 2, rangee: 2 }).combat;
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    const { evenements, combat: apres } = finDuTour(combat);
    expect(evenements).toContainEqual({
      type: 'reaction',
      nom: 'Ronces gelées',
      lieu: { colonne: 2, rangee: 3 },
    });
    // Posées pendant le tour ennemi, les ronces s'usent déjà d'un cran à sa fin.
    expect(apres.ennemis[0]?.ronces).toBe(1);
  });

  it('un élément différent sur une case marquée réagit sur place (Embrasement autour)', () => {
    let combat = avecMana(creerCombat([[2, 2]]));
    combat = lancerSort(combat, frapper('seve'), { colonne: 2, rangee: 3 }).combat;
    const { evenements, combat: apres } = lancerSort(combat, frapper('flamme'), {
      colonne: 2,
      rangee: 3,
    });
    expect(evenements).toContainEqual({
      type: 'reaction',
      nom: 'Embrasement',
      lieu: { colonne: 2, rangee: 3 },
    });
    expect(apres.ennemis[0]).toMatchObject({ pv: 4, etat: { element: 'flamme' } });
    expect(apres.terrain[3]?.[2]?.etat).toBeUndefined();
  });
});

describe('rocher et baril : obstacles', () => {
  it('un Trait s’arrête au premier obstacle', () => {
    const combat = creerCombat([[1, 1]], gabarit({ 4: '.R...' }));
    const trait: Sort = [{ type: 'trait' }, { type: 'element', element: 'givre' }];
    const { trajet, combat: apres } = lancerSort(combat, trait, {
      colonne: 1,
      rangee: 0,
    });
    expect(trajet.map((c) => c.rangee)).toEqual([6, 5, 4]);
    expect(apres.ennemis[0]?.pv).toBe(6);
  });

  it('pousser contre un rocher : collision', () => {
    const combat = creerCombat([[2, 3]], gabarit({ 2: '..R..' }));
    const apres = lancerSort(combat, POUSSER('haut'), { colonne: 2, rangee: 3 }).combat;
    expect(apres.ennemis[0]).toMatchObject({ rangee: 3, pv: 5 });
  });

  it('devant un obstacle ou un ravin, un ennemi contourne s’il le peut', () => {
    const combat = creerCombat(
      [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      gabarit({ 1: 'RBV..' }),
    );
    // Passage par la droite : les deux premiers attendent que la place se libère.
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual([
      'attendre',
      'attendre',
      'droite',
    ]);
  });
});

describe('ravin', () => {
  it('un ennemi poussé dedans tombe', () => {
    const combat = creerCombat([[2, 3]], gabarit({ 2: '..V..' }));
    const { evenements, combat: apres } = lancerSort(combat, POUSSER('haut'), {
      colonne: 2,
      rangee: 3,
    });
    expect(evenements).toContainEqual({
      type: 'terrain',
      nom: 'Chute',
      lieu: { colonne: 2, rangee: 2 },
    });
    expect(evenements).toContainEqual({ type: 'mort', id: 1 });
    expect(apres.ennemis).toEqual([]);
  });
});

describe('baril', () => {
  it('le feu le fait exploser : dégâts en 3×3, les barils voisins sautent aussi', () => {
    const combat = creerCombat(
      [
        [1, 1],
        [4, 3],
        [4, 4],
      ],
      gabarit({ 2: '..BB.' }),
    );
    const { evenements, combat: apres } = lancerSort(combat, frapper('flamme'), {
      colonne: 2,
      rangee: 2,
    });
    expect(evenements.filter((e) => e.type === 'terrain')).toHaveLength(2);
    expect(apres.terrain[2]?.map((c) => c.decor)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    // (1, 1) : zone du premier baril ; (4, 3) : zone du second ; (4, 4) : hors zone.
    expect(apres.ennemis.map((e) => e.pv)).toEqual([3, 3, 6]);
  });

  it('un autre élément ne le fait pas exploser', () => {
    const combat = creerCombat([], gabarit({ 2: '..B..' }));
    const apres = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 2 }).combat;
    expect(apres.terrain[2]?.[2]?.decor).toBe('baril');
  });
});

describe('hautes herbes', () => {
  it('la Flamme embrase tout le massif : 2 dégâts + Brûlé, le feu reste au sol', () => {
    const combat = creerCombat([[1, 3]], gabarit({ 2: 'HH...', 3: '.H...', 4: '...H.' }));
    const apres = lancerSort(combat, frapper('flamme'), { colonne: 0, rangee: 2 }).combat;
    expect(apres.ennemis[0]).toMatchObject({ pv: 4, etat: { element: 'flamme' } });
    expect(apres.terrain[2]?.[0]).toEqual({ etat: { element: 'flamme', tours: 2 } });
    expect(apres.terrain[2]?.[1]).toEqual({ etat: { element: 'flamme', tours: 2 } });
    // Massif séparé : intact.
    expect(apres.terrain[4]?.[3]?.decor).toBe('herbes');
  });

  it('la Sève les fait pousser autour et entrave ceux qui s’y trouvent', () => {
    const combat = creerCombat([[2, 1]], gabarit({ 2: '..H..', 3: '..R..' }));
    const apres = lancerSort(combat, frapper('seve'), { colonne: 2, rangee: 2 }).combat;
    expect(apres.terrain[1]?.[2]?.decor).toBe('herbes');
    expect(apres.terrain[2]?.[1]?.decor).toBe('herbes');
    expect(apres.terrain[2]?.[3]?.decor).toBe('herbes');
    expect(apres.terrain[3]?.[2]?.decor).toBe('rocher');
    expect(apres.ennemis[0]).toMatchObject({ pv: 6, etat: { element: 'seve' } });
  });
});

describe('flaque et Mouillé', () => {
  const FLAQUE = gabarit({ 3: '.~~..', 4: '.~...' });

  it('un ennemi qui entre dans une flaque est mouillé', () => {
    const combat = creerCombat([[1, 2]], FLAQUE);
    const apres = finDuTour(combat).combat;
    expect(apres.ennemis[0]).toMatchObject({ rangee: 3, etat: { element: 'mouille' } });
  });

  it('Mouillé + Foudre : Conduction, 2 dégâts aux autres ennemis de la flaque', () => {
    const base = creerCombat(
      [
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 3],
      ],
      FLAQUE,
    );
    const combat: Combat = {
      ...base,
      ennemis: base.ennemis.map((e) =>
        e.id === 1 ? { ...e, etat: { element: 'mouille', tours: 2 } } : e,
      ),
    };
    const { evenements, combat: apres } = lancerSort(combat, frapper('foudre'), {
      colonne: 1,
      rangee: 3,
    });
    expect(evenements).toContainEqual({
      type: 'reaction',
      nom: 'Conduction',
      lieu: { colonne: 1, rangee: 3 },
    });
    // Cible : 3 (Foudre) ; les deux autres dans la flaque : 2 ; (3, 3) hors de la flaque.
    expect(apres.ennemis.map((e) => e.pv)).toEqual([3, 4, 4, 6]);
  });

  it('Mouillé + Givre : Gel, l’ennemi est Gelé directement (palier 2)', () => {
    let combat = creerCombat([[1, 2]], FLAQUE);
    combat = finDuTour(combat).combat;
    const apres = lancerSort(combat, frapper('givre'), { colonne: 1, rangee: 3 }).combat;
    expect(apres.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 1, fort: true });
  });

  it('Mouillé + Flamme : Brume, qui arrête les Traits pendant 2 tours', () => {
    let combat = creerCombat([[1, 2]], FLAQUE);
    combat = finDuTour(combat).combat;
    combat = avecMana(lancerSort(combat, frapper('flamme'), { colonne: 1, rangee: 3 }).combat);
    expect(combat.terrain[3]?.[1]?.brume).toBe(2);
    // L'ennemi remonte en (1, 1) : le Trait s'arrête dans la brume, sans l'atteindre.
    combat = { ...combat, ennemis: combat.ennemis.map((e) => ({ ...e, rangee: 1 })) };
    const trait: Sort = [{ type: 'trait' }, { type: 'element', element: 'givre' }];
    const { trajet } = lancerSort(combat, trait, { colonne: 1, rangee: 0 });
    expect(trajet.map((c) => c.rangee)).toEqual([6, 5, 4, 3]);
  });

  it('un élément sur une flaque vide réagit avec l’eau (Foudre : Conduction)', () => {
    const combat = creerCombat([[2, 3]], FLAQUE);
    const { evenements, combat: apres } = lancerSort(combat, frapper('foudre'), {
      colonne: 1,
      rangee: 4,
    });
    expect(evenements.some((e) => e.type === 'reaction' && e.nom === 'Conduction')).toBe(true);
    expect(apres.ennemis[0]?.pv).toBe(4);
  });
});
