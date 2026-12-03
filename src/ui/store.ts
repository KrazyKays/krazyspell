// Progression du joueur, sauvegardée dans le navigateur.

import { lookup } from '../lang/lexicon';

export type WordSource = 'cours' | 'decouvert' | 'parchemin';

export interface Progress {
  /** Mots connus (graphie canonique) → comment le joueur les a obtenus. */
  known: Record<string, WordSource>;
  /** Ordre d'apparition des mots. */
  order: string[];
  notes: Record<string, string>;
  /** Grimoire : sens (case) → mot proposé. */
  grimoire: Record<string, string>;
  validated: string[];
  done: Record<string, { star: boolean; syllables: number }>;
  demosSeen: string[];
  rewards: string[];
}

const KEY = 'krazyspell.v1';

function empty(): Progress {
  return { known: {}, order: [], notes: {}, grimoire: {}, validated: [], done: {}, demosSeen: [], rewards: [] };
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    /* stockage indisponible : on joue sans sauvegarde */
  }
  return empty();
}

export const progress: Progress = load();

export function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* ignoré */
  }
}

export function resetProgress(): void {
  Object.assign(progress, empty());
  save();
}

/** Ajoute un mot connu. Renvoie vrai s'il est nouveau. */
export function learn(text: string, source: WordSource): boolean {
  const w = lookup(text);
  if (!w || progress.known[w.text]) return false;
  progress.known[w.text] = source;
  progress.order.push(w.text);
  save();
  return true;
}

export function knownWords(): string[] {
  return progress.order.filter((t) => progress.known[t]);
}
