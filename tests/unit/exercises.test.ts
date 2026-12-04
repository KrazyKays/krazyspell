import { describe, expect, it } from 'vitest';
import { COURSES, LAB } from '../../src/game/content';
import { Run } from '../../src/game/run';
import { M } from '../../src/sim/materials';

function play(run: Run, steps: { words: string; target: [number, number]; at?: number }[], within: number) {
  let i = 0;
  for (let t = 0; t < within && run.verdict === null; t++) {
    while (i < steps.length && (steps[i]!.at ?? 0) <= t) {
      run.cast(steps[i]!.words, steps[i]!.target);
      i++;
    }
    run.step();
  }
}

describe('exercices', () => {
  for (const course of COURSES) {
    for (const ex of course.exercises) {
      it(`${course.id} « ${ex.title} » : la solution de référence réussit, dans le par`, () => {
        const run = new Run(ex.scene, ex);
        play(run, ex.solution, ex.solveWithin);
        expect(run.verdict).toBe('win');
        expect(run.syllables).toBeLessThanOrEqual(ex.par);
      });
      it(`${course.id} « ${ex.title} » : ne se résout pas tout seul`, () => {
        const run = new Run(ex.scene, ex);
        play(run, [], ex.solveWithin);
        expect(run.verdict).not.toBe('win');
      });
    }
  }

  it('la crue noie le village sans protection', () => {
    const ex = COURSES[0]!.exercises[2]!;
    const run = new Run(ex.scene, ex);
    play(run, [], ex.solveWithin);
    expect(run.verdict).toBe('fail');
  });

  it('un mur mal placé (en l’air) ne suffit pas contre la crue', () => {
    const ex = COURSES[0]!.exercises[2]!;
    const run = new Run(ex.scene, ex);
    play(run, [{ words: 'dori kami stéla', target: [45, 36] }], ex.solveWithin);
    expect(run.verdict).toBe('fail');
  });
});

describe('démonstrations', () => {
  it('chaque démonstration modifie visiblement la scène', () => {
    for (const course of COURSES.filter((c) => c.demo.steps.length > 0)) {
      const run = new Run(course.demo.scene);
      const before = run.world.mat.slice();
      for (const step of course.demo.steps) {
        run.cast(step.words, step.target);
        for (let t = 0; t < (step.wait ?? 60); t++) run.step();
      }
      let diff = 0;
      run.world.mat.forEach((m, i) => (diff += m !== before[i] ? 1 : 0));
      expect(diff).toBeGreaterThan(10);
    }
  });
});

describe('mots scellés', () => {
  it('un mot scellé éteint le sort', () => {
    const ex = COURSES.find((c) => c.id === 'exam')!.exercises[0]!;
    const run = new Run(ex.scene, ex);
    const before = run.world.mat.slice();
    const r = run.cast('dori sélu pila', [33, 44]);
    expect(r.spell.mishaps).toContainEqual({ kind: 'interdit', word: 'dori' });
    expect(run.world.mat).toEqual(before);
  });
  it('la pluie ne se gagne pas en lançant de l’eau', () => {
    const ex = COURSES.find((c) => c.id === 'exam')!.exercises[2]!;
    const run = new Run(ex.scene, ex);
    play(run, [{ words: 'tavé sélu pila pila', target: [46, 40] }], ex.solveWithin);
    expect(run.verdict).toBeNull();
  });
  it('une boule ne fait pas une couronne', () => {
    const ex = COURSES.find((c) => c.id === 'exam')!.exercises[1]!;
    const run = new Run(ex.scene, ex);
    play(run, [{ words: 'dori vani pila pila', target: [46, 44] }], 30);
    expect(run.verdict).toBe('fail');
  });
});

describe('simulation', () => {
  it('la lumière fait pousser les plantes, l’ombre éteint les torches', () => {
    const ex = COURSES.find((c) => c.id === 'exam')!.exercises[2]!;
    const run = new Run(ex.scene, ex);
    play(run, [{ words: 'tavé lumi lasté lasté', target: [46, 46] }], ex.solveWithin);
    expect(run.verdict).toBe('win');
    const lab = new Run(LAB);
    lab.cast('tavé milu pila', [90, 37]);
    for (let t = 0; t < 200; t++) lab.step();
    expect(lab.world.count(M.TORCHE)).toBe(1);
  });

  it('le feu brûle le bois et laisse de la cendre', () => {
    const run = new Run(LAB);
    run.cast('dori vora pila', [36, 41]);
    for (let t = 0; t < 900; t++) run.step();
    expect(run.world.count(M.BOIS)).toBeLessThan(20);
    expect(run.world.count(M.CENDRE)).toBeGreaterThan(22);
  });
  it('un sort retourné part du mage', () => {
    const run = new Run(LAB);
    const r = run.cast('kami dori pila', [10, 30]);
    expect(r.result.center).toEqual([LAB.caster.x, LAB.caster.y - 2]);
  });
  it('la portée limite les sorts sans projectile', () => {
    const run = new Run(LAB);
    expect(run.cast('dori kami pila', [95, 20]).result.tooFar).toBe(true);
    expect(run.cast('tavé kami pila', [95, 20]).result.tooFar).toBe(false);
  });
  it('véta attire la matière vers le mage', () => {
    const run = new Run(LAB);
    const xs = () => {
      let s = 0, n = 0;
      for (let y = 40; y < 48; y++) for (let x = 0; x < 100; x++) if (run.world.get(x, y) === M.SABLE) { s += x; n++; }
      return s / n;
    };
    const before = xs();
    run.cast('véta lusé pila pila', [56, 45]);
    expect(xs()).toBeLessThan(before - 2);
  });
});
