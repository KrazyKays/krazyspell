/**
 * Outils d’atelier : fabriqués à partir de matériaux, puis posés sur le pupitre.
 * Le pupitre accueille 2 outils (3 à partir du rang de Scribe). Chaque outil
 * oriente le style du joueur plutôt que de le rendre simplement plus fort.
 */
export interface ToolEffect {
  formInkDiscount?: boolean;
  largeCircleStability?: number;
  harmonyStability?: number;
  /** Encre supplémentaire reçue au repos. */
  restInk?: number;
  /** Encre supplémentaire produite par les recettes d’encre commune. */
  craftInk?: number;
  /** Le carnet d’expériences donne un indice pour chaque réaction non découverte. */
  discoveryHints?: boolean;
}

export interface ToolDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  effectText: string;
  inputs: Record<string, number>;
  rank: number;
  effect: ToolEffect;
}

export const TOOLS: ToolDef[] = [
  {
    id: 'bocal-resine',
    name: 'Bocal à résine',
    icon: '⚱',
    description: 'Un grand bocal de grès où l’encre repose sous une pellicule de résine : elle ne s’évente plus.',
    effectText: 'Les recettes d’encre commune produisent 4 unités de plus.',
    inputs: { resine: 2, 'noix-galle': 2 },
    rank: 0,
    effect: { craftInk: 4 },
  },
  {
    id: 'calame-heron',
    name: 'Calame de héron',
    icon: '✎',
    description: 'Taillé dans une rémige de héron, il trace les formes d’un seul geste, sans reprise.',
    effectText: 'Les glyphes de forme coûtent 1 encre de moins (minimum 1).',
    inputs: { 'plume-heron': 2, resine: 1 },
    rank: 1,
    effect: { formInkDiscount: true },
  },
  {
    id: 'loupe-lumen',
    name: 'Loupe à graines de lumen',
    icon: '⊙',
    description: 'Une lentille sertie de graines luisantes. Ce qu’on observe à travers semble vouloir se laisser comprendre.',
    effectText: 'Le carnet d’expériences donne un indice pour chaque réaction encore inconnue.',
    inputs: { graines: 2, 'plume-heron': 1 },
    rank: 1,
    effect: { discoveryHints: true },
  },
  {
    id: 'compas-argent',
    name: 'Compas d’argent',
    icon: '⊕',
    description: 'Ses deux pointes ne tremblent jamais, même sur un très grand cercle.',
    effectText: '+5 de stabilité aux sceaux tracés sur un cercle de 5 emplacements ou plus.',
    inputs: { 'poussiere-argent': 3 },
    rank: 2,
    effect: { largeCircleStability: 5 },
  },
  {
    id: 'pierre-a-encre',
    name: 'Pierre à encre de lune',
    icon: '☾',
    description: 'On y broie l’encre de la Source chaque soir : elle en garde un peu plus.',
    effectText: '+3 unités d’encre à chaque repos.',
    inputs: { 'pierre-lune': 1, suie: 2 },
    rank: 2,
    effect: { restInk: 3 },
  },
  {
    id: 'diapason-cristal',
    name: 'Diapason de cristal',
    icon: '♪',
    description: 'Il vibre quand un sceau est juste. Il se tait au moindre conflit.',
    effectText: '+5 de stabilité aux sceaux sans aucun conflit ni contradiction.',
    inputs: { 'pierre-lune': 1, 'poussiere-argent': 2 },
    rank: 3,
    effect: { harmonyStability: 5 },
  },
];

export const toolById = new Map(TOOLS.map((t) => [t.id, t]));
export const toolSlots = (rank: number) => (rank >= 3 ? 3 : 2);
