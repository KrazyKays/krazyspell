/** D’où vient une énigme : officielle, défi du jour, aléatoire ou faite main (jalon 0.4). */
import type { App } from './app';
import type { PuzzleDef } from '../core/types';
import { PUZZLES } from '../data/puzzles';
import { buildCustomPuzzle } from '../core/share';
import { parseRemixId, remixPuzzle } from '../core/newgameplus';
import { t } from '../i18n';

export type PuzzleKind = 'officielle' | 'jour' | 'aleatoire' | 'perso' | 'remix';

export interface ResolvedPuzzle {
  puzzle: PuzzleDef;
  kind: PuzzleKind;
  date?: string;
  tier?: number;
}

export function resolvePuzzle(app: App, id: string | undefined): ResolvedPuzzle | null {
  if (!id) return null;
  const g = app.game;
  const official = PUZZLES.find((p) => p.id === id);
  if (official) return { puzzle: official, kind: 'officielle' };
  const day = id.match(/^jour-(\d{4}-\d{2}-\d{2})-t(\d)$/);
  if (day) {
    const p = g.dailyPuzzle(day[1], Number(day[2]));
    return p ? { puzzle: p, kind: 'jour', date: day[1], tier: Number(day[2]) } : null;
  }
  const rnd = id.match(/^aleatoire-(.+)$/);
  if (rnd) {
    const p = g.randomPuzzle(rnd[1]);
    return p ? { puzzle: p, kind: 'aleatoire' } : null;
  }
  const rx = parseRemixId(id);
  if (rx) {
    const p = remixPuzzle(rx.cycle, rx.location, rx.n, rx.tier);
    return p ? { puzzle: p, kind: 'remix' } : null;
  }
  const custom = g.state.customPuzzles.find((c) => c.id === id);
  if (custom) return { puzzle: buildCustomPuzzle(custom), kind: 'perso' };
  return null;
}

/** Où revenir après une énigme. */
export function backLink(r: ResolvedPuzzle): { href: string; label: string } {
  return r.kind === 'officielle' || r.kind === 'remix' ? { href: `#/lieu/${r.puzzle.location}`, label: t('Retour au lieu') } : { href: '#/defis', label: t('Retour aux défis') };
}
