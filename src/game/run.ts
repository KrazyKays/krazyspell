// Un essai sur une scène : la grille, le mage, les sorts lancés, le verdict.
// Utilisé tel quel par l'interface et par les tests (sans DOM).

import { analyze, type Spell } from '../lang/spell';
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

  cast(text: string, target: Cell): CastRecord {
    const spell = analyze(text);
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
