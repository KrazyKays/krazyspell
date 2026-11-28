/**
 * Évaluation du tracé d’un glyphe (leçons).
 *
 * On compare deux nuages de points dans le repère 0–100 du glyphe :
 *  - couverture : part des points du modèle approchés par le tracé du joueur ;
 *  - précision  : part des points du joueur proches du modèle.
 * Le score est la moyenne harmonique des deux : il faut à la fois tout tracer
 * et ne pas gribouiller à côté.
 */
export interface Pt {
  x: number;
  y: number;
}

export const TRACE_TOLERANCE = 9;
export const TRACE_PASS = 0.72;
/** Seuils minimaux séparés : un score moyen ne doit pas masquer un trait manquant. */
export const MIN_COVERAGE = 0.85;
export const MIN_PRECISION = 0.6;
/**
 * Longueur maximale du tracé du joueur, rapportée à celle du modèle.
 * Sans cette borne, un gribouillis qui couvre toute la feuille atteint à la fois
 * la couverture et la précision minimales (les glyphes occupent une grande partie
 * du carré 0–100) : constaté en jeu par le siège QA (docs/QA.md).
 */
export const MAX_INK_RATIO = 2.5;

function nearest(p: Pt, pts: Pt[]): number {
  let best = Infinity;
  for (const q of pts) {
    const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/** Rééchantillonne une polyligne en points espacés d’environ `step`. */
export function resample(stroke: Pt[], step = 2): Pt[] {
  if (stroke.length < 2) return [...stroke];
  const out: Pt[] = [stroke[0]];
  let acc = 0;
  for (let i = 1; i < stroke.length; i++) {
    let prev = stroke[i - 1];
    const cur = stroke[i];
    let seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    while (acc + seg >= step) {
      const t = (step - acc) / seg;
      const np = { x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t };
      out.push(np);
      prev = np;
      seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
      acc = 0;
    }
    acc += seg;
  }
  return out;
}

export interface TraceScore {
  coverage: number;
  precision: number;
  /** Longueur du tracé du joueur / longueur du modèle (≈ 1 pour un tracé fidèle). */
  inkRatio: number;
  score: number;
  passed: boolean;
}

export function scoreTrace(model: Pt[], strokes: Pt[][], tolerance = TRACE_TOLERANCE): TraceScore {
  const user = strokes.flatMap((s) => resample(s));
  if (!user.length || !model.length) return { coverage: 0, precision: 0, inkRatio: 0, score: 0, passed: false };
  const coverage = model.filter((p) => nearest(p, user) <= tolerance).length / model.length;
  const precision = user.filter((p) => nearest(p, model) <= tolerance * 1.4).length / user.length;
  const score = coverage + precision === 0 ? 0 : (2 * coverage * precision) / (coverage + precision);
  const inkRatio = user.length / model.length;
  return {
    coverage,
    precision,
    inkRatio,
    score,
    passed: score >= TRACE_PASS && coverage >= MIN_COVERAGE && precision >= MIN_PRECISION && inkRatio <= MAX_INK_RATIO,
  };
}
