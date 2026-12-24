// Préférences du joueur, sauvegardées en localStorage versionné (AGENTS.md §6).

export type Vitesse = 1 | 2 | 4;

/** Muet, Faible, Moyen, Fort (gains dans config.ts, SON.volumes). */
export type Volume = 0 | 1 | 2 | 3;

export interface Options {
  /** Vitesse des animations de sorts et du tour ennemi (GDD §11). */
  vitesse: Vitesse;
  volume: Volume;
}

type Stockage = Pick<Storage, 'getItem' | 'setItem'>;

const CLE = 'krazyspell.options';
const VERSION = 1;
const VITESSES: readonly Vitesse[] = [1, 2, 4];
const VOLUMES: readonly Volume[] = [0, 1, 2, 3];
const DEFAUT: Options = { vitesse: 1, volume: 2 };

/** Options sauvegardées, ou celles par défaut si rien d'exploitable (une migration irait ici). */
export function lireOptions(stockage: Pick<Storage, 'getItem'> | undefined): Options {
  try {
    const brut: unknown = JSON.parse(stockage?.getItem(CLE) ?? 'null');
    const save = brut as {
      version?: unknown;
      data?: { vitesse?: unknown; volume?: unknown };
    } | null;
    const vitesse = save?.data?.vitesse;
    const volume = save?.data?.volume;
    if (save?.version === VERSION && VITESSES.includes(vitesse as Vitesse)) {
      return {
        vitesse: vitesse as Vitesse,
        // Absent des options sauvegardées avant l'arrivée du son.
        volume: VOLUMES.includes(volume as Volume) ? (volume as Volume) : DEFAUT.volume,
      };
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

/** Fort → Moyen → Faible → Muet → Fort. */
export function volumeSuivant(v: Volume): Volume {
  return VOLUMES[(v + VOLUMES.length - 1) % VOLUMES.length] ?? DEFAUT.volume;
}
