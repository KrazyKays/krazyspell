// Améliorations (maillons « + ») et reliques (GDD §7, tranche 3c-2).
import { describe, expect, it } from 'vitest';
import { COMBAT, RELIQUES } from '../src/config';
import {
  type Combat,
  type Maillon,
  type Relique,
  coutLancer,
  coutSort,
  creerCombat,
  finDuTour,
  lancerSort,
  puissance,
} from '../src/systems/combat';
import {
  type Recompense,
  applicable,
  obtenir,
  prix,
  reserve,
  tirerRecompenses,
} from '../src/systems/recompenses';
import { creerHasard } from '../src/systems/hasard';

const IMPACT: Maillon = { type: 'impact' };
const TRAIT: Maillon = { type: 'trait' };
const FLAMME: Maillon = { type: 'element', element: 'flamme' };
const GIVRE: Maillon = { type: 'element', element: 'givre' };
const REBOND: Maillon = { type: 'rebond' };
const PIEGE: Maillon = { type: 'piege' };
const plus = (m: Maillon): Maillon => ({ ...m, plus: true });

function combat(reliques: Relique[] = []): Combat {
  const c = creerCombat([[2, 3]]);
  c.mage.mana = 10;
  c.reliques = reliques;
  for (const e of c.ennemis) {
    e.pv = 30;
    e.pvMax = 30;
  }
  return c;
}
const ICI = { colonne: 2, rangee: 3 };

describe('maillons améliorés', () => {
  it('un élément+ fait 3 dégâts de base au lieu de 2', () => {
    // ×1,5 : 3 → 4 (arrondi), contre 3 pour la Flamme simple.
    const apres = lancerSort(combat(), [IMPACT, plus(FLAMME)], ICI).combat;
    expect(apres.ennemis[0]?.pv).toBe(26);
  });

  it('les autres maillons+ coûtent 1 de moins', () => {
    expect(coutSort([plus(TRAIT), FLAMME])).toBe(2);
    expect(coutSort([plus(IMPACT), plus(REBOND), plus(FLAMME)])).toBe(1);
  });
});

describe('reliques', () => {
  it('Réservoir : plafond de mana relevé', () => {
    const c = combat(['reservoir']);
    expect(finDuTour(c).combat.mage.mana).toBe(RELIQUES.reservoir.manaMax);
    expect(finDuTour(combat()).combat.mage.mana).toBe(COMBAT.manaMax);
  });

  it('Grand œuvre : +0,5 de puissance à partir de 5 maillons', () => {
    const gros = [IMPACT, FLAMME, GIVRE, FLAMME, GIVRE];
    expect(puissance(gros, ['grandOeuvre'])).toBe(3.5);
    expect(puissance(gros.slice(0, 4), ['grandOeuvre'])).toBe(2.5);
  });

  it('Écho : le premier sort du tour coûte 1 de moins', () => {
    const c = combat(['echo']);
    expect(coutLancer(c, [IMPACT, FLAMME])).toBe(1);
    const apres = lancerSort(c, [IMPACT, FLAMME], ICI).combat;
    expect(apres.mage.mana).toBe(9);
    expect(coutLancer(apres, [IMPACT, FLAMME])).toBe(2);
    expect(coutLancer(finDuTour(apres).combat, [IMPACT, FLAMME])).toBe(1);
  });

  it('Concision : +1 dégât par élément pour un sort de 3 maillons au plus', () => {
    const c = combat(['concision']);
    expect(lancerSort(c, [IMPACT, FLAMME], ICI).combat.ennemis[0]?.pv).toBe(26);
    // 4 maillons : pas de bonus (×2,5 : 5 dégâts ; le Rebond ne trouve personne, la suite s'arrête).
    const long = lancerSort(c, [IMPACT, FLAMME, REBOND, FLAMME], ICI).combat;
    expect(long.ennemis[0]?.pv).toBe(25);
  });

  it('Concision : un élément amplifié ne gagne qu’un dégât', () => {
    const c = combat(['concision']);
    const amplifier: Maillon = { type: 'amplifier' };
    // ×1,5 : 3 dégâts, doublés (6), +1.
    expect(lancerSort(c, [IMPACT, FLAMME, amplifier], ICI).combat.ennemis[0]?.pv).toBe(23);
  });

  it('Catalyseur : les réactions font +2 dégâts', () => {
    const c = combat(['catalyseur']);
    // Flamme 4 puis Givre 4 (×2), Choc thermique 4 + 2.
    expect(lancerSort(c, [IMPACT, FLAMME, GIVRE], ICI).combat.ennemis[0]?.pv).toBe(16);
  });

  it('Chausse-trappe : 3 pièges actifs', () => {
    let c = combat(['chaussetrappe']);
    for (const colonne of [0, 1, 3, 4]) {
      c = lancerSort(c, [IMPACT, PIEGE, FLAMME], { colonne, rangee: 1 }).combat;
      c.mage.mana = 10;
    }
    expect(c.pieges?.map((p) => p.lieu.colonne)).toEqual([1, 3, 4]);
  });
});

describe('récompenses', () => {
  const inventaire: Maillon[] = [IMPACT, IMPACT, plus(FLAMME)];

  it('améliorations des seuls maillons possédés non améliorés, reliques non possédées', () => {
    const r = reserve(inventaire, ['echo']);
    const ameliorations = r.filter((x) => x.type === 'amelioration');
    expect(ameliorations).toEqual([{ type: 'amelioration', maillon: IMPACT }]);
    const reliques = r.flatMap((x) => (x.type === 'relique' ? [x.relique] : []));
    expect(reliques).not.toContain('echo');
    expect(reliques).toHaveLength(5);
  });

  it('au plus une relique par tirage', () => {
    const r = reserve([], []).filter((x) => x.type === 'relique');
    for (let graine = 1; graine < 30; graine++) {
      const tirage = tirerRecompenses(creerHasard(graine), r, 3);
      expect(tirage).toHaveLength(1);
    }
  });

  it('une amélioration rend « + » un exemplaire libre de l’inventaire', () => {
    const p = obtenir(
      { inventaire, grimoire: [], reliques: [] },
      {
        type: 'amelioration',
        maillon: IMPACT,
      },
    );
    expect(p.inventaire).toEqual([plus(IMPACT), IMPACT, plus(FLAMME)]);
  });

  it('si tous les exemplaires sont dans des sorts, le sort reçoit l’amélioration aussi', () => {
    const p = obtenir(
      { inventaire: [GIVRE], grimoire: [[IMPACT, GIVRE]], reliques: [] },
      { type: 'amelioration', maillon: GIVRE },
    );
    expect(p.inventaire).toEqual([plus(GIVRE)]);
    expect(p.grimoire).toEqual([[IMPACT, plus(GIVRE)]]);
  });

  it('une relique s’ajoute à la collection, un maillon à l’inventaire', () => {
    const relique: Recompense = { type: 'relique', relique: 'echo' };
    const p = obtenir({ inventaire: [], grimoire: [], reliques: [] }, relique);
    expect(p.reliques).toEqual(['echo']);
    expect(obtenir(p, REBOND).inventaire).toEqual([REBOND]);
  });

  it('prix et applicabilité', () => {
    expect(prix(REBOND)).toBe(30);
    expect(prix({ type: 'amelioration', maillon: REBOND })).toBe(40);
    expect(prix({ type: 'relique', relique: 'echo' })).toBe(60);
    const p = { inventaire, grimoire: [], reliques: ['echo' as const] };
    expect(applicable(p, { type: 'relique', relique: 'echo' })).toBe(false);
    expect(applicable(p, { type: 'amelioration', maillon: FLAMME })).toBe(false);
    expect(applicable(p, { type: 'amelioration', maillon: IMPACT })).toBe(true);
  });
});
