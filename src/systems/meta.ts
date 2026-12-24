// Méta-progression (GDD §9) : éclats et déblocages conservés entre les runs, en localStorage versionné.
import { ECOLES, type Ecole, META, NIVEAUX } from '../config';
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
  /** Plus haut niveau de difficulté ouvert (gagner au niveau N ouvre N+1) ; absent = base seule. */
  niveauOuvert?: number;
  /** Niveau proposé au prochain run : le dernier joué, ou celui qui vient de s'ouvrir. */
  niveau?: number;
  /** Meilleur niveau gagné avec chaque école. */
  victoires?: Partial<Record<Ecole, number>>;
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

/** À la fin d'un run, gagné ou perdu ; gagné, il note la victoire et peut ouvrir le niveau suivant. */
export function crediter(meta: Meta, run: Run): Meta {
  const credite = { ...meta, eclats: meta.eclats + (run.eclats ?? 0) };
  if (run.etape !== 'gagne') return credite;
  const niveau = run.niveau ?? 0;
  if (run.ecole) {
    const meilleur = Math.max(niveau, meta.victoires?.[run.ecole] ?? 0);
    credite.victoires = { ...meta.victoires, [run.ecole]: meilleur };
  }
  const suivant = niveau + 1;
  if (suivant <= NIVEAUX.max && suivant > (meta.niveauOuvert ?? 0)) {
    credite.niveauOuvert = suivant;
    credite.niveau = suivant;
  }
  return credite;
}

/** Entier de 0 à `max`, ou rien (sauvegarde abîmée). */
const niveauValide = (n: unknown, max: number = NIVEAUX.max) =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max ? (n as number) : undefined;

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
      const niveauOuvert = niveauValide(data.niveauOuvert);
      const niveau = niveauValide(data.niveau, niveauOuvert ?? 0);
      const victoires = Object.fromEntries(
        Object.entries(data.victoires ?? {}).filter(
          ([e, n]) => e in ECOLES && niveauValide(n) !== undefined,
        ),
      );
      return {
        eclats: data.eclats,
        debloques,
        ...(reactions && { reactions }),
        ...(skin && { skin }),
        ...(niveauOuvert !== undefined && { niveauOuvert }),
        ...(niveau !== undefined && { niveau }),
        ...(Object.keys(victoires).length > 0 && { victoires }),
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
