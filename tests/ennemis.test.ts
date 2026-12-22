import { describe, expect, it } from 'vitest';
import { ENNEMIS } from '../src/config';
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
      ['mannequin', ENNEMIS.mannequin.pv],
      ['fonceur', ENNEMIS.fonceur.pv],
      ['tireur', ENNEMIS.tireur.pv],
      ['volant', ENNEMIS.volant.pv],
      ['elementaire', ENNEMIS.elementaire.pv],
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
    const rocher = creerCombat([[2, 0, 'tireur']], gabarit({ 0: '.R.R.', 4: '..R..' }));
    expect(intentions(rocher)).toEqual(['attendre']);
    expect(finDuTour(rocher).combat.mage.pv).toBe(10);
    const allie = creerCombat([
      [2, 0, 'tireur'],
      [2, 3],
    ]);
    expect(intentions(allie)).toEqual(['tirer', 'avancer']);
  });

  it('tir bloqué : il se décale vers la colonne de tir la plus proche, sans tirer ce tour-là', () => {
    const combat = creerCombat([[2, 0, 'tireur']], gabarit({ 4: '.RR..' }));
    expect(intentions(combat)).toEqual(['droite']);
    const apres = finDuTour(combat).combat;
    expect(apres.ennemis[0]).toMatchObject({ colonne: 3, rangee: 0 });
    expect(apres.mage.pv).toBe(10);
    expect(intentions(apres)).toEqual(['tirer']);
  });

  it('à égalité, il se décale vers le centre ; sinon il va jusqu’à la colonne libre', () => {
    const centre = creerCombat([[1, 0, 'tireur']], gabarit({ 4: '.R...' }));
    expect(intentions(centre)).toEqual(['droite']);
    const loin = creerCombat([[0, 0, 'tireur']], gabarit({ 4: 'RRR..' }));
    expect(intentions(loin)).toEqual(['droite']);
  });

  it('pris dans les ronces, il force et se blesse au lieu de se décaler', () => {
    const combat = creerCombat([[2, 0, 'tireur']], gabarit({ 4: '.RR..' }));
    combat.ennemis = combat.ennemis.map((e) => ({ ...e, ronces: 2 }));
    expect(intentions(combat)).toEqual(['retenu']);
  });

  it('la brume arrête le tir', () => {
    const combat = creerCombat([[2, 0, 'tireur']]);
    const brume: Combat = {
      ...combat,
      terrain: combat.terrain.map((ligne, r) =>
        ligne.map((t, c) =>
          r === 3 && c === 2 ? { brume: 2 } : r === 0 && c !== 2 ? { decor: 'rocher' as const } : t,
        ),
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
    expect(apres.ennemis[0]).toMatchObject({ rangee: 2, pv: ENNEMIS.volant.pv });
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
    expect(apres.ennemis[0]?.pv).toBe(ENNEMIS.elementaire.pv);
    expect(evenements).toContainEqual({ type: 'insensible', id: 1 });
  });

  it('son état permanent réagit, puis revient au tour suivant', () => {
    let combat = creerCombat([[2, 3, 'elementaire', 'flamme']]);
    const resultat = lancerSort(combat, frapper('givre'), { colonne: 2, rangee: 3 });
    expect(
      resultat.evenements.some((e) => e.type === 'reaction' && e.nom === 'Choc thermique'),
    ).toBe(true);
    // PV - 3 (givre) - 4 (choc).
    expect(resultat.combat.ennemis[0]).toMatchObject({ pv: ENNEMIS.elementaire.pv - 7 });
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

describe('contournement', () => {
  it('bloqué par un rocher, il fait un pas de côté vers le centre, puis reprend sa descente', () => {
    const combat = creerCombat([[0, 2]], gabarit({ 3: 'R....' }));
    expect(intentions(combat)).toEqual(['droite']);
    const apres = finDuTour(combat).combat;
    expect(apres.ennemis[0]).toMatchObject({ colonne: 1, rangee: 2 });
    expect(intentions(apres)).toEqual(['avancer']);
  });

  it('au centre, à égalité, il part à gauche', () => {
    expect(intentions(creerCombat([[2, 2]], gabarit({ 3: '..B..' })))).toEqual(['gauche']);
  });

  it('suit le chemin le plus court autour d’un mur de ravins ; le volant le survole', () => {
    const murs = gabarit({ 3: 'VVV.V' });
    expect(intentions(creerCombat([[1, 2]], murs))).toEqual(['droite']);
    expect(intentions(creerCombat([[1, 2, 'volant']], murs))).toEqual(['avancer']);
  });

  it('aucun passage : il attend', () => {
    expect(intentions(creerCombat([[2, 2]], gabarit({ 3: 'RRVRR' })))).toEqual(['attendre']);
  });

  it('ne contourne pas un autre ennemi : il attend qu’il avance', () => {
    const combat = creerCombat([
      [2, 3],
      [2, 2],
    ]);
    expect(intentions(combat)).toEqual(['avancer', 'attendre']);
  });

  it('le pas de côté vers un ennemi attend ; le Fonceur bloqué ne fait qu’un pas', () => {
    const occupe = creerCombat(
      [
        [0, 2],
        [1, 2],
      ],
      gabarit({ 3: 'RR...' }),
    );
    expect(intentions(occupe)).toEqual(['attendre', 'droite']);
    const fonceur = creerCombat([[0, 2, 'fonceur']], gabarit({ 3: 'R....' }));
    expect(intentions(fonceur)).toEqual(['droite']);
    expect(finDuTour(fonceur).combat.ennemis[0]).toMatchObject({ colonne: 1, rangee: 2 });
  });
});

describe('charge et cul-de-sac', () => {
  it('le Fonceur ne charge pas dans un cul-de-sac : il descend d’une case et reste sur le bon chemin', () => {
    // Colonne 0 fermée en rangée 3 et sa voisine fermée en rangée 2 : (0, 2) est une impasse.
    const combat = creerCombat([[0, 0, 'fonceur']], gabarit({ 2: '.R...', 3: 'R....' }));
    expect(intentions(combat)).toEqual(['avancer']);
  });
});

describe('contourner un Tireur', () => {
  it('le Tireur qui tire reste en place : celui de derrière le contourne au lieu d’attendre', () => {
    const combat = creerCombat([
      [2, 1, 'tireur'],
      [2, 0, 'fonceur'],
    ]);
    expect(intentions(combat)).toEqual(['tirer', 'gauche']);
  });
});
