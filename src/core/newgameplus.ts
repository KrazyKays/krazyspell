/**
 * Nouvelle partie + (jalon 0.6) — la transmission.
 *
 * Une fois l’épilogue atteint, on peut recommencer l’apprentissage en gardant ce
 * qui se transmet : le grimoire (sorts et ex-libris), les ligatures, le codex,
 * les énigmes faites main, le classement du défi du jour, les réglages. Les glyphes
 * doivent être réappris, mais la main se souvient : chacun revient au niveau de
 * compréhension atteint au cycle précédent. Chaque lieu propose en plus deux
 * énigmes REMIXÉES par le générateur, différentes à chaque cycle.
 */
import type { GameState, PuzzleDef } from './types';
import { newState } from './game';
import { generatePuzzle } from './generator';
import { tierGlyphs } from '../data/archetypes';
import { PUZZLES } from '../data/puzzles';
import { t } from '../i18n';

export const REMIX_PER_LOCATION = 2;
export const REMIX_REWARD = { savoir: 20, ink: 5 };

export function canStartNewGamePlus(s: GameState): boolean {
  return !!s.ending && s.ending.length > 0;
}

export function newGamePlusState(prev: GameState): GameState {
  const next = newState(prev.playerName);
  const memory: Record<string, number> = { ...(prev.glyphMemory ?? {}) };
  for (const [g, lvl] of Object.entries(prev.glyphs)) memory[g] = Math.max(memory[g] ?? 0, lvl);
  return {
    ...next,
    cycle: (prev.cycle ?? 1) + 1,
    glyphMemory: memory,
    remixDone: {},
    spells: structuredClone(prev.spells),
    ligatures: [...prev.ligatures],
    lore: [...new Set([...next.lore, ...prev.lore])],
    customPuzzles: structuredClone(prev.customPuzzles),
    dailyRecords: structuredClone(prev.dailyRecords),
    settings: { ...prev.settings },
    log: [{ day: 1, text: t('Cycle {n} : tout recommence, mais ta main se souvient.', { n: (prev.cycle ?? 1) + 1 }) }],
  };
}

/** Niveau auquel un glyphe revient quand on le réapprend (au moins 1). */
export function rememberedLevel(s: GameState, glyph: string): number {
  return Math.max(1, Math.min(4, s.glyphMemory?.[glyph] ?? 1));
}

/** Lieux qui accueillent des énigmes officielles (donc aussi des énigmes remixées). */
export const remixLocations = () => [...new Set(PUZZLES.map((p) => p.location))];

const cache = new Map<string, PuzzleDef | null>();

/** Énigme remixée n° `n` d’un lieu, pour un cycle et un palier de glyphes donnés. */
export function remixPuzzle(cycle: number, location: string, n: number, tier: number): PuzzleDef | null {
  if (cycle < 2 || tier < 1) return null;
  const id = `remix-${cycle}-${location}-${n}-t${tier}`;
  if (!cache.has(id)) {
    const p = generatePuzzle(`remix#${cycle}#${location}#${n}#${tier}`, tierGlyphs(tier), { id, title: t('Variation n° {n} — cycle {cycle}', { n, cycle }) });
    if (p) {
      p.location = location;
      p.rewards = { ...REMIX_REWARD };
    }
    cache.set(id, p);
  }
  return cache.get(id) ?? null;
}

export function parseRemixId(id: string) {
  const m = id.match(/^remix-(\d+)-([a-z-]+)-(\d+)-t(\d)$/);
  return m ? { cycle: Number(m[1]), location: m[2], n: Number(m[3]), tier: Number(m[4]) } : null;
}
