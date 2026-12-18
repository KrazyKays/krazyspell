// Run (GDD §2, §7) : le siège choisit le combat, PV du mage persistants, un maillon à choisir
// parmi 3 après chaque victoire. Pur : état → nouvel état.
import { COMBAT, GRIMOIRE_DEPART, KIT_DEPART, RUN } from '../config';
import { type Combat, type Maillon, type Placement, type Sort, creerCombat, issue } from './combat';
import { creerHasard, tirer } from './hasard';
import { type Siege, avanceeMenace, avancer, creerSiege } from './siege';

export type EtapeRun = 'siege' | 'combat' | 'draft' | 'atelier' | 'gagne' | 'perdu';

export interface Run {
  /** État du hasard, sauvegardé avec le run. */
  hasard: number;
  /** Index de la défense en cours ou à venir, à partir de 0. */
  numero: number;
  siege: Siege;
  /** Chemin défendu par le combat en cours. */
  chemin?: number;
  pvMage: number;
  inventaire: Maillon[];
  grimoire: Sort[];
  etape: EtapeRun;
  combat?: Combat;
  /** Récompenses proposées après une victoire. */
  draft?: Maillon[];
}

export function nouveauRun(graine: number): Run {
  const h = creerHasard(graine);
  const siege = creerSiege(h, 0);
  return {
    hasard: h.etat,
    numero: 0,
    siege,
    pvMage: COMBAT.pvMage,
    inventaire: [...KIT_DEPART],
    grimoire: GRIMOIRE_DEPART.map((s) => [...s]),
    etape: 'siege',
  };
}

/** Le joueur choisit le chemin à défendre ; le combat est généré à l'entrée de la scène. */
export function defendre(run: Run, chemin: number): Run {
  if (run.etape !== 'siege' || !run.siege.chemins[chemin]) return run;
  return { ...run, chemin, etape: 'combat' };
}

/** Génère le combat du chemin défendu : gabarit fait main, ennemis du groupe placés au hasard. */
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
  const placements: Placement[] = [];
  for (const [type, element] of run.siege.chemins[run.chemin ?? 0]?.ennemis ?? []) {
    if (libres.length === 0) break;
    const [colonne, rangee] = libres.splice(tirer(h, libres.length), 1)[0] ?? [0, 0];
    placements.push(element ? [colonne, rangee, type, element] : [colonne, rangee, type]);
  }
  const combat = creerCombat(placements, gabarit);
  combat.mage.pv = run.pvMage;
  return { ...run, hasard: h.etat, combat, etape: 'combat' };
}

/**
 * À appeler quand le combat est fini : victoire → le siège avance selon la durée du combat, puis
 * draft (ou run gagné) ; défaite → run perdu.
 */
export function finirCombat(run: Run): Run {
  const combat = run.combat;
  if (!combat) return run;
  const fin = issue(combat);
  if (fin === 'en cours') return run;
  const base = { ...run, combat: undefined, chemin: undefined, pvMage: combat.mage.pv };
  if (fin === 'defaite') return { ...base, etape: 'perdu' };
  if (run.numero >= RUN.combats - 1) return { ...base, etape: 'gagne' };
  const h = creerHasard(run.hasard);
  const siege = avancer(run.siege, h, run.chemin ?? 0, avanceeMenace(combat), run.numero + 1);
  // 3 récompenses distinctes tirées dans la réserve.
  const reserve = [...RUN.recompenses];
  const draft = Array.from(
    { length: RUN.choixDraft },
    () => reserve.splice(tirer(h, reserve.length), 1)[0],
  ).filter((m): m is Maillon => m !== undefined);
  return { ...base, hasard: h.etat, siege, draft, etape: 'draft' };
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
