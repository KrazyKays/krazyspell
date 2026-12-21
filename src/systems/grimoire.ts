// Édition du grimoire (GDD §4) : des sorts composés d'exemplaires de maillons pris dans l'inventaire.
import { COMBAT } from '../config';
import { type Direction, type Maillon, type Sort, coutSort } from './combat';

export type Grimoire = readonly Sort[];

const ORDRE_DIRECTIONS: readonly Direction[] = ['haut', 'droite', 'bas', 'gauche'];

export function estForme(m: Maillon | undefined): boolean {
  return m?.type === 'impact' || m?.type === 'trait';
}

/** Sorte d'un maillon, sans son réglage : un Repousser reste le même quelle que soit sa direction. */
export function cle(m: Maillon): string {
  return m.type === 'element' ? `element:${m.element}` : m.type;
}

/** Identité d'un exemplaire : sa sorte, et s'il est amélioré. */
const exemplaire = (m: Maillon) => cle(m) + (m.plus ? '+' : '');

/** Exemplaires de l'inventaire qui ne sont dans aucun sort. */
export function disponibles(inventaire: readonly Maillon[], grimoire: Grimoire): Maillon[] {
  const pris = grimoire.flat().map(exemplaire);
  return inventaire.filter((m) => {
    const i = pris.indexOf(exemplaire(m));
    if (i === -1) return true;
    pris.splice(i, 1);
    return false;
  });
}

function remplacer(grimoire: Grimoire, emplacement: number, sort: Sort): Grimoire {
  return grimoire.map((s, i) => (i === emplacement ? sort : s));
}

/** Ajoute un exemplaire disponible en bas de la chaîne, ou en tête si c'est une forme (une seule par sort). */
export function ajouter(
  inventaire: readonly Maillon[],
  grimoire: Grimoire,
  emplacement: number,
  maillon: Maillon,
): Grimoire {
  const sort = grimoire[emplacement];
  if (
    !sort ||
    !disponibles(inventaire, grimoire).some((m) => exemplaire(m) === exemplaire(maillon))
  ) {
    return grimoire;
  }
  if (!estForme(maillon)) return remplacer(grimoire, emplacement, [...sort, maillon]);
  if (sort.some(estForme)) return grimoire;
  return remplacer(grimoire, emplacement, [maillon, ...sort]);
}

export function retirer(grimoire: Grimoire, emplacement: number, index: number): Grimoire {
  const sort = grimoire[emplacement] ?? [];
  return remplacer(
    grimoire,
    emplacement,
    sort.filter((_, i) => i !== index),
  );
}

/** Échange un maillon avec son voisin (sens -1 = vers le haut) ; la forme reste en tête. */
export function deplacer(
  grimoire: Grimoire,
  emplacement: number,
  index: number,
  sens: -1 | 1,
): Grimoire {
  const sort = grimoire[emplacement] ?? [];
  const a = sort[index];
  const b = sort[index + sens];
  if (!a || !b || estForme(a) || estForme(b)) return grimoire;
  const copie = [...sort];
  copie[index] = b;
  copie[index + sens] = a;
  return remplacer(grimoire, emplacement, copie);
}

/** Passe à la direction suivante, dans le sens des aiguilles d'une montre. */
export function tournerDirection(grimoire: Grimoire, emplacement: number, index: number): Grimoire {
  const sort = grimoire[emplacement] ?? [];
  const m = sort[index];
  if (m?.type !== 'repousser') return grimoire;
  const suivante =
    ORDRE_DIRECTIONS[(ORDRE_DIRECTIONS.indexOf(m.direction) + 1) % ORDRE_DIRECTIONS.length];
  if (!suivante) return grimoire;
  return remplacer(
    grimoire,
    emplacement,
    sort.map((x, i) => (i === index ? { ...m, direction: suivante } : x)),
  );
}

/**
 * Un sort se lance s'il commence par une forme (l'éditeur garantit qu'il n'y en a qu'une), avec au
 * plus un Piège, jamais en dernier (il n'aurait rien à mettre en attente).
 */
export function sortValide(sort: Sort): boolean {
  const pieges = sort.filter((m) => m.type === 'piege').length;
  return estForme(sort[0]) && pieges <= 1 && sort[sort.length - 1]?.type !== 'piege';
}

/** Au moins un sort lançable en combat : avec une forme, et pas plus cher que le mana maximum. */
export function jouable(grimoire: Grimoire, manaMax: number = COMBAT.manaMax): boolean {
  return grimoire.some((s) => sortValide(s) && coutSort(s) <= manaMax);
}
