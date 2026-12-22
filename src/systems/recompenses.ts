// Récompenses d'un run (GDD §7) : nouveaux maillons, améliorations (« + ») et reliques, tirées
// pour le draft et l'étal du marchand.
import { RELIQUES, RUN, SPECIAUX } from '../config';
import type { Maillon, Relique, Sort } from './combat';
import { cle } from './grimoire';
import { type Hasard, tirer } from './hasard';

/** Un maillon est une récompense telle quelle (les sauvegardes d'avant les reliques restent valides). */
export type Recompense =
  Maillon | { type: 'amelioration'; maillon: Maillon } | { type: 'relique'; relique: Relique };

/** Ce que le joueur possède et que les récompenses modifient. */
export interface Possessions {
  inventaire: Maillon[];
  grimoire: Sort[];
  reliques?: Relique[];
}

export const TOUTES_RELIQUES = Object.keys(RELIQUES) as Relique[];

/**
 * Réserve d'un tirage : chaque maillon, une amélioration par sorte possédée non améliorée, les reliques
 * manquantes ; sauf ce que la méta n'a pas encore débloqué (`verrous`).
 */
export function reserve(
  inventaire: readonly Maillon[],
  reliques: readonly Relique[],
  verrous: readonly string[] = [],
): Recompense[] {
  const ameliorables = new Map<string, Maillon>();
  for (const m of inventaire) if (!m.plus && !ameliorables.has(cle(m))) ameliorables.set(cle(m), m);
  return [
    ...RUN.recompenses.filter((m) => !verrous.includes(m.type)),
    ...[...ameliorables.values()].map((m) => ({ type: 'amelioration' as const, maillon: m })),
    ...TOUTES_RELIQUES.filter((r) => !reliques.includes(r) && !verrous.includes(r)).map(
      (relique) => ({
        type: 'relique' as const,
        relique,
      }),
    ),
  ];
}

/** n récompenses distinctes, dont au plus une relique (elles restent rares et marquantes). */
export function tirerRecompenses(h: Hasard, liste: readonly Recompense[], n: number): Recompense[] {
  let reste = [...liste];
  const tirage: Recompense[] = [];
  while (tirage.length < n && reste.length > 0) {
    const [choisi] = reste.splice(tirer(h, reste.length), 1);
    if (!choisi) break;
    tirage.push(choisi);
    if (choisi.type === 'relique') reste = reste.filter((r) => r.type !== 'relique');
  }
  return tirage;
}

export function prix(r: Recompense): number {
  if (r.type === 'amelioration') return SPECIAUX.prixAmelioration;
  if (r.type === 'relique') return SPECIAUX.prixRelique;
  return SPECIAUX.prixMaillon;
}

/** Une relique déjà possédée, ou une amélioration sans exemplaire à améliorer, ne sert à rien. */
export function applicable(p: Possessions, r: Recompense): boolean {
  if (r.type === 'relique') return !(p.reliques ?? []).includes(r.relique);
  if (r.type === 'amelioration') {
    return p.inventaire.some((m) => !m.plus && cle(m) === cle(r.maillon));
  }
  return true;
}

/**
 * Prend la récompense. Une amélioration rend « + » un exemplaire non amélioré de l'inventaire ; si
 * tous ceux-là sont dans des sorts, l'un d'eux est amélioré aussi, pour que le grimoire reste
 * couvert par l'inventaire.
 */
export function obtenir<P extends Possessions>(p: P, r: Recompense): P {
  if (r.type === 'relique') return { ...p, reliques: [...(p.reliques ?? []), r.relique] };
  if (r.type !== 'amelioration') return { ...p, inventaire: [...p.inventaire, r] };
  const k = cle(r.maillon);
  const i = p.inventaire.findIndex((m) => !m.plus && cle(m) === k);
  if (i < 0) return p;
  const inventaire = p.inventaire.map((m, j) => (j === i ? { ...m, plus: true as const } : m));
  const libres = inventaire.filter((m) => !m.plus && cle(m) === k).length;
  const pris = p.grimoire.flat().filter((m) => !m.plus && cle(m) === k).length;
  if (pris <= libres) return { ...p, inventaire };
  let fait = false;
  const grimoire = p.grimoire.map((sort) =>
    sort.map((m) => {
      if (fait || m.plus || cle(m) !== k) return m;
      fait = true;
      return { ...m, plus: true as const };
    }),
  );
  return { ...p, inventaire, grimoire };
}
