// Défis de combat (GDD §7) : tirage sur le siège, suivi pendant le combat, récompense.
import { describe, expect, it } from 'vitest';
import { COMBAT, META, SPECIAUX } from '../src/config';
import { type Combat, type Defi, creerCombat, finDuTour } from '../src/systems/combat';
import { defiReussi, suivreDefi } from '../src/systems/defis';
import { creerHasard } from '../src/systems/hasard';
import { type Run, defendre, demarrerCombat, finirCombat, nouveauRun } from '../src/systems/run';
import { avancer, creerSiege, type Groupe, type Siege } from '../src/systems/siege';

const D = SPECIAUX.defis;

function combat(nom: Defi, extra: Partial<NonNullable<Combat['defi']>> = {}): Combat {
  const c = creerCombat(
    [[2, 0, 'fonceur']],
    ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  );
  c.defi = { nom, pv: COMBAT.pvMage, reactions: 0, enchainements: 0, ...extra };
  return c;
}
const gagne = (c: Combat): Combat => ({ ...c, ennemis: [] });

describe('suivi du défi', () => {
  it('Éclair : gagné avant la fin du 3e tour, raté ensuite', () => {
    expect(suivreDefi(combat('eclair'))).toEqual({
      statut: 'en cours',
      progres: `1/${D.toursEclair}`,
    });
    expect(defiReussi(gagne({ ...combat('eclair'), tour: D.toursEclair - 1 }))).toBe(true);
    expect(suivreDefi({ ...combat('eclair'), tour: D.toursEclair })?.statut).toBe('rate');
  });

  it('Alchimiste : réussi à 3 réactions, raté si le combat finit avant', () => {
    expect(suivreDefi(combat('alchimiste', { reactions: 1 }))?.progres).toBe(
      `1/${D.reactionsAlchimiste}`,
    );
    expect(suivreDefi(combat('alchimiste', { reactions: 5 }))).toEqual({
      statut: 'reussi',
      progres: `${D.reactionsAlchimiste}/${D.reactionsAlchimiste}`,
    });
    expect(suivreDefi(gagne(combat('alchimiste', { reactions: 1 })))?.statut).toBe('rate');
  });

  it('Intact : raté dès qu’un PV est perdu', () => {
    const c = combat('intact');
    expect(defiReussi(gagne(c))).toBe(true);
    expect(suivreDefi({ ...c, mage: { ...c.mage, pv: COMBAT.pvMage - 1 } })?.statut).toBe('rate');
  });

  it('Virtuose : un Enchaînement suffit ; sans défi, rien', () => {
    expect(defiReussi(gagne(combat('virtuose', { enchainements: 1 })))).toBe(true);
    expect(suivreDefi(creerCombat([], []))).toBeUndefined();
  });

  it('le tour ennemi compte ses réactions', () => {
    // Fonceur Enflammé sur une flaque : il avance, la Vapeur se déclenche au tour ennemi.
    const c = creerCombat(
      [[2, 0, 'fonceur']],
      ['.....', '..~..', '.....', '.....', '.....', '.....', '.....'],
    );
    const [fonceur] = c.ennemis;
    if (!fonceur) throw new Error('pas de fonceur');
    fonceur.etat = { element: 'flamme', tours: 2 };
    c.defi = { nom: 'alchimiste', pv: COMBAT.pvMage, reactions: 0, enchainements: 0 };
    const apres = finDuTour(c).combat;
    const reactions = finDuTour(c).evenements.filter((e) => e.type === 'reaction').length;
    expect(reactions).toBeGreaterThan(0);
    expect(apres.defi?.reactions).toBe(reactions);
  });
});

describe('défis sur le siège', () => {
  it('environ un combat ordinaire sur 2 en porte un ; jamais une élite ni un spécial', () => {
    let avec = 0;
    let total = 0;
    for (let g = 0; g < 200; g++) {
      for (const groupe of creerSiege(creerHasard(g), 0).chemins) {
        total++;
        if (groupe.defi) avec++;
      }
    }
    expect(avec / total).toBeGreaterThan(0.4);
    expect(avec / total).toBeLessThan(0.6);
    const h = creerHasard(3);
    let siege: Siege = creerSiege(h, 0);
    for (let n = 1; n < 60; n++) {
      siege = avancer(siege, h, 0, 1, n);
      for (const g of siege.chemins) if (g.nature) expect(g.defi).toBeUndefined();
    }
  });
});

describe('récompense', () => {
  const FONCEUR: Groupe = { distance: 3, ennemis: [['fonceur']] };
  const run = (defi?: Defi): Run => {
    const r = nouveauRun(7);
    const chemins = [{ ...FONCEUR, ...(defi && { defi }) }, FONCEUR, FONCEUR, FONCEUR];
    return { ...r, numero: 3, siege: { ...r.siege, chemins } };
  };
  const gagner = (r: Run): Run => {
    if (!r.combat) throw new Error('pas de combat');
    return { ...r, combat: { ...r.combat, ennemis: [], tour: 0 } };
  };

  it('réussi : +1 éclat et 2 choix au draft ; raté : rien de plus', () => {
    const reussi = finirCombat(gagner(demarrerCombat(defendre(run('intact'), 0))));
    expect(reussi).toMatchObject({ choix: D.choix, eclats: META.gains.defense + D.eclats });
    const rate = finirCombat(gagner(demarrerCombat(defendre(run('alchimiste'), 0))));
    expect(rate.choix).toBeUndefined();
    expect(rate.eclats).toBe(META.gains.defense);
  });

  it('le combat d’un chemin à défi le suit, avec les PV de départ', () => {
    const c = demarrerCombat(defendre({ ...run('intact'), pvMage: 6 }, 0)).combat;
    expect(c?.defi).toEqual({ nom: 'intact', pv: 6, reactions: 0, enchainements: 0 });
    expect(demarrerCombat(defendre(run(), 0)).combat?.defi).toBeUndefined();
  });
});
