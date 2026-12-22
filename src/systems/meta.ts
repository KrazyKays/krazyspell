// Méta-progression (GDD §9) : éclats et déblocages conservés entre les runs, en localStorage versionné.
import { META } from '../config';
import type { Run } from './run';

type Stockage = Pick<Storage, 'getItem' | 'setItem'>;

export type Deblocable =
  (typeof META.verrouilles.maillons)[number] | (typeof META.verrouilles.reliques)[number];

export interface Meta {
  eclats: number;
  debloques: Deblocable[];
}

export const META_VIDE: Meta = { eclats: 0, debloques: [] };

export const DEBLOCABLES: readonly Deblocable[] = [
  ...META.verrouilles.maillons,
  ...META.verrouilles.reliques,
];

const estMaillon = (d: Deblocable) => (META.verrouilles.maillons as readonly string[]).includes(d);

export function prixDeblocage(d: Deblocable): number {
  return estMaillon(d) ? META.prix.maillon : META.prix.relique;
}

/** Ce qui reste verrouillé : figé dans le run à son départ. */
export function verrous(meta: Meta): Deblocable[] {
  return DEBLOCABLES.filter((d) => !meta.debloques.includes(d));
}

/** Débloque si les éclats suffisent ; sinon (ou déjà débloqué) la méta est rendue telle quelle. */
export function debloquer(meta: Meta, d: Deblocable): Meta {
  if (meta.debloques.includes(d) || meta.eclats < prixDeblocage(d)) return meta;
  return { eclats: meta.eclats - prixDeblocage(d), debloques: [...meta.debloques, d] };
}

/** À la fin d'un run, gagné ou perdu. */
export function crediter(meta: Meta, run: Run): Meta {
  return { ...meta, eclats: meta.eclats + (run.eclats ?? 0) };
}

const CLE = 'krazyspell.meta';
const VERSION = 1;

export function lireMeta(stockage: Pick<Storage, 'getItem'> | undefined): Meta {
  try {
    const save = JSON.parse(stockage?.getItem(CLE) ?? 'null') as {
      version?: unknown;
      data?: Partial<Meta>;
    } | null;
    const data = save?.version === VERSION ? save.data : undefined;
    if (typeof data?.eclats === 'number' && Array.isArray(data.debloques)) {
      return {
        eclats: data.eclats,
        debloques: data.debloques.filter((d) => DEBLOCABLES.includes(d)),
      };
    }
  } catch {
    // JSON corrompu ou stockage inaccessible.
  }
  return META_VIDE;
}

export function ecrireMeta(stockage: Stockage | undefined, meta: Meta): void {
  try {
    stockage?.setItem(CLE, JSON.stringify({ version: VERSION, data: meta }));
  } catch {
    // Stockage plein ou refusé : les éclats de ce run sont perdus, le jeu continue.
  }
}
