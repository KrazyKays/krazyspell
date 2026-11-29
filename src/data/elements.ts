import type { BaseElement, Element } from '../core/types';

export interface ElementInfo {
  name: string;
  color: string;
  description: string;
}

export const ELEMENTS: Record<Element, ElementInfo> = {
  feu: { name: 'Feu', color: '#d0552b', description: 'Chaleur et combustion.' },
  eau: { name: 'Eau', color: '#3a7cb8', description: 'Humidité, apaisement, nourriture des plantes.' },
  vent: { name: 'Vent', color: '#7fb3a4', description: 'Mouvement, dispersion, souffle.' },
  pierre: { name: 'Pierre', color: '#8a7a64', description: 'Solidité, masse, construction.' },
  lumiere: { name: 'Lumière', color: '#e0b84a', description: 'Clarté, révélation.' },
  seve: { name: 'Sève', color: '#5f9a4a', description: 'Croissance végétale.' },
  givre: { name: 'Givre', color: '#8fc4dc', description: 'Froid, gel, conservation.' },
  ombre: { name: 'Ombre', color: '#4a3f63', description: 'Obscurité, dissimulation. Inverse de la Lumière.' },
  secheresse: { name: 'Sécheresse', color: '#c59a5a', description: 'Assèchement. Inverse de l’Eau.' },
  fletrissure: { name: 'Flétrissure', color: '#7a6a3a', description: 'Dépérissement végétal. Inverse de la Sève.' },
  calme: { name: 'Calme', color: '#a9b8c2', description: 'Immobilité de l’air. Inverse du Vent.' },
  effritement: { name: 'Effritement', color: '#a58f78', description: 'La pierre redevient sable. Inverse de la Pierre.' },
  vapeur: { name: 'Vapeur', color: '#b9c7cf', description: 'Feu + Eau : chaleur humide, nuage brûlant.' },
  glace: { name: 'Glace', color: '#a8dcef', description: 'Eau + Givre : matière froide et solide.' },
  magma: { name: 'Magma', color: '#b33a1e', description: 'Feu + Pierre : roche en fusion.' },
  boue: { name: 'Boue', color: '#6b5236', description: 'Eau + Pierre : sol meuble et collant.' },
  cristal: { name: 'Cristal', color: '#c7b6e8', description: 'Pierre + Lumière : matière qui garde et renvoie la clarté.' },
  croissance: { name: 'Croissance', color: '#3f8f3a', description: 'Sève + Eau : vigueur végétale décuplée.' },
  embrasement: { name: 'Embrasement', color: '#e2742f', description: 'Feu + Vent : flamme qui se propage.' },
  brume: { name: 'Brume', color: '#c9d3d8', description: 'Eau + Vent : voile humide qui masque.' },
  blizzard: { name: 'Blizzard', color: '#d8eef6', description: 'Vent + Givre : tempête glaciale.' },
  eclat: { name: 'Éclat', color: '#f2d36b', description: 'Feu + Lumière : lumière brûlante qui purifie.' },
  tempete: { name: 'Tempête', color: '#5d7f93', description: 'Vent + Eau sous Spirale : pluie battante et tourbillon.' },
  racine: { name: 'Racine', color: '#7d5a36', description: 'Sève + Pierre : racines qui fendent ou retiennent la roche.' },
  son: { name: 'Son', color: '#b0739a', description: 'Vibration, écho, appel. Fait sonner, sonde les creux, détourne l’attention.' },
  silence: { name: 'Silence', color: '#6f6a80', description: 'Absence de son. Inverse de l’Écho : étouffe les alarmes et les pas.' },
  resonance: { name: 'Résonance', color: '#9a6d7a', description: 'Son + Pierre : la roche vibre jusqu’à se défaire là où elle est fissurée.' },
  chant: { name: 'Chant', color: '#c08fb0', description: 'Son + Vent : une voix portée au loin, qui apaise et appelle.' },
};

/** Inversion : retourne l’élément en son contraire. Symétrique pour les paires. */
export const INVERSIONS: Partial<Record<Element, Element>> = {
  feu: 'givre',
  givre: 'feu',
  lumiere: 'ombre',
  ombre: 'lumiere',
  eau: 'secheresse',
  secheresse: 'eau',
  seve: 'fletrissure',
  fletrissure: 'seve',
  vent: 'calme',
  calme: 'vent',
  pierre: 'effritement',
  effritement: 'pierre',
  son: 'silence',
  silence: 'son',
};

const key = (a: Element, b: Element) => [a, b].sort().join('+');

/** Fusions (Liaison de deux cœurs). La clef est l’ordre alphabétique des deux éléments. */
export const FUSIONS: Record<string, Element> = {
  [key('feu', 'eau')]: 'vapeur',
  [key('eau', 'givre')]: 'glace',
  [key('feu', 'pierre')]: 'magma',
  [key('eau', 'pierre')]: 'boue',
  [key('pierre', 'lumiere')]: 'cristal',
  [key('seve', 'eau')]: 'croissance',
  [key('feu', 'vent')]: 'embrasement',
  [key('eau', 'vent')]: 'brume',
  [key('vent', 'givre')]: 'blizzard',
  [key('feu', 'lumiere')]: 'eclat',
  [key('seve', 'pierre')]: 'racine',
  [key('son', 'pierre')]: 'resonance',
  [key('son', 'vent')]: 'chant',
};

/** Fusion spéciale : Eau + Vent sous Spirale donne une Tempête plutôt qu’une Brume. */
export function fuse(a: Element, b: Element, spiral: boolean): Element | null {
  const k = key(a, b);
  const res = FUSIONS[k] ?? null;
  if (res === 'brume' && spiral) return 'tempete';
  return res;
}

export const BASE_ELEMENTS: BaseElement[] = ['feu', 'eau', 'vent', 'pierre', 'lumiere', 'seve', 'givre', 'son'];

/**
 * Duels : quels éléments dissipent un sceau adverse de tel élément
 * (à puissance égale ou supérieure). Pensé comme les réactions du monde :
 * l’eau noie le feu, le vent chasse la brume, la lumière défait l’ombre…
 */
export const COUNTERS: Record<Element, Element[]> = {
  feu: ['eau', 'givre', 'glace', 'tempete'],
  eau: ['secheresse', 'givre', 'glace', 'blizzard'],
  vent: ['calme', 'pierre'],
  pierre: ['effritement', 'racine', 'resonance'],
  lumiere: ['ombre'],
  seve: ['fletrissure', 'feu', 'givre'],
  givre: ['feu', 'magma', 'eclat'],
  son: ['silence'],
  ombre: ['lumiere', 'eclat', 'cristal'],
  secheresse: ['eau', 'croissance'],
  fletrissure: ['seve', 'croissance'],
  calme: ['vent', 'tempete'],
  effritement: ['pierre', 'racine'],
  silence: ['son', 'chant', 'resonance'],
  vapeur: ['vent', 'givre', 'calme'],
  glace: ['feu', 'magma', 'eclat'],
  magma: ['eau', 'glace', 'blizzard'],
  boue: ['secheresse', 'racine'],
  cristal: ['son', 'resonance', 'effritement'],
  croissance: ['fletrissure', 'embrasement'],
  embrasement: ['eau', 'blizzard', 'tempete'],
  brume: ['vent', 'lumiere', 'eclat'],
  blizzard: ['feu', 'eclat', 'magma'],
  eclat: ['ombre', 'brume'],
  tempete: ['calme', 'pierre'],
  racine: ['feu', 'fletrissure', 'embrasement'],
  resonance: ['silence', 'calme'],
  chant: ['silence'],
};
