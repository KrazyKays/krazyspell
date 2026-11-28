import type { BaseElement } from '../core/types';

/**
 * Humeur du jour : la météo du Val agit sur l’encre. Un cœur favorisé gagne
 * +10 de stabilité et coûte 1 encre de moins. La météo est tirée de façon
 * reproductible à partir du jour (le jour 1 est toujours brumeux).
 */
export interface WeatherDef {
  id: string;
  name: string;
  icon: string;
  favored: BaseElement[];
  text: string;
  /** Matériaux supplémentaires récoltés ce jour-là, par lieu. */
  gatherBonus?: Record<string, Record<string, number>>;
}

export const WEATHERS: WeatherDef[] = [
  {
    id: 'brume',
    name: 'Brume du Val',
    icon: '≋',
    favored: ['eau'],
    text: 'La brume colle aux vitres : l’encre reste humide et l’Onde se laisse tracer sans résistance.',
  },
  {
    id: 'soleil',
    name: 'Grand soleil',
    icon: '☀',
    favored: ['lumiere', 'feu'],
    text: 'L’encre sèche vite et nette : la Lueur et la Flamme prennent sans bavure.',
    gatherBonus: { atelier: { suie: 1 } },
  },
  {
    id: 'pluie',
    name: 'Pluie fine',
    icon: '☂',
    favored: ['eau', 'seve'],
    text: 'La pluie gonfle les saules et les ruisseaux : l’Onde et la Sève sont d’humeur généreuse.',
    gatherBonus: { lisiere: { resine: 1 }, etang: { 'plume-heron': 1 } },
  },
  {
    id: 'vent',
    name: 'Vent d’amont',
    icon: '⤳',
    favored: ['vent'],
    text: 'Le vent descend de la Cime et fait claquer les volets : le Souffle se trace presque tout seul.',
    gatherBonus: { moulin: { 'noix-galle': 1 } },
  },
  {
    id: 'gel',
    name: 'Gelée blanche',
    icon: '❄',
    favored: ['givre'],
    text: 'Le givre dessine des glyphes sur les carreaux : le Givre est dans son élément.',
  },
  {
    id: 'orage',
    name: 'Orage sec',
    icon: 'ϟ',
    favored: ['feu', 'vent'],
    text: 'L’air crépite : les sceaux de Flamme et de Souffle se ferment d’eux-mêmes.',
    gatherBonus: { carriere: { 'poussiere-argent': 1 } },
  },
  {
    id: 'doux',
    name: 'Temps doux',
    icon: '❀',
    favored: ['seve', 'pierre'],
    text: 'Une journée tiède et immobile : la Sève monte, la Roche se pose.',
    gatherBonus: { lisiere: { graines: 1 } },
  },
];

export const weatherById = new Map(WEATHERS.map((w) => [w.id, w]));
