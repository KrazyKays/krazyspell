import type { SpellRequirement } from '../core/types';

/**
 * Défis de virtuosité : un par glyphe, proposé quand le glyphe est maîtrisé
 * (niveau 3). Le sceau présenté doit CONTENIR le glyphe et satisfaire
 * l’exigence. Réussir fait passer le glyphe au niveau 4 (virtuose : +3 de
 * stabilité à tout sceau qui le porte). Chaque défi pousse une règle du moteur
 * dans ses retranchements.
 */
export interface MasteryDef {
  glyph: string;
  title: string;
  text: string;
  requirement: SpellRequirement;
  savoir: number;
}

export const MASTERY: MasteryDef[] = [
  // ─────────── Cœurs ───────────
  { glyph: 'flamme', title: 'Le trait brûlant', text: 'Un Rayon de feu de puissance 6, sans que le sceau tremble.', requirement: { element: 'feu', form: 'rayon', minPower: 6, minStability: 70 }, savoir: 20 },
  { glyph: 'onde', title: 'La pluie mesurée', text: 'Une Sphère d’eau de puissance 2 au moins, très stable et économe.', requirement: { element: 'eau', form: 'sphere', minPower: 2, minStability: 85, maxInk: 6 }, savoir: 20 },
  { glyph: 'souffle', title: 'La colonne d’air', text: 'Un Souffle qui soulève (Ascension) avec une puissance de 5.', requirement: { element: 'vent', vector: 'ascension', minPower: 5, minStability: 70 }, savoir: 20 },
  { glyph: 'roche', title: 'Le mur qui dure', text: 'Un Rempart de pierre durable, de puissance 4, d’une stabilité exemplaire.', requirement: { element: 'pierre', form: 'rempart', duration: ['durable', 'permanent'], minPower: 4, minStability: 85 }, savoir: 20 },
  { glyph: 'lueur', title: 'La lampe des veilleurs', text: 'Une lumière ancrée et permanente, projetée en Rayon.', requirement: { element: 'lumiere', form: 'rayon', anchored: true, duration: 'permanent', minStability: 75 }, savoir: 20 },
  { glyph: 'seve', title: 'L’arbre d’une nuit', text: 'Une Sève ascendante, durable, de puissance 4.', requirement: { element: 'seve', vector: 'ascension', duration: ['durable', 'permanent'], minPower: 4, minStability: 70 }, savoir: 20 },
  { glyph: 'givre', title: 'La glace parfaite', text: 'Marier le Givre à l’Onde en une Glace stable.', requirement: { element: 'glace', minStability: 75 }, savoir: 22 },
  // ─────────── Formes ───────────
  { glyph: 'rayon', title: 'La flèche du scribe', text: 'Un Rayon de puissance 7.', requirement: { form: 'rayon', minPower: 7, minStability: 40 }, savoir: 20 },
  { glyph: 'sphere', title: 'Le grand souffle rond', text: 'Une Sphère de puissance 4, stable à 80.', requirement: { form: 'sphere', minPower: 4, minStability: 80 }, savoir: 20 },
  { glyph: 'rempart', title: 'Le pont de cristal froid', text: 'Un Rempart de glace de puissance 3.', requirement: { form: 'rempart', element: 'glace', minPower: 3 }, savoir: 22 },
  { glyph: 'courant', title: 'Le ruisseau éternel', text: 'Un Courant permanent.', requirement: { form: 'courant', duration: 'permanent', minStability: 70 }, savoir: 22 },
  // ─────────── Vecteurs ───────────
  { glyph: 'ascension', title: 'Plus haut que le clocher', text: 'Une Ascension de puissance 6.', requirement: { vector: 'ascension', minPower: 6, minStability: 70 }, savoir: 20 },
  { glyph: 'elan', title: 'Le carreau d’arbalète', text: 'Un Rayon porté par l’Élan, de puissance 6, pour 12 encres au plus.', requirement: { vector: 'elan', form: 'rayon', minPower: 6, maxInk: 12 }, savoir: 20 },
  { glyph: 'attraction', title: 'L’appel de l’eau', text: 'Une Onde qui attire, de puissance 4.', requirement: { vector: 'attraction', element: 'eau', minPower: 4, minStability: 70 }, savoir: 20 },
  { glyph: 'spirale', title: 'L’œil du cyclone', text: 'Faire naître une Tempête.', requirement: { vector: 'spirale', element: 'tempete', minStability: 40 }, savoir: 25 },
  // ─────────── Modulateurs ───────────
  { glyph: 'amplification', title: 'Jusqu’au bord', text: 'Un sceau de puissance 7, porté par l’Amplification, qui tient encore.', requirement: { minPower: 7, minStability: 40 }, savoir: 22 },
  { glyph: 'attenuation', title: 'Le murmure', text: 'Un sceau de puissance 1 et de stabilité 100.', requirement: { maxPower: 1, minStability: 100 }, savoir: 20 },
  { glyph: 'persistance', title: 'Ce qui ne s’efface pas', text: 'Un effet permanent, stable à 85.', requirement: { duration: 'permanent', minStability: 85 }, savoir: 20 },
  { glyph: 'ephemere', title: 'L’éclair', text: 'Un effet instantané de puissance 5, stable.', requirement: { duration: 'instant', minPower: 5, minStability: 70 }, savoir: 20 },
  { glyph: 'inversion', title: 'Le manteau d’ombre', text: 'Retourner la Lueur en Ombre et s’en envelopper (Miroir).', requirement: { element: 'ombre', self: true, minStability: 70 }, savoir: 25 },
  { glyph: 'liaison', title: 'Les noces de l’eau et du feu', text: 'Une Vapeur d’une stabilité de 85.', requirement: { element: 'vapeur', minStability: 85 }, savoir: 25 },
  { glyph: 'ancrage', title: 'La serrure scellée', text: 'Un effet ancré ET à Seuil, stable.', requirement: { anchored: true, triggered: true, minStability: 70 }, savoir: 25 },
  { glyph: 'seuil', title: 'Le mur gardien', text: 'Un Rempart à Seuil, permanent.', requirement: { triggered: true, form: 'rempart', duration: 'permanent', minStability: 60 }, savoir: 25 },
  { glyph: 'miroir', title: 'Porter sa lanterne', text: 'Une Lueur sur soi, durable, stable à 85.', requirement: { self: true, element: 'lumiere', duration: ['durable', 'permanent'], minStability: 85 }, savoir: 20 },
  { glyph: 'equilibre', title: 'La pierre qui garde le jour', text: 'Un Cristal stable à 80.', requirement: { element: 'cristal', minStability: 80 }, savoir: 25 },
  // ─────────── Acte 2 ───────────
  { glyph: 'echo', title: 'La cloche invisible', text: 'Un Écho en Sphère de puissance 3, stable à 80.', requirement: { element: 'son', form: 'sphere', minPower: 3, minStability: 80 }, savoir: 25 },
  { glyph: 'voile', title: 'Le faux incendie', text: 'Un Rayon de feu voilé, stable.', requirement: { illusory: true, element: 'feu', form: 'rayon', minStability: 70 }, savoir: 25 },
  { glyph: 'memoire', title: 'Le livre qui se souvient', text: 'Un effet durable et mémorisé, stable.', requirement: { memorized: true, duration: ['durable', 'permanent'], minStability: 70 }, savoir: 25 },
  { glyph: 'temps', title: 'L’heure juste', text: 'Un effet différé de puissance 4, stable.', requirement: { delayed: true, minPower: 4, minStability: 70 }, savoir: 25 },
];

export const masteryByGlyph = new Map(MASTERY.map((m) => [m.glyph, m]));
