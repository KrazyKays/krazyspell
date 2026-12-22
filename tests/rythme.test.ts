// Rythme du tour (décision du 2026-12-22) : plusieurs sorts par tour, chacun une fois.
import { describe, expect, it } from 'vitest';
import { COMBAT, RELIQUES } from '../src/config';
import { demarrerCombat, nouveauRun } from '../src/systems/run';
import {
  type Sort,
  creerCombat,
  dejaLance,
  finDuTour,
  lancerSort,
  manaDepart,
} from '../src/systems/combat';

const PETIT: Sort = [{ type: 'impact' }, { type: 'element', element: 'flamme' }];
const ICI = { colonne: 0, rangee: 0 };

describe('un emplacement par tour', () => {
  const combat = () => {
    const c = creerCombat([[0, 0, 'devoreuse']]);
    c.mage.mana = 10;
    return c;
  };

  it("un emplacement lancé ne l'est plus avant la fin du tour, un autre si", () => {
    const apres = lancerSort(combat(), PETIT, ICI, 0).combat;
    expect(dejaLance(apres, 0)).toBe(true);
    expect(dejaLance(apres, 1)).toBe(false);
    expect(() => lancerSort(apres, PETIT, ICI, 0)).toThrow();
    expect(lancerSort(apres, PETIT, ICI, 1).combat.mage.mana).toBe(6);
  });

  it('la fin du tour libère les emplacements', () => {
    const apres = finDuTour(lancerSort(combat(), PETIT, ICI, 0).combat).combat;
    expect(dejaLance(apres, 0)).toBe(false);
  });

  it("sans emplacement (aperçu de l'Atelier), rien n'est retenu", () => {
    const apres = lancerSort(combat(), PETIT, ICI).combat;
    expect(lancerSort(apres, PETIT, ICI).combat.mage.mana).toBe(6);
  });
});

describe('mana de départ', () => {
  it('un combat commence au mana de départ ; le Réservoir le relève', () => {
    expect(creerCombat([]).mage.mana).toBe(COMBAT.manaDepart);
    expect(manaDepart()).toBe(COMBAT.manaDepart);
    expect(manaDepart(['reservoir'])).toBe(RELIQUES.reservoir.manaDepart);
  });

  it("le combat d'un run part du mana de départ des reliques", () => {
    const run = { ...nouveauRun(1), etape: 'combat' as const };
    expect(demarrerCombat(run).combat?.mage.mana).toBe(COMBAT.manaDepart);
    expect(demarrerCombat({ ...run, reliques: ['reservoir'] }).combat?.mage.mana).toBe(
      RELIQUES.reservoir.manaDepart,
    );
  });
});
