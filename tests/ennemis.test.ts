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

// Valeurs de config.ts lues comme spec : Fonceur 6 PV, Tireur 4 PV qui tire pour 1,
// Volant 4 PV, Élémentaire 8 PV ; chacun frappe pour 2 au contact (Tireur : 1).
const VIDE = ['.....', '.....', '.....', '.....', '.....', '.....', '.....'];
const gabarit = (lignes: Record<number, string>) => VIDE.map((l, i) => lignes[i] ?? l);
const frapper = (element: Element): Sort => [{ type: 'impact' }, { type: 'element', element }];
const intentions = (combat: Combat) => combat.ennemis.map((e) => intention(combat, e));

describe('placement', () => {
  it('chaque type a ses PV ; l’élémentaire porte son état dès le départ', () => {
    const combat = creerCombat([
      [0, 0],
      [1, 0, 'fonceur'],
      [2, 0, 'tireur'],
      [3, 0, 'volant'],
      [4, 0, 'elementaire', 'givre'],
    ]);
    expect(combat.ennemis.map((e) => [e.type, e.pv])).toEqual([
      ['mannequin', 6],
      ['fonceur', 6],
      ['tireur', 4],
      ['volant', 4],
      ['elementaire', 8],
    ]);
    expect(combat.ennemis[4]).toMatchObject({ element: 'givre', etat: { element: 'givre' } });
  });
});

describe('Fonceur', () => {
  it('avance de 2 cases par tour', () => {
    const combat = creerCombat([[1, 0, 'fonceur']]);
    expect(intentions(combat)).toEqual(['foncer']);
    expect(finDuTour(combat).combat.ennemis[0]).toMatchObject({ rangee: 2 });
  });

  it('d’une seule case si la deuxième est prise ou hors grille', () => {
    const bloque = creerCombat([
      [1, 0, 'fonceur'],
      [1, 2],
    ]);
    expect(intentions(bloque)).toEqual(['avancer', 'avancer']);
    const presDuBord = creerCombat([[1, 5, 'fonceur']]);
    expect(intentions(presDuBord)).toEqual(['avancer']);
    expect(finDuTour(presDuBord).combat.ennemis[0]).toMatchObject({ rangee: 6 });
  });

  it('subit chaque case traversée : la flaque du milieu le mouille', () => {
    const combat = creerCombat([[1, 0, 'fonceur']], gabarit({ 1: '.~...' }));
    expect(finDuTour(combat).combat.ennemis[0]).toMatchObject({
      rangee: 2,
      etat: { element: 'mouille' },
    });
  });

  it('pris dans Ronces gelées au premier pas, il s’arrête', () => {
    // Il porte la Sève ; la case traversée porte le Givre.
    const base = creerCombat([[1, 0, 'fonceur']]);
    const combat: Combat = {
      ...base,
      ennemis: base.ennemis.map((e) => ({ ...e, etat: { element: 'seve', tours: 2 } })),
      terrain: base.terrain.map((ligne, r) =>
        ligne.map((t, c) => (r === 1 && c === 1 ? { etat: { element: 'givre', tours: 2 } } : t)),
      ),
    };
    expect(finDuTour(combat).combat.ennemis[0]).toMatchObject({ rangee: 1 });
  });
});

describe('Tireur', () => {
  it('reste en place et tire sur le mage', () => {
    const combat = creerCombat([[2, 0, 'tireur']]);
    expect(intentions(combat)).toEqual(['tirer']);
    const { combat: apres, evenements } = finDuTour(combat);
    expect(apres.ennemis[0]).toMatchObject({ rangee: 0 });
    expect(apres.mage.pv).toBe(9);
    expect(evenements).toContainEqual({ type: 'frappe', id: 1, degats: 1 });
  });

  it('un rocher ou un baril dans sa colonne arrête le tir, pas un autre ennemi', () => {
    const rocher = creerCombat([[2, 0, 'tireur']], gabarit({ 4: '..R..' }));
    expect(intentions(rocher)).toEqual(['attendre']);
    expect(finDuTour(rocher).combat.mage.pv).toBe(10);
    const allie = creerCombat([
      [2, 0, 'tireur'],
      [2, 3],
    ]);
    expect(intentions(allie)).toEqual(['tirer', 'avancer']);
  });

  it('la brume arrête le tir', () => {
    const combat = creerCombat([[2, 0, 'tireur']]);
    const brume: Combat = {
      ...combat,
      terrain: combat.terrain.map((ligne, r) =>
        ligne.map((t, c) => (r === 3 && c === 2 ? { brume: 2 } : t)),
      ),
    };
    expect(intentions(brume)).toEqual(['attendre']);
  });

  it('poussé en dernière rangée, il frappe au contact', () => {
    expect(intentions(creerCombat([[2, 6, 'tireur']]))).toEqual(['frapper']);
  });
});

describe('Volant', () => {
  const RAVIN = gabarit({ 2: '..V..', 3: '.~...' });

  it('poussé au-dessus d’un ravin, il ne tombe pas', () => {
    const combat = creerCombat([[2, 3, 'volant']], RAVIN);
    const sort: Sort = [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }];
    const apres = lancerSort(combat, sort, { colonne: 2, rangee: 3 }).combat;
    expect(apres.ennemis[0]).toMatchObject({ rangee: 2, pv: 4 });
  });

  it('avance au-dessus d’un ravin et d’une flaque sans être mouillé', () => {
    let combat = creerCombat(
      [
        [2, 1, 'volant'],
        [1, 2, 'volant'],
      ],
      RAVIN,
    );
    expect(intentions(combat)).toEqual(['avancer', 'avancer']);
    combat = finDuTour(combat).combat;
    expect(combat.ennemis.map((e) => [e.rangee, e.etat])).toEqual([
      [2, undefined],
      [3, undefined],
    ]);
  });
});

describe('Élémentaire', () => {
  it('insensible aux dégâts de son élément', () => {
    const combat = creerCombat([[2, 3, 'elementaire', 'flamme']]);
    const { combat: apres, evenements } = lancerSort(combat, frapper('flamme'), {
      colonne: 2,
      rangee: 3,
    });
    expect(apres.ennemis[0]?.pv).toBe(8);
    expect(evenements).toContainEqual({ type: 'insensible', id: 1 });
  });

  it('son état permanent réagit, puis revient au tour suivant', () => {
    let combat = creerCombat([[2, 3, 'elementaire', 'flamme']]);
    const resultat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 });
    expect(
      resultat.evenements.some((e) => e.type === 'reaction' && e.nom === 'Choc thermique'),
    ).toBe(true);
    // 8 - 3 (givre) - 4 (choc).
    expect(resultat.combat.ennemis[0]).toMatchObject({ pv: 1 });
    expect(resultat.combat.ennemis[0]?.etat).toBeUndefined();
    combat = finDuTour(resultat.combat).combat;
    expect(combat.ennemis[0]?.etat).toMatchObject({ element: 'flamme' });
  });

  it('laisse son élément sur les cases qu’il quitte', () => {
    const combat = creerCombat([[2, 3, 'elementaire', 'givre']]);
    const apres = finDuTour(combat).combat;
    expect(apres.ennemis[0]).toMatchObject({ rangee: 4 });
    expect(apres.terrain[3]?.[2]?.etat).toMatchObject({ element: 'givre' });
  });
});
