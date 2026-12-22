import { describe, expect, it } from 'vitest';
import { COMBAT } from '../src/config';
import {
  type Combat,
  type Element,
  type Sort,
  coutSort,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
} from '../src/systems/combat';

// Valeurs de config.ts lues comme spec : PV mage 10, mana +3 (max 10), maillon 1 mana,
// +0,5 de multiplicateur par maillon après le premier, élément 2 dégâts, réaction +4,
// collision 1, état 2 tours, mannequin 6 PV qui frappe pour 2.
const IMPACT_FLAMME: Sort = [{ type: 'impact' }, { type: 'element', element: 'flamme' }];
const IMPACT_GIVRE: Sort = [{ type: 'impact' }, { type: 'element', element: 'givre' }];
const TRAIT_GIVRE: Sort = [{ type: 'trait' }, { type: 'element', element: 'givre' }];

function avecMana(combat: Combat, mana: number): Combat {
  return { ...combat, mage: { ...combat.mage, mana } };
}

describe('coût et puissance', () => {
  it('un sort coûte la somme de ses maillons', () => {
    expect(coutSort(IMPACT_FLAMME)).toBe(2);
    expect(coutSort([...IMPACT_FLAMME, { type: 'repousser', direction: 'haut' }])).toBe(3);
  });

  it('le Trait, qui traverse la colonne, coûte 2', () => {
    expect(coutSort(TRAIT_GIVRE)).toBe(3);
  });

  it('Impact → Flamme inflige 2 × 1,5 = 3 dégâts', () => {
    const combat = creerCombat([[2, 3]]);
    const { combat: apres } = lancerSort(combat, IMPACT_FLAMME, { colonne: 2, rangee: 3 });
    expect(apres.ennemis[0]?.pv).toBe(3);
  });

  it('le mana est dépensé, et un sort trop cher est refusé', () => {
    const combat = avecMana(creerCombat([[2, 3]]), 3);
    const { combat: apres } = lancerSort(combat, IMPACT_FLAMME, { colonne: 2, rangee: 3 });
    expect(apres.mage.mana).toBe(1);
    expect(() => lancerSort(apres, IMPACT_FLAMME, { colonne: 2, rangee: 3 })).toThrow();
  });

  it('un Impact sur une case vide ne touche personne mais coûte son mana', () => {
    const combat = creerCombat([[2, 3]]);
    const { combat: apres } = lancerSort(combat, IMPACT_FLAMME, { colonne: 0, rangee: 0 });
    expect(apres.ennemis[0]?.pv).toBe(6);
    expect(apres.mage.mana).toBe(COMBAT.manaDepart - 2);
  });
});

describe('formes', () => {
  it('un Trait traverse la colonne et applique la suite à chaque ennemi', () => {
    const combat = creerCombat([
      [1, 1],
      [1, 4],
      [2, 4],
    ]);
    const { combat: apres } = lancerSort(combat, TRAIT_GIVRE, { colonne: 1, rangee: 0 });
    expect(apres.ennemis.map((e) => e.pv)).toEqual([3, 3, 6]);
    expect(apres.ennemis[0]?.etat).toMatchObject({ element: 'givre' });
  });

  it('un Trait laisse son état sur les cases vides traversées', () => {
    const combat = creerCombat([[0, 0]]);
    const { combat: apres, trajet } = lancerSort(combat, TRAIT_GIVRE, { colonne: 1, rangee: 0 });
    expect(trajet.map((c) => c.rangee)).toEqual([6, 5, 4, 3, 2, 1, 0]);
    expect(apres.terrain[3]?.[1]?.etat).toMatchObject({ element: 'givre' });
  });

  it('un Trait ne touche qu’une fois un ennemi repoussé plus loin sur sa colonne', () => {
    const combat = creerCombat([[1, 5]]);
    const sort: Sort = [...TRAIT_GIVRE, { type: 'repousser', direction: 'haut' }];
    const { combat: apres } = lancerSort(avecMana(combat, 10), sort, { colonne: 1, rangee: 0 });
    // Givre ×2 (3 maillons) = 4 dégâts, une seule fois.
    expect(apres.ennemis[0]).toMatchObject({ rangee: 4, pv: 2 });
  });

  it('la Dévoreuse arrête le Trait et n’est touchée qu’une fois', () => {
    const combat = creerCombat([
      [1, 0],
      [1, 3, 'devoreuse'],
    ]);
    const { trajet } = lancerSort(combat, TRAIT_GIVRE, { colonne: 1, rangee: 0 });
    expect(trajet.map((c) => c.rangee)).toEqual([6, 5, 4]);
  });
});

describe('états et réactions', () => {
  it('un élément laisse son état, qui s’use après 2 tours', () => {
    let combat = creerCombat([[2, 0]]);
    combat = lancerSort(combat, IMPACT_GIVRE, { colonne: 2, rangee: 0 }).combat;
    expect(combat.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 2 });
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]?.etat).toEqual({ element: 'givre', tours: 1 });
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]?.etat).toBeUndefined();
  });

  it('Flamme sur une cible gelée : Choc thermique (+4) et l’état est consommé', () => {
    let combat = avecMana(creerCombat([[2, 3]]), 10);
    combat = lancerSort(combat, IMPACT_GIVRE, { colonne: 2, rangee: 3 }).combat;
    const resultat = lancerSort(combat, IMPACT_FLAMME, { colonne: 2, rangee: 3 });
    expect(resultat.evenements).toContainEqual({
      type: 'reaction',
      lieu: { colonne: 2, rangee: 3 },
      nom: 'Choc thermique',
    });
    // 6 - 3 (givre) - 3 (flamme) - 4 (choc) : mort.
    expect(resultat.combat.ennemis).toEqual([]);
  });

  it('le même élément rafraîchit l’état sans réaction (sans palier pour la Flamme)', () => {
    const base = avecMana(creerCombat([[2, 3]]), 10);
    let combat: Combat = { ...base, ennemis: base.ennemis.map((e) => ({ ...e, pv: 20 })) };
    combat = lancerSort(combat, IMPACT_FLAMME, { colonne: 2, rangee: 3 }).combat;
    combat = finDuTour(combat).combat;
    // Le mannequin a avancé en rangée 4.
    const resultat = lancerSort(combat, IMPACT_FLAMME, { colonne: 2, rangee: 4 });
    expect(resultat.evenements.some((e) => e.type === 'reaction')).toBe(false);
    expect(resultat.combat.ennemis[0]?.etat).toEqual({ element: 'flamme', tours: 2 });
  });

  it('un changement d’élément en cours de chaîne déclenche la réaction sur la même cible', () => {
    const combat = avecMana(creerCombat([[2, 3]]), 10);
    const sort: Sort = [...IMPACT_GIVRE, { type: 'element', element: 'flamme' }];
    const resultat = lancerSort(combat, sort, { colonne: 2, rangee: 3 });
    expect(resultat.evenements).toContainEqual({
      type: 'reaction',
      lieu: { colonne: 2, rangee: 3 },
      nom: 'Choc thermique',
    });
  });
});

describe('les six réactions (GDD §5)', () => {
  // État posé sans passer par un sort : la réaction se lit seule.
  function avecEtat(combat: Combat, id: number, element: Element): Combat {
    return {
      ...combat,
      ennemis: combat.ennemis.map((e) => (e.id === id ? { ...e, etat: { element, tours: 2 } } : e)),
    };
  }
  const frapper = (element: Element): Sort => [{ type: 'impact' }, { type: 'element', element }];
  // Cible en (2, 3), voisins au-dessus (2, 2) et à droite (3, 3), un mannequin loin en (0, 6).
  const ARENE: readonly (readonly [number, number])[] = [
    [2, 3],
    [2, 2],
    [3, 3],
    [0, 6],
  ];

  it('chaque paire d’éléments différents a sa réaction, dans les deux ordres', () => {
    const paires: [Element, Element, string][] = [
      ['givre', 'flamme', 'Choc thermique'],
      ['seve', 'flamme', 'Embrasement'],
      ['foudre', 'flamme', 'Surcharge'],
      ['seve', 'givre', 'Ronces gelées'],
      ['foudre', 'givre', 'Éclats'],
      ['seve', 'foudre', 'Prolifération'],
    ];
    for (const [a, b, nom] of paires) {
      for (const [avant, apres] of [
        [a, b],
        [b, a],
      ] as const) {
        const combat = avecEtat(creerCombat([[2, 3]]), 1, avant);
        const { evenements } = lancerSort(combat, frapper(apres), { colonne: 2, rangee: 3 });
        expect(evenements).toContainEqual({
          type: 'reaction',
          lieu: { colonne: 2, rangee: 3 },
          nom,
        });
      }
    }
  });

  it('Embrasement : les voisins prennent 2 dégâts et brûlent ; les autres non', () => {
    const combat = avecEtat(creerCombat(ARENE), 1, 'seve');
    const { combat: apres } = lancerSort(combat, frapper('flamme'), { colonne: 2, rangee: 3 });
    expect(apres.ennemis.find((e) => e.id === 2)).toMatchObject({
      pv: 4,
      etat: { element: 'flamme' },
    });
    expect(apres.ennemis.find((e) => e.id === 3)).toMatchObject({
      pv: 4,
      etat: { element: 'flamme' },
    });
    expect(apres.ennemis.find((e) => e.id === 4)).toMatchObject({ pv: 6 });
    expect(apres.ennemis.find((e) => e.id === 4)?.etat).toBeUndefined();
  });

  it('Surcharge : les voisins prennent 2 dégâts et sont repoussés loin de la cible', () => {
    const combat = avecEtat(creerCombat(ARENE), 1, 'foudre');
    const { combat: apres } = lancerSort(combat, frapper('flamme'), { colonne: 2, rangee: 3 });
    expect(apres.ennemis.find((e) => e.id === 2)).toMatchObject({ colonne: 2, rangee: 1, pv: 4 });
    expect(apres.ennemis.find((e) => e.id === 3)).toMatchObject({ colonne: 4, rangee: 3, pv: 4 });
  });

  it('Surcharge contre le bord : collision en plus', () => {
    const combat = avecEtat(
      creerCombat([
        [3, 3],
        [4, 3],
      ]),
      1,
      'foudre',
    );
    const { combat: apres } = lancerSort(combat, frapper('flamme'), { colonne: 3, rangee: 3 });
    // 2 (explosion) + 1 (collision).
    expect(apres.ennemis.find((e) => e.id === 2)).toMatchObject({ colonne: 4, rangee: 3, pv: 3 });
  });

  it('Éclats : les voisins prennent 2 dégâts, sans état', () => {
    const combat = avecEtat(creerCombat(ARENE), 1, 'givre');
    const { combat: apres } = lancerSort(combat, frapper('foudre'), { colonne: 2, rangee: 3 });
    expect(apres.ennemis.find((e) => e.id === 2)).toMatchObject({ pv: 4 });
    expect(apres.ennemis.find((e) => e.id === 2)?.etat).toBeUndefined();
  });

  it('Prolifération : les voisins sont couverts de Sève, sans dégâts', () => {
    const combat = avecEtat(creerCombat(ARENE), 1, 'seve');
    const { combat: apres } = lancerSort(combat, frapper('foudre'), { colonne: 2, rangee: 3 });
    expect(apres.ennemis.find((e) => e.id === 2)).toMatchObject({
      pv: 6,
      etat: { element: 'seve' },
    });
  });

  it('Ronces gelées : la cible ne peut plus avancer pendant 2 tours et se blesse en forçant', () => {
    let combat = avecEtat(creerCombat([[2, 3]]), 1, 'seve');
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    // 6 - 3 (givre).
    expect(combat.ennemis[0]).toMatchObject({ pv: 3, ronces: 2 });
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['retenu']);
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]).toMatchObject({ rangee: 3, pv: 2, ronces: 1 });
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]).toMatchObject({ rangee: 3, pv: 1 });
    expect(combat.ennemis[0]?.ronces).toBeUndefined();
    combat = finDuTour(combat).combat;
    expect(combat.ennemis[0]).toMatchObject({ rangee: 4, pv: 1 });
  });

  it('Ronces gelées : bloqué par un ennemi devant, il attend sans se blesser', () => {
    let combat = avecEtat(
      creerCombat([
        [2, 3],
        [2, 4],
      ]),
      1,
      'seve',
    );
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 }).combat;
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['attendre', 'avancer']);
  });

  it('un voisin tué par la réaction ne bloque plus : Repousser passe dans sa case', () => {
    const base = avecEtat(
      creerCombat([
        [2, 3],
        [2, 2],
      ]),
      1,
      'givre',
    );
    const combat: Combat = {
      ...avecMana(base, 10),
      ennemis: base.ennemis.map((e) => (e.id === 2 ? { ...e, pv: 2 } : e)),
    };
    const sort: Sort = [...frapper('foudre'), { type: 'repousser', direction: 'haut' }];
    const { combat: apres } = lancerSort(combat, sort, { colonne: 2, rangee: 3 });
    expect(apres.ennemis.map((e) => e.id)).toEqual([1]);
    expect(apres.ennemis[0]).toMatchObject({ colonne: 2, rangee: 2 });
  });

  it('Ronces gelées n’empêchent pas de frapper depuis la dernière rangée', () => {
    let combat = avecEtat(creerCombat([[2, 6]]), 1, 'seve');
    combat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 6 }).combat;
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['frapper']);
  });
});

describe('Repousser', () => {
  const POUSSER_HAUT: Sort = [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }];

  it('déplace la cible d’une case', () => {
    const combat = creerCombat([[2, 3]]);
    const { combat: apres } = lancerSort(combat, POUSSER_HAUT, { colonne: 2, rangee: 3 });
    expect(apres.ennemis[0]).toMatchObject({ colonne: 2, rangee: 2, pv: 6 });
  });

  it('contre un autre ennemi ou le bord : collision (1 dégât), pas de déplacement', () => {
    const combat = avecMana(
      creerCombat([
        [2, 3],
        [2, 2],
        [0, 0],
      ]),
      10,
    );
    const contreEnnemi = lancerSort(combat, POUSSER_HAUT, { colonne: 2, rangee: 3 }).combat;
    expect(contreEnnemi.ennemis[0]).toMatchObject({ colonne: 2, rangee: 3, pv: 5 });
    const contreBord = lancerSort(combat, POUSSER_HAUT, { colonne: 0, rangee: 0 }).combat;
    expect(contreBord.ennemis[2]).toMatchObject({ colonne: 0, rangee: 0, pv: 5 });
  });

  it('les maillons suivants frappent la cible à sa nouvelle position', () => {
    const combat = avecMana(creerCombat([[2, 3]]), 10);
    const sort: Sort = [...POUSSER_HAUT, { type: 'element', element: 'flamme' }];
    const { combat: apres } = lancerSort(combat, sort, { colonne: 2, rangee: 3 });
    // 3 maillons : multiplicateur 2 → 4 dégâts.
    expect(apres.ennemis[0]).toMatchObject({ rangee: 2, pv: 2 });
  });
});

describe('trajet du point d’effet (aperçu de l’éditeur)', () => {
  it('le point part de la case touchée et suit la cible repoussée', () => {
    const combat = avecMana(creerCombat([[2, 3]]), 10);
    const sort: Sort = [
      { type: 'impact' },
      { type: 'repousser', direction: 'haut' },
      { type: 'repousser', direction: 'droite' },
    ];
    const { trajet } = lancerSort(combat, sort, { colonne: 2, rangee: 3 });
    expect(trajet).toEqual([
      { colonne: 2, rangee: 3 },
      { colonne: 2, rangee: 2 },
      { colonne: 3, rangee: 2 },
    ]);
  });

  it('un Trait part du bas de sa colonne', () => {
    const combat = creerCombat([[1, 2]]);
    const { trajet } = lancerSort(combat, TRAIT_GIVRE, { colonne: 1, rangee: 0 });
    expect(trajet[0]).toEqual({ colonne: 1, rangee: 6 });
  });
});

describe('tour ennemi', () => {
  it('chaque mannequin avance d’une case, ou frappe le mage depuis la dernière rangée', () => {
    const combat = creerCombat([
      [0, 6],
      [1, 2],
    ]);
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['frapper', 'avancer']);
    const { combat: apres } = finDuTour(combat);
    expect(apres.mage.pv).toBe(8);
    expect(apres.ennemis.map((e) => [e.colonne, e.rangee])).toEqual([
      [0, 6],
      [1, 3],
    ]);
  });

  it('un mannequin bloqué par celui de devant attend', () => {
    const combat = creerCombat([
      [1, 4],
      [1, 3],
    ]);
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['avancer', 'attendre']);
    const { combat: apres } = finDuTour(combat);
    expect(apres.ennemis.map((e) => e.rangee)).toEqual([5, 4]);
  });

  it('le mana remonte sans dépasser le plafond', () => {
    expect(finDuTour(avecMana(creerCombat([[0, 0]]), 1)).combat.mage.mana).toBe(
      1 + COMBAT.manaParTour,
    );
    expect(finDuTour(avecMana(creerCombat([[0, 0]]), 9)).combat.mage.mana).toBe(COMBAT.manaMax);
  });
});

describe('issue', () => {
  it('victoire quand la grille est vide, défaite quand le mage tombe à 0', () => {
    expect(issue(creerCombat([]))).toBe('victoire');
    let combat = creerCombat([[0, 6]]);
    expect(issue(combat)).toBe('en cours');
    for (let i = 0; i < 5; i++) combat = finDuTour(combat).combat;
    expect(combat.mage.pv).toBe(0);
    expect(issue(combat)).toBe('defaite');
  });
});

describe('événements d’impact (animation des sorts)', () => {
  it('un impact par maillon d’élément, dans l’ordre, à la case du point d’effet', () => {
    const combat = { ...creerCombat([[2, 3]]), mage: { pv: 10, mana: 10 } };
    const sort: Sort = [
      { type: 'impact' },
      { type: 'element', element: 'givre' },
      { type: 'repousser', direction: 'haut' },
      { type: 'element', element: 'flamme' },
    ];
    const { evenements } = lancerSort(combat, sort, { colonne: 2, rangee: 3 });
    expect(evenements.filter((e) => e.type === 'impact')).toEqual([
      { type: 'impact', lieu: { colonne: 2, rangee: 3 }, element: 'givre' },
      { type: 'impact', lieu: { colonne: 2, rangee: 2 }, element: 'flamme' },
    ]);
    // L'impact précède ses conséquences.
    expect(evenements[0]).toMatchObject({ type: 'impact' });
  });
});
