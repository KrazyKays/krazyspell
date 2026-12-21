// Amplifier, Élargir, Piège (GDD §4, tranche 5c).
import { describe, expect, it } from 'vitest';
import {
  type Combat,
  type Maillon,
  type Placement,
  coutSort,
  creerCombat,
  finDuTour,
  lancerSort,
  multiplicateur,
} from '../src/systems/combat';
import { sortValide } from '../src/systems/grimoire';

const FLAMME: Maillon = { type: 'element', element: 'flamme' };
const GIVRE: Maillon = { type: 'element', element: 'givre' };
const SEVE: Maillon = { type: 'element', element: 'seve' };
const IMPACT: Maillon = { type: 'impact' };
const TRAIT: Maillon = { type: 'trait' };
const REPOUSSER: Maillon = { type: 'repousser', direction: 'haut' };
const ATTIRER: Maillon = { type: 'attirer' };
const AMPLIFIER: Maillon = { type: 'amplifier' };
const ELARGIR: Maillon = { type: 'elargir' };
const PIEGE: Maillon = { type: 'piege' };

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

describe('coût et puissance', () => {
  it('modificateurs et Piège coûtent 1 sans compter dans le multiplicateur', () => {
    const sort = [IMPACT, PIEGE, FLAMME, AMPLIFIER, ELARGIR];
    expect(coutSort(sort)).toBe(5);
    expect(multiplicateur(sort)).toBe(1.5);
  });
});

describe('Amplifier', () => {
  it('double les dégâts de l’élément du dessus', () => {
    const c = combat([[2, 3]]);
    // Puissance ×1,5 (Impact + Flamme) : 3 dégâts, doublés.
    const { combat: apres } = lancerSort(c, [IMPACT, FLAMME, AMPLIFIER], ici(2, 3));
    expect(apres.ennemis[0]?.pv).toBe(24);
  });

  it('sur Givre, compte comme deux applications : Gelé d’un coup', () => {
    const c = combat([[2, 3]]);
    const { combat: apres } = lancerSort(c, [IMPACT, GIVRE, AMPLIFIER], ici(2, 3));
    expect(apres.ennemis[0]?.etat).toMatchObject({ element: 'givre', fort: true });
  });

  it('sur Sève aussi : Entravé d’un coup', () => {
    const c = combat([[2, 3]]);
    const { combat: apres } = lancerSort(c, [IMPACT, SEVE, AMPLIFIER], ici(2, 3));
    expect(apres.ennemis[0]?.etat).toMatchObject({ element: 'seve', fort: true });
  });

  it('pousse de deux cases, et le point suit', () => {
    const c = combat([[2, 3]]);
    const { combat: apres, trajet } = lancerSort(
      c,
      [IMPACT, REPOUSSER, AMPLIFIER, FLAMME],
      ici(2, 3),
    );
    expect(apres.ennemis[0]).toMatchObject({ ...ici(2, 1), etat: { element: 'flamme' } });
    expect(trajet[trajet.length - 1]).toEqual(ici(2, 1));
  });

  it('attire de deux cases', () => {
    const c = combat([[2, 0]]);
    const { combat: apres } = lancerSort(c, [IMPACT, ATTIRER, AMPLIFIER], ici(2, 3));
    expect(apres.ennemis[0]).toMatchObject(ici(2, 2));
  });

  it('se cumule avec Élargir sur le même maillon', () => {
    const c = combat([
      [2, 3],
      [2, 2],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, FLAMME, AMPLIFIER, ELARGIR], ici(2, 3));
    expect(apres.ennemis.map((e) => e.pv)).toEqual([24, 24]);
  });
});

describe('Élargir', () => {
  it('l’élément du dessus frappe aussi les 4 voisines ; la suite reste sur le point', () => {
    const c = combat([
      [2, 3],
      [3, 3],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, FLAMME, ELARGIR, GIVRE], ici(2, 3));
    expect(apres.ennemis[1]?.etat?.element).toBe('flamme');
    // Le centre a pris Flamme puis Givre : Choc thermique.
    expect(apres.ennemis[0]?.etat).toBeUndefined();
    expect(apres.terrain[2]?.[2]?.etat?.element).toBe('flamme');
  });

  it('Repousser élargi pousse aussi les voisins dans la même direction', () => {
    const c = combat([
      [2, 3],
      [1, 3],
    ]);
    const { combat: apres } = lancerSort(c, [IMPACT, REPOUSSER, ELARGIR], ici(2, 3));
    expect(apres.ennemis[0]).toMatchObject(ici(2, 2));
    expect(apres.ennemis[1]).toMatchObject(ici(1, 2));
  });
});

describe('Piège', () => {
  it('ce qui est au-dessus part tout de suite, ce qui est en dessous attend sur la case', () => {
    const c = combat([[2, 1]]);
    const { combat: apres } = lancerSort(c, [IMPACT, FLAMME, PIEGE, GIVRE], ici(2, 2));
    expect(apres.terrain[2]?.[2]?.etat?.element).toBe('flamme');
    expect(apres.pieges).toHaveLength(1);
    expect(apres.ennemis[0]?.etat).toBeUndefined();
  });

  it('se déclenche quand un ennemi entre, une seule fois, avec la puissance du lancement', () => {
    const c = combat([[2, 1]]);
    const pose = lancerSort(c, [IMPACT, PIEGE, GIVRE, FLAMME], ici(2, 2)).combat;
    // Puissance ×2 (Impact, Givre, Flamme) : 4 + 4 dégâts, plus le Choc thermique (4).
    const tour = finDuTour(pose);
    expect(tour.combat.ennemis[0]).toMatchObject({ ...ici(2, 2), pv: 18 });
    expect(tour.evenements).toContainEqual({ type: 'terrain', lieu: ici(2, 2), nom: 'Piège' });
    expect(tour.combat.pieges).toHaveLength(0);
  });

  it('se déclenche aussi sur un ennemi poussé dedans', () => {
    const c = combat([[2, 3]]);
    const pose = lancerSort(c, [IMPACT, PIEGE, FLAMME], ici(2, 2)).combat;
    const { combat: apres } = lancerSort(pose, [IMPACT, REPOUSSER], ici(2, 3));
    expect(apres.ennemis[0]).toMatchObject({ ...ici(2, 2), etat: { element: 'flamme' } });
  });

  it('un ennemi qui marche ailleurs ne touche pas au piège', () => {
    const c = combat([[0, 0]]);
    const pose = lancerSort(c, [IMPACT, PIEGE, FLAMME], ici(2, 2)).combat;
    expect(finDuTour(pose).combat.pieges).toHaveLength(1);
  });

  it('un 3e piège remplace le plus ancien', () => {
    let c = combat([]);
    for (const colonne of [0, 1, 2]) {
      c = lancerSort(c, [IMPACT, PIEGE, FLAMME], ici(colonne, 2)).combat;
      c.mage.mana = 10;
    }
    expect(c.pieges?.map((p) => p.lieu.colonne)).toEqual([1, 2]);
  });

  it('un ennemi déjà sur la case ne le déclenche pas en restant dessus', () => {
    const c = combat([[2, 2, 'tireur']]);
    const pose = lancerSort(c, [IMPACT, PIEGE, FLAMME], ici(2, 2)).combat;
    expect(pose.ennemis[0]?.etat).toBeUndefined();
    expect(pose.pieges).toHaveLength(1);
  });
});

describe('cas limites', () => {
  it('un ennemi tombé dans le ravin n’est pas poussé une 2e fois', () => {
    const c = creerCombat([[2, 3]], ['.....', '.....', '..V..']);
    c.mage.mana = 10;
    const { combat: apres, evenements } = lancerSort(c, [IMPACT, REPOUSSER, AMPLIFIER], ici(2, 3));
    expect(apres.ennemis).toHaveLength(0);
    expect(evenements.filter((e) => e.type === 'deplacement')).toHaveLength(1);
  });

  it('Repousser élargi pousse le groupe ensemble, le plus avancé d’abord', () => {
    const c = combat([
      [2, 3],
      [2, 2],
    ]);
    const { combat: apres, evenements } = lancerSort(c, [IMPACT, REPOUSSER, ELARGIR], ici(2, 3));
    expect(apres.ennemis.map((e) => e.rangee)).toEqual([2, 1]);
    expect(evenements.some((e) => e.type === 'collision')).toBe(false);
  });

  it('la Dévoreuse ne déclenche pas un piège déjà sous elle en avançant', () => {
    const c = combat([[1, 0, 'devoreuse']], 99);
    // Case basse gauche de la Dévoreuse : encore couverte après un pas.
    let apres = lancerSort(c, [IMPACT, PIEGE, FLAMME], ici(1, 1)).combat;
    // Elle n'avance pas à chaque tour : on joue jusqu'à son premier pas.
    while (apres.ennemis[0]?.rangee === 0) apres = finDuTour(apres).combat;
    expect(apres.ennemis[0]?.rangee).toBe(1);
    expect(apres.pieges).toHaveLength(1);
  });
});

describe('validité', () => {
  it('un seul Piège, jamais en dernier', () => {
    expect(sortValide([IMPACT, PIEGE, FLAMME])).toBe(true);
    expect(sortValide([IMPACT, FLAMME, PIEGE])).toBe(false);
    expect(sortValide([TRAIT, PIEGE, FLAMME, PIEGE, GIVRE])).toBe(false);
  });
});
