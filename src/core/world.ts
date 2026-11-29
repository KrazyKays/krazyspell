/**
 * Simulation des scènes d’énigme.
 *
 * Une scène est un ensemble d’entités portant des tags (« sec », « gelé »,
 * « combustible »…). Un sort lancé produit un `SpellEffect` ; ses éléments et
 * ses vecteurs déclenchent des règles de réaction qui modifient les tags.
 * Plusieurs solutions sont possibles dès que plusieurs sorts mènent aux
 * mêmes états : c’est le cœur de la créativité du jeu.
 */
import type { EntityDef, PuzzleDef, PuzzleGoal, PuzzleStep, ReactionRule, SealDraft, SpellEffect, Zone } from './types';
import { REACTIONS } from '../data/reactions';
import { t } from '../i18n';

export interface EntityState {
  id: string;
  name: string;
  description: string;
  zone: Zone;
  tags: Set<string>;
  weight: number;
  icon?: string;
}

export interface SceneState {
  entities: EntityState[];
  inkLeft: number;
  inkSpent: number;
  casts: number;
  /** Un Interdit a-t-il été enfreint ? */
  transgression: boolean;
  /** Effets différés (Temps) qui se produiront au prochain lancer. */
  pending: { effect: SpellEffect; targetId?: string }[];
  /** Effet mémorisé (Mémoire), rappelable une fois sans encre. */
  memory: SpellEffect | null;
  /** Signaux d’instant du lancer en cours (effacés au début de chaque lancer). */
  instant: Set<string>;
}

export interface CastOutcome {
  ok: boolean;
  lines: string[];
  /** Noms des réactions découvertes pendant ce lancer (pour le carnet). */
  discoveries: string[];
  /** Ids des règles appliquées (tests, analytique). */
  applied: string[];
}

export function createScene(puzzle: Pick<PuzzleDef, 'entities' | 'inkBudget'>): SceneState {
  return {
    entities: puzzle.entities.map(toState),
    inkLeft: puzzle.inkBudget,
    inkSpent: 0,
    casts: 0,
    transgression: false,
    pending: [],
    memory: null,
    instant: new Set(),
  };
}

function toState(e: EntityDef): EntityState {
  return {
    id: e.id,
    name: e.name,
    description: e.description,
    zone: e.zone,
    tags: new Set(e.tags),
    weight: e.weight ?? 0,
    icon: e.icon,
  };
}

export function cloneScene(s: SceneState): SceneState {
  return {
    ...s,
    entities: s.entities.map((e) => ({ ...e, tags: new Set(e.tags) })),
    instant: new Set(s.instant),
  };
}

/** Le sort doit-il demander au joueur de choisir une cible ? */
export function needsTarget(effect: SpellEffect): boolean {
  return !effect.self && effect.form !== 'sphere';
}

/** Entités atteignables par un effet, pour l’interface (cibles cliquables). */
export function reachable(scene: SceneState, effect: SpellEffect): EntityState[] {
  const visible = scene.entities.filter((e) => !e.tags.has('cache') || e.tags.has('revele'));
  if (effect.self) return visible.filter((e) => e.tags.has('joueur'));
  if (effect.form === 'contact') return visible.filter((e) => e.zone === 'proche' && !e.tags.has('joueur'));
  // La Sphère baigne toute la zone proche, y compris ce qu'on ne voit pas encore :
  // c'est ainsi qu'une Lueur en Sphère révèle ce qui est caché.
  if (effect.form === 'sphere') return scene.entities.filter((e) => e.zone === 'proche' && !e.tags.has('joueur'));
  return visible.filter((e) => !e.tags.has('joueur'));
}

function elementMatches(rule: ReactionRule, effect: SpellEffect): boolean {
  if (rule.element === '*') return true;
  const list = Array.isArray(rule.element) ? rule.element : [rule.element];
  return list.some((el) => effect.elements.includes(el));
}

export function ruleMatches(rule: ReactionRule, effect: SpellEffect, ent: EntityState, instant?: Set<string>): boolean {
  if (rule.requiresPulse?.some((p) => !instant?.has(p))) return false;
  if (!!rule.illusory !== !!effect.illusory) return false;
  if (!elementMatches(rule, effect)) return false;
  if (!rule.requires.every((t) => ent.tags.has(t))) return false;
  if (rule.forbids?.some((t) => ent.tags.has(t))) return false;
  if (rule.minPower !== undefined && effect.power < rule.minPower) return false;
  if (rule.maxPower !== undefined && effect.power > rule.maxPower) return false;
  if (rule.minStability !== undefined && effect.stability < rule.minStability) return false;
  if (rule.anchored !== undefined && effect.anchored !== rule.anchored) return false;
  if (rule.triggered !== undefined && effect.triggered !== rule.triggered) return false;
  if (rule.powerVsWeight && effect.power < ent.weight) return false;
  if (rule.form && !rule.form.includes(effect.form)) return false;
  if (rule.vector && !effect.vectors.includes(rule.vector)) return false;
  if (rule.duration && !rule.duration.includes(effect.duration)) return false;
  return true;
}

function apply(rule: ReactionRule, ent: EntityState) {
  for (const t of rule.remove ?? []) ent.tags.delete(t);
  for (const t of rule.add ?? []) ent.tags.add(t);
  if (rule.moveTo) ent.zone = rule.moveTo;
}

/** Cibles d’un effet, ou message d’erreur si la cible choisie n’est pas valable. */
function selectTargets(scene: SceneState, effect: SpellEffect, targetId: string | undefined): EntityState[] | string {
  const candidates = reachable(scene, effect);
  if (effect.form === 'sphere' || effect.self) return candidates;
  const target = scene.entities.find((e) => e.id === targetId);
  if (!target) return t('Il faut choisir une cible.');
  if (!candidates.includes(target))
    return effect.form === 'contact'
      ? t('{name} est hors de portée : un sceau sans forme n’agit qu’au contact.', { name: target.name })
      : t('{name} n’est pas atteignable.', { name: target.name });
  return [target];
}

/** Applique un effet à ses cibles (règles de l’énigme d’abord, puis règles globales). */
function applyEffect(scene: SceneState, effect: SpellEffect, targets: EntityState[], extraRules: ReactionRule[], out: CastOutcome) {
  if (!targets.length)
    out.lines.push(effect.self ? t('Le Miroir te renvoie l’effet, sans conséquence visible ici.') : t('La sphère se déploie… mais il n’y a rien à portée.'));
  const rules = [...extraRules, ...REACTIONS];
  for (const ent of targets) {
    // Interdit : ancrer un sceau dans un être vivant.
    if (effect.anchored && ent.tags.has('vivant')) {
      scene.transgression = true;
      out.lines.push(t('L’encre refuse la chair de {name} et remonte le long de ta plume. Tu viens de frôler l’Interdit.', { name: ent.name }));
      out.discoveries.push('Le Premier Interdit');
      continue;
    }
    let touched = false;
    for (const rule of rules) {
      if (!ruleMatches(rule, effect, ent, scene.instant)) continue;
      apply(rule, ent);
      for (const p of rule.pulse ?? []) scene.instant.add(p);
      touched = true;
      out.applied.push(rule.id);
      out.lines.push(rule.text.replace('{name}', ent.name));
      if (rule.discovery) out.discoveries.push(rule.discovery);
      if (!rule.continue) break;
    }
    if (!touched)
      out.lines.push(effect.illusory ? t('{name} : l’illusion ne trompe rien ici.', { name: ent.name }) : t('{name} : l’effet glisse sans rien changer.', { name: ent.name }));
  }
}

/** Les effets différés arrivés à échéance se produisent maintenant. */
function resolveDue(scene: SceneState, due: SceneState['pending'], extraRules: ReactionRule[], out: CastOutcome) {
  for (const p of due) {
    out.lines.push(t('⧗ L’effet différé se produit.'));
    const targets = selectTargets(scene, p.effect, p.targetId);
    if (typeof targets === 'string') out.lines.push(targets);
    else {
      applyEffect(scene, p.effect, targets, extraRules, out);
      if (p.effect.memorized) {
        scene.memory = p.effect;
        out.lines.push(t('❖ Le sceau garde la mémoire de son effet : tu pourras le rappeler une fois, sans encre.'));
      }
    }
  }
}

/**
 * Lance un sort dans la scène (mutation de `scene`).
 * `targetId` est requis pour les formes ciblées (contact, rayon, rempart, courant).
 * Ordre : l’effet lancé (ou mis en attente s’il est différé), puis les effets
 * différés au lancer précédent — qui se produisent donc « en même temps ».
 */
export function castInScene(
  scene: SceneState,
  effect: SpellEffect,
  targetId: string | undefined,
  extraRules: ReactionRule[] = [],
): CastOutcome {
  const out: CastOutcome = { ok: false, lines: [], discoveries: [], applied: [] };

  if (effect.status === 'incomplet') {
    out.lines.push(t('Le sceau est incomplet.'));
    return out;
  }
  if (effect.inkCost > scene.inkLeft) {
    out.lines.push(t('Pas assez d’encre : il en faudrait {cost}, il en reste {left}.', { cost: effect.inkCost, left: scene.inkLeft }));
    return out;
  }
  const targets = effect.status === 'echec' ? [] : selectTargets(scene, effect, targetId);
  if (typeof targets === 'string') {
    out.lines.push(targets);
    return out;
  }
  scene.inkLeft -= effect.inkCost;
  scene.inkSpent += effect.inkCost;
  scene.casts += 1;
  const due = scene.pending;
  scene.pending = [];
  scene.instant = new Set();

  if (effect.status === 'echec') {
    out.lines.push(t('Le cercle se rompt avant d’être fermé : l’encre bave et s’évapore. Rien ne se passe.'));
    resolveDue(scene, due, extraRules, out);
    return out;
  }
  out.ok = true;
  if (effect.delayed) {
    scene.pending.push({ effect, targetId });
    out.lines.push(t('⧗ Le sceau se referme sans rien faire… pour l’instant. Son effet se produira au prochain lancer.'));
  } else {
    applyEffect(scene, effect, targets, extraRules, out);
    if (effect.memorized) {
      scene.memory = effect;
      out.lines.push(t('❖ Le sceau garde la mémoire de son effet : tu pourras le rappeler une fois, sans encre.'));
    }
  }
  resolveDue(scene, due, extraRules, out);
  return out;
}

/** Rappelle l’effet mémorisé sur une nouvelle cible, sans encre (une seule fois). */
export function recallMemory(scene: SceneState, targetId: string | undefined, extraRules: ReactionRule[] = []): CastOutcome {
  const out: CastOutcome = { ok: false, lines: [], discoveries: [], applied: [] };
  const effect = scene.memory;
  if (!effect) {
    out.lines.push(t('Aucun effet en mémoire.'));
    return out;
  }
  const targets = selectTargets(scene, effect, targetId);
  if (typeof targets === 'string') {
    out.lines.push(targets);
    return out;
  }
  scene.memory = null;
  scene.casts += 1;
  const due = scene.pending;
  scene.pending = [];
  scene.instant = new Set();
  out.ok = true;
  out.lines.push(t('❖ Tu rappelles le sceau mémorisé.'));
  applyEffect(scene, effect, targets, extraRules, out);
  resolveDue(scene, due, extraRules, out);
  return out;
}

/** Laisse le temps passer : les effets différés se produisent, sans nouveau lancer. */
export function passTime(scene: SceneState, extraRules: ReactionRule[] = []): CastOutcome {
  const out: CastOutcome = { ok: true, lines: [], discoveries: [], applied: [] };
  const due = scene.pending;
  scene.pending = [];
  scene.instant = new Set();
  if (!due.length) out.lines.push(t('Le temps passe. Rien n’attendait.'));
  resolveDue(scene, due, extraRules, out);
  return out;
}

export function goalMet(scene: SceneState, g: PuzzleGoal): boolean {
  const e = scene.entities.find((x) => x.id === g.entity);
  if (!e) return false;
  if (g.hasTags && !g.hasTags.every((t) => e.tags.has(t))) return false;
  if (g.lacksTags && g.lacksTags.some((t) => e.tags.has(t))) return false;
  if (g.zone && e.zone !== g.zone) return false;
  return true;
}

export function puzzleSolved(scene: SceneState, puzzle: Pick<PuzzleDef, 'goals'>): boolean {
  return puzzle.goals.every((g) => goalMet(scene, g));
}

/** Étoiles : 1 = résolu, 2 = sans échec ni transgression, 3 = à l’encre « élégante » (≤ par). */
export function starsFor(scene: SceneState, puzzle: Pick<PuzzleDef, 'parInk'>, failedCasts: number): number {
  let stars = 1;
  if (failedCasts === 0 && !scene.transgression) stars++;
  if (scene.inkSpent <= puzzle.parInk) stars++;
  return stars;
}

/**
 * Joue une étape de solution (lancer, rappel ou attente). `read` fournit la lecture
 * d’un dessin (avec ou sans contexte de partie). Utilisé par les tests et la partie simulée.
 */
export function playStep(
  scene: SceneState,
  step: PuzzleStep,
  rules: ReactionRule[] | undefined,
  read: (d: SealDraft) => SpellEffect,
): CastOutcome & { effect?: SpellEffect } {
  if (step.action === 'recall') return recallMemory(scene, step.target, rules);
  if (step.action === 'wait') return passTime(scene, rules);
  const effect = read(step.draft);
  return { ...castInScene(scene, effect, step.target, rules), effect };
}
