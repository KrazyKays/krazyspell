/**
 * Générateur procédural d’énigmes (jalon 0.4).
 *
 * Une graine (texte) donne toujours la même énigme : c’est ce qui rend le
 * « défi du jour » commun à tous les joueurs d’un même palier. Le générateur
 * tire des objets du catalogue (`data/archetypes.ts`), leur choisit un but et
 * une place, ajoute parfois une fausse piste, puis demande au solveur une
 * solution : l’énigme n’est retenue que si elle est faisable, et son « par »
 * d’élégance est la solution optimale trouvée.
 */
import type { EntityDef, PuzzleDef, PuzzleGoal } from './types';
import { hashString, mulberry32, shuffle } from './rng';
import { solvePuzzle } from './solver';
import { ARCHETYPES, type Archetype } from '../data/archetypes';
import { glyphById } from '../data/glyphs';

const PLACES = [
  'au bord de la Vélise',
  'dans la cour du moulin',
  'à l’orée de la Lisière',
  'sur le chemin de la carrière',
  'au pied du vieux phare',
  'dans un hameau du Col',
  'derrière le Monastère',
  'sur la place de Brumeval',
];

export interface GenerateOptions {
  id: string;
  title?: string;
  /** Nombre d’objectifs (2 ou 3 par défaut, selon la graine). */
  goals?: number;
  maxInk?: number;
}

const SELF = { id: 'soi', name: 'Toi', description: 'Toi-même, plume à la main.', zone: 'proche' as const, tags: ['joueur'], icon: '☺' };

/** Mémo : tel but de tel objet, à telle place, est-il atteignable seul avec ces glyphes ? */
const feasibleCache = new Map<string, boolean>();
function feasibleAlone(a: Archetype, goalIndex: number, zone: 'proche' | 'loin', glyphs: string[]): boolean {
  const key = `${glyphs.join(',')}|${a.id}|${goalIndex}|${zone}`;
  const hit = feasibleCache.get(key);
  if (hit !== undefined) return hit;
  const goal = a.goals[goalIndex];
  const sol = solvePuzzle(
    {
      entities: [SELF, { id: a.id, name: a.name, description: '', zone, tags: [...a.tags], weight: a.weight }],
      goals: [{ entity: a.id, hasTags: goal.hasTags, lacksTags: goal.lacksTags, zone: goal.zone, text: '' }],
      inkBudget: 20,
    },
    glyphs,
    { maxInk: 20, maxStates: 120, maxSteps: 3 },
  );
  feasibleCache.set(key, !!sol);
  return !!sol;
}

/** Buts atteignables (objet, but, place) pour ces glyphes. */
function feasibleGoals(glyphs: string[]) {
  const out: { a: Archetype; goal: number; zone: 'proche' | 'loin' }[] = [];
  for (const a of ARCHETYPES) {
    if (a.decoy) continue;
    a.goals.forEach((g, gi) => {
      const zones = g.zone ? [g.zone === 'proche' ? ('loin' as const) : ('proche' as const)] : a.zones;
      for (const z of zones) if (feasibleAlone(a, gi, z, glyphs)) out.push({ a, goal: gi, zone: z });
    });
  }
  return out;
}

export function generatePuzzle(seed: string, glyphs: string[], opts: GenerateOptions): PuzzleDef | null {
  for (let attempt = 0; attempt < 30; attempt++) {
    const rand = mulberry32(hashString(`${seed}#${attempt}`));
    const nGoals = opts.goals ?? (rand() < 0.45 ? 3 : 2);
    // Un seul but par objet, tiré parmi ceux qu’on sait atteignables isolément.
    const options = shuffle(feasibleGoals(glyphs), rand);
    const chosen: typeof options = [];
    for (const o of options) if (chosen.length < nGoals && !chosen.some((c) => c.a.id === o.a.id)) chosen.push(o);
    if (chosen.length < 2) return null;
    const picked: Archetype[] = chosen.map((c) => c.a);
    const decoys = rand() < 0.65 ? shuffle(ARCHETYPES.filter((a) => a.decoy), rand).slice(0, 1) : [];
    const entities: EntityDef[] = [{ ...SELF, tags: [...SELF.tags] }];
    const goals: PuzzleGoal[] = [];
    for (const c of chosen) {
      const a = c.a;
      const goal = a.goals[c.goal];
      const zone = c.zone;
      entities.push({ id: a.id, name: a.name, description: a.description, zone, tags: [...a.tags], weight: a.weight, icon: a.icon });
      goals.push({ entity: a.id, hasTags: goal.hasTags, lacksTags: goal.lacksTags, zone: goal.zone, text: goal.text });
    }
    for (const dcy of decoys)
      entities.push({ id: dcy.id, name: dcy.name, description: dcy.description, zone: dcy.zones[0], tags: [...dcy.tags], weight: dcy.weight, icon: dcy.icon });
    // Les fausses pistes ne doivent pas être abîmées : un vase brisé, une meule brûlée ou un vivant touché comptent comme un échec.
    for (const dcy of decoys) {
      if (dcy.tags.includes('fragile')) goals.push({ entity: dcy.id, lacksTags: ['brise'], text: `Ne pas briser le ${dcy.name.toLowerCase()}.` });
      if (dcy.tags.includes('inflammable')) goals.push({ entity: dcy.id, lacksTags: ['brule'], text: `Ne pas brûler la ${dcy.name.toLowerCase()}.` });
    }
    const draft = { entities, goals, inkBudget: opts.maxInk ?? 40, rules: [] };
    const sol = solvePuzzle(draft, glyphs, { maxInk: opts.maxInk ?? 40, maxStates: 250, maxSteps: 4 });
    if (!sol || sol.steps.length < 2) continue;
    const par = sol.ink;
    const place = PLACES[Math.floor(rand() * PLACES.length)];
    const first = sol.steps[0];
    const firstCore = 'draft' in first && first.draft ? glyphById.get(first.draft.core ?? '')?.name : undefined;
    return {
      id: opts.id,
      title: opts.title ?? `Énigme ${place}`,
      location: 'atelier',
      intro: `Le Val t’a laissé un problème ${place}. ${picked.map((a) => a.description).join(' ')} Trouve une solution — puis cherche la plus élégante.`,
      entities,
      goals,
      inkBudget: par + Math.max(4, Math.ceil(par * 0.5)),
      parInk: par,
      rules: [],
      solution: sol.steps,
      requiresGlyphs: [...glyphs],
      rewards: {},
      conclusion: `Résolu. La solution la plus économe connue du Val coûte ${par} encres.`,
      hint: `Une solution existe en ${sol.steps.length} lancers pour ${par} encres${firstCore ? `. Une piste : elle commence par un cœur de ${firstCore}` : ''}.`,
    };
  }
  return null;
}

/** Date locale au format AAAA-MM-JJ. */
export function localDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function frenchDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]} ${y}`;
}
