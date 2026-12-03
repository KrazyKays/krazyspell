/**
 * Reconnaissance des glyphes (PROTOTYPE § 3.4, INTERACTION § 2) : $Q écrit à la main.
 *
 * Le groupe de traits est rééchantillonné en un nuage de 32 points, centré et mis à l'échelle
 * uniformément ; l'ordre et le sens des traits sont donc indifférents. On cherche ensuite la
 * rotation qui rapproche le plus le nuage de chaque gabarit (24 angles, puis affinage par pas
 * de 2,5° lus dans une table de constantes), et on compare les distances.
 *
 * Avant d'apparier, un filtre structurel écarte les gabarits trop différents (nombre de traits,
 * nombre de croisements). Après, le score `s = 1 − 0,45 · d / (1,5 · d95(classe))` rend les distances
 * comparables d'une classe à l'autre ; un glyphe est lu si s₁ ≥ 0,55 et si la marge sur la
 * deuxième classe est d'au moins 0,12 ; sinon il est ambigu, ou non lu (INTERACTION § 3.5).
 *
 * Rien de ce que rend ce module ne nomme un glyphe ni un effet (BRIEF R1, R3).
 */
import { boxDiag, boxOf, crossings, length, simplify, type P } from './geometry';
import { GLYPHS, type GlyphId } from './glyphs';
import { ANGLE_STEPS, COS, SIN } from './trig';

export const N_POINTS = 32;
export const S_ACCEPT = 0.55;
/** Le deuxième candidat doit être au moins 1,2 fois plus loin que le premier, sinon c'est ambigu. */
export const AMBIGUITY_RATIO = 1.2;
/** Pas de la recherche grossière de rotation, en pas de table (6 × 2,5° = 15°). */
const COARSE = 6;
/** Affinage autour des deux meilleurs angles grossiers : ±3 pas de 2,5°. */
const FINE = 3;
const STARTS = Math.floor(Math.sqrt(N_POINTS));

/**
 * d95 de départ par classe : le maximum du 95ᵉ centile des distances de tracés synthétiques bruités
 * et du 80ᵉ centile des distances de la main du porteur (premier corpus, PROTOTYPE § 6.1). Les
 * tracés d'étalonnage du joueur le remplacent (écran #/calibration).
 */
export const DEFAULT_D95: Readonly<Record<GlyphId, number>> = {
  g01: 1.39,
  g02: 0.68,
  g03: 0.82,
  g04: 0.48,
  g05: 0.79,
  g06: 2,
  g07: 0.58,
  g08: 0.76,
  g09: 0.55,
  g10: 0.75,
  g11: 1.45,
  g12: 0.64,
  g13: 1.28,
  g14: 1.31,
};

export interface Cloud {
  xs: Float64Array;
  ys: Float64Array;
}

export interface Normalized {
  cloud: Cloud;
  cx: number;
  cy: number;
  scale: number;
}

export interface Features {
  strokes: number;
  crossings: number;
  /** Angles vifs (virage de plus de 50°) sur le tracé simplifié. */
  corners: number;
  /** Demi-tours (le trait repart sur lui-même) : la marque d'une rature. */
  hairpins: number;
  /** Longueur d'encre rapportée à la diagonale de la boîte (un gribouillis l'a très haute). */
  ratio: number;
}

export interface Template {
  id: GlyphId;
  /** Indice du gabarit dans sa classe (0 ou 1 pour la spirale : le sens). */
  variant: number;
  strokes: P[][];
  norm: Normalized;
  features: Features;
  personal: boolean;
  source?: number;
}

export interface ClassScore {
  id: GlyphId;
  d: number;
  s: number;
  template: Template;
  /** Rotation appliquée au tracé pour l'amener sur le gabarit, en pas de 2,5°. */
  angle: number;
}

export type RecognitionStatus = 'lu' | 'ambigu' | 'non-lu';

export interface Recognition {
  status: RecognitionStatus;
  /** Meilleure classe d'abord ; vide si le filtre structurel n'a rien laissé. */
  ranked: ClassScore[];
  norm: Normalized;
  features: Features;
}

export interface PersonalTemplate {
  id: GlyphId;
  strokes: P[][];
  /** Tracé d'origine dans le corpus (sert à l'écarter en validation croisée). */
  source?: number;
}

export interface RecognizerOptions {
  personal?: readonly PersonalTemplate[];
  d95?: Partial<Record<GlyphId, number>>;
}

// ───────── Nuage de points ─────────

/** Rééchantillonne l'ensemble des traits en `n` points répartis selon la longueur. */
export function resample(strokes: readonly (readonly P[])[], n = N_POINTS): P[] {
  let total = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) total += d(s[i - 1], s[i]);
  const first = strokes.find((s) => s.length)?.[0];
  if (!first) return [];
  if (total === 0) return Array.from({ length: n }, () => ({ x: first.x, y: first.y }));
  const step = total / (n - 1);
  const out: P[] = [{ x: first.x, y: first.y }];
  let acc = 0;
  for (const s of strokes) {
    if (!s.length) continue;
    let prev = s[0];
    for (let i = 1; i < s.length; i++) {
      const cur = s[i];
      let seg = d(prev, cur);
      while (seg > 0 && acc + seg >= step && out.length < n) {
        const t = (step - acc) / seg;
        const q = { x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) };
        out.push(q);
        prev = q;
        seg = d(prev, cur);
        acc = 0;
      }
      acc += seg;
      prev = cur;
    }
  }
  const last = strokes[strokes.length - 1][strokes[strokes.length - 1].length - 1];
  while (out.length < n) out.push({ x: last.x, y: last.y });
  return out;
}

function d(a: P, b: P): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Nuage normalisé : centré sur le centroïde, mis à l'échelle par le rayon quadratique moyen.
 * Contrairement à la boîte englobante, ce rayon ne change pas quand on tourne la forme : une
 * croix penchée a la même taille qu'une croix droite.
 */
export function normalize(strokes: readonly (readonly P[])[]): Normalized {
  const pts = resample(strokes);
  let cx = 0;
  let cy = 0;
  for (const p of pts) {
    cx += p.x;
    cy += p.y;
  }
  cx /= pts.length;
  cy /= pts.length;
  let r2 = 0;
  for (const p of pts) r2 += (p.x - cx) ** 2 + (p.y - cy) ** 2;
  const scale = Math.sqrt(r2 / pts.length) || 1;
  const xs = new Float64Array(pts.length);
  const ys = new Float64Array(pts.length);
  pts.forEach((p, i) => {
    xs[i] = (p.x - cx) / scale;
    ys[i] = (p.y - cy) / scale;
  });
  return { cloud: { xs, ys }, cx, cy, scale };
}

export function rotate(c: Cloud, k: number): Cloud {
  const i = ((k % ANGLE_STEPS) + ANGLE_STEPS) % ANGLE_STEPS;
  const co = COS[i];
  const si = SIN[i];
  const xs = new Float64Array(c.xs.length);
  const ys = new Float64Array(c.xs.length);
  for (let j = 0; j < c.xs.length; j++) {
    xs[j] = c.xs[j] * co - c.ys[j] * si;
    ys[j] = c.xs[j] * si + c.ys[j] * co;
  }
  return { xs, ys };
}

/** Appariement glouton pondéré de $P/$Q, depuis le point `start` de A. Abandon précoce. */
function cloudDistance(a: Cloud, b: Cloud, start: number, minSoFar: number): number {
  const n = a.xs.length;
  const used = new Uint8Array(n);
  let sum = 0;
  let i = start;
  let weight = n;
  do {
    let best = Infinity;
    let idx = 0;
    const ax = a.xs[i];
    const ay = a.ys[i];
    for (let j = 0; j < n; j++) {
      if (used[j]) continue;
      const dx = ax - b.xs[j];
      const dy = ay - b.ys[j];
      const dd = dx * dx + dy * dy;
      if (dd < best) {
        best = dd;
        idx = j;
      }
    }
    used[idx] = 1;
    sum += (weight / n) * best;
    if (sum >= minSoFar) return sum;
    weight--;
    i = (i + 1) % n;
  } while (i !== start);
  return sum;
}

function coarseMatch(a: Cloud, b: Cloud, minSoFar: number): number {
  return Math.min(cloudDistance(a, b, 0, minSoFar), cloudDistance(b, a, 0, minSoFar));
}

function fullMatch(a: Cloud, b: Cloud, minSoFar: number): number {
  let min = minSoFar;
  for (let i = 0; i < N_POINTS; i += STARTS) {
    min = Math.min(min, cloudDistance(a, b, i, min), cloudDistance(b, a, i, min));
  }
  return min;
}

// ───────── Caractéristiques ─────────

const COS_CORNER = 0.64; // virage de plus de 50°
const COS_HAIRPIN = -0.95; // demi-tour : le trait repart sur lui-même (moins de 18° d'ouverture)

export function features(strokes: readonly (readonly P[])[]): Features {
  const diag = boxDiag(boxOf(strokes)) || 1;
  const simple = strokes.map((s) => simplify(s, 0.04 * diag));
  let corners = 0;
  let hairpins = 0;
  let ink = 0;
  for (const s of strokes) ink += length(s);
  for (const s of simple)
    for (let i = 1; i + 1 < s.length; i++) {
      const ax = s[i].x - s[i - 1].x;
      const ay = s[i].y - s[i - 1].y;
      const bx = s[i + 1].x - s[i].x;
      const by = s[i + 1].y - s[i].y;
      const na = Math.sqrt(ax * ax + ay * ay) * Math.sqrt(bx * bx + by * by);
      const c = na > 0 ? (ax * bx + ay * by) / na : 1;
      if (c < COS_CORNER) corners++;
      if (c < COS_HAIRPIN) hairpins++;
    }
  return { strokes: strokes.length, crossings: crossings(simple), corners, hairpins, ratio: ink / diag };
}

/**
 * Filtre structurel et pénalité (INTERACTION § 2.1) : un écart trop grand écarte le gabarit
 * (renvoie 0) ; un écart modéré allonge la distance (facteur > 1).
 */
export function structuralFactor(a: Features, t: Features): number {
  const ds = Math.abs(a.strokes - t.strokes);
  const dx = Math.abs(a.crossings - t.crossings);
  if (ds > 1 || dx > 2) return 0;
  // Rature : au moins deux demi-tours, et plus de la moitié des virages en sont. Aucun glyphe
  // n'en a ; un zigzag de feu, même haut et serré, garde des pointes ouvertes (≥ 20°).
  if (a.hairpins >= 2 && 3 * a.hairpins >= a.corners && a.hairpins > 2 * t.hairpins) return 0;
  let f = 1 + 0.25 * (ds + Math.max(0, dx - 1));
  const r = a.ratio / t.ratio;
  if (r > 1.35) f *= 1 + (r - 1.35);
  return f;
}

// ───────── Gabarits ─────────

function toStrokes(flat: readonly number[][]): P[][] {
  return flat.map((s) => {
    const out: P[] = [];
    for (let i = 0; i + 1 < s.length; i += 2) out.push({ x: s[i], y: s[i + 1] });
    return out;
  });
}

function makeTemplate(id: GlyphId, variant: number, strokes: P[][], personal: boolean): Template {
  const f = features(strokes);
  const expected = personal ? undefined : GLYPHS.find((g) => g.id === id)?.croisements;
  if (expected !== undefined) f.crossings = expected;
  return { id, variant, strokes, norm: normalize(strokes), features: f, personal };
}

export const REFERENCE_TEMPLATES: readonly Template[] = GLYPHS.flatMap((g) =>
  g.templates.map((t, v) => makeTemplate(g.id, v, toStrokes(t), false)),
);

/** Tracé propre de référence d'un glyphe (variante 0, ou 1 pour la spirale dans l'autre sens). */
export function referenceStrokes(id: GlyphId, variant = 0): P[][] {
  const t = REFERENCE_TEMPLATES.find((r) => r.id === id && r.variant === variant) ?? REFERENCE_TEMPLATES.find((r) => r.id === id)!;
  return t.strokes;
}

// ───────── Reconnaisseur ─────────

export class Recognizer {
  readonly templates: Template[];
  readonly d95: Record<GlyphId, number>;

  constructor(opts: RecognizerOptions = {}) {
    this.templates = [...REFERENCE_TEMPLATES];
    for (const p of opts.personal ?? []) {
      // Le sens d'une spirale personnelle se déduit de la référence dont elle est la plus proche.
      const variant = p.id === 'g09' ? bestVariant(p.strokes) : 0;
      this.templates.push({ ...makeTemplate(p.id, variant, p.strokes, true), source: p.source });
    }
    this.d95 = { ...DEFAULT_D95, ...(opts.d95 ?? {}) } as Record<GlyphId, number>;
  }

  /** `skipSource` écarte le gabarit personnel tiré de ce tracé du corpus (validation croisée). */
  recognize(strokes: readonly (readonly P[])[], skipSource?: number): Recognition {
    const norm = normalize(strokes);
    const feats = features(strokes);
    const rotated: (Cloud | undefined)[] = new Array(ANGLE_STEPS);
    const at = (k: number) => {
      const i = ((k % ANGLE_STEPS) + ANGLE_STEPS) % ANGLE_STEPS;
      return (rotated[i] ??= rotate(norm.cloud, i));
    };
    const best = new Map<GlyphId, ClassScore>();
    for (const t of this.templates) {
      if (skipSource !== undefined && t.source === skipSource) continue;
      const f = structuralFactor(feats, t.features);
      if (!f) continue;
      const prevD = best.get(t.id)?.d ?? Infinity;
      const r = matchTemplate(at, t, prevD / f);
      if (!r) continue;
      r.d *= f;
      const s = score(r.d, this.d95[t.id]);
      const prev = best.get(t.id);
      if (!prev || r.d < prev.d) best.set(t.id, { id: t.id, d: r.d, s, template: t, angle: r.angle });
    }
    // Classement par distance brute : le plus proche gabarit d'abord (le seuil par classe ne sert
    // qu'au rejet ; classer par score attirait les tracés vers les classes aux seuils larges).
    const byD = (a: ClassScore, b: ClassScore) => a.d - b.d || (a.id < b.id ? -1 : 1);
    const all = [...best.values()];
    // Les candidats sous leur seuil de rejet d'abord : une forme plus proche mais hors de son
    // propre seuil ne doit pas masquer la bonne.
    const ranked = [...all.filter((c) => c.s >= S_ACCEPT).sort(byD), ...all.filter((c) => c.s < S_ACCEPT).sort(byD)];
    return { status: decide(ranked), ranked, norm, features: feats };
  }
}

function matchTemplate(at: (k: number) => Cloud, t: Template, minSoFar: number): { d: number; angle: number } | null {
  // Grossier : 24 angles, on garde les deux meilleurs.
  let a1 = 0;
  let d1 = Infinity;
  let a2 = 0;
  let d2 = Infinity;
  for (let k = 0; k < ANGLE_STEPS; k += COARSE) {
    const dd = coarseMatch(at(k), t.norm.cloud, d2);
    if (dd < d1) {
      a2 = a1;
      d2 = d1;
      a1 = k;
      d1 = dd;
    } else if (dd < d2) {
      a2 = k;
      d2 = dd;
    }
  }
  // Fin : ±7,5° autour de chacun, appariement complet.
  let bestD = minSoFar;
  let bestA = -1;
  for (const c of d2 < Infinity ? [a1, a2] : [a1]) {
    for (let k = c - FINE; k <= c + FINE; k++) {
      const dd = fullMatch(at(k), t.norm.cloud, bestD);
      if (dd < bestD) {
        bestD = dd;
        bestA = ((k % ANGLE_STEPS) + ANGLE_STEPS) % ANGLE_STEPS;
      }
    }
  }
  return bestA < 0 ? null : { d: bestD, angle: bestA };
}

/** Un tracé est rejeté au-delà de 1,5 × d95 de sa classe : le d95 lui-même reste bien lu. */
export const REJECT_AT_D95 = 1.5;

/**
 * Score comparable d'une classe à l'autre (INTERACTION § 3.5) : 1 pour un tracé identique au
 * gabarit, S_ACCEPT à REJECT_AT_D95 × d95.
 */
export function score(d: number, d95: number): number {
  return 1 - ((1 - S_ACCEPT) * d) / (REJECT_AT_D95 * d95);
}

/**
 * Lu si le plus proche est sous son seuil de rejet et nettement plus proche que le deuxième
 * (rapport des distances ≥ AMBIGUITY_RATIO) ; ambigu s'ils sont presque à égalité ; sinon non lu.
 */
function decide(ranked: readonly ClassScore[]): RecognitionStatus {
  if (!ranked.length || ranked[0].s < S_ACCEPT) return 'non-lu';
  if (ranked.length > 1 && ranked[1].s >= S_ACCEPT && ranked[1].d < AMBIGUITY_RATIO * ranked[0].d) return 'ambigu';
  return 'lu';
}

function bestVariant(strokes: readonly (readonly P[])[]): number {
  const r = new Recognizer().recognize(strokes);
  const spiral = r.ranked.find((c) => c.id === 'g09');
  return spiral ? spiral.template.variant : 0;
}

/**
 * Forme propre (R3) : le gabarit posé à la position, à la taille et à l'orientation mesurées.
 * Les coordonnées rendues sont dans le repère du tracé (unités de feuille).
 */
export function cleanShape(rec: Recognition, score: ClassScore = rec.ranked[0]): P[][] {
  const t = score.template;
  // Pour une forme personnelle, on dessine la référence de la classe : le propre est le même pour tous.
  const ref = t.personal ? REFERENCE_TEMPLATES.find((r) => r.id === t.id && r.variant === t.variant)! : t;
  const angle = t.personal ? alignAngle(ref, rec) : score.angle;
  const co = COS[angle];
  const si = SIN[angle];
  const { cx, cy, scale } = rec.norm;
  return ref.strokes.map((s) =>
    s.map((p) => {
      const x = (p.x - ref.norm.cx) / ref.norm.scale;
      const y = (p.y - ref.norm.cy) / ref.norm.scale;
      // Rotation inverse de celle appliquée au tracé.
      return { x: cx + scale * (x * co + y * si), y: cy + scale * (-x * si + y * co) };
    }),
  );
}

function alignAngle(ref: Template, rec: Recognition): number {
  const r = matchTemplate((k) => rotate(rec.norm.cloud, k), ref, Infinity);
  return r ? r.angle : 0;
}

/**
 * Indice géométrique du sens d'une spirale, indépendant du sens du geste (INTERACTION § 2.4) :
 * signe de la somme des virages × signe de (r_fin − r_début). Renvoie +1, −1 ou 0.
 */
export function spiralIndex(strokes: readonly (readonly P[])[]): number {
  const pts = resample(strokes, 64);
  let cx = 0;
  let cy = 0;
  for (const p of pts) {
    cx += p.x;
    cy += p.y;
  }
  cx /= pts.length;
  cy /= pts.length;
  let turn = 0;
  for (let i = 2; i < pts.length; i++) {
    const ax = pts[i - 1].x - pts[i - 2].x;
    const ay = pts[i - 1].y - pts[i - 2].y;
    const bx = pts[i].x - pts[i - 1].x;
    const by = pts[i].y - pts[i - 1].y;
    turn += ax * by - ay * bx;
  }
  const r0 = (pts[0].x - cx) ** 2 + (pts[0].y - cy) ** 2;
  const r1 = (pts[pts.length - 1].x - cx) ** 2 + (pts[pts.length - 1].y - cy) ** 2;
  return Math.sign(turn) * Math.sign(r1 - r0);
}
