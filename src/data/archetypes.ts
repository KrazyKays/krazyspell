import type { Zone } from '../core/types';

/**
 * Catalogue d’objets pour le générateur d’énigmes et l’éditeur de scènes (jalon 0.4).
 * Chaque archétype propose des « buts » atteignables par les règles globales de
 * réaction ; le solveur vérifie toujours la faisabilité réelle.
 */
export interface ArchetypeGoal {
  hasTags?: string[];
  lacksTags?: string[];
  zone?: Zone;
  text: string;
}

export interface Archetype {
  id: string;
  name: string;
  icon: string;
  description: string;
  zones: Zone[];
  tags: string[];
  weight?: number;
  goals: ArchetypeGoal[];
  /** Simple décor ou fausse piste (jamais d’objectif). */
  decoy?: boolean;
}

export const ARCHETYPES: Archetype[] = [
  { id: 'meche', name: 'Mèche de signal', icon: '🕯', description: 'Une mèche goudronnée, prête à porter le feu.', zones: ['proche', 'loin'], tags: ['combustible', 'eteint'], goals: [{ hasTags: ['allume'], text: 'Allumer la mèche de signal.' }] },
  { id: 'mare', name: 'Mare', icon: '◒', description: 'Une eau froide et immobile.', zones: ['proche', 'loin'], tags: ['eau'], goals: [{ hasTags: ['gele'], text: 'Geler la mare pour la traverser.' }] },
  { id: 'graine', name: 'Graine de lumen', icon: '✦', description: 'Une graine dorée dans une terre sèche.', zones: ['proche'], tags: ['graine'], goals: [{ hasTags: ['pousse'], text: 'Faire germer la graine.' }] },
  { id: 'lanterne', name: 'Lanterne de passage', icon: '🏮', description: 'Une lanterne de cuivre, froide et sombre.', zones: ['proche', 'loin'], tags: ['lanterne', 'eteint', 'sombre'], goals: [{ hasTags: ['eclaire'], text: 'Éclairer la lanterne.' }] },
  { id: 'brume', name: 'Nappe de brume', icon: '≋', description: 'Une brume épaisse qui cache le chemin.', zones: ['loin'], tags: ['brume'], goals: [{ hasTags: ['dissipe'], text: 'Dissiper la brume.' }] },
  { id: 'fougere', name: 'Fougère fanée', icon: '❦', description: 'Une fougère qui a soif.', zones: ['proche', 'loin'], tags: ['vegetal', 'fane'], goals: [{ hasTags: ['fleuri'], text: 'Ranimer la fougère.' }] },
  { id: 'braises', name: 'Brasero aux braises', icon: '♨', description: 'Il ne reste que des braises rougeoyantes.', zones: ['proche', 'loin'], tags: ['braise'], goals: [{ hasTags: ['allume'], text: 'Raviver le brasero.' }] },
  { id: 'feu', name: 'Feu de broussailles', icon: '🔥', description: 'Un petit feu qui menace de s’étendre.', zones: ['proche', 'loin'], tags: ['allume', 'chaud'], goals: [{ hasTags: ['eteint'], text: 'Éteindre le feu de broussailles.' }] },
  { id: 'muret', name: 'Muret fissuré', icon: '▤', description: 'Un vieux muret qui ne tient plus.', zones: ['proche', 'loin'], tags: ['fissure'], goals: [{ hasTags: ['consolide'], text: 'Consolider le muret.' }] },
  { id: 'breche', name: 'Brèche dans la digue', icon: '⌇', description: 'L’eau suinte par une brèche.', zones: ['proche', 'loin'], tags: ['breche'], goals: [{ hasTags: ['colmate'], text: 'Colmater la brèche.' }] },
  { id: 'gouffre', name: 'Ravine', icon: '⋎', description: 'Une ravine trop large pour sauter.', zones: ['loin'], tags: ['gouffre'], goals: [{ hasTags: ['pont'], text: 'Jeter un pont au-dessus de la ravine.' }] },
  { id: 'caisse', name: 'Caisse de vivres', icon: '▣', description: 'Une caisse coincée de l’autre côté.', zones: ['loin'], tags: ['lourd', 'mobile'], weight: 2, goals: [{ zone: 'proche', text: 'Ramener la caisse de vivres.' }] },
  { id: 'rocher', name: 'Rocher sur le chemin', icon: '●', description: 'Un rocher qui barre le sentier.', zones: ['proche'], tags: ['lourd', 'mobile', 'roche'], weight: 3, goals: [{ zone: 'loin', text: 'Écarter le rocher du chemin.' }] },
  { id: 'niche', name: 'Niche murée', icon: '◫', description: 'Quelque chose est dissimulé dans l’ombre.', zones: ['proche'], tags: ['cache', 'sombre'], goals: [{ hasTags: ['revele'], text: 'Révéler ce qui est caché.' }] },
  { id: 'cloche', name: 'Cloche de hameau', icon: '🔔', description: 'Une cloche qui doit prévenir les bergers.', zones: ['proche', 'loin'], tags: ['cloche'], goals: [{ hasTags: ['sonne'], text: 'Faire sonner la cloche.' }] },
  { id: 'guetteur', name: 'Guetteur gris', icon: '👁', description: 'Un Ratureur qui monte la garde. Il est vivant : on ne le blesse pas.', zones: ['proche'], tags: ['guetteur', 'vigilant', 'vivant'], goals: [{ zone: 'loin', text: 'Éloigner le guetteur sans le blesser.' }, { hasTags: ['distrait'], text: 'Détourner l’attention du guetteur.' }] },
  { id: 'alarme', name: 'Clochette d’alarme', icon: '🛎', description: 'Elle tintera au moindre passage.', zones: ['proche', 'loin'], tags: ['alarme'], goals: [{ hasTags: ['muet'], text: 'Faire taire la clochette d’alarme.' }] },
  { id: 'paroi', name: 'Paroi qui sonne creux', icon: '▥', description: 'L’écho y revient étrangement vite.', zones: ['proche'], tags: ['creux', 'cache'], goals: [{ hasTags: ['revele'], text: 'Trouver le passage derrière la paroi.' }] },
  { id: 'boue', name: 'Ornière boueuse', icon: '≈', description: 'Une boue où l’on s’enfonce.', zones: ['proche', 'loin'], tags: ['boue', 'mouille'], goals: [{ hasTags: ['praticable'], text: 'Rendre l’ornière praticable.' }] },
  // Fausses pistes
  { id: 'vase', name: 'Vase de cristal', icon: '⚱', description: 'Précieux et fragile : une puissance de 5 le briserait.', zones: ['proche'], tags: ['fragile'], goals: [], decoy: true },
  { id: 'chat', name: 'Chat de grange', icon: '🐈', description: 'Il dort au soleil. Il est vivant.', zones: ['proche'], tags: ['vivant'], goals: [], decoy: true },
  { id: 'meule', name: 'Meule de foin', icon: '⌂', description: 'Inflammable : attention aux sphères de feu.', zones: ['proche'], tags: ['inflammable', 'vegetal'], goals: [], decoy: true },
];

export const archetypeById = new Map(ARCHETYPES.map((a) => [a.id, a]));

/** Paliers de glyphes du défi du jour : chaque palier est commun à tous les joueurs qui le maîtrisent. */
export const DAILY_TIERS: { id: number; name: string; glyphs: string[] }[] = [
  { id: 1, name: 'Apprenti·e', glyphs: ['flamme', 'rayon', 'onde', 'souffle', 'amplification', 'roche', 'lueur', 'seve', 'persistance', 'ascension', 'elan', 'sphere', 'attenuation'] },
  { id: 2, name: 'Compagnon·ne', glyphs: ['givre', 'ephemere', 'rempart', 'courant', 'liaison', 'equilibre', 'miroir', 'attraction'] },
  { id: 3, name: 'Scribe', glyphs: ['inversion', 'spirale', 'seuil', 'echo', 'voile'] },
];
export const tierGlyphs = (tier: number) => DAILY_TIERS.filter((t) => t.id <= tier).flatMap((t) => t.glyphs);
