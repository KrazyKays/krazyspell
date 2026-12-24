// Effets sonores synthétisés (GDD §11) : du calcul pur, sans API audio, donc testable.
// Tout est accordé sur do, pour que les sons d'un sort s'empilent sans fausse note.
import { SON } from '../config';
import { ENCHAINEMENT } from './combat';

interface Couche {
  onde: 'sinus' | 'triangle' | 'scie' | 'bruit';
  /** Fréquence en Hz (pour le bruit : coupure du passe-bas), qui glisse jusqu'à `vers`. */
  de: number;
  vers?: number;
  /** Secondes. */
  debut?: number;
  duree: number;
  attaque?: number;
  gain: number;
}

interface Recette {
  /** Crête du son fini, de 0 à 1. */
  niveau: number;
  couches: Couche[];
}

const DO5 = 523.25;
const MIB5 = 622.25;
const MI5 = 659.25;
const SOL5 = 783.99;
const DO6 = 1046.5;

/** Lame de bois (marimba) : fondamentale et harmonique aiguë très brève. */
const bois = (de: number, duree: number, debut = 0): Couche[] => [
  { onde: 'sinus', de, debut, duree, gain: 1 },
  { onde: 'sinus', de: de * 3.9, debut, duree: duree * 0.3, gain: 0.35 },
];
/** Petite cloche : partiels inharmoniques, les aigus s'éteignent en premier. */
const cloche = (de: number, duree: number, debut = 0, gain = 1): Couche[] => [
  { onde: 'sinus', de, debut, duree, gain },
  { onde: 'sinus', de: de * 2.76, debut, duree: duree * 0.5, gain: gain * 0.35 },
  { onde: 'sinus', de: de * 5.4, debut, duree: duree * 0.2, gain: gain * 0.15 },
];

// Les haut-parleurs de téléphone rendent mal le grave : chaque son grave a aussi du médium.
const RECETTES = {
  bouton: { niveau: 0.25, couches: bois(DO5, 0.09) },
  // Un souffle qui retombe, puis des crépitements.
  flamme: {
    niveau: 0.5,
    couches: [
      { onde: 'bruit', de: 4000, vers: 500, duree: 0.4, attaque: 0.03, gain: 1 },
      { onde: 'triangle', de: DO5, duree: 0.3, attaque: 0.02, gain: 0.5 },
      { onde: 'bruit', de: 9000, debut: 0.1, duree: 0.03, gain: 0.7 },
      { onde: 'bruit', de: 9000, debut: 0.17, duree: 0.03, gain: 0.6 },
      { onde: 'bruit', de: 9000, debut: 0.26, duree: 0.03, gain: 0.5 },
    ],
  },
  givre: { niveau: 0.4, couches: [...cloche(DO6, 0.5), ...cloche(DO6 * 2, 0.3, 0.05, 0.3)] },
  // Une bulle qui éclate, puis du bois.
  seve: {
    niveau: 0.5,
    couches: [
      { onde: 'sinus', de: DO5 / 2, vers: DO5, duree: 0.12, gain: 0.9 },
      ...bois(DO5, 0.25, 0.06),
    ],
  },
  foudre: {
    niveau: 0.5,
    couches: [
      { onde: 'bruit', de: 12000, duree: 0.07, gain: 1 },
      { onde: 'scie', de: DO6 * 2, vers: DO5, duree: 0.2, gain: 0.45 },
      { onde: 'bruit', de: 9000, debut: 0.09, duree: 0.05, gain: 0.6 },
    ],
  },
  // Quinte et octave, sans tierce : juste sur toutes les notes de la montée.
  reaction: {
    niveau: 0.6,
    couches: [...cloche(DO5, 0.5), ...cloche(SOL5, 0.5, 0.05), ...cloche(DO6, 0.6, 0.1)],
  },
  enchainement: {
    niveau: 0.65,
    couches: [DO5, MI5, SOL5, DO6].flatMap((f, i) => [
      ...cloche(f, 1, i * 0.03),
      { onde: 'triangle' as const, de: f / 2, debut: i * 0.03, duree: 0.7, gain: 0.5 },
    ]),
  },
  degats: {
    niveau: 0.35,
    couches: [
      { onde: 'triangle', de: 420, vers: 180, duree: 0.12, gain: 1 },
      { onde: 'bruit', de: 2500, duree: 0.05, gain: 0.7 },
    ],
  },
  collision: {
    niveau: 0.45,
    couches: [...bois(260, 0.15), { onde: 'bruit', de: 1500, duree: 0.08, gain: 0.8 }],
  },
  mort: {
    niveau: 0.45,
    couches: [
      { onde: 'triangle', de: 700, vers: 150, duree: 0.28, gain: 1 },
      { onde: 'bruit', de: 3000, vers: 600, debut: 0.08, duree: 0.25, attaque: 0.02, gain: 0.7 },
    ],
  },
  explosion: {
    niveau: 0.65,
    couches: [
      { onde: 'bruit', de: 5000, vers: 250, duree: 0.7, gain: 1 },
      { onde: 'triangle', de: 220, vers: 55, duree: 0.45, gain: 0.9 },
    ],
  },
  chute: { niveau: 0.35, couches: [{ onde: 'sinus', de: 1100, vers: 200, duree: 0.5, gain: 1 }] },
  tir: {
    niveau: 0.35,
    couches: [
      { onde: 'triangle', de: 1300, vers: 350, duree: 0.13, gain: 1 },
      { onde: 'bruit', de: 5000, vers: 1500, duree: 0.1, gain: 0.4 },
    ],
  },
  // Le mage est touché : le plus grave et le plus lourd, il doit se distinguer.
  coup: {
    niveau: 0.7,
    couches: [
      { onde: 'triangle', de: 240, vers: 80, duree: 0.35, gain: 1 },
      { onde: 'scie', de: 330, vers: 110, duree: 0.2, gain: 0.45 },
      { onde: 'bruit', de: 1200, duree: 0.1, gain: 0.9 },
    ],
  },
  metal: {
    niveau: 0.45,
    couches: [1, 1.48, 2.13, 2.9, 4.2].map((r, i) => ({
      onde: 'sinus' as const,
      de: 440 * r,
      duree: 0.55 - i * 0.08,
      gain: 1 / (1 + i * 0.4),
    })),
  },
  recompense: { niveau: 0.5, couches: [...cloche(SOL5, 0.4), ...cloche(DO6, 0.7, 0.1)] },
  achat: {
    niveau: 0.45,
    couches: [
      ...cloche(DO6 * 1.5, 0.12),
      ...cloche(DO6, 0.12, 0.06),
      ...cloche(DO6 * 2, 0.4, 0.12),
    ],
  },
  gemme: {
    niveau: 0.5,
    couches: [...cloche(DO6, 0.35), ...cloche(SOL5, 0.35, 0.12), ...cloche(MIB5, 0.7, 0.24)],
  },
  victoire: {
    niveau: 0.6,
    couches: [DO5, MI5, SOL5, DO6].flatMap((f, i) => [
      ...cloche(f, i === 3 ? 0.9 : 0.4, i * 0.13),
      { onde: 'triangle' as const, de: f, debut: i * 0.13, duree: i === 3 ? 0.8 : 0.25, gain: 0.6 },
    ]),
  },
  defaite: {
    niveau: 0.55,
    couches: [SOL5, MIB5, DO5].flatMap((f, i) => [
      ...bois(f / 2, i === 2 ? 0.9 : 0.4, i * 0.24),
      { onde: 'triangle' as const, de: f, debut: i * 0.24, duree: i === 2 ? 0.8 : 0.35, gain: 0.5 },
    ]),
  },
} satisfies Record<string, Recette>;

export type Son = keyof typeof RECETTES;
export const SONS = Object.keys(RECETTES) as Son[];

/** Échantillons mono d'un son, entre -1 et 1 ; toujours les mêmes pour un même son. */
export function synthetiser(son: Son, frequence: number): Float32Array<ArrayBuffer> {
  const { couches, niveau }: Recette = RECETTES[son];
  const fin = Math.max(...couches.map((c) => (c.debut ?? 0) + c.duree));
  const sortie = new Float32Array(Math.ceil(fin * frequence));
  let graine = 1;
  for (const { onde, de, vers = de, debut = 0, duree, attaque = 0.003, gain } of couches) {
    const premier = Math.floor(debut * frequence);
    const n = Math.floor(duree * frequence);
    let phase = 0;
    let filtre = 0;
    for (let i = 0; i < n && premier + i < sortie.length; i++) {
      const x = i / n;
      const f = de * (vers / de) ** x;
      phase = (phase + f / frequence) % 1;
      let v: number;
      if (onde === 'bruit') {
        graine = (graine * 16807) % 2147483647;
        const blanc = (graine / 2147483647) * 2 - 1;
        filtre += (1 - Math.exp((-2 * Math.PI * f) / frequence)) * (blanc - filtre);
        v = filtre;
      } else if (onde === 'sinus') v = Math.sin(2 * Math.PI * phase);
      else if (onde === 'triangle') v = 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5);
      else v = 2 * ((phase + 0.5) % 1) - 1;
      // Attaque linéaire, puis chute exponentielle ramenée à zéro exactement : aucun clic.
      const enveloppe = Math.min(1, i / (attaque * frequence)) * Math.exp(-4 * x) * (1 - x);
      sortie[premier + i] = (sortie[premier + i] ?? 0) + v * enveloppe * gain;
    }
  }
  const crete = sortie.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return sortie.map((v) => (v / crete) * niveau);
}

/** Hauteur (centièmes de demi-ton) du n-ième élément d'un sort : monte, puis plafonne. */
export function hauteur(n: number): number {
  return (SON.gamme[Math.min(n, SON.gamme.length - 1)] ?? 0) * 100;
}

const ANNONCES: Record<string, Son> = {
  [ENCHAINEMENT]: 'enchainement',
  Explosion: 'explosion',
  Incendie: 'flamme',
  Pousse: 'seve',
  Chute: 'chute',
  Glisse: 'chute',
  'Serrure ouverte': 'metal',
  'Gardes relevés': 'metal',
};

/** Son d'une annonce du combat : réaction, effet du décor ou du boss. */
export function sonAnnonce(type: 'reaction' | 'terrain', nom: string): Son {
  return ANNONCES[nom] ?? (type === 'reaction' ? 'reaction' : 'collision');
}
