// Run linéaire (GDD §2, §7, tranche 3a) : une suite de combats, PV du mage persistants,
// un maillon à choisir parmi 3 après chaque victoire. Pur : état → nouvel état.
import { COMBAT, GRIMOIRE_DEPART, KIT_DEPART, RUN } from '../config';
import {
  type Combat,
  type Element,
  type Maillon,
  type Placement,
  type Sort,
  type TypeEnnemi,
  creerCombat,
  issue,
} from './combat';
import { creerHasard, tirer } from './hasard';

export type EtapeRun = 'combat' | 'draft' | 'atelier' | 'gagne' | 'perdu';

export interface Run {
  /** État du hasard, sauvegardé avec le run. */
  hasard: number;
  /** Index du combat en cours ou à venir, à partir de 0. */
  numero: number;
  pvMage: number;
  inventaire: Maillon[];
  grimoire: Sort[];
  etape: EtapeRun;
  combat?: Combat;
  /** Récompenses proposées après une victoire. */
  draft?: Maillon[];
}

const ELEMENTS: readonly Element[] = ['flamme', 'givre', 'seve', 'foudre'];

export function nouveauRun(graine: number): Run {
  return {
    hasard: graine >>> 0,
    numero: 0,
    pvMage: COMBAT.pvMage,
    inventaire: [...KIT_DEPART],
    grimoire: GRIMOIRE_DEPART.map((s) => [...s]),
    etape: 'combat',
  };
}

/** Génère le combat du numéro en cours (gabarit fait main + ennemis tirés selon un budget). */
export function demarrerCombat(run: Run): Run {
  if (run.combat) return { ...run, etape: 'combat' };
  const h = creerHasard(run.hasard);
  const gabarit = RUN.gabarits[tirer(h, RUN.gabarits.length)] ?? [];
  // Cases de départ libres : premières rangées, sans aucun décor.
  const libres: [number, number][] = [];
  for (let rangee = 0; rangee < RUN.rangeesDepart; rangee++) {
    for (let colonne = 0; colonne < (gabarit[rangee]?.length ?? 0); colonne++) {
      if (gabarit[rangee]?.[colonne] === '.') libres.push([colonne, rangee]);
    }
  }
  let budget = Math.floor(RUN.budgetDepart + RUN.budgetParCombat * run.numero);
  const placements: Placement[] = [];
  while (placements.length < RUN.maxEnnemis && libres.length > 0) {
    const possibles = (Object.keys(RUN.couts) as TypeEnnemi[]).filter(
      (t) => RUN.couts[t] > 0 && RUN.couts[t] <= budget,
    );
    if (possibles.length === 0) break;
    const type = possibles[tirer(h, possibles.length)] ?? 'mannequin';
    const [colonne, rangee] = libres.splice(tirer(h, libres.length), 1)[0] ?? [0, 0];
    budget -= RUN.couts[type];
    placements.push(
      type === 'elementaire'
        ? [colonne, rangee, type, ELEMENTS[tirer(h, ELEMENTS.length)]]
        : [colonne, rangee, type],
    );
  }
  const combat = creerCombat(placements, gabarit);
  combat.mage.pv = run.pvMage;
  return { ...run, hasard: h.etat, combat, etape: 'combat' };
}

/** À appeler quand le combat est fini : victoire → draft (ou run gagné), défaite → run perdu. */
export function finirCombat(run: Run): Run {
  const combat = run.combat;
  if (!combat) return run;
  const fin = issue(combat);
  if (fin === 'en cours') return run;
  const base = { ...run, combat: undefined, pvMage: combat.mage.pv };
  if (fin === 'defaite') return { ...base, etape: 'perdu' };
  if (run.numero >= RUN.combats - 1) return { ...base, etape: 'gagne' };
  // 3 récompenses distinctes tirées dans la réserve.
  const h = creerHasard(run.hasard);
  const reserve = [...RUN.recompenses];
  const draft = Array.from(
    { length: RUN.choixDraft },
    () => reserve.splice(tirer(h, reserve.length), 1)[0],
  ).filter((m): m is Maillon => m !== undefined);
  return { ...base, hasard: h.etat, draft, etape: 'draft' };
}

export function choisirRecompense(run: Run, index: number): Run {
  const choisi = run.draft?.[index];
  if (!choisi) return run;
  return {
    ...run,
    inventaire: [...run.inventaire, choisi],
    numero: run.numero + 1,
    draft: undefined,
    etape: 'atelier',
  };
}
