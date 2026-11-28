import type { Character } from '../core/types';

/**
 * Personnages de l'acte 1 (ids contractuels, voir docs/COUNCIL.md).
 * Les couleurs sont des teintes d'encre, choisies pour rester lisibles
 * (contraste ≥ 7:1) sur le fond parchemin #f4ead5.
 */
export const CHARACTERS: Character[] = [
  {
    id: 'ysaline',
    name: 'Maîtresse Ysaline Corvel',
    title: 'Maîtresse de la Plume Haute',
    description:
      'Soixante-dix-sept hivers, des doigts tachés d’indigo jusqu’à la deuxième phalange et une voix qui ne monte jamais. Ancienne archiviste de l’Ordre des Scribes, elle a quitté les Archives après la Grande Crue et n’en parle pas. Elle enseigne lentement, corrige sans humilier et ne pardonne qu’une chose difficilement : qu’on joue avec les Interdits.',
    color: '#33305e',
  },
  {
    id: 'oriane',
    name: 'Oriane Vasselot',
    title: 'Apprentie aînée',
    description:
      'Deux ans d’atelier, le compas toujours dans la poche et un trait d’une netteté qui agace tout le monde. Spécialiste des formes, elle compte les erreurs des autres à voix haute — et veille, sans jamais l’avouer, à ce que personne ne se brûle.',
    color: '#7a2a2a',
  },
  {
    id: 'tibo',
    name: 'Tibo',
    title: 'Le plus jeune apprenti',
    description:
      'Dix ans, des genoux écorchés et une collection de chapeaux « empruntés » qu’il fait voler avec Sural. Il pose les questions que les grands n’osent plus poser, de préférence au pire moment, et a généralement raison de les poser.',
    color: '#2b5a4c',
  },
  {
    id: 'galoche',
    name: 'Mère Galoche',
    title: 'Meunière du Val',
    description:
      'Large d’épaules, couverte de farine jusqu’aux sourcils, elle tient le moulin de la Vélise et la moitié des conversations du village. Elle paie mal en compliments et très bien en pain. Si quelque chose ne va pas à Brumeval, c’est elle qui le sait la première.',
    color: '#6a4519',
  },
  {
    id: 'jessamine',
    name: 'Jessamine Drouet',
    title: 'Herboriste de la Lisière',
    description:
      'Elle vit dans une cabane de saule où sèchent cent bouquets la tête en bas. Elle n’a jamais été scribe, mais elle connaît les vieux sceaux de la forêt mieux que l’Ordre : ceux qu’on a tracés dans l’écorce avant que les règles existent.',
    color: '#45591f',
  },
  {
    id: 'basile',
    name: 'Basile Fanal',
    title: 'Gardien du Vieux Phare',
    description:
      'Ancien scribe de l’Ordre, il était archiviste aux côtés d’Ysaline la nuit où l’eau est entrée. À demi aveugle depuis, il lit les sceaux du bout des doigts, garde un phare éteint et des Archives que plus personne ne visite. Il rit souvent, et jamais de ce qui est drôle.',
    color: '#27486a',
  },
  {
    id: 'plume-grise',
    name: 'La Plume Grise',
    title: 'Ratureur',
    description:
      'Une silhouette en manteau de pluie, le visage caché sous un capuchon, une plume d’acier terne à la main. On ne connaît d’elle que son encre — grise, lavée, faite de sceaux effacés — et sa conviction : que la magie doit être libérée des Interdits, quoi qu’il en coûte.',
    color: '#4a4a4f',
  },
  {
    id: 'narrateur',
    name: 'Narration',
    title: 'Voix du récit',
    description: 'La voix qui raconte, entre les répliques.',
    color: '#5b4f43',
  },
  {
    id: 'joueur',
    name: 'Toi',
    title: 'Apprenti·e de la Plume Haute',
    description:
      'Enfant d’une papetière de Brumeval, tu as grandi entre les cuves de pâte et les feuilles mises à sécher. Tu connais le papier ; il te reste à apprendre ce qu’on écrit dessus.',
    color: '#1f3a5c',
  },
];

export const characterById = new Map(CHARACTERS.map((c) => [c.id, c]));
