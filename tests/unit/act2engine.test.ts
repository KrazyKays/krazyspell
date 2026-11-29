import { describe, expect, it } from 'vitest';
import { readSeal } from '../../src/core/spell';
import { createScene, castInScene, recallMemory, passTime, playStep } from '../../src/core/world';
import { startDuel, playRound, threatsNow, judge, type Threat } from '../../src/core/duel';
import { Game, newState, migrate } from '../../src/core/game';
import type { DuelDef, SealDraft } from '../../src/core/types';

const d = (core: string, ring: (string | null)[], circle = 'simple'): SealDraft => ({
  circle,
  core,
  ring: [...ring, null, null, null, null, null].slice(0, circle === 'simple' ? 3 : 5),
  ink: 'commune',
});
const scene = () =>
  createScene({
    inkBudget: 100,
    entities: [
      { id: 'soi', name: 'Toi', description: '', zone: 'proche', tags: ['joueur'] },
      { id: 'garde', name: 'Garde', description: '', zone: 'proche', tags: ['guetteur', 'vigilant', 'vivant'] },
      { id: 'bougie', name: 'Bougie', description: '', zone: 'proche', tags: ['combustible', 'eteint'] },
      { id: 'meche', name: 'Mèche', description: '', zone: 'loin', tags: ['combustible', 'eteint'] },
      { id: 'cloche', name: 'Cloche', description: '', zone: 'loin', tags: ['cloche'] },
      { id: 'mur', name: 'Mur', description: '', zone: 'proche', tags: ['creux', 'cache'] },
      { id: 'eboulis', name: 'Éboulis', description: '', zone: 'loin', tags: ['fissure', 'obstacle', 'roche'] },
    ],
  });
const tags = (s: ReturnType<typeof scene>, id: string) => s.entities.find((e) => e.id === id)!.tags;

describe('acte 2 — son, illusion, mémoire, temps', () => {
  it('nouveaux drapeaux d’effet', () => {
    const e = readSeal(d('flamme', ['voile', 'memoire', null], 'simple'));
    expect(e.illusory).toBe(true);
    expect(e.memorized).toBe(true);
    expect(readSeal(d('flamme', ['temps'])).delayed).toBe(true);
  });
  it('fusions et inversion du son', () => {
    expect(readSeal(d('echo', ['roche', 'liaison', 'equilibre'])).elements).toEqual(['resonance']);
    expect(readSeal(d('echo', ['souffle', 'liaison', 'equilibre'])).elements).toEqual(['chant']);
    expect(readSeal(d('echo', ['inversion', 'equilibre'])).elements).toEqual(['silence']);
  });
  it('l’Écho fait sonner au loin et sonde les creux en Sphère', () => {
    const s = scene();
    castInScene(s, readSeal(d('echo', ['rayon'])), 'cloche');
    expect(tags(s, 'cloche').has('sonne')).toBe(true);
    castInScene(s, readSeal(d('echo', ['sphere'])), undefined);
    expect(tags(s, 'mur').has('revele')).toBe(true);
  });
  it('la Résonance fait tomber un éboulis fissuré', () => {
    const s = scene();
    castInScene(s, readSeal(d('echo', ['roche', 'liaison', 'rayon'], 'double')), 'eboulis');
    expect(tags(s, 'eboulis').has('effondre')).toBe(true);
  });
  it('une illusion effraie un guetteur sans rien brûler', () => {
    const s = scene();
    const illusion = readSeal(d('flamme', ['voile']));
    castInScene(s, illusion, 'bougie');
    expect(tags(s, 'bougie').has('allume')).toBe(false);
    castInScene(s, illusion, 'garde');
    expect(tags(s, 'garde').has('effraye')).toBe(true);
    expect(s.entities.find((e) => e.id === 'garde')!.zone).toBe('loin');
    expect(s.transgression).toBe(false);
  });
  it('Mémoire : l’effet se rappelle une fois, sans encre', () => {
    const s = scene();
    castInScene(s, readSeal(d('flamme', ['rayon', 'memoire'])), 'bougie');
    const spent = s.inkSpent;
    expect(s.memory).not.toBeNull();
    const out = recallMemory(s, 'meche');
    expect(out.ok).toBe(true);
    expect(tags(s, 'meche').has('allume')).toBe(true);
    expect(s.inkSpent).toBe(spent);
    expect(recallMemory(s, 'meche').ok).toBe(false);
  });
  it('Temps : l’effet différé se produit au lancer suivant, ou en laissant passer le temps', () => {
    const s = scene();
    castInScene(s, readSeal(d('flamme', ['rayon', 'temps'])), 'meche');
    expect(tags(s, 'meche').has('allume')).toBe(false);
    castInScene(s, readSeal(d('flamme', [])), 'bougie');
    expect(tags(s, 'meche').has('allume')).toBe(true);
    expect(tags(s, 'bougie').has('allume')).toBe(true);
    const s2 = scene();
    castInScene(s2, readSeal(d('flamme', ['rayon', 'temps'])), 'meche');
    passTime(s2);
    expect(tags(s2, 'meche').has('allume')).toBe(true);
  });
  it('playStep rejoue lancers, rappels et attentes', () => {
    const s = scene();
    playStep(s, { draft: d('flamme', ['rayon', 'memoire']), target: 'bougie' }, [], readSeal);
    playStep(s, { action: 'recall', target: 'meche' }, [], readSeal);
    expect(tags(s, 'meche').has('allume')).toBe(true);
  });
});

const DUEL: DuelDef = {
  id: 'd-test',
  title: 'Test',
  opponent: 'x',
  location: 'atelier',
  intro: '',
  outro: '',
  defeat: '',
  resolution: 2,
  concentration: 6,
  requiresGlyphs: [],
  rewards: { savoir: 10 },
  seals: [
    { draft: d('flamme', ['rayon']), line: 'Feu !' },
    { draft: d('souffle', ['temps', 'rayon']), line: 'Plus tard…' },
  ],
};

describe('duels de sceaux', () => {
  const threat = (draft: SealDraft): Threat => ({ effect: readSeal(draft), draft, line: '', hidden: false, late: false });
  it('contre, contre parfait, parade, renvoi, leurre, partiel, touché', () => {
    const fire = threat(d('flamme', ['rayon'])); // feu 3
    expect(judge(readSeal(d('onde', ['rayon', 'amplification'])), fire, false).verdict).toMatch(/contre/);
    expect(judge(readSeal(d('onde', [])), fire, false).verdict).toBe('partiel');
    expect(judge(readSeal(d('roche', ['rempart'])), fire, false).verdict).toBe('parade');
    expect(judge(readSeal(d('flamme', ['miroir', 'amplification'])), fire, false).verdict).toBe('renvoi');
    expect(judge(readSeal(d('lueur', ['voile', 'equilibre'])), fire, false).verdict).toBe('leurre');
    expect(judge(readSeal(d('lueur', ['voile', 'equilibre'])), fire, true).verdict).toBe('touche');
    expect(judge(null, fire, false).concentrationLoss).toBe(3);
  });
  it('la Spirale passe les remparts', () => {
    const spiral = threat(d('souffle', ['spirale']));
    expect(judge(readSeal(d('roche', ['rempart', 'amplification'])), spiral, false).verdict).not.toBe('parade');
  });
  it('un sceau différé arrive à la passe suivante ; victoire par contres', () => {
    const st = startDuel(DUEL);
    playRound(st, DUEL, readSeal(d('onde', ['rayon', 'amplification'])), null); // contre le feu
    expect(st.resolution).toBeLessThan(2);
    // passe 2 : le souffle différé n'est pas encore une menace
    expect(threatsNow(st, DUEL)).toHaveLength(0);
    playRound(st, DUEL, null, null);
    // passe 3 : le souffle différé arrive en même temps qu'un nouveau feu
    expect(threatsNow(st, DUEL).length).toBe(2);
    playRound(st, DUEL, readSeal(d('onde', ['sphere', 'amplification'])), null);
    expect(st.outcome).toBe('victoire');
  });
  it('laisser tout passer mène à la défaite', () => {
    const st = startDuel(DUEL);
    for (let i = 0; i < 20 && !st.outcome; i++) playRound(st, DUEL, null, null);
    expect(st.outcome).toBe('defaite');
  });
  it('garde (Temps) et mémoire (Mémoire) du joueur', () => {
    const st = startDuel(DUEL);
    const memoDraft = d('onde', ['rayon', 'memoire'], 'double');
    playRound(st, DUEL, readSeal(memoDraft), memoDraft);
    expect(st.memory).toEqual(memoDraft);
    const st2 = startDuel(DUEL);
    playRound(st2, DUEL, readSeal(d('onde', ['rayon', 'temps', 'amplification'], 'double')), null);
    expect(st2.guard).not.toBeNull();
  });
});

describe('encres qui vieillissent', () => {
  it('le flacon le plus ancien sert en premier et change de caractère', () => {
    const g = new Game(newState('Testeur'));
    g.state.rank = 2;
    g.state.materials = { resine: 4, 'noix-galle': 4 };
    g.craft('r-ambree');
    expect(g.state.inkBatches.ambree).toEqual([1, 1]);
    for (let i = 0; i < 4; i++) g.rest();
    g.craft('r-ambree');
    expect(g.inkAge('ambree')).toBe(4);
    expect(g.inkAgeEffect('ambree')?.stability).toBe(5);
    g.learnGlyph('flamme');
    const draft = { circle: 'simple', core: 'flamme', ring: [null, null, null], ink: 'ambree' };
    expect(g.read(draft, true).notes.some((n) => n.text === 'Ambrée mûrie')).toBe(true);
    g.cast(draft);
    g.cast(draft);
    expect(g.state.inkBatches.ambree).toEqual([5, 5]);
    expect(g.state.specialInks.ambree).toBe(2);
  });
  it('les flacons d’une ancienne sauvegarde sont datés au chargement', () => {
    const old = { ...newState('Ancien'), day: 7, specialInks: { argentee: 2 } } as Record<string, unknown>;
    delete old.inkBatches;
    expect(migrate(old).inkBatches.argentee).toEqual([7, 7]);
  });
});

describe('Mémoire + Temps', () => {
  it('un effet différé et mémorisé est mémorisé quand il se produit', () => {
    const s = scene();
    castInScene(s, readSeal(d('flamme', ['rayon', 'temps', 'memoire'], 'double')), 'meche');
    expect(s.memory).toBeNull();
    passTime(s);
    expect(s.memory).not.toBeNull();
  });
});

describe('signaux d’instant : deux effets « ensemble »', () => {
  const rules = [
    { id: 't-a', element: 'eau' as const, requires: ['vanne-a'], add: ['ouverte'], pulse: ['a'], text: 'A s’ouvre.' },
    { id: 't-b-ensemble', element: 'eau' as const, requires: ['vanne-b'], requiresPulse: ['a'], add: ['ouverte', 'ecluse'], text: 'B s’ouvre en même temps : l’écluse passe.' },
    { id: 't-b', element: 'eau' as const, requires: ['vanne-b'], add: ['ouverte'], text: 'B s’ouvre, mais A s’est déjà refermée.' },
  ];
  const sc = () =>
    createScene({
      inkBudget: 50,
      entities: [
        { id: 'a', name: 'Vanne A', description: '', zone: 'loin', tags: ['vanne-a'] },
        { id: 'b', name: 'Vanne B', description: '', zone: 'loin', tags: ['vanne-b'] },
      ],
    });
  it('deux lancers successifs ne suffisent pas', () => {
    const s = sc();
    castInScene(s, readSeal(d('onde', ['rayon'])), 'a', rules);
    castInScene(s, readSeal(d('onde', ['rayon'])), 'b', rules);
    expect(s.entities[1].tags.has('ecluse')).toBe(false);
  });
  it('avec le Temps, les deux effets arrivent ensemble', () => {
    const s = sc();
    castInScene(s, readSeal(d('onde', ['rayon', 'temps'])), 'b', rules); // B différé
    castInScene(s, readSeal(d('onde', ['rayon'])), 'a', rules); // A, puis B dans le même instant
    expect(s.entities[1].tags.has('ecluse')).toBe(true);
  });
});

describe('règles exigeant une stabilité', () => {
  it('minStability filtre les sceaux tremblés', () => {
    const s = scene();
    const rules = [{ id: 'calme', element: 'feu' as const, requires: ['combustible'], minStability: 95, add: ['allume', 'net'], text: 'Une flamme nette.' }];
    castInScene(s, readSeal(d('flamme', [])), 'bougie', rules); // stabilité 85 : règle ignorée, règle globale appliquée
    expect(tags(s, 'bougie').has('net')).toBe(false);
    const s2 = scene();
    castInScene(s2, readSeal(d('flamme', ['equilibre', 'attenuation'])), 'bougie', rules);
    expect(tags(s2, 'bougie').has('net')).toBe(true);
  });
});
