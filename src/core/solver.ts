/**
 * Solveur d’énigmes (jalon 0.4).
 *
 * Recherche à coût uniforme (Dijkstra) sur les états d’une scène : à partir d’un
 * ensemble de glyphes, on construit les EFFETS distincts traçables dans un cercle
 * simple (le moins cher pour chaque effet), puis on explore les lancers
 * (effet × cible) qui changent quelque chose. Le premier état qui satisfait tous
 * les objectifs donne la solution la plus économe en encre — le « par » d’une
 * énigme générée, ou la preuve qu’une énigme créée par le joueur est faisable.
 *
 * Le solveur ignore volontairement Mémoire et Temps (les énigmes générées n’en
 * ont pas besoin) et n’ancre jamais rien dans un vivant.
 */
import type { PuzzleDef, PuzzleStep, ReactionRule, SealDraft, SpellEffect } from './types';
import { readSeal } from './spell';
import { castInScene, cloneScene, createScene, puzzleSolved, reachable, needsTarget, ruleMatches, type SceneState, type EntityState } from './world';
import { REACTIONS } from '../data/reactions';
import { glyphById } from '../data/glyphs';

export interface Candidate {
  draft: SealDraft;
  effect: SpellEffect;
}

const FORMS = [null, 'rayon', 'sphere', 'rempart', 'courant'];
const EXTRAS = [null, 'ascension', 'attraction', 'elan', 'amplification', 'voile', 'persistance', 'attenuation', 'miroir', 'equilibre', 'inversion', 'spirale', 'seuil'];

const effectKey = (e: SpellEffect) =>
  [e.elements.join('+'), e.form, e.vectors.join('+'), e.power, e.duration, e.anchored, e.triggered, e.self, e.illusory].join('|');

/** Effets distincts traçables avec ces glyphes (cercle simple, encre commune), le moins cher pour chacun. */
export function candidateSeals(glyphs: string[]): Candidate[] {
  const known = new Set(glyphs);
  const cores = glyphs.filter((g) => glyphById.get(g)?.family === 'coeur');
  const forms = FORMS.filter((f) => f === null || known.has(f));
  const extras = EXTRAS.filter((x) => x === null || known.has(x));
  const best = new Map<string, Candidate>();
  const consider = (draft: SealDraft) => {
    const effect = readSeal(draft);
    if (effect.status === 'echec' || effect.status === 'incomplet' || effect.anchored || effect.memorized || effect.delayed) return;
    const k = effectKey(effect);
    const cur = best.get(k);
    if (!cur || effect.inkCost < cur.effect.inkCost) best.set(k, { draft, effect });
  };
  for (const core of cores) {
    for (const f of forms) {
      for (const x of extras) {
        if (x && x === f) continue;
        // La forme en tête du sceau quand elle est la plus instable : le solveur essaie les deux ordres.
        const ring1 = [f, x, null];
        const ring2 = [x, f, null];
        consider({ circle: 'simple', core, ring: ring1, ink: 'commune' });
        if (f && x) consider({ circle: 'simple', core, ring: ring2, ink: 'commune' });
      }
      // Deux modulateurs avec une forme : Amplification + Équilibre (puissance sans rupture)
      if (known.has('amplification') && known.has('equilibre'))
        consider({ circle: 'simple', core, ring: ['amplification', f, 'equilibre'], ink: 'commune' });
    }
    // Fusions par Liaison
    if (known.has('liaison'))
      for (const other of cores) {
        if (other === core) continue;
        for (const f of forms) consider({ circle: 'simple', core, ring: [other, 'liaison', f], ink: 'commune' });
        if (known.has('equilibre')) consider({ circle: 'simple', core, ring: [other, 'liaison', 'equilibre'], ink: 'commune' });
      }
  }
  // Élagage de Pareto : pour une même nature d’effet (tout sauf la puissance), on ne garde
  // que les sceaux qui apportent plus de puissance pour plus d’encre.
  const byKind = new Map<string, Candidate[]>();
  for (const c of best.values()) {
    const e = c.effect;
    const kind = [e.elements.join('+'), e.form, e.vectors.join('+'), e.duration, e.self, e.illusory, e.triggered].join('|');
    byKind.set(kind, [...(byKind.get(kind) ?? []), c]);
  }
  const kept: Candidate[] = [];
  for (const list of byKind.values()) {
    list.sort((a, b) => a.effect.inkCost - b.effect.inkCost || b.effect.power - a.effect.power);
    let maxPower = -1;
    for (const c of list) {
      if (c.effect.power > maxPower) {
        kept.push(c);
        maxPower = c.effect.power;
      }
    }
  }
  return kept.sort((a, b) => a.effect.inkCost - b.effect.inkCost);
}

const stateKey = (s: SceneState) =>
  s.entities.map((e) => `${e.id}:${e.zone}:${[...e.tags].sort().join(',')}`).join(';');

export interface SolveResult {
  steps: PuzzleStep[];
  ink: number;
  explored: number;
}

/**
 * Cherche la solution la plus économe. `maxInk` borne la recherche ; `maxStates` borne le temps.
 * Renvoie null si aucune solution n’existe dans ces bornes.
 */
export function solvePuzzle(
  puzzle: Pick<PuzzleDef, 'entities' | 'goals' | 'inkBudget' | 'rules'>,
  glyphs: string[],
  opts: { maxInk?: number; maxStates?: number; maxSteps?: number } = {},
): SolveResult | null {
  const rules: ReactionRule[] = puzzle.rules ?? [];
  const maxInk = opts.maxInk ?? puzzle.inkBudget;
  const maxStates = opts.maxStates ?? 4000;
  const maxSteps = opts.maxSteps ?? 6;
  const cands = candidateSeals(glyphs).filter((c) => c.effect.inkCost <= maxInk);
  const allRules = [...rules, ...REACTIONS];
  // Règles compatibles avec chaque effet, indépendamment de la cible (calculé une fois).
  const staticOk = (r: ReactionRule, e: SpellEffect) =>
    !!r.illusory === !!e.illusory &&
    (r.element === '*' || (Array.isArray(r.element) ? r.element : [r.element]).some((x) => e.elements.includes(x))) &&
    (r.minPower === undefined || e.power >= r.minPower) &&
    (r.maxPower === undefined || e.power <= r.maxPower) &&
    (r.minStability === undefined || e.stability >= r.minStability) &&
    (!r.form || r.form.includes(e.form)) &&
    (!r.vector || e.vectors.includes(r.vector)) &&
    (!r.duration || r.duration.includes(e.duration));
  const relevant = new Map(cands.map((c) => [c, allRules.filter((r) => staticOk(r, c.effect))]));
  const start = createScene({ entities: puzzle.entities, inkBudget: 10_000 });
  type Node = { scene: SceneState; ink: number; steps: PuzzleStep[] };
  const open: Node[] = [{ scene: start, ink: 0, steps: [] }];
  const seen = new Map<string, number>([[stateKey(start), 0]]);
  let explored = 0;
  while (open.length && explored < maxStates) {
    // file à priorité minimale (les tailles restent petites : tri par insertion suffit)
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].ink < open[bi].ink || (open[i].ink === open[bi].ink && open[i].steps.length < open[bi].steps.length)) bi = i;
    const node = open.splice(bi, 1)[0];
    explored++;
    if (puzzleSolved(node.scene, puzzle)) return { steps: node.steps, ink: node.ink, explored };
    if (node.steps.length >= maxSteps) continue;
    for (const c of cands) {
      const ink = node.ink + c.effect.inkCost;
      if (ink > maxInk) break; // candidats triés par coût
      const reach = reachable(node.scene, c.effect);
      // Élagage : un lancer qui ne déclenche aucune règle ne change rien.
      const rel = relevant.get(c)!;
      if (!rel.length) continue;
      const affects = (e: EntityState) => rel.some((r) => ruleMatches(r, c.effect, e, node.scene.instant));
      const targets: (string | undefined)[] = needsTarget(c.effect)
        ? reach.filter(affects).map((e) => e.id)
        : reach.some(affects)
          ? [undefined]
          : [];
      for (const t of targets) {
        const next = cloneScene(node.scene);
        const out = castInScene(next, c.effect, t, rules);
        if (!out.ok || next.transgression) continue;
        const k = stateKey(next);
        const prev = seen.get(k);
        if (prev !== undefined && prev <= ink) continue;
        seen.set(k, ink);
        open.push({ scene: next, ink, steps: [...node.steps, { draft: c.draft, target: t }] });
      }
    }
  }
  return null;
}
