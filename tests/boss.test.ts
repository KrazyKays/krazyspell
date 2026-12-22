import { describe, expect, it } from 'vitest';
import { BOSS, COMBAT, ENNEMIS } from '../src/config';
import {
  type Combat,
  type Ennemi,
  type Sort,
  creerCombat,
  finDuTour,
  intention,
  issue,
  lancerSort,
} from '../src/systems/combat';

// La Dévoreuse (GDD §8) : 2×2 repérée par sa case en haut à gauche, frappe au contact et crache à distance.
const VIDE = ['.....', '.....', '.....', '.....', '.....', '.....', '.....'];
const gabarit = (lignes: Record<number, string>) => VIDE.map((l, i) => lignes[i] ?? l);
const avecMana = (c: Combat): Combat => ({ ...c, mage: { ...c.mage, mana: 10 } });
const boss = (c: Combat) => c.ennemis.find((e) => e.type === 'devoreuse');
const intentionBoss = (c: Combat) => intention(c, boss(c) as Ennemi);
const FLAMME: Sort = [{ type: 'impact' }, { type: 'element', element: 'flamme' }];
const GIVRE: Sort = [{ type: 'impact' }, { type: 'element', element: 'givre' }];
const FLAMME_FOUDRE: Sort = [
  { type: 'impact' },
  { type: 'element', element: 'flamme' },
  { type: 'element', element: 'foudre' },
];

describe('la Dévoreuse', () => {
  it('occupe 2×2 cases : un sort sur n’importe laquelle la touche', () => {
    const combat = avecMana(creerCombat([[1, 0, 'devoreuse']]));
    const { combat: apres } = lancerSort(combat, FLAMME, { colonne: 2, rangee: 1 });
    expect(boss(apres)?.etat?.element).toBe('flamme');
  });

  it('carapace : le maillon qui pose l’état ne blesse pas, les suivants et les réactions oui', () => {
    const combat = avecMana(creerCombat([[1, 0, 'devoreuse']]));
    const premier = lancerSort(combat, FLAMME, { colonne: 1, rangee: 0 });
    expect(boss(premier.combat)?.pv).toBe(ENNEMIS.devoreuse.pv);
    expect(premier.evenements).toContainEqual({ type: 'insensible', id: 1 });
    // Brûlée : le Givre la blesse (3) et déclenche le Choc thermique (4), plus l'Enchaînement.
    const second = lancerSort(premier.combat, GIVRE, { colonne: 2, rangee: 1 }).combat;
    expect(boss(second)?.pv).toBe(ENNEMIS.devoreuse.pv - 7 - COMBAT.degatsEnchainement);
    // Dans une même chaîne : Flamme ouvre, Foudre blesse (4) et réagit (Surcharge, sans voisin).
    const chaine = lancerSort(combat, FLAMME_FOUDRE, { colonne: 1, rangee: 0 }).combat;
    expect(boss(chaine)?.pv).toBe(ENNEMIS.devoreuse.pv - 4);
  });

  it('un incendie sous elle ne la brûle qu’une fois, même sur plusieurs de ses cases', () => {
    const combat = avecMana(
      creerCombat([[1, 0, 'devoreuse']], gabarit({ 0: 'HHH..', 1: '.HH..' })),
    );
    const { combat: apres } = lancerSort(combat, FLAMME, { colonne: 0, rangee: 0 });
    expect(boss(apres)?.pv).toBe(ENNEMIS.devoreuse.pv - COMBAT.degatsVoisins);
  });

  it('quand elle tombe, ses Élémentaires tombent avec elle : victoire', () => {
    const combat = avecMana(
      creerCombat([
        [1, 0, 'devoreuse'],
        [4, 4, 'elementaire', 'seve'],
      ]),
    );
    const blessee = {
      ...combat,
      ennemis: combat.ennemis.map((e) => ({
        ...e,
        pv: 1,
        etat: { element: 'seve' as const, tours: 2 },
      })),
    };
    const { combat: apres, evenements } = lancerSort(blessee, FLAMME_FOUDRE, {
      colonne: 1,
      rangee: 0,
    });
    expect(evenements.filter((e) => e.type === 'mort')).toHaveLength(2);
    expect(issue(apres)).toBe('victoire');
  });

  it('rien ne la pousse ; un ennemi poussé contre elle subit la collision', () => {
    const combat = avecMana(
      creerCombat([
        [1, 0, 'devoreuse'],
        [1, 3],
      ]),
    );
    const pousse: Sort = [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }];
    expect(lancerSort(combat, pousse, { colonne: 1, rangee: 1 }).combat.ennemis[0]).toMatchObject({
      colonne: 1,
      rangee: 0,
    });
    const contre = lancerSort(combat, pousse, { colonne: 1, rangee: 3 }).combat;
    expect(contre.ennemis[1]).toMatchObject({ rangee: 2 });
    const encore = lancerSort(contre, pousse, { colonne: 1, rangee: 2 }).combat;
    expect(encore.ennemis[1]).toMatchObject({ rangee: 2, pv: 5 });
  });

  it('descend d’une rangée tous les 2 tours, puis frappe le mage chaque tour', () => {
    let combat = creerCombat([[1, 0, 'devoreuse']]);
    expect(intentionBoss(combat)).toBe('tirer');
    combat = finDuTour(combat).combat;
    expect(boss(combat)?.rangee).toBe(0);
    expect(intentionBoss(combat)).toBe('avancer');
    combat = finDuTour(combat).combat;
    expect(boss(combat)?.rangee).toBe(1);
    const enBas = creerCombat([[1, 5, 'devoreuse']]);
    expect(intentionBoss(enBas)).toBe('frapper');
    expect(finDuTour(enBas).combat.mage.pv).toBe(10 - ENNEMIS.devoreuse.degats);
  });

  it('les tours où elle ne descend pas, elle crache sur le mage : plus fort en phase 2', () => {
    const combat = creerCombat([[1, 0, 'devoreuse']]);
    const { combat: apres, evenements } = finDuTour(combat);
    expect(apres.mage.pv).toBe(10 - BOSS.crachat.phase1);
    expect(evenements).toContainEqual({ type: 'frappe', id: 1, degats: BOSS.crachat.phase1 });
    expect(finDuTour({ ...combat, phase2: true }).combat.mage.pv).toBe(10 - BOSS.crachat.phase2);
  });

  it('une Brume sous elle, sur l’une de ses colonnes, arrête le crachat ; le décor non', () => {
    const brume = creerCombat([[1, 0, 'devoreuse']], gabarit({ 2: '.R...', 4: '..B..' }));
    expect(intentionBoss(brume)).toBe('tirer');
    const t = brume.terrain[4]?.[2];
    if (t) t.brume = 2;
    expect(intentionBoss(brume)).toBe('attendre');
    expect(finDuTour(brume).combat.mage.pv).toBe(10);
  });

  it('Gelée, elle ne crache pas', () => {
    const combat = creerCombat([[1, 0, 'devoreuse']]);
    const b = boss(combat);
    if (b) b.etat = { element: 'givre', tours: 1, fort: true };
    expect(intentionBoss(combat)).toBe('gele');
    expect(finDuTour(combat).combat.mage.pv).toBe(10);
  });

  it('attend qu’un ennemi sous elle avance ; les autres la contournent ou l’attendent', () => {
    const combat = {
      ...creerCombat([
        [1, 0, 'devoreuse'],
        [2, 2],
      ]),
      tour: 1,
    };
    expect(intentionBoss(combat)).toBe('attendre');
  });

  it('écrase rochers et herbes ; un baril écrasé explose sur elle ; un ravin ne la fait pas tomber', () => {
    const decor = { ...creerCombat([[1, 0, 'devoreuse']], gabarit({ 2: '.RB..' })), tour: 1 };
    const { combat, evenements } = finDuTour(decor);
    expect(boss(combat)).toMatchObject({ rangee: 1, pv: ENNEMIS.devoreuse.pv - 3 });
    expect(combat.terrain[2]?.[1]?.decor).toBeUndefined();
    expect(combat.terrain[2]?.[2]?.decor).toBeUndefined();
    expect(evenements).toContainEqual({
      type: 'terrain',
      lieu: { colonne: 1, rangee: 2 },
      nom: 'Écrasé',
    });
    const ravin = { ...creerCombat([[1, 0, 'devoreuse']], gabarit({ 2: '.VV..' })), tour: 1 };
    expect(boss(finDuTour(ravin).combat)).toMatchObject({ rangee: 1 });
  });

  it('une flaque sous n’importe laquelle de ses cases la mouille (et l’ouvre)', () => {
    const combat = { ...creerCombat([[1, 0, 'devoreuse']], gabarit({ 2: '..~..' })), tour: 1 };
    expect(boss(finDuTour(combat).combat)?.etat?.element).toBe('mouille');
  });

  it('une explosion qui couvre plusieurs de ses cases ne la blesse qu’une fois', () => {
    const combat = avecMana(creerCombat([[1, 0, 'devoreuse']], gabarit({ 2: '.B...' })));
    const apres = lancerSort(combat, FLAMME, { colonne: 1, rangee: 2 }).combat;
    expect(boss(apres)?.pv).toBe(ENNEMIS.devoreuse.pv - 3);
  });
});

describe('variante', () => {
  it('ne porte pas son élément au départ, y est insensible, ne prend pas cet état ni sa réaction', () => {
    const combat = avecMana(creerCombat([[1, 0, 'devoreuse', 'givre']]));
    expect(boss(combat)?.etat).toBeUndefined();
    const gele = lancerSort(combat, GIVRE, { colonne: 1, rangee: 0 }).combat;
    expect(boss(gele)?.etat).toBeUndefined();
    // Brûlée, puis Givre : pas de Choc thermique, pas de dégâts.
    const brulee = lancerSort(combat, FLAMME, { colonne: 1, rangee: 0 }).combat;
    const apres = lancerSort(brulee, GIVRE, { colonne: 1, rangee: 0 });
    expect(boss(apres.combat)).toMatchObject({
      pv: ENNEMIS.devoreuse.pv,
      etat: { element: 'flamme' },
    });
    expect(apres.evenements.some((e) => e.type === 'reaction')).toBe(false);
  });

  it('laisse son élément sur les cases qu’elle quitte', () => {
    const combat = { ...creerCombat([[1, 0, 'devoreuse', 'flamme']]), tour: 1 };
    const apres = finDuTour(combat).combat;
    expect(apres.terrain[0]?.[1]?.etat?.element).toBe('flamme');
    expect(apres.terrain[0]?.[2]?.etat?.element).toBe('flamme');
    expect(boss(apres)?.etat).toBeUndefined();
  });
});
