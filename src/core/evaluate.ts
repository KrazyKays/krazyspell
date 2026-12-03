/**
 * Évaluation de la reconnaissance sur un corpus de tracés (PROTOTYPE § 5.2, critères de P1).
 *
 * Pur : prend les tracés d'étalonnage et rend les chiffres qui décident de la suite — top-1 par
 * glyphe, matrice de confusion, paires à risque, sens de la spirale, flèches, gribouillis,
 * contours calés — avec les gabarits de référence seuls, puis avec les gabarits personnels
 * (validation croisée « un tracé contre tous les autres »). Calcule aussi les gabarits
 * personnels et les seuils d95 à retenir.
 */
import { arrowShape, quantizeDir } from './arrow';
import type { P } from './geometry';
import { GLYPHS, type GlyphId } from './glyphs';
import { Q, countCells } from './grid';
import { Recognizer, type PersonalTemplate } from './recognize';
import { readSheet, type Stroke } from './sheet';

export type GlyphMode = 'modele' | 'petit' | 'tourne' | 'memoire';

export type Prompt =
  | { kind: 'glyphe'; id: GlyphId; variant: number; mode: GlyphMode; /** Rotation imposée du modèle, en degrés (mode « tourne »). */ angle: number }
  | { kind: 'contour'; n: number; cells: number[] }
  | { kind: 'fleche'; n: number; cell: number; dir: number }
  | { kind: 'gribouillis' };

export interface Sample {
  prompt: Prompt;
  /** Traits en coordonnées entières de feuille, à plat : [x0, y0, x1, y1, …]. */
  strokes: number[][];
  pointer: string;
}

export const toStrokes = (flat: readonly number[][]): P[][] =>
  flat.map((s) => {
    const out: P[] = [];
    for (let i = 0; i + 1 < s.length; i += 2) out.push({ x: s[i], y: s[i + 1] });
    return out;
  });

export const toFlat = (strokes: readonly (readonly P[])[]): number[][] => strokes.map((s) => s.flatMap((p) => [p.x, p.y]));

export interface GlyphStats {
  id: GlyphId;
  total: number;
  reference: number;
  personal: number;
}

export interface Report {
  glyphs: GlyphStats[];
  /** Taux de reconnaissance (top-1) sur tous les glyphes. */
  top1Reference: number | null;
  top1Personal: number | null;
  /** Confusions (référence seule) : de → vers → nombre. */
  confusion: Record<string, Record<string, number>>;
  /** Paires dont le taux de confusion croisé atteint 3 %. */
  riskyPairs: { a: GlyphId; b: GlyphId; rate: number }[];
  /** Sens de la spirale mal lu, parmi les spirales reconnues. */
  chirality: { total: number; wrong: number };
  arrows: { total: number; read: number; rightDir: number };
  scribbles: { total: number; accepted: number };
  contours: { total: number; exact: number; cellErrors: number; cells: number };
}

const rate = (k: number, n: number) => (n ? k / n : null);

interface Scored {
  index: number;
  id: GlyphId;
  d: number;
  /** Le tracé est reconnu comme sa forme par la référence (garde-fou des gabarits personnels). */
  topOk: boolean;
  usable: boolean;
  strokes: P[][];
}

function scoreSamples(samples: readonly Sample[], base: Recognizer): Scored[] {
  const out: Scored[] = [];
  samples.forEach((s, index) => {
    if (s.prompt.kind !== 'glyphe') return;
    const strokes = toStrokes(s.strokes);
    const r = base.recognize(strokes);
    const mine = r.ranked.find((c) => c.id === (s.prompt as { id: GlyphId }).id);
    out.push({
      index,
      id: s.prompt.id,
      d: mine ? mine.d : Infinity,
      topOk: !!mine && r.ranked[0].id === s.prompt.id,
      usable: s.prompt.mode !== 'petit',
      strokes,
    });
  });
  return out;
}

function personalFrom(scored: readonly Scored[], base: Recognizer): { templates: PersonalTemplate[]; d95: Partial<Record<GlyphId, number>> } {
  const templates: PersonalTemplate[] = [];
  const d95: Partial<Record<GlyphId, number>> = {};
  for (const g of GLYPHS) {
    // Garde-fou (INTERACTION § 3.7) : un tracé plus proche d'une autre forme n'en devient pas le modèle.
    const own = scored.filter((x) => x.id === g.id && x.usable && x.topOk).sort((a, b) => a.d - b.d);
    if (!own.length) continue;
    const picks = new Set([0.25, 0.5, 0.75].map((q) => Math.min(own.length - 1, Math.floor(q * own.length))));
    for (const i of picks) templates.push({ id: g.id, strokes: own[i].strokes, source: own[i].index });
    if (own.length >= 4) {
      const d = own.map((x) => x.d);
      // Le seuil personnel ne descend jamais sous la moitié du seuil de référence.
      d95[g.id] = Math.max(base.d95[g.id] * 0.5, d[Math.min(d.length - 1, Math.ceil(0.95 * d.length) - 1)] * 1.2);
    }
  }
  return { templates, d95 };
}

/** Gabarits personnels : jusqu'à 3 par classe, choisis aux quartiles de la distance à la référence ; seuils d95. */
export function choosePersonal(samples: readonly Sample[], base = new Recognizer()): { templates: PersonalTemplate[]; d95: Partial<Record<GlyphId, number>> } {
  return personalFrom(scoreSamples(samples, base), base);
}

export function evaluate(samples: readonly Sample[]): Report {
  const ref = new Recognizer();
  const glyphSamples = samples.filter((s) => s.prompt.kind === 'glyphe');
  const stats = new Map<GlyphId, GlyphStats>(GLYPHS.map((g) => [g.id, { id: g.id, total: 0, reference: 0, personal: 0 }]));
  const confusion: Record<string, Record<string, number>> = {};
  const chirality = { total: 0, wrong: 0 };
  let okRef = 0;
  let okPers = 0;
  const scored = scoreSamples(samples, ref);
  const chosen = personalFrom(scored, ref);
  const pers = new Recognizer({ personal: chosen.templates, d95: chosen.d95 });
  for (const x of scored) {
    const s = samples[x.index];
    if (s.prompt.kind !== 'glyphe') continue;
    const want = x.id;
    const st = stats.get(want)!;
    st.total++;
    const r = ref.recognize(x.strokes);
    const got = r.status === 'non-lu' ? 'aucun' : r.ranked[0].id;
    if (got === want) {
      st.reference++;
      okRef++;
    } else (confusion[want] ??= {})[got] = (confusion[want][got] ?? 0) + 1;
    if (want === 'g09' && got === 'g09') {
      chirality.total++;
      if (r.ranked[0].template.variant !== s.prompt.variant) chirality.wrong++;
    }
    // Validation croisée : le tracé n'est jamais comparé au modèle personnel tiré de lui-même.
    const rp = pers.recognize(x.strokes, x.index);
    if (rp.status !== 'non-lu' && rp.ranked[0].id === want) {
      st.personal++;
      okPers++;
    }
  }

  const riskyPairs: Report['riskyPairs'] = [];
  for (let i = 0; i < GLYPHS.length; i++)
    for (let j = i + 1; j < GLYPHS.length; j++) {
      const a = GLYPHS[i].id;
      const b = GLYPHS[j].id;
      const n = stats.get(a)!.total + stats.get(b)!.total;
      const k = (confusion[a]?.[b] ?? 0) + (confusion[b]?.[a] ?? 0);
      if (n && k / n >= 0.03) riskyPairs.push({ a, b, rate: k / n });
    }

  const arrows = { total: 0, read: 0, rightDir: 0 };
  const scribbles = { total: 0, accepted: 0 };
  const contours = { total: 0, exact: 0, cellErrors: 0, cells: 0 };
  for (const s of samples) {
    const strokes = toStrokes(s.strokes);
    if (s.prompt.kind === 'fleche') {
      arrows.total++;
      const shape = arrowShape(strokes);
      if (shape) {
        arrows.read++;
        if (quantizeDir(shape.tip.x - shape.tail.x, shape.tip.y - shape.tail.y) === s.prompt.dir) arrows.rightDir++;
      }
    } else if (s.prompt.kind === 'gribouillis') {
      scribbles.total++;
      if (arrowShape(strokes) || ref.recognize(strokes).status === 'lu') scribbles.accepted++;
    } else if (s.prompt.kind === 'contour') {
      contours.total++;
      const n = s.prompt.n;
      const target = new Set(s.prompt.cells);
      const sheet = readSheet(
        strokes.map((pts, id): Stroke => ({ id, pts, pointer: 'touch', loupe: false })),
        n,
      );
      const c = sheet.elements.find((e) => e.kind === 'contour');
      let err = target.size;
      if (c && c.kind === 'contour') {
        err = 0;
        for (let k = 0; k < n * n; k++) if (!!c.cells[k] !== target.has(k)) err++;
        if (countCells(c.cells) === target.size && err === 0) contours.exact++;
      }
      contours.cellErrors += err;
      contours.cells += target.size;
    }
  }

  return {
    glyphs: [...stats.values()],
    top1Reference: rate(okRef, glyphSamples.length),
    top1Personal: rate(okPers, glyphSamples.length),
    confusion,
    riskyPairs,
    chirality,
    arrows,
    scribbles,
    contours,
  };
}

/** Plan d'étalonnage : 15 formes (14 glyphes, la spirale dans ses deux sens) × 5 (2 avec modèle, 1 petit, 1 tourné, 1 de mémoire), 10 contours, 10 flèches, 10 gribouillis. */
export function calibrationPlan(n: number, seed = 1): Prompt[] {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const prompts: Prompt[] = [];
  for (const g of GLYPHS)
    // Les variantes ne se demandent que pour une forme chirale (les deux sens de la spirale) ;
    // ailleurs, ce ne sont que des proportions de référence.
    for (let v = 0; v < (g.rotation === 'chirale' ? g.templates.length : 1); v++)
      for (const mode of ['modele', 'modele', 'petit', 'tourne', 'memoire'] as GlyphMode[])
        prompts.push({ kind: 'glyphe', id: g.id, variant: v, mode, angle: mode === 'tourne' ? 20 + Math.floor(rnd() * 141) : 0 });
  for (let i = 0; i < 10; i++) {
    const w = 1 + Math.floor(rnd() * 3);
    const h = 1 + Math.floor(rnd() * 3);
    const x0 = Math.floor(rnd() * (n - w + 1));
    const y0 = Math.floor(rnd() * (n - h + 1));
    const cells: number[] = [];
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) cells.push(x + y * n);
    prompts.push({ kind: 'contour', n, cells });
  }
  for (let i = 0; i < 10; i++) {
    const cell = 2 + Math.floor(rnd() * (n - 4)) + (2 + Math.floor(rnd() * (n - 4))) * n;
    prompts.push({ kind: 'fleche', n, cell, dir: i % 8 });
  }
  for (let i = 0; i < 10; i++) prompts.push({ kind: 'gribouillis' });
  // Mélange reproductible : on n'enchaîne pas cinq fois la même forme.
  for (let i = prompts.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [prompts[i], prompts[j]] = [prompts[j], prompts[i]];
  }
  return prompts;
}

/** Taille d'un glyphe « petit » dans le plan d'étalonnage : une case. */
export const SMALL_GLYPH = Q;
