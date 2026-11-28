/**
 * Solveur borné pour les tests : cherche un dessin qui satisfait une exigence
 * avec un ensemble de glyphes donné (cœurs × anneaux de 0 à 4 glyphes, ordre testé
 * pour les petits anneaux).
 */
import { readSeal, meetsRequirement, draftGlyphIds, type ReadContext } from '../../src/core/spell';
import { GLYPHS, circleById } from '../../src/data/glyphs';
import type { SealDraft, SpellRequirement } from '../../src/core/types';

export function solve(
  req: SpellRequirement,
  opts: { glyphs?: string[]; circles?: string[]; mustUse?: string; ctx?: ReadContext; maxRing?: number } = {},
): SealDraft | null {
  const known = opts.glyphs ?? GLYPHS.map((g) => g.id);
  const cores = known.filter((id) => GLYPHS.find((g) => g.id === id)!.family === 'coeur');
  const circles = opts.circles ?? ['simple', 'double'];
  const maxRing = opts.maxRing ?? 4;
  const test = (draft: SealDraft) =>
    (!opts.mustUse || draftGlyphIds(draft).includes(opts.mustUse)) && meetsRequirement(readSeal(draft, opts.ctx), req);
  for (const circle of circles) {
    const slots = circleById.get(circle)!.slots;
    const lim = Math.min(maxRing, slots);
    for (const core of cores) {
      for (let n = 0; n <= lim; n++) {
        const ordered = n <= 3; // permutations pour les petits anneaux, combinaisons au-delà
        let found: SealDraft | null = null;
        const rec = (start: number, acc: string[]) => {
          if (found) return;
          if (acc.length === n) {
            const draft: SealDraft = { circle, core, ring: [...acc, ...Array(slots).fill(null)].slice(0, slots), ink: 'commune' };
            if (test(draft)) found = draft;
            return;
          }
          for (let i = ordered ? 0 : start; i < known.length; i++) {
            if (ordered && acc.includes(known[i])) continue;
            rec(i + 1, [...acc, known[i]]);
          }
        };
        rec(0, []);
        if (found) return found;
      }
    }
  }
  return null;
}
