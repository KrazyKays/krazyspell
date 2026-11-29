import type { SceneState, EntityState } from '../core/world';
import type { SpellEffect } from '../core/types';
import { h } from './dom';
import { reachable } from '../core/world';
import { t } from '../i18n';

/** Libellés lisibles des tags (les tags internes absents de la liste sont masqués). */
export const TAG_LABELS: Record<string, string> = {
  combustible: 'combustible', allume: 'allumé', eteint: 'éteint', inflammable: 'inflammable', brule: 'brûlé', cendres: 'cendres',
  mouille: 'mouillé', sec: 'sec', eau: 'eau', gele: 'gelé', glace: 'glace', fondu: 'fondu', praticable: 'praticable',
  sombre: 'sombre', eclaire: 'éclairé', cache: 'caché', revele: 'révélé', graine: 'graine', pousse: 'pousse', liane: 'liane',
  fane: 'fané', fleuri: 'fleuri', fletri: 'flétri', vegetal: 'végétal', lourd: 'lourd', souleve: 'soulevé', mobile: 'mobile',
  fixe: 'fixé', brume: 'brume', dissipe: 'dissipé', gouffre: 'gouffre', pont: 'pont', breche: 'brèche', colmate: 'colmaté',
  fissure: 'fissuré', consolide: 'consolidé', grippe: 'grippé', libre: 'libre', roche: 'roche', sable: 'sable', boue: 'boue',
  enlise: 'enlisé', tourne: 'tourne', arrete: 'arrêté', joueur: 'toi', dissimule: 'dissimulé', 'eclaire-soi': 'lumineux',
  vivant: 'vivant', fragile: 'fragile', brise: 'brisé', lanterne: 'lanterne', eternelle: 'éternelle', porte: 'porte',
  ouverte: 'ouverte', ouvert: 'ouvert', piege: 'piège', chaud: 'chaud', froid: 'froid', braise: 'braises', incendie: 'incendie',
  obstacle: 'obstacle', passage: 'passage', bloque: 'bloqué', plein: 'plein', 'vide-eau': 'vide', moulin: 'moulin',
  'roue-eau': 'roue à aubes', sale: 'sale', propre: 'propre', perissable: 'périssable', conserve: 'conservé', gravure: 'gravure',
  lisible: 'lisible', corrompu: 'corrompu', purifie: 'purifié', socle: 'socle', lentille: 'lentille', metal: 'métal',
  verrouille: 'verrouillé', guetteur: 'guetteur', aveugle: 'aveuglé', 'scelle-cire': 'scellé à la cire', poussiereux: 'poussiéreux',
  venteux: 'venteux', apaise: 'apaisé', asseche: 'asséché', arrache: 'arraché', arrachable: 'arrachable', cristal: 'cristal',
  'gele-mecanisme': 'mécanisme gelé', mecanisme: 'mécanisme', 'sceau-gris': 'sceau gris',
  cloche: 'cloche', sonne: 'sonne', creux: 'sonne creux', distrait: 'distrait', vigilant: 'vigilant', effraye: 'effrayé',
  alarme: 'alarme', muet: 'muet', silencieux: 'silencieux', deguise: 'déguisé', credule: 'crédule', trompe: 'trompé',
  bete: 'bête', agite: 'agité', menacant: 'menaçant', effondre: 'effondré', 'passage-libre': 'passage libre',
  'scelle-son': 'sceau de silence', 'cristal-chantant': 'cristal chantant', accorde: 'accordé',
};

/** Libellé d’un tag dans la langue courante (les libellés français servent de clés). */
export const tagLabel = (tag: string) => (TAG_LABELS[tag] ? t(TAG_LABELS[tag]) : tag);

/**
 * Si la cible choisie est hors d’atteinte du sceau, renvoie l’explication à afficher
 * (le lancer est alors bloqué par l’interface : on ne dépense pas d’encre pour rien).
 */
export function outOfReach(scene: SceneState, effect: SpellEffect, target?: string): string | null {
  if (!target || effect.status === 'incomplet' || effect.status === 'echec' || effect.self || effect.form === 'sphere') return null;
  if (reachable(scene, effect).some((e) => e.id === target)) return null;
  const name = scene.entities.find((e) => e.id === target)?.name ?? t('Cette cible');
  return effect.form === 'contact'
    ? t('{name} est hors de portée : un sceau sans forme n’agit qu’au contact. Ajoute une forme (Rayon…) ou choisis une cible à portée de main.', { name })
    : t('{name} n’est pas atteignable par ce sceau.', { name });
}

export interface SceneViewOptions {
  scene: SceneState;
  selected?: string;
  effect?: SpellEffect;
  onSelect?: (id: string) => void;
  /** Tags considérés comme « objectif atteint » (surbrillance). */
  highlight?: Set<string>;
}

export function sceneView(o: SceneViewOptions): HTMLElement {
  const reach = o.effect && o.effect.status !== 'incomplet' ? new Set(reachable(o.scene, o.effect).map((e) => e.id)) : null;
  const zone = (z: 'proche' | 'loin', title: string) => {
    const list = o.scene.entities.filter((e) => e.zone === z && (!e.tags.has('cache') || e.tags.has('revele')));
    return h(
      'div',
      { class: `zone zone-${z}` },
      h('h4', null, title),
      list.length ? h('div', { class: 'entities' }, ...list.map((e) => entityCard(e, o, reach))) : h('p', { class: 'muted small' }, t('Rien.')),
    );
  };
  const hidden = o.scene.entities.filter((e) => e.tags.has('cache') && !e.tags.has('revele')).length;
  return h(
    'div',
    { class: 'scene' },
    zone('proche', t('À portée de main')),
    zone('loin', t('Au loin')),
    hidden ? h('p', { class: 'hidden-hint muted small' }, t('Quelque chose semble dissimulé ici… ({n})', { n: hidden })) : null,
  );
}

function entityCard(e: EntityState, o: SceneViewOptions, reach: Set<string> | null) {
  const tags = [...e.tags].filter((tag) => TAG_LABELS[tag] && tag !== 'joueur');
  const can = reach ? reach.has(e.id) : true;
  return h(
    'button',
    {
      type: 'button',
      class: `entity${o.selected === e.id ? ' selected' : ''}${can ? '' : ' unreachable'}${e.tags.has('joueur') ? ' self' : ''}`,
      'aria-pressed': o.selected === e.id ? 'true' : 'false',
      title: e.description,
      onclick: () => o.onSelect?.(e.id),
    },
    h('span', { class: 'entity-icon', 'aria-hidden': 'true' }, e.icon ?? '◇'),
    h('span', { class: 'entity-name' }, e.name),
    e.weight ? h('span', { class: 'entity-weight small muted' }, t('poids {n}', { n: e.weight })) : null,
    h('span', { class: 'entity-tags' }, ...tags.map((tag) => h('span', { class: `tag t-${tag}${o.highlight?.has(tag) ? ' hl' : ''}` }, tagLabel(tag)))),
  );
}
