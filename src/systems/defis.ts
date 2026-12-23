// Défis de combat (GDD §7) : un objectif optionnel suivi pendant le combat, réussi = bonus.
import { SPECIAUX } from '../config';
import { type Combat, type Defi, issue } from './combat';
import { type Hasard, tirer } from './hasard';

export const DEFIS: readonly Defi[] = ['eclair', 'alchimiste', 'intact', 'virtuose'];
const D = SPECIAUX.defis;

export type Statut = 'en cours' | 'reussi' | 'rate';

/** Un combat ordinaire sur N porte un défi, tiré au hasard. */
export function tirerDefi(h: Hasard): Defi | undefined {
  if (tirer(h, D.uneChanceSur) !== 0) return undefined;
  return DEFIS[tirer(h, DEFIS.length)];
}

/** Où en est le défi : statut, et progression à afficher (« 1/3 ») ; rien sans défi. */
export function suivreDefi(combat: Combat): { statut: Statut; progres: string } | undefined {
  const defi = combat.defi;
  if (!defi) return undefined;
  const fin = issue(combat);
  const finSans = fin === 'en cours' ? 'en cours' : 'rate';
  switch (defi.nom) {
    case 'eclair': {
      // `tour` compte les tours ennemis joués : le joueur en est à son tour `tour + 1`.
      if (combat.tour >= D.toursEclair) return { statut: 'rate', progres: '' };
      const progres = `${combat.tour + 1}/${D.toursEclair}`;
      return { statut: fin === 'victoire' ? 'reussi' : finSans, progres };
    }
    case 'alchimiste': {
      const n = Math.min(defi.reactions, D.reactionsAlchimiste);
      const progres = `${n}/${D.reactionsAlchimiste}`;
      return { statut: n >= D.reactionsAlchimiste ? 'reussi' : finSans, progres };
    }
    case 'virtuose': {
      const n = Math.min(defi.enchainements, D.enchainementsVirtuose);
      const progres = `${n}/${D.enchainementsVirtuose}`;
      return { statut: n >= D.enchainementsVirtuose ? 'reussi' : finSans, progres };
    }
    case 'intact': {
      if (combat.mage.pv < defi.pv) return { statut: 'rate', progres: '' };
      return { statut: fin === 'victoire' ? 'reussi' : finSans, progres: '' };
    }
  }
}

/** Le défi rapporte seulement sur une victoire. */
export function defiReussi(combat: Combat): boolean {
  return issue(combat) === 'victoire' && suivreDefi(combat)?.statut === 'reussi';
}
