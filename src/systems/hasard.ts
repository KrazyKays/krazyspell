// Hasard reproductible (mulberry32) : un run sauvegardé rejoue les mêmes tirages après reprise.

export interface Hasard {
  etat: number;
}

export function creerHasard(graine: number): Hasard {
  return { etat: graine >>> 0 };
}

/** Entier dans [0, n) ; fait avancer l'état. */
export function tirer(h: Hasard, n: number): number {
  h.etat = (h.etat + 0x6d2b79f5) >>> 0;
  let t = h.etat;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
}
