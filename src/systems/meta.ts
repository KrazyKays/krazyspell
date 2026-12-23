// Méta-progression (GDD §9) : éclats et déblocages conservés entre les runs, en localStorage versionné.
import { type Ecole, META } from '../config';
import { REACTIONS_CARNET } from './combat';
import type { Run } from './run';

type Stockage = Pick<Storage, 'getItem' | 'setItem'>;

type Verrouilles = typeof META.verrouilles;
export type Deblocable = Verrouilles[keyof Verrouilles][number];

export interface Meta {
  eclats: number;
  debloques: Deblocable[];
  /** Noms des réactions du carnet déjà déclenchées (GDD §5) ; absent = aucune. */
  reactions?: string[];
  /** Apparence portée, parmi les skins débloqués ; absent = le mage de base. */
  skin?: Skin;
}

export type Skin = Verrouilles['skins'][number];

export const META_VIDE: Meta = { eclats: 0, debloques: [] };

export const DEBLOCABLES: readonly Deblocable[] = Object.values(META.verrouilles).flat();

const dans = (liste: readonly string[], d: Deblocable) => liste.includes(d);

export function prixDeblocage(d: Deblocable): number {
  const { maillons, reliques, ecoles, skins } = META.verrouilles;
  if (dans(maillons, d)) return META.prix.maillon;
  if (dans(reliques, d)) return META.prix.relique;
  if (dans(skins, d)) return META.prix.skin;
  return dans(ecoles, d) ? META.prix.ecole : META.prix.option;
}

/** Maillons et reliques encore hors du tirage : figés dans le run à son départ. */
export function verrous(meta: Meta): Deblocable[] {
  const { maillons, reliques } = META.verrouilles;
  return [...maillons, ...reliques].filter((d) => !meta.debloques.includes(d));
}

/** Écoles au choix d'un nouveau run : l'Apprenti, puis celles débloquées. */
export function ecoles(meta: Meta): Ecole[] {
  return ['apprenti', ...META.verrouilles.ecoles.filter((e) => meta.debloques.includes(e))];
}

/** Débloque si les éclats suffisent ; sinon (ou déjà débloqué) la méta est rendue telle quelle. */
export function debloquer(meta: Meta, d: Deblocable): Meta {
  if (meta.debloques.includes(d) || meta.eclats < prixDeblocage(d)) return meta;
  return { ...meta, eclats: meta.eclats - prixDeblocage(d), debloques: [...meta.debloques, d] };
}

/** Porte un skin débloqué, ou le mage de base (`undefined`) ; un skin pas débloqué ne change rien. */
export function porter(meta: Meta, skin: Skin | undefined): Meta {
  if (skin && !meta.debloques.includes(skin)) return meta;
  const porte = { ...meta, skin };
  if (!skin) delete porte.skin;
  return porte;
}

const NOMS_REACTIONS = REACTIONS_CARNET.map((r) => r.nom);

/**
 * Note au carnet les réactions déclenchées qu'il n'a pas encore (+1 éclat chacune). `noms` peut
 * contenir autre chose (décor, Enchaînement) : ignoré. Rien de nouveau = la méta telle quelle.
 */
export function decouvrir(
  meta: Meta,
  noms: readonly string[],
): { meta: Meta; nouvelles: string[] } {
  const connues = meta.reactions ?? [];
  const nouvelles = [...new Set(noms)].filter(
    (n) => NOMS_REACTIONS.includes(n) && !connues.includes(n),
  );
  if (nouvelles.length === 0) return { meta, nouvelles };
  const eclats = meta.eclats + nouvelles.length * META.gains.reaction;
  return { meta: { ...meta, eclats, reactions: [...connues, ...nouvelles] }, nouvelles };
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
      const reactions = Array.isArray(data.reactions)
        ? data.reactions.filter((n) => NOMS_REACTIONS.includes(n))
        : undefined;
      const debloques = data.debloques.filter((d) => DEBLOCABLES.includes(d));
      const skin = data.skin && debloques.includes(data.skin) ? data.skin : undefined;
      return {
        eclats: data.eclats,
        debloques,
        ...(reactions && { reactions }),
        ...(skin && { skin }),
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
