// Préférences du joueur, sauvegardées en localStorage versionné (AGENTS.md §6).

export type Vitesse = 1 | 2 | 4;

export interface Options {
  /** Vitesse des animations de sorts et du tour ennemi (GDD §11). */
  vitesse: Vitesse;
}

type Stockage = Pick<Storage, 'getItem' | 'setItem'>;

const CLE = 'krazyspell.options';
const VERSION = 1;
const VITESSES: readonly Vitesse[] = [1, 2, 4];
const DEFAUT: Options = { vitesse: 1 };

/** Options sauvegardées, ou celles par défaut si rien d'exploitable (une migration irait ici). */
export function lireOptions(stockage: Pick<Storage, 'getItem'> | undefined): Options {
  try {
    const brut: unknown = JSON.parse(stockage?.getItem(CLE) ?? 'null');
    const save = brut as { version?: unknown; data?: { vitesse?: unknown } } | null;
    const vitesse = save?.data?.vitesse;
    if (save?.version === VERSION && VITESSES.includes(vitesse as Vitesse)) {
      return { vitesse: vitesse as Vitesse };
    }
  } catch {
    // JSON corrompu ou stockage inaccessible (navigation privée) : options par défaut.
  }
  return { ...DEFAUT };
}

export function ecrireOptions(stockage: Stockage | undefined, options: Options): void {
  try {
    stockage?.setItem(CLE, JSON.stringify({ version: VERSION, data: options }));
  } catch {
    // Stockage plein ou refusé : l'option vaut pour la session seulement.
  }
}

export function vitesseSuivante(v: Vitesse): Vitesse {
  return VITESSES[(VITESSES.indexOf(v) + 1) % VITESSES.length] ?? 1;
}
