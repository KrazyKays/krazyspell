// Enchaînement (décision du 2026-12-22) : réaction sur un état posé par un autre sort du même tour.
import { describe, expect, it } from 'vitest';
import { COMBAT } from '../src/config';
import { type Combat, type Sort, creerCombat, finDuTour, lancerSort } from '../src/systems/combat';

const FLAMME: Sort = [{ type: 'impact' }, { type: 'element', element: 'flamme' }];
const GIVRE: Sort = [{ type: 'impact' }, { type: 'element', element: 'givre' }];
const ICI = { colonne: 2, rangee: 3 };
// Givre 3 (×1,5) puis Choc thermique.
const SANS_BONUS = 3 + COMBAT.degatsReaction;

function combat(placement: Parameters<typeof creerCombat>[0] = [[2, 3]]): Combat {
  const c = creerCombat(placement);
  c.mage.mana = 12;
  for (const e of c.ennemis) {
    e.pv = 40;
    e.pvMax = 40;
  }
  return c;
}
const pv = (c: Combat) => c.ennemis[0]?.pv ?? 0;

describe('enchaînement', () => {
  it('un état posé par un sort, consommé par un autre du même tour : +2 dégâts et annonce', () => {
    const pose = lancerSort(combat(), FLAMME, ICI, 0).combat;
    const { combat: apres, evenements } = lancerSort(pose, GIVRE, ICI, 1);
    expect(pv(pose) - pv(apres)).toBe(SANS_BONUS + COMBAT.degatsEnchainement);
    expect(evenements).toContainEqual({ type: 'reaction', lieu: ICI, nom: 'Enchaînement !' });
  });

  it("pas d'enchaînement dans un seul sort", () => {
    const tout: Sort = [...FLAMME, { type: 'element', element: 'givre' }];
    const { evenements } = lancerSort(combat(), tout, ICI, 0);
    expect(evenements.some((e) => e.type === 'reaction' && e.nom === 'Enchaînement !')).toBe(false);
  });

  it("pas d'enchaînement sur un état posé au tour précédent", () => {
    const pose = finDuTour(
      lancerSort(combat([[2, 0]]), FLAMME, { colonne: 2, rangee: 0 }, 0).combat,
    ).combat;
    const cible = { colonne: pose.ennemis[0]?.colonne ?? 0, rangee: pose.ennemis[0]?.rangee ?? 0 };
    const { evenements } = lancerSort(pose, GIVRE, cible, 1);
    expect(evenements.some((e) => e.type === 'reaction' && e.nom === 'Choc thermique')).toBe(true);
    expect(evenements.some((e) => e.type === 'reaction' && e.nom === 'Enchaînement !')).toBe(false);
  });

  it("pas d'enchaînement sur l'état permanent d'un Élémentaire", () => {
    const { combat: apres } = lancerSort(combat([[2, 3, 'elementaire', 'flamme']]), GIVRE, ICI, 0);
    expect(40 - pv(apres)).toBe(SANS_BONUS);
  });
});
