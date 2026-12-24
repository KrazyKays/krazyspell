// Sauvegarde du run en localStorage versionné (AGENTS.md §6) : reprise exacte après fermeture.
import { creerHasard } from './hasard';
import type { Run } from './run';
import { creerSiege } from './siege';

type Stockage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const CLE = 'krazyspell.run';
const VERSION = 2;
const ETAPES: readonly Run['etape'][] = [
  'siege',
  'boss',
  'marchand',
  'evenement',
  'sanctuaire',
  'combat',
  'draft',
  'atelier',
  'gagne',
  'perdu',
];

/** Le run sauvegardé, ou rien si absent, corrompu ou d'une autre version (une migration irait ici). */
export function lireRun(stockage: Pick<Storage, 'getItem'> | undefined): Run | undefined {
  try {
    const save = JSON.parse(stockage?.getItem(CLE) ?? 'null') as {
      version?: unknown;
      data?: Partial<Run>;
    } | null;
    const data =
      save?.version === 1 ? migrerV1(save.data) : save?.version === VERSION ? save.data : undefined;
    if (
      typeof data?.numero === 'number' &&
      Array.isArray(data.siege?.chemins) &&
      typeof data.pvMage === 'number' &&
      Array.isArray(data.inventaire) &&
      Array.isArray(data.grimoire) &&
      ETAPES.includes(data.etape as Run['etape'])
    )
      // L'or est arrivé avec la tranche 3c : un run plus ancien repart de 0.
      return { ...data, or: data.or ?? 0 } as Run;
  } catch {
    // JSON corrompu ou stockage inaccessible.
  }
  return undefined;
}

export function ecrireRun(stockage: Stockage | undefined, run: Run): void {
  try {
    stockage?.setItem(CLE, JSON.stringify({ version: VERSION, data: run }));
  } catch {
    // Stockage plein ou refusé : le run continue sans sauvegarde.
  }
}

export function effacerRun(stockage: Stockage | undefined): void {
  try {
    stockage?.removeItem(CLE);
  } catch {
    // Rien à faire.
  }
}

/** Version 1 (run linéaire, avant le siège) : on garde la progression et on lève un siège neuf. */
function migrerV1(data: Partial<Run> | undefined): Partial<Run> | undefined {
  if (typeof data?.hasard !== 'number' || typeof data.numero !== 'number') return undefined;
  const h = creerHasard(data.hasard);
  const siege = creerSiege(h, data.numero);
  const combat = data.combat && { ...data.combat, tour: data.combat.tour ?? 0 };
  return { ...data, hasard: h.etat, siege, combat, ...(data.etape === 'combat' && { chemin: 0 }) };
}
