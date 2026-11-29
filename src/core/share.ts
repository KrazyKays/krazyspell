/**
 * Codes de partage (jalon 0.4) : sceaux (« ex-libris ») et énigmes créées par le joueur.
 *
 * Format : PRÉFIXE-<base64url(JSON)>-<somme de contrôle>. La somme détecte les
 * fautes de copie ; le décodage valide chaque identifiant contre les données du jeu.
 */
import type { EntityDef, PuzzleDef, PuzzleGoal, SealDraft, Zone } from './types';
import { hashString } from './rng';
import { circleById, glyphById, inkById } from '../data/glyphs';
import { archetypeById } from '../data/archetypes';
import { t } from '../i18n';

const toB64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const check = (s: string) => hashString(s).toString(36).slice(0, 4).toUpperCase().padStart(4, '0');

function pack(prefix: string, data: unknown): string {
  const body = toB64(JSON.stringify(data));
  return `${prefix}-${body}-${check(body)}`;
}
function unpack(prefix: string, code: string): unknown {
  const clean = code.trim().replace(/\s+/g, '');
  const m = clean.match(new RegExp(`^${prefix}-([A-Za-z0-9_-]+)-([A-Z0-9]{4})$`));
  if (!m) throw new Error(prefix === 'SCEAU' ? t('Ce n’est pas un code de sceau.') : t('Ce n’est pas un code d’énigme.'));
  if (check(m[1]) !== m[2]) throw new Error(t('Le code semble abîmé (somme de contrôle incorrecte).'));
  try {
    return JSON.parse(fromB64(m[1]));
  } catch {
    throw new Error(t('Le code est illisible.'));
  }
}

// ─────────── Sceaux ───────────
export interface SharedSeal {
  name: string;
  draft: SealDraft;
  author?: string;
}

export function encodeSeal(s: SharedSeal): string {
  return pack('SCEAU', { v: 1, n: s.name, a: s.author ?? '', c: s.draft.circle, k: s.draft.core, r: s.draft.ring, i: s.draft.ink });
}

export function decodeSeal(code: string): SharedSeal {
  const d = unpack('SCEAU', code) as Record<string, unknown>;
  const circle = circleById.get(String(d.c));
  if (d.v !== 1 || !circle) throw new Error(t('Cercle inconnu.'));
  const validEntry = (e: unknown) => e === null || (typeof e === 'string' && e.split('+').every((g) => glyphById.has(g)));
  if (!(d.k === null || (typeof d.k === 'string' && glyphById.get(d.k)?.family === 'coeur'))) throw new Error(t('Cœur inconnu.'));
  if (!Array.isArray(d.r) || d.r.length !== circle.slots || !d.r.every(validEntry)) throw new Error(t('Anneau invalide.'));
  const ink = inkById.has(String(d.i)) ? String(d.i) : 'commune';
  return {
    name: String(d.n ?? t('Sceau partagé')).slice(0, 60),
    author: d.a ? String(d.a).slice(0, 30) : undefined,
    draft: { circle: circle.id, core: (d.k as string | null) ?? null, ring: d.r as (string | null)[], ink },
  };
}

// ─────────── Énigmes créées par le joueur ───────────
export interface CustomItem {
  arch: string;
  zone: Zone;
  /** Index du but de l’archétype, ou null (objet sans objectif). */
  goal: number | null;
}
export interface CustomPuzzle {
  id: string;
  title: string;
  author?: string;
  items: CustomItem[];
  /** Budget d’encre ; s’il est absent, il est calculé à partir de la solution optimale. */
  budget?: number;
  /** Solution optimale connue (encre), après vérification. */
  par?: number;
}

export function encodePuzzle(p: CustomPuzzle): string {
  return pack('ENIGME', { v: 1, t: p.title, a: p.author ?? '', e: p.items.map((i) => [i.arch, i.zone === 'loin' ? 1 : 0, i.goal ?? -1]), b: p.budget ?? 0, p: p.par ?? 0 });
}

export function decodePuzzle(code: string): CustomPuzzle {
  const d = unpack('ENIGME', code) as Record<string, unknown>;
  if (d.v !== 1 || !Array.isArray(d.e) || d.e.length < 1 || d.e.length > 8) throw new Error(t('Énigme invalide.'));
  const items: CustomItem[] = (d.e as unknown[]).map((raw) => {
    const [arch, z, g] = raw as [string, number, number];
    const a = archetypeById.get(arch);
    if (!a) throw new Error(t('Objet inconnu : {id}.', { id: arch }));
    const goal = typeof g === 'number' && g >= 0 && g < a.goals.length ? g : null;
    return { arch, zone: z === 1 ? 'loin' : 'proche', goal };
  });
  return {
    id: `perso-${hashString(code).toString(36)}`,
    title: String(d.t ?? t('Énigme partagée')).slice(0, 60),
    author: d.a ? String(d.a).slice(0, 30) : undefined,
    items,
    budget: Number(d.b) || undefined,
    par: Number(d.p) || undefined,
  };
}

/** Construit la scène jouable d’une énigme créée par le joueur. */
export function buildCustomPuzzle(p: CustomPuzzle): PuzzleDef {
  const entities: EntityDef[] = [{ id: 'soi', name: t('Toi'), description: t('Toi-même, plume à la main.'), zone: 'proche', tags: ['joueur'], icon: '☺' }];
  const goals: PuzzleGoal[] = [];
  const used = new Map<string, number>();
  for (const it of p.items) {
    const a = archetypeById.get(it.arch)!;
    const n = (used.get(a.id) ?? 0) + 1;
    used.set(a.id, n);
    const id = n > 1 ? `${a.id}-${n}` : a.id;
    entities.push({ id, name: n > 1 ? `${a.name} (${n})` : a.name, description: a.description, zone: it.zone, tags: [...a.tags], weight: a.weight, icon: a.icon });
    if (it.goal !== null) {
      const g = a.goals[it.goal];
      goals.push({ entity: id, hasTags: g.hasTags, lacksTags: g.lacksTags, zone: g.zone, text: n > 1 ? `${g.text} (${n})` : g.text });
    }
    if (a.decoy && a.tags.includes('fragile')) goals.push({ entity: id, lacksTags: ['brise'], text: t('Ne pas briser : {name}.', { name: a.name.toLowerCase() }) });
    if (a.decoy && a.tags.includes('inflammable')) goals.push({ entity: id, lacksTags: ['brule'], text: t('Ne pas brûler : {name}.', { name: a.name.toLowerCase() }) });
  }
  const par = p.par ?? 0;
  return {
    id: p.id,
    title: p.title,
    location: 'atelier',
    intro: p.author
      ? t('Une énigme tracée par {author}. {n} objectif(s).', { author: p.author, n: p.items.filter((i) => i.goal !== null).length })
      : t('Une énigme faite main. {n} objectif(s).', { n: p.items.filter((i) => i.goal !== null).length }),
    entities,
    goals,
    inkBudget: p.budget ?? (par ? par + Math.max(4, Math.ceil(par * 0.5)) : 30),
    parInk: par || 999,
    rules: [],
    solution: [],
    requiresGlyphs: [],
    rewards: {},
    conclusion: par ? t('Résolu ! La solution la plus économe connue coûte {par} encres.', { par }) : t('Résolu !'),
    hint: t('Lis chaque objet : quels tags porte-t-il, et quelle réaction les changerait ?'),
  };
}
