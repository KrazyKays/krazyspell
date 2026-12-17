// Sauvegarde du run en localStorage versionné (AGENTS.md §6) : reprise exacte après fermeture.
import type { Run } from './run';

type Stockage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const CLE = 'krazyspell.run';
const VERSION = 1;
const ETAPES: readonly Run['etape'][] = ['combat', 'draft', 'atelier', 'gagne', 'perdu'];

/** Le run sauvegardé, ou rien si absent, corrompu ou d'une autre version (une migration irait ici). */
export function lireRun(stockage: Pick<Storage, 'getItem'> | undefined): Run | undefined {
  try {
    const save = JSON.parse(stockage?.getItem(CLE) ?? 'null') as {
      version?: unknown;
      data?: Partial<Run>;
    } | null;
    const data = save?.version === VERSION ? save.data : undefined;
    if (
      typeof data?.numero === 'number' &&
      typeof data.pvMage === 'number' &&
      Array.isArray(data.inventaire) &&
      Array.isArray(data.grimoire) &&
      ETAPES.includes(data.etape as Run['etape'])
    )
      return data as Run;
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
