/**
 * Acte 3 — le sceau final et la fin morale (jalon 0.5).
 *
 * Le dernier sceau du jeu EST le choix moral : ce que le joueur trace décide
 * de ce qu’il doit au Dormeur.
 *  - **Pacte consenti** : un Écho (on lui demande) qu’il peut refuser (Seuil, une porte qu’on
 *    ouvre ensemble), qui répond plutôt qu’il n’ordonne (Miroir), à l’équilibre (Équilibre),
 *    et qui laisse au réveil le temps de se faire (Temps). Jamais ancré, jamais inversé.
 *  - **Second ancrage** : refaire la faute des fondateurs pour gagner un siècle.
 *  - **Effacement** : la voie des Ratureurs ; on retourne le premier sceau sans rien proposer à la place.
 *
 * L’épilogue est ensuite COMPOSÉ de fragments conditionnés par les drapeaux (choix de
 * scènes, sceau final), les sept mains et le respect des Interdits.
 */
import type { EndingCondition, EndingFragment, GameState, SealDraft, SpellEffect, SpellRequirement } from './types';
import { draftGlyphIds, unmetRequirements } from './spell';
import { t } from '../i18n';

export const PACT_GLYPHS = ['echo', 'seuil', 'miroir', 'equilibre', 'temps'];
export const PACT_FORBIDDEN = ['ancrage', 'inversion'];
export const PACT_REQUIREMENT: SpellRequirement = {
  element: ['son', 'chant'],
  triggered: true,
  self: true,
  delayed: true,
  anchored: false,
  minStability: 85,
};

/** Candidats aux « sept mains » (on en choisit 7 sur 8 : celui qu’on laisse compte autant). */
export const HAND_CANDIDATES = ['ysaline', 'plume-grise', 'oriane', 'basile', 'anselme', 'sentinelle', 'jessamine', 'tibo'];
export const HANDS_COUNT = 7;

export type PactKind = 'pacte' | 'ancrage' | 'effacement';

export interface PactReading {
  kind: PactKind | null;
  /** Ce qui manque pour un pacte consenti (vide si c’en est un). */
  missing: string[];
}

export function readPact(draft: SealDraft, effect: SpellEffect): PactReading {
  const ids = draftGlyphIds(draft);
  const ok = effect.status === 'stable' || effect.status === 'instable';
  if (ok && effect.anchored && effect.duration === 'permanent') return { kind: 'ancrage', missing: [] };
  if (ok && ids.includes('inversion') && !effect.anchored) return { kind: 'effacement', missing: [] };
  const missing = [
    ...PACT_GLYPHS.filter((g) => !ids.includes(g)).map((g) => t('Le pacte demande le glyphe {glyph}.', { glyph: GLYPH_LABEL[g] })),
    ...PACT_FORBIDDEN.filter((g) => ids.includes(g)).map((g) => t('Le pacte refuse {glyph}.', { glyph: GLYPH_LABEL[g] })),
    ...unmetRequirements(effect, PACT_REQUIREMENT),
  ];
  return { kind: missing.length ? null : 'pacte', missing: [...new Set(missing)] };
}

// Accesseurs : traduits à la lecture, une fois la langue choisie.
const GLYPH_LABEL: Record<string, string> = {
  get echo() { return t('Écho (on lui demande)'); },
  get seuil() { return t('Seuil (une porte qu’on ouvre ensemble)'); },
  get miroir() { return t('Miroir (répondre plutôt qu’ordonner)'); },
  get equilibre() { return t('Équilibre'); },
  get temps() { return t('Temps (un réveil, pas une crue)'); },
  get ancrage() { return t('l’Ancrage'); },
  get inversion() { return t('l’Inversion'); },
};

export function conditionMet(c: EndingCondition, s: Pick<GameState, 'flags' | 'hands' | 'transgressions'>): boolean {
  if (c.flags && !c.flags.every((f) => s.flags.includes(f))) return false;
  if (c.notFlags && c.notFlags.some((f) => s.flags.includes(f))) return false;
  if (c.handsInclude && !c.handsInclude.every((h) => s.hands.includes(h))) return false;
  if (c.handsExclude && c.handsExclude.some((h) => s.hands.includes(h))) return false;
  if (c.maxTransgressions !== undefined && s.transgressions > c.maxTransgressions) return false;
  if (c.minTransgressions !== undefined && s.transgressions < c.minTransgressions) return false;
  return true;
}

/** Fragments d’épilogue retenus, dans l’ordre du fichier de données. */
export function composeEnding(fragments: EndingFragment[], s: Pick<GameState, 'flags' | 'hands' | 'transgressions'>): EndingFragment[] {
  return fragments.filter((f) => conditionMet(f.when, s));
}
