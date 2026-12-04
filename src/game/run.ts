// Un essai sur une scène : la grille, le mage, les sorts lancés, le verdict.
// Utilisé tel quel par l'interface et par les tests (sans DOM).

import { analyze, type CustomSpells, type Spell } from '../lang/spell';
import { cast, type CastResult, type Cell } from '../sim/cast';
import { World } from '../sim/world';
import type { Exercise, ExerciseState, Scene, Verdict } from './content';

export interface CastRecord {
  text: string;
  spell: Spell;
  result: CastResult;
}

export class Run {
  world: World;
  readonly state: ExerciseState = { ticks: 0, memo: {} };
  verdict: Verdict = null;
  syllables = 0;
  casts: CastRecord[] = [];
  /** Effets visuels différés (impacts de projectiles). */
  readonly pending: CastResult[] = [];

  constructor(readonly scene: Scene, readonly exercise?: Exercise, seed = 7) {
    this.world = new World(seed);
    scene.build(this.world);
  }

  cast(text: string, target: Cell, custom: CustomSpells = {}): CastRecord {
    const spell = analyze(text, custom);
    const sealed = this.exercise?.forbidden ?? [];
    const hit = spell.tokens.find((t) => t.word && sealed.includes(t.word.text));
    if (hit) {
      // Mot scellé : le sort s'éteint sans effet.
      spell.fizzle = true;
      spell.unstable = false;
      spell.leak = [];
      spell.mishaps.push({ kind: 'interdit', word: hit.word!.text });
    }
    const result = cast(this.world, spell, this.scene.caster, target, (r) => this.pending.push(r));
    if (this.verdict === null) this.syllables += spell.syllables;
    const rec = { text, spell, result };
    this.casts.push(rec);
    return rec;
  }

  step(): void {
    this.exercise?.onTick?.(this.world, this.state);
    this.world.step();
    this.state.ticks++;
    if (this.exercise && this.verdict === null) this.verdict = this.exercise.check(this.world, this.state);
  }
}
