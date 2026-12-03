/**
 * Corpus d'étalonnage du joueur (PROTOTYPE § 5.2) : ses tracés, sa progression dans le plan, et
 * les gabarits personnels qu'il a choisi d'utiliser. Tout reste sur l'appareil (clés
 * `krazyspell-v2/*`) ; l'export est manuel.
 */
import type { GlyphId } from '../core/glyphs';
import { toStrokes, type Sample } from '../core/evaluate';
import type { PersonalTemplate } from '../core/recognize';

const CORPUS_KEY = 'krazyspell-v2/corpus';
const PERSONAL_KEY = 'krazyspell-v2/personnel';

export interface Corpus {
  version: 1;
  /** Graine du plan (un plan par appareil, stable). */
  seed: number;
  /** Grille du plan (les contours et flèches y sont placés). */
  n: number;
  /** Position dans le plan. */
  next: number;
  samples: (Sample & { at: string; ms: number })[];
}

interface StoredPersonal {
  templates: { id: GlyphId; strokes: number[][] }[];
  d95: Partial<Record<GlyphId, number>>;
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadCorpus(n: number): Corpus {
  const c = read<Corpus>(CORPUS_KEY);
  if (c && c.version === 1 && Array.isArray(c.samples)) return c;
  return { version: 1, seed: (Date.now() % 100000) + 1, n, next: 0, samples: [] };
}

export function saveCorpus(c: Corpus): boolean {
  return write(CORPUS_KEY, c);
}

export function resetCorpus(): void {
  write(CORPUS_KEY, null);
}

/** Import d'un export précédent ; renvoie le corpus ou null si le fichier n'en est pas un. */
export function parseCorpus(text: string): Corpus | null {
  try {
    const c = JSON.parse(text) as Corpus;
    if (c && c.version === 1 && Array.isArray(c.samples) && typeof c.seed === 'number') return c;
  } catch {
    /* pas du JSON */
  }
  return null;
}

let personalCache: { templates: PersonalTemplate[]; d95: Partial<Record<GlyphId, number>> } | null | undefined;

/** Gabarits personnels actifs, ou null s'il n'y en a pas. */
export function personalData(): { templates: PersonalTemplate[]; d95: Partial<Record<GlyphId, number>> } | null {
  if (personalCache !== undefined) return personalCache;
  const p = read<StoredPersonal>(PERSONAL_KEY);
  personalCache = p && Array.isArray(p.templates) ? { templates: p.templates.map((t) => ({ id: t.id, strokes: toStrokes(t.strokes) })), d95: p.d95 ?? {} } : null;
  return personalCache;
}

export function savePersonal(p: { templates: PersonalTemplate[]; d95: Partial<Record<GlyphId, number>> } | null): void {
  write(
    PERSONAL_KEY,
    p && {
      templates: p.templates.map((t) => ({ id: t.id, strokes: t.strokes.map((s) => s.flatMap((q) => [Math.round(q.x), Math.round(q.y)])) })),
      d95: p.d95,
    },
  );
  personalCache = undefined;
}
