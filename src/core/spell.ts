/**
 * Moteur de lecture des sceaux.
 *
 * `readSeal` est une fonction PURE et DÉTERMINISTE : un même dessin produit
 * toujours le même effet. C’est essentiel pour la pédagogie — le joueur doit
 * pouvoir raisonner sur les règles, pas sur la chance.
 *
 * Ordre de résolution (documenté dans le grimoire, chapitre « Lire un sceau ») :
 *  1. validation de structure (cœur, formes, seconds cœurs)
 *  2. stabilité : cercle + encre + glyphes
 *  3. relations : harmonies/conflits adjacents dans l’anneau, tensions avec le cœur
 *  4. contradictions (Amplification/Atténuation, Persistance/Éphémère, Élan/Attraction)
 *  5. inversion du cœur central, puis fusion avec le second cœur (Liaison)
 *  6. puissance, durée, coût d’encre
 *  7. statut : stable ≥ 70, instable 40–69 (–1 puissance), échec < 40
 *
 * Jalon 0.2 — règles d’artisanat (toutes ne peuvent qu’aider le joueur) :
 *  - Tête du sceau : le glyphe de l’emplacement nord est tracé en premier ; sa
 *    pénalité de stabilité propre est divisée par deux, et un vecteur en tête
 *    l’emporte sur son contraire au lieu de s’annuler avec lui.
 *  - Ligatures : deux glyphes serrés dans un même emplacement (« a+b »). Ils
 *    restent adjacents l’un à l’autre ; tracé serré : +1 encre, –5 stabilité.
 *  - Faveur du jour (météo) : +10 stabilité et –1 encre si un cœur est favorisé.
 *  - Outils d’atelier et virtuosité (niveau 4) : bonus fournis par le contexte.
 */
import type {
  BaseElement,
  DurationClass,
  Element,
  FormId,
  GlyphDef,
  SealDraft,
  SealNote,
  SpellEffect,
  SpellRequirement,
  VectorId,
} from './types';
import { circleById, glyphById, inkById } from '../data/glyphs';
import { ELEMENTS, INVERSIONS, fuse } from '../data/elements';
import { t } from '../i18n';

export const STABLE_THRESHOLD = 70;
export const FAIL_THRESHOLD = 40;
export const HARMONY_BONUS = 8;
export const CONFLICT_PENALTY = 15;
export const CORE_HARMONY_BONUS = 5;
export const CORE_TENSION_PENALTY = 10;

export const HEAD_DIVISOR = 2;
export const LIGATURE_STABILITY = -5;
export const LIGATURE_INK = 1;
export const FAVOR_STABILITY = 10;
export const VIRTUOSO_STABILITY = 3;

export interface ReadContext {
  /**
   * Niveaux de compréhension : au niveau 3 (maîtrisé), le glyphe coûte 1 encre de moins ;
   * au niveau 4 (virtuose), il apporte +3 de stabilité au sceau qui le porte.
   */
  glyphLevels?: Record<string, number>;
  /** Éléments favorisés par l’humeur du jour (météo). */
  favored?: BaseElement[];
  /** Libellé de la faveur, pour la note explicative. */
  favorLabel?: string;
  /** Vieillissement du flacon d’encre spéciale utilisé (jalon 0.3). */
  inkAge?: { label: string; power?: number; stability?: number };
  /** Effets des outils d’atelier équipés. */
  tools?: {
    /** Les glyphes de forme coûtent 1 encre de moins (minimum 1). */
    formInkDiscount?: boolean;
    /** Bonus de stabilité des cercles à 5 emplacements ou plus. */
    largeCircleStability?: number;
    /** Bonus de stabilité des sceaux sans aucun conflit. */
    harmonyStability?: number;
  };
}

/** Un emplacement de l’anneau contient un glyphe (« rayon ») ou une ligature (« rayon+amplification »). */
export function parseEntry(entry: string): GlyphDef[] {
  return entry.split('+').map((id) => glyphById.get(id)).filter((g): g is GlyphDef => !!g);
}
export const isLigature = (entry: string | null | undefined) => !!entry && entry.includes('+');
/** Tous les glyphes d’un dessin (cœur + anneau, ligatures dépliées). */
export function draftGlyphIds(draft: SealDraft): string[] {
  return [draft.core, ...draft.ring].filter((x): x is string => !!x).flatMap((e) => e.split('+'));
}

export function related(a: GlyphDef, b: GlyphDef, rel: 'harmonies' | 'conflicts'): boolean {
  return Boolean(a[rel]?.includes(b.id) || b[rel]?.includes(a.id));
}

const DURATION_ORDER: DurationClass[] = ['instant', 'bref', 'durable', 'permanent'];

export function emptyDraft(circle = 'simple', ink = 'commune'): SealDraft {
  const c = circleById.get(circle);
  return { circle, core: null, ring: Array(c?.slots ?? 3).fill(null), ink };
}

export function readSeal(draft: SealDraft, ctx: ReadContext = {}): SpellEffect {
  const notes: SealNote[] = [];
  const circle = circleById.get(draft.circle) ?? circleById.get('simple')!;
  const ink = inkById.get(draft.ink) ?? inkById.get('commune')!;
  const core = draft.core ? glyphById.get(draft.core) : undefined;
  // Chaque emplacement donne un groupe de glyphes (1, ou 2 pour une ligature) ; un vide rompt l’adjacence.
  const groups = draft.ring.slice(0, circle.slots).map((id) => {
    const g = id ? parseEntry(id) : [];
    return g.length ? g : null;
  });
  const ring: (GlyphDef | null)[] = groups.flatMap((g) => (g ? g : [null]));
  const present = ring.filter((g): g is GlyphDef => g !== null);
  const ligatures = groups.filter((g): g is GlyphDef[] => !!g && g.length > 1);

  const base: SpellEffect = {
    status: 'incomplet',
    elements: [],
    form: 'contact',
    vectors: [],
    power: 0,
    duration: 'bref',
    anchored: false,
    triggered: false,
    self: false,
    illusory: false,
    memorized: false,
    delayed: false,
    stability: 0,
    inkCost: 0,
    notes,
    signature: '',
  };

  if (!core) {
    notes.push({ kind: 'erreur', text: t('Le centre du sceau est vide : il faut un glyphe-cœur.') });
    return base;
  }
  if (core.family !== 'coeur') {
    notes.push({ kind: 'erreur', text: t('{name} n’est pas un cœur : il ne peut occuper le centre.', { name: core.name }) });
    return { ...base, status: 'echec' };
  }

  let stability = circle.baseStability + ink.stability + core.stability;
  let fatal = false;
  const has = (id: string) => present.some((g) => g.id === id);
  const count = (id: string) => present.filter((g) => g.id === id).length;
  const balanced = has('equilibre');
  const penalty = (n: number) => (balanced ? Math.ceil(n / 2) : n);

  // Stabilité intrinsèque des glyphes de l’anneau.
  for (const g of present) stability += g.stability;
  if (ink.stability) notes.push({ kind: 'info', text: `${ink.name}`, delta: ink.stability });
  if (ctx.inkAge?.stability) {
    stability += ctx.inkAge.stability;
    notes.push({ kind: 'info', text: ctx.inkAge.label, delta: ctx.inkAge.stability });
  }
  if (balanced) notes.push({ kind: 'info', text: t('L’Équilibre divise les pénalités de conflit par deux.') });

  // Ligatures
  for (const lig of ligatures) {
    if (lig.length > 2 || lig.some((g) => g.family === 'coeur')) {
      fatal = true;
      notes.push({ kind: 'erreur', text: t('Une ligature unit exactement deux glyphes, et jamais un cœur.') });
    } else {
      stability += LIGATURE_STABILITY;
      notes.push({ kind: 'info', text: t('Ligature {names} (tracé serré)', { names: lig.map((g) => g.name).join('‿') }), delta: LIGATURE_STABILITY });
    }
  }

  // Tête du sceau : le glyphe au nord est tracé en premier, d’une main sûre.
  const head = groups[0]?.[0];
  if (head && head.stability < 0) {
    const bonus = Math.floor(-head.stability / HEAD_DIVISOR);
    if (bonus) {
      stability += bonus;
      notes.push({ kind: 'info', text: t('Tête du sceau : {name}, tracé en premier', { name: head.name }), delta: bonus });
    }
  }

  // Virtuosité (niveau 4)
  const lv = ctx.glyphLevels ?? {};
  const virtuosos = [core, ...present].filter((g) => (lv[g.id] ?? 0) >= 4);
  if (virtuosos.length) {
    const b = VIRTUOSO_STABILITY * virtuosos.length;
    stability += b;
    notes.push({ kind: 'harmonie', text: t('Virtuosité : {names}', { names: virtuosos.map((g) => g.name).join(', ') }), delta: b });
  }

  // Outils d’atelier
  if (ctx.tools?.largeCircleStability && circle.slots >= 5) {
    stability += ctx.tools.largeCircleStability;
    notes.push({ kind: 'info', text: t('Compas d’argent (grand cercle)'), delta: ctx.tools.largeCircleStability });
  }

  // 1. Structure
  const forms = present.filter((g) => g.family === 'forme');
  if (forms.length > 1) {
    fatal = true;
    notes.push({ kind: 'erreur', text: t('Formes rivales : un sceau ne peut avoir qu’une seule forme.') });
  }
  const ringCores = present.filter((g) => g.family === 'coeur');
  const liaison = has('liaison');
  if (ringCores.length > 1) {
    fatal = true;
    notes.push({ kind: 'erreur', text: t('Trop de cœurs : un sceau ne marie que deux éléments.') });
  } else if (ringCores.length === 1 && !liaison) {
    fatal = true;
    notes.push({
      kind: 'erreur',
      text: t('Un second cœur ({name}) sans Liaison déchire le sceau.', { name: ringCores[0].name }),
    });
  } else if (liaison && ringCores.length === 0) {
    stability -= 5;
    notes.push({ kind: 'info', text: t('Liaison sans second cœur : le nœud ne retient rien.'), delta: -5 });
  }

  // 2. Relations adjacentes (anneau cyclique, un vide rompt l’adjacence)
  const n = ring.length;
  if (n >= 2) {
    const pairs = n === 2 ? [[0, 1]] : Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
    for (const [i, j] of pairs) {
      const a = ring[i];
      const b = ring[j];
      if (!a || !b) continue;
      if (related(a, b, 'harmonies')) {
        stability += HARMONY_BONUS;
        notes.push({ kind: 'harmonie', text: `${a.name} ⟷ ${b.name}`, delta: HARMONY_BONUS });
      } else if (related(a, b, 'conflicts')) {
        const p = penalty(CONFLICT_PENALTY);
        stability -= p;
        notes.push({ kind: 'conflit', text: `${a.name} ✕ ${b.name}`, delta: -p });
      }
    }
  }

  // 3. Relations avec le cœur (non adjacentes : le cœur « voit » tout l’anneau)
  for (const g of present) {
    if (related(core, g, 'harmonies')) {
      stability += CORE_HARMONY_BONUS;
      notes.push({ kind: 'harmonie', text: t('{core} (cœur) ⟷ {glyph}', { core: core.name, glyph: g.name }), delta: CORE_HARMONY_BONUS });
    } else if (related(core, g, 'conflicts')) {
      const p = penalty(CORE_TENSION_PENALTY);
      stability -= p;
      notes.push({ kind: 'conflit', text: t('Tension : {core} (cœur) ✕ {glyph}', { core: core.name, glyph: g.name }), delta: -p });
    }
  }

  // 4. Contradictions & redondances
  const amp = count('amplification');
  const att = count('attenuation');
  if (amp > 1) {
    const p = 10 * (amp - 1);
    stability -= p;
    notes.push({ kind: 'info', text: t('Amplifications empilées (×{n})', { n: amp }), delta: -p });
  }
  if (amp && att) {
    stability -= 10;
    notes.push({ kind: 'contradiction', text: t('Amplification et Atténuation s’annulent.'), delta: -10 });
  }
  const persist = has('persistance');
  const ephem = has('ephemere');
  if (persist && ephem) {
    stability -= 10;
    notes.push({ kind: 'contradiction', text: t('Persistance et Éphémère se contredisent : durée brève.'), delta: -10 });
  }
  const vectorGlyphs = present.filter((g) => g.family === 'vecteur');
  let vectors = [...new Set(vectorGlyphs.map((g) => g.vector!))] as VectorId[];
  if (vectorGlyphs.length > vectors.length) {
    stability -= 5;
    notes.push({ kind: 'info', text: t('Vecteur redondant : le second ne fait rien.'), delta: -5 });
  }
  if (vectors.includes('elan') && vectors.includes('attraction')) {
    stability -= 10;
    if (head?.family === 'vecteur' && (head.vector === 'elan' || head.vector === 'attraction')) {
      const loser = head.vector === 'elan' ? 'attraction' : 'elan';
      vectors = vectors.filter((v) => v !== loser);
      notes.push({ kind: 'contradiction', text: t('Élan et Attraction s’opposent : {name}, en tête, l’emporte.', { name: head.name }), delta: -10 });
    } else {
      vectors = vectors.filter((v) => v !== 'elan' && v !== 'attraction');
      notes.push({ kind: 'contradiction', text: t('Élan et Attraction se neutralisent.'), delta: -10 });
    }
  }
  const otherDupes = present.filter(
    (g) => g.family === 'modulateur' && g.id !== 'amplification' && count(g.id) > 1,
  );
  if (otherDupes.length) {
    const p = 5 * otherDupes.length;
    stability -= p;
    notes.push({ kind: 'info', text: t('Modulateur en double : redondance.'), delta: -p });
  }

  // Faveur du jour
  const favored = (ctx.favored ?? []).filter((el) => core.element === el || ringCores.some((g) => g.element === el));
  if (favored.length) {
    stability += FAVOR_STABILITY;
    notes.push({ kind: 'harmonie', text: ctx.favorLabel ? t('Faveur du jour ({label})', { label: ctx.favorLabel }) : t('Faveur du jour'), delta: FAVOR_STABILITY });
  }
  // Accord parfait (outil) : aucun conflit ni tension
  if (ctx.tools?.harmonyStability && !notes.some((x) => x.kind === 'conflit' || x.kind === 'contradiction')) {
    stability += ctx.tools.harmonyStability;
    notes.push({ kind: 'info', text: t('Diapason de cristal : aucun conflit'), delta: ctx.tools.harmonyStability });
  }

  // 5. Inversion puis fusion
  let element: Element = core.element!;
  if (has('inversion')) {
    const inv = INVERSIONS[element];
    if (inv) {
      notes.push({
        kind: 'inversion',
        text: t('Inversion : {from} → {to}', { from: ELEMENTS[element].name, to: ELEMENTS[inv].name }),
      });
      element = inv;
    }
  }
  if (ringCores.length === 1 && liaison && !fatal) {
    const second = ringCores[0].element!;
    const fused = fuse(element, second, vectors.includes('spirale'));
    if (fused) {
      stability -= 10;
      notes.push({
        kind: 'fusion',
        text: t('Fusion : {a} + {b} → {result}', { a: ELEMENTS[element].name, b: ELEMENTS[second].name, result: ELEMENTS[fused].name }),
        delta: -10,
      });
      element = fused;
    } else {
      stability -= 35;
      notes.push({
        kind: 'conflit',
        text: t('Dissonance : {a} et {b} ne se marient pas.', { a: ELEMENTS[element].name, b: ELEMENTS[second].name }),
        delta: -35,
      });
    }
  }

  // 6. Puissance, forme, durée
  let power = circle.power + ink.power + (ctx.inkAge?.power ?? 0) + (core.power ?? 0);
  if (ctx.inkAge?.power) notes.push({ kind: 'info', text: t('{label} : puissance {power}', { label: ctx.inkAge.label, power: `${ctx.inkAge.power > 0 ? '+' : ''}${ctx.inkAge.power}` }) });
  for (const g of present) {
    if (g.family === 'coeur') continue; // le second cœur ne s’additionne pas : il se fond
    if (g.id === 'liaison' && ringCores.length === 0) continue; // un nœud vide ne renforce rien
    power += g.power ?? 0;
  }
  // Annulation mutuelle : chaque paire Amplification/Atténuation retire son apport net (+2 −1).
  if (amp && att) power -= Math.min(amp, att);
  const form: FormId = forms[0]?.form ?? 'contact';

  let duration: DurationClass = 'bref';
  const anchored = has('ancrage');
  if (persist && ephem) duration = 'bref';
  else if (ephem) duration = 'instant';
  else if (persist && anchored) duration = 'permanent';
  else if (persist || anchored) duration = 'durable';
  if (form === 'courant' && DURATION_ORDER.indexOf(duration) < DURATION_ORDER.indexOf('durable')) {
    duration = 'durable';
  }

  // Coût d’encre : maîtrise (niveau 3) = –1 par glyphe, minimum 1.
  const levels = ctx.glyphLevels ?? {};
  const glyphInk = (g: GlyphDef) =>
    Math.max(
      1,
      g.ink -
        ((levels[g.id] ?? 0) >= 3 ? 1 : 0) -
        (ctx.tools?.formInkDiscount && g.family === 'forme' ? 1 : 0) -
        (g === core && favored.includes(g.element!) ? 1 : 0),
    );
  const rawInk = glyphInk(core) + present.reduce((s, g) => s + glyphInk(g), 0) + LIGATURE_INK * ligatures.length;
  const inkCost = Math.ceil(rawInk * circle.inkMultiplier);

  stability = Math.max(0, Math.min(100, stability));
  let status: SpellEffect['status'];
  if (fatal || stability < FAIL_THRESHOLD) status = 'echec';
  else if (stability < STABLE_THRESHOLD) status = 'instable';
  else status = 'stable';
  if (status === 'instable') {
    power -= 1;
    notes.push({ kind: 'info', text: t('Sceau instable : l’encre tremble, –1 de puissance.') });
  }
  power = Math.max(1, power);

  const effect: SpellEffect = {
    status,
    elements: [element],
    form,
    vectors: vectors.sort(),
    power,
    duration,
    anchored,
    triggered: has('seuil'),
    self: has('miroir'),
    illusory: has('voile'),
    memorized: has('memoire'),
    delayed: has('temps'),
    stability,
    inkCost,
    notes,
    signature: '',
  };
  effect.signature = signatureOf(effect);
  return effect;
}

/** Signature canonique d’un effet : reconnaît la « nature » d’un sort, indépendamment de sa puissance. */
export function signatureOf(e: SpellEffect): string {
  return [
    e.elements.join('+'),
    e.form,
    e.vectors.join('+') || '-',
    e.duration,
    e.anchored ? 'A' : '',
    e.triggered ? 'S' : '',
    e.self ? 'M' : '',
    e.illusory ? 'V' : '',
    e.memorized ? 'Me' : '',
    e.delayed ? 'T' : '',
  ].join('|');
}

const asArray = <T>(v: T | T[] | undefined): T[] | undefined =>
  v === undefined ? undefined : Array.isArray(v) ? v : [v];

/** Liste des raisons pour lesquelles un effet ne satisfait pas une exigence (vide = satisfait). */
export function unmetRequirements(e: SpellEffect, r: SpellRequirement): string[] {
  const out: string[] = [];
  if (e.status === 'echec' || e.status === 'incomplet') out.push(t('Le sceau doit fonctionner.'));
  const els = asArray(r.element);
  if (els && !els.some((x) => e.elements.includes(x)))
    out.push(t('Élément attendu : {list}.', { list: els.map((x) => ELEMENTS[x].name).join(t(' ou ')) }));
  const forms = asArray(r.form);
  if (forms && !forms.includes(e.form)) out.push(t('Forme attendue : {list}.', { list: forms.map(formName).join(t(' ou ')) }));
  if (r.vector && !e.vectors.includes(r.vector)) out.push(t('Vecteur attendu : {name}.', { name: vectorName(r.vector) }));
  if (r.minPower !== undefined && e.power < r.minPower) out.push(t('Puissance d’au moins {n}.', { n: r.minPower }));
  if (r.maxPower !== undefined && e.power > r.maxPower) out.push(t('Puissance d’au plus {n}.', { n: r.maxPower }));
  const durs = asArray(r.duration);
  if (durs && !durs.includes(e.duration)) out.push(t('Durée attendue : {list}.', { list: durs.map(durationName).join(t(' ou ')) }));
  if (r.minStability !== undefined && e.stability < r.minStability)
    out.push(t('Stabilité d’au moins {n}.', { n: r.minStability }));
  if (r.maxInk !== undefined && e.inkCost > r.maxInk) out.push(t('Au plus {n} d’encre.', { n: r.maxInk }));
  if (r.anchored !== undefined && e.anchored !== r.anchored)
    out.push(r.anchored ? t('L’effet doit être ancré.') : t('L’effet ne doit pas être ancré.'));
  if (r.triggered !== undefined && e.triggered !== r.triggered)
    out.push(r.triggered ? t('L’effet doit avoir un Seuil.') : t('Pas de Seuil.'));
  if (r.illusory !== undefined && e.illusory !== r.illusory)
    out.push(r.illusory ? t('L’effet doit être voilé (Voile).') : t('L’effet ne doit pas être une illusion.'));
  if (r.memorized !== undefined && e.memorized !== r.memorized)
    out.push(r.memorized ? t('L’effet doit porter la Mémoire.') : t('Pas de Mémoire.'));
  if (r.delayed !== undefined && e.delayed !== r.delayed)
    out.push(r.delayed ? t('L’effet doit être différé (Temps).') : t('L’effet ne doit pas être différé.'));
  if (r.self !== undefined && e.self !== r.self)
    out.push(r.self ? t('L’effet doit viser le lanceur (Miroir).') : t('L’effet ne doit pas viser le lanceur.'));
  return out;
}

export function meetsRequirement(e: SpellEffect, r: SpellRequirement): boolean {
  return unmetRequirements(e, r).length === 0;
}

/** Description lisible d’une exigence (commissions, défis). */
export function describeRequirement(r: SpellRequirement): string {
  const parts: string[] = [];
  const els = asArray(r.element);
  if (els) parts.push(els.map((x) => ELEMENTS[x].name).join(t(' ou ')));
  const forms = asArray(r.form);
  if (forms) parts.push(t('en {forms}', { forms: forms.map(formName).join(t(' ou ')) }));
  if (r.vector) parts.push(t('avec {vector}', { vector: vectorName(r.vector) }));
  if (r.minPower !== undefined) parts.push(t('puissance ≥ {n}', { n: r.minPower }));
  if (r.maxPower !== undefined) parts.push(t('puissance ≤ {n}', { n: r.maxPower }));
  const durs = asArray(r.duration);
  if (durs) parts.push(t('durée {list}', { list: durs.map(durationName).join(t(' ou ')) }));
  if (r.minStability !== undefined) parts.push(t('stabilité ≥ {n}', { n: r.minStability }));
  if (r.maxInk !== undefined) parts.push(t('encre ≤ {n}', { n: r.maxInk }));
  if (r.anchored) parts.push(t('ancré'));
  if (r.triggered) parts.push(t('à Seuil'));
  if (r.self) parts.push(t('sur soi'));
  if (r.illusory) parts.push(t('voilé'));
  if (r.memorized) parts.push(t('mémorisé'));
  if (r.delayed) parts.push(t('différé'));
  return parts.join(', ');
}

// Accesseurs : le libellé est traduit à la lecture (la langue est choisie après le chargement des modules).
export const FORM_NAMES: Record<FormId, string> = {
  get contact() { return t('Contact'); },
  get rayon() { return t('Rayon'); },
  get sphere() { return t('Sphère'); },
  get rempart() { return t('Rempart'); },
  get courant() { return t('Courant'); },
};
export const VECTOR_NAMES: Record<VectorId, string> = {
  get ascension() { return t('Ascension'); },
  get elan() { return t('Élan'); },
  get attraction() { return t('Attraction'); },
  get spirale() { return t('Spirale'); },
};
export const DURATION_NAMES: Record<DurationClass, string> = {
  get instant() { return t('instantanée'); },
  get bref() { return t('brève'); },
  get durable() { return t('durable'); },
  get permanent() { return t('permanente'); },
};
export const formName = (f: FormId) => FORM_NAMES[f];
export const vectorName = (v: VectorId) => VECTOR_NAMES[v];
export const durationName = (d: DurationClass) => DURATION_NAMES[d];

/** Résumé en une phrase de l’effet (affiché sous le sceau). */
export function describeEffect(e: SpellEffect): string {
  if (e.status === 'incomplet') return t('Sceau incomplet.');
  if (e.status === 'echec') return t('Le sceau ne tiendra pas : l’encre se rompra au lancer.');
  const el = e.elements.map((x) => ELEMENTS[x].name).join(' + ');
  const vec = e.vectors.length ? `, ${e.vectors.map(vectorName).join(t(' et '))}` : '';
  const target = e.self ? t(' sur toi-même') : '';
  const extra = [
    e.anchored ? t('ancré') : '',
    e.triggered ? t('à déclenchement') : '',
    e.illusory ? t('illusoire') : '',
    e.memorized ? t('mémorisé') : '',
    e.delayed ? t('différé') : '',
  ].filter(Boolean).join(', ');
  return t('{el} en {form}{vec}{target} — puissance {power}, durée {duration}{extra}.', {
    el,
    form: formName(e.form),
    vec,
    target,
    power: e.power,
    duration: durationName(e.duration),
    extra: extra ? `, ${extra}` : '',
  });
}
