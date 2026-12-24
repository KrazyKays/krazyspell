import { describe, expect, it } from 'vitest';
import { ENNEMIS, GARDIEN } from '../src/config';
import {
  type Combat,
  type Ennemi,
  type Placement,
  type Sort,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
} from '../src/systems/combat';

// Le Gardien (GDD §8) : 2×2, immobile, Insensible tant qu'un de ses gardes vit.
const avecMana = (c: Combat): Combat => ({ ...c, mage: { ...c.mage, mana: 99 } });
const gardien = (c: Combat) => c.ennemis.find((e) => e.type === 'gardien') as Ennemi;
const gardes = (c: Combat) => c.ennemis.filter((e) => e.type === 'garde');
const FLAMME: Sort = [{ type: 'impact' }, { type: 'element', element: 'flamme' }];
const GIVRE: Sort = [{ type: 'impact' }, { type: 'element', element: 'givre' }];
const SEVE: Sort = [{ type: 'impact' }, { type: 'element', element: 'seve' }];
const AVEC_GARDES: Placement[] = [
  [1, 0, 'gardien'],
  [1, 2, 'garde'],
  [2, 2, 'garde'],
];
/** Lance un sort puis vide le mana dépensé (les tests enchaînent sans tour ennemi). */
const lancer = (c: Combat, sort: Sort, colonne: number, rangee: number) =>
  avecMana(lancerSort(c, sort, { colonne, rangee }).combat);
/** Tue les deux gardes (8 PV) d'un sort chacun : 3 de Flamme, puis 3 de Flamme + 4 de Choc… */
function tuerGardes(c: Combat): Combat {
  let etat = c;
  for (const g of gardes(etat)) {
    const e = (x: Combat) => x.ennemis.find((k) => k.id === g.id);
    while (e(etat)) etat = lancer(etat, FLAMME, g.colonne, g.rangee);
  }
  return etat;
}

describe('le Gardien', () => {
  it('est Insensible tant qu’un garde vit : ni dégâts, ni réaction ne l’entament', () => {
    const combat = avecMana(creerCombat(AVEC_GARDES));
    const { combat: apres, evenements } = lancerSort(combat, FLAMME, { colonne: 2, rangee: 1 });
    expect(gardien(apres).pv).toBe(ENNEMIS.gardien.pv);
    expect(evenements).toContainEqual({ type: 'insensible', id: 1 });
    // Brûlé, puis Givre : Choc thermique, toujours sans dégât.
    const choc = lancerSort(avecMana(apres), GIVRE, { colonne: 1, rangee: 0 }).combat;
    expect(gardien(choc).pv).toBe(ENNEMIS.gardien.pv);
  });

  it('ses gardes tombés, la serrure s’ouvre : il prend les dégâts', () => {
    const ouvert = tuerGardes(avecMana(creerCombat(AVEC_GARDES)));
    expect(gardien(ouvert).serrure).toBe(GARDIEN.toursOuverte);
    const apres = lancerSort(ouvert, FLAMME, { colonne: 1, rangee: 0 }).combat;
    expect(gardien(apres).pv).toBeLessThan(ENNEMIS.gardien.pv);
  });

  it('relève ses gardes après 3 tours ennemis, et la serrure se referme', () => {
    let combat = tuerGardes(avecMana(creerCombat(AVEC_GARDES)));
    for (let t = 1; t < GARDIEN.toursOuverte; t++) combat = finDuTour(combat).combat;
    expect(gardes(combat)).toHaveLength(0);
    const { combat: releve, evenements } = finDuTour(combat);
    expect(gardes(releve).map((g) => [g.colonne, g.rangee])).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(new Set(releve.ennemis.map((e) => e.id)).size).toBe(3);
    expect(gardien(releve).serrure).toBeUndefined();
    expect(evenements).toContainEqual({
      type: 'terrain',
      lieu: { colonne: 1, rangee: 0 },
      nom: 'Gardes relevés',
    });
  });

  it('un garde relevé sur un sol en feu le prend, comme s’il y entrait', () => {
    const seul = creerCombat([[1, 0, 'gardien']]);
    const ligne = seul.terrain[2];
    if (ligne?.[1]) ligne[1] = { etat: { element: 'flamme', tours: 3 } };
    const chef = { ...gardien(seul), serrure: 1 };
    const releve = finDuTour({ ...seul, ennemis: [chef] }).combat;
    expect(gardes(releve)[0]).toMatchObject({ colonne: 1, rangee: 2, etat: { element: 'flamme' } });
  });

  it('frappe le sol tous les 3 tours ; Gelé ou Entravé, il ne frappe pas', () => {
    const seul = creerCombat([[1, 0, 'gardien']]);
    const intentions: string[] = [];
    let combat = seul;
    for (let t = 0; t < 6; t++) {
      intentions.push(intention(combat, gardien(combat)));
      combat = finDuTour(combat).combat;
    }
    expect(intentions).toEqual([
      'attendre',
      'attendre',
      'frapper',
      'attendre',
      'attendre',
      'frapper',
    ]);
    expect(combat.mage.pv).toBe(seul.mage.pv - 2 * ENNEMIS.gardien.degats);

    const avant = { ...avecMana(seul), tour: GARDIEN.cadence - 1 };
    const gele = lancer(lancer(avant, GIVRE, 1, 0), GIVRE, 1, 0);
    expect(intention(gele, gardien(gele))).toBe('gele');
    const entrave = lancer(lancer(avant, SEVE, 1, 0), SEVE, 1, 0);
    expect(intention(entrave, gardien(entrave))).toBe('attendre');
    expect(finDuTour(entrave).combat.mage.pv).toBe(seul.mage.pv);
  });

  it('ne bouge pas et ne peut pas être poussé', () => {
    const combat = avecMana(creerCombat([[1, 0, 'gardien']]));
    const pousse = lancerSort(
      combat,
      [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }],
      { colonne: 1, rangee: 1 },
    ).combat;
    expect([gardien(pousse).colonne, gardien(pousse).rangee]).toEqual([1, 0]);
    expect(gardien(finDuTour(combat).combat).rangee).toBe(0);
  });

  it('quand il tombe, ses gardes tombent avec lui : victoire', () => {
    // Serrure ouverte, un garde encore là (relevé) : le coup fatal emporte tout le monde.
    const combat = avecMana(creerCombat([...AVEC_GARDES]));
    const [chef, ...autres] = combat.ennemis as [Ennemi, ...Ennemi[]];
    const etat = { ...combat, ennemis: [{ ...chef, pv: 1, serrure: 2 }, ...autres] };
    const fin = lancerSort(etat, FLAMME, { colonne: 1, rangee: 0 }).combat;
    expect(issue(fin)).toBe('victoire');
  });

  it('variante : ses gardes sont insensibles à l’élément, et le restent une fois relevés', () => {
    const combat = avecMana(
      creerCombat([
        [1, 0, 'gardien', 'givre'],
        [1, 2, 'garde', 'givre'],
        [2, 2, 'garde', 'givre'],
      ]),
    );
    const { combat: apres, evenements } = lancerSort(combat, GIVRE, { colonne: 1, rangee: 2 });
    expect(gardes(apres)[0]?.pv).toBe(ENNEMIS.garde.pv);
    expect(gardes(apres)[0]?.etat).toBeUndefined();
    expect(evenements).toContainEqual({ type: 'insensible', id: 2 });
    expect(gardien(combat).escorte).toBe('givre');
    expect(gardien(combat).element).toBeUndefined();
    const releve = finDuTour({ ...combat, ennemis: [{ ...gardien(combat), serrure: 1 }] }).combat;
    expect(gardes(releve).map((g) => g.element)).toEqual(['givre', 'givre']);
  });

  it('les gardes chargent comme des Fonceurs', () => {
    const combat = creerCombat([[2, 1, 'garde']]);
    expect(intention(combat, combat.ennemis[0] as Ennemi)).toBe('foncer');
  });
});

// Phase 2 (GDD §8) : rochers que Repousser et Attirer déplacent, socles qui assomment le Gardien.
const decor = (c: Combat, colonne: number, rangee: number) => c.terrain[rangee]?.[colonne]?.decor;
const REPOUSSER_HAUT: Sort = [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }];
const ATTIRER: Sort = [{ type: 'impact' }, { type: 'attirer' }];

describe('les rochers bougent', () => {
  it('Repousser fait glisser le rocher visé d’une case ; bloqué, il ne bouge pas', () => {
    const combat = avecMana(creerCombat([[2, 1, 'fonceur']], ['.....', '.....', '..R..', '..R..']));
    const pousse = lancerSort(combat, REPOUSSER_HAUT, { colonne: 2, rangee: 3 }).combat;
    // Le rocher du dessus bloque : rien ne bouge.
    expect([decor(pousse, 2, 2), decor(pousse, 2, 3)]).toEqual(['rocher', 'rocher']);
    const libre = lancerSort(combat, REPOUSSER_HAUT, { colonne: 2, rangee: 2 }).combat;
    // Le Fonceur au-dessus bloque aussi, sans dégât de collision.
    expect(decor(libre, 2, 2)).toBe('rocher');
    expect(libre.ennemis[0]?.pv).toBe(ENNEMIS.fonceur.pv);
    const seul = avecMana(creerCombat([], ['.....', '.....', '..R..']));
    const glisse = lancerSort(seul, REPOUSSER_HAUT, { colonne: 2, rangee: 2 }).combat;
    expect([decor(glisse, 2, 1), decor(glisse, 2, 2)]).toEqual(['rocher', undefined]);
  });

  it('Attirer tire d’une case les rochers de la ligne et de la colonne du point', () => {
    const seul = avecMana(creerCombat([], ['.....', '.....', 'R...R', '.....', '..R..']));
    const apres = lancerSort(seul, ATTIRER, { colonne: 2, rangee: 2 }).combat;
    expect([decor(apres, 1, 2), decor(apres, 3, 2), decor(apres, 2, 3)]).toEqual([
      'rocher',
      'rocher',
      'rocher',
    ]);
  });

  it('un rocher poussé sur un socle s’y encastre et assomme le Gardien 2 tours', () => {
    const combat = avecMana(creerCombat(AVEC_GARDES, GARDIEN.arene2));
    expect(decor(combat, 0, 2)).toBe('socle');
    const { combat: apres, evenements } = lancerSort(combat, REPOUSSER_HAUT, {
      colonne: 0,
      rangee: 3,
    });
    expect([decor(apres, 0, 2), decor(apres, 0, 3)]).toEqual(['encastre', undefined]);
    expect(gardien(apres).assomme).toBe(GARDIEN.toursAssomme);
    expect(evenements).toContainEqual({
      type: 'terrain',
      lieu: { colonne: 1, rangee: 0 },
      nom: 'Assommé',
    });
    // Assommé : blessable malgré ses gardes, et il ne frappe pas.
    const frappe = lancerSort(avecMana(apres), FLAMME, { colonne: 1, rangee: 0 }).combat;
    expect(gardien(frappe).pv).toBeLessThan(ENNEMIS.gardien.pv);
    expect(intention({ ...apres, tour: GARDIEN.cadence - 1 }, gardien(apres))).toBe('attendre');
    // Un socle encastré bloque : un 2e rocher ne s'y encastre pas.
    let etat = apres;
    for (let t = 0; t < GARDIEN.toursAssomme; t++) etat = finDuTour(etat).combat;
    expect(gardien(etat).assomme).toBeUndefined();
  });

  it('Attirer au-dessus du socle y tire le rocher', () => {
    const combat = avecMana(creerCombat([[1, 0, 'gardien']], GARDIEN.arene2));
    const apres = lancerSort(combat, ATTIRER, { colonne: 4, rangee: 1 }).combat;
    expect(decor(apres, 4, 2)).toBe('encastre');
    expect(gardien(apres).assomme).toBe(GARDIEN.toursAssomme);
  });

  it('phase 2 : il relève ses gardes après 2 tours au lieu de 3', () => {
    const combat = creerCombat([[1, 0, 'gardien']], GARDIEN.arene2);
    const chef = { ...gardien(combat), phase2: true as const };
    let etat = lancerSort(avecMana({ ...combat, ennemis: [chef] }), FLAMME, {
      colonne: 4,
      rangee: 6,
    }).combat;
    expect(gardien(etat).serrure).toBe(GARDIEN.toursOuvertePhase2);
    for (let t = 0; t < GARDIEN.toursOuvertePhase2; t++) etat = finDuTour(etat).combat;
    expect(gardes(etat)).toHaveLength(2);
  });
});
