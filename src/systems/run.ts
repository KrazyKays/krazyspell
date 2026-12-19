// Run (GDD §2, §7) : le siège choisit le combat, PV du mage persistants, un maillon à choisir
// parmi 3 après chaque victoire. Pur : état → nouvel état.
import { BOSS, COMBAT, GRIMOIRE_DEPART, KIT_DEPART, RUN } from '../config';
import {
  type Combat,
  type Element,
  type Maillon,
  type Placement,
  type Sort,
  creerCombat,
  issue,
} from './combat';
import { type Hasard, creerHasard, tirer } from './hasard';
import { ELEMENTS, type Siege, avanceeMenace, avancer, creerSiege } from './siege';

/** 'boss' : présentation de la Dévoreuse, avant son combat (GDD §8). */
export type EtapeRun = 'siege' | 'boss' | 'combat' | 'draft' | 'atelier' | 'gagne' | 'perdu';

export interface Run {
  /** État du hasard, sauvegardé avec le run. */
  hasard: number;
  /** Index de la défense en cours ou à venir, à partir de 0. */
  numero: number;
  siege: Siege;
  /** Chemin défendu par le combat en cours. */
  chemin?: number;
  /** Variante du boss, tirée une fois en arrivant devant lui ; null = forme de base. */
  variante?: Element | null;
  /** PV de la Dévoreuse gardés au répit ; présent = phase 2 (GDD §8). */
  pvBoss?: number;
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

/** Après la 8e défense : le boss, dont la variante est fixée une fois pour toutes. */
export function enRouteVersBoss(run: Run): boolean {
  return run.numero >= RUN.combats;
}

export function allerAuBoss(run: Run): Run {
  if (!enRouteVersBoss(run)) return run;
  if (run.variante !== undefined) return { ...run, etape: 'boss' };
  const h = creerHasard(run.hasard);
  return { ...run, hasard: h.etat, variante: variante(run.siege.butin, h), etape: 'boss' };
}

export function affronterBoss(run: Run): Run {
  return run.etape === 'boss' ? { ...run, etape: 'combat' } : run;
}

/** Élément le plus volé, tiré au hasard parmi les ex æquo ; null si rien n'a été volé (GDD §8). */
export function variante(butin: readonly Element[], h: Hasard): Element | null {
  const compte = (e: Element) => butin.filter((b) => b === e).length;
  const max = Math.max(0, ...ELEMENTS.map(compte));
  if (max === 0) return null;
  const premiers = ELEMENTS.filter((e) => compte(e) === max);
  return premiers[tirer(h, premiers.length)] ?? null;
}

/** Phase 2 : une gemme volée = un Élémentaire, les plus volées d'abord, la variante en tête. */
export function regurgites(butin: readonly Element[], variante: Element | null): Element[] {
  const compte = (e: Element) => butin.filter((b) => b === e).length;
  const enTete = (e: Element) => Number(e === variante);
  return [...butin]
    .sort(
      (a, b) =>
        compte(b) - compte(a) || enTete(b) - enTete(a) || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b),
    )
    .slice(0, BOSS.regurgites);
}

/** Élémentaires de la phase 2 ; undefined tant qu'on est en phase 1. */
export function elementairesBoss(run: Run): Element[] | undefined {
  return run.pvBoss === undefined ? undefined : regurgites(run.siege.butin, run.variante ?? null);
}

/** Génère le combat du chemin défendu : gabarit fait main, ennemis du groupe placés au hasard. */
export function demarrerCombat(run: Run): Run {
  if (run.combat) return { ...run, etape: 'combat' };
  if (enRouteVersBoss(run)) {
    const [colonne, rangee] = BOSS.depart;
    const variante = run.variante ?? null;
    const elementaires = elementairesBoss(run) ?? [];
    const combat = creerCombat(
      [
        variante ? [colonne, rangee, 'devoreuse', variante] : [colonne, rangee, 'devoreuse'],
        ...elementaires.map((element, i): Placement => {
          const [c, r] = BOSS.places[i] ?? [0, 0];
          return [c, r, 'elementaire', element];
        }),
      ],
      BOSS.arene,
    );
    combat.mage.pv = run.pvMage;
    const boss = combat.ennemis[0];
    if (run.pvBoss !== undefined && boss) {
      boss.pv = run.pvBoss;
      combat.mage.mana = COMBAT.manaMax;
    }
    return { ...run, combat, etape: 'combat' };
  }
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
  const base = { ...run, combat: undefined, chemin: undefined, pvMage: combat.mage.pv };
  if (fin === 'defaite') return { ...base, etape: 'perdu' };
  // Répit à la moitié de ses PV (GDD §8) ; achevée d'un coup en phase 1, elle garde 1 PV.
  if (enRouteVersBoss(run) && run.pvBoss === undefined) {
    const boss = combat.ennemis.find((e) => e.type === 'devoreuse');
    if (!boss) return { ...base, pvBoss: 1, etape: 'boss' };
    if (boss.pv <= boss.pvMax / 2) return { ...base, pvBoss: boss.pv, etape: 'boss' };
  }
  if (fin === 'en cours') return run;
  if (enRouteVersBoss(run)) return { ...base, etape: 'gagne' };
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
