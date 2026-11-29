import { describe, expect, it } from 'vitest';
import { readSeal } from '../../src/core/spell';
import { castInScene, createScene, puzzleSolved, reachable, starsFor } from '../../src/core/world';
import { BENCH_ENTITIES } from '../../src/data/bench';
import { REACTIONS } from '../../src/data/reactions';
import type { SealDraft } from '../../src/core/types';

const bench = () => createScene({ entities: BENCH_ENTITIES, inkBudget: 100 });
const d = (core: string, ring: (string | null)[], circle = 'simple'): SealDraft => ({
  circle,
  core,
  ring: [...ring, null, null, null, null, null].slice(0, circle === 'simple' ? 3 : 5),
  ink: 'commune',
});
const tags = (s: ReturnType<typeof bench>, id: string) => s.entities.find((e) => e.id === id)!.tags;

describe('simulation des scènes', () => {
  it('une Flamme au contact allume la bougie', () => {
    const s = bench();
    const out = castInScene(s, readSeal(d('flamme', [])), 'bougie');
    expect(out.ok).toBe(true);
    expect(tags(s, 'bougie').has('allume')).toBe(true);
    expect(out.discoveries).toContain('Allumer une mèche');
  });
  it('un sceau de contact ne touche pas ce qui est loin', () => {
    const s = bench();
    const out = castInScene(s, readSeal(d('lueur', [])), 'lanterne');
    expect(out.ok).toBe(false);
    expect(s.inkSpent).toBe(0); // hors de portée : le lancer est refusé, l’encre n’est pas dépensée
  });
  it('le Rayon atteint le lointain', () => {
    const s = bench();
    castInScene(s, readSeal(d('lueur', ['rayon'])), 'lanterne');
    expect(tags(s, 'lanterne').has('allume')).toBe(true);
    expect(tags(s, 'lanterne').has('eternelle')).toBe(false);
  });
  it('une lumière ancrée et persistante rend la lanterne éternelle', () => {
    const s = bench();
    castInScene(s, readSeal(d('lueur', ['rayon', 'ancrage', 'persistance'], 'double')), 'lanterne');
    expect(tags(s, 'lanterne').has('eternelle')).toBe(true);
  });
  it('graine : l’eau puis la Sève la font germer (ordre des opérations)', () => {
    const s = bench();
    castInScene(s, readSeal(d('seve', [])), 'pot');
    expect(tags(s, 'pot').has('pousse')).toBe(false);
    castInScene(s, readSeal(d('onde', [])), 'pot');
    castInScene(s, readSeal(d('seve', [])), 'pot');
    expect(tags(s, 'pot').has('pousse')).toBe(true);
  });
  it('le vent soulève seulement si la puissance égale le poids', () => {
    const s = bench();
    castInScene(s, readSeal(d('souffle', ['ascension'])), 'pave'); // puissance 2, poids 2
    expect(tags(s, 'pave').has('souleve')).toBe(true);
    const s2 = bench();
    castInScene(s2, readSeal(d('souffle', ['ascension', 'rayon'])), 'malle'); // puissance 2, poids 4
    expect(tags(s2, 'malle').has('souleve')).toBe(false);
  });
  it('l’Attraction rapproche ce qui est loin', () => {
    const s = bench();
    castInScene(s, readSeal(d('souffle', ['attraction', 'rayon', 'amplification'], 'double')), 'malle');
    expect(s.entities.find((e) => e.id === 'malle')!.zone).toBe('proche');
  });
  it('la Sphère touche toute la zone proche', () => {
    const s = bench();
    const eff = readSeal(d('onde', ['sphere']));
    expect(reachable(s, eff).map((e) => e.id)).toContain('bougie');
    castInScene(s, eff, undefined);
    expect(tags(s, 'fougere').has('fleuri')).toBe(true);
    expect(tags(s, 'bassine').has('mouille')).toBe(false);
  });
  it('ancrer un sceau dans un vivant est une transgression', () => {
    const s = bench();
    const out = castInScene(s, readSeal(d('lueur', ['ancrage'])), 'chat');
    expect(s.transgression).toBe(true);
    expect(out.discoveries).toContain('Le Premier Interdit');
  });
  it('un sceau rompu dépense l’encre sans effet', () => {
    const s = bench();
    const out = castInScene(s, readSeal(d('onde', ['rayon', 'sphere'])), 'bougie');
    expect(out.ok).toBe(false);
    expect(s.inkSpent).toBeGreaterThan(0);
  });
  it('étoiles : 3 si propre et économe', () => {
    const s = bench();
    castInScene(s, readSeal(d('flamme', [])), 'bougie');
    expect(puzzleSolved(s, { goals: [{ entity: 'bougie', hasTags: ['allume'], text: '' }] })).toBe(true);
    expect(starsFor(s, { parInk: 2 }, 0)).toBe(3);
    expect(starsFor(s, { parInk: 1 }, 1)).toBe(1);
  });
  it('les règles globales ont des ids uniques', () => {
    expect(new Set(REACTIONS.map((r) => r.id)).size).toBe(REACTIONS.length);
  });
});

describe('ce qui est caché', () => {
  it('une Lueur en Sphère révèle une entité cachée à portée', () => {
    const s = createScene({
      inkBudget: 20,
      entities: [{ id: 'niche', name: 'Niche', description: '', zone: 'proche', tags: ['cache', 'sombre'] }],
    });
    const eff = readSeal({ circle: 'simple', core: 'lueur', ring: ['sphere', null, null], ink: 'commune' });
    expect(reachable(s, readSeal({ circle: 'simple', core: 'lueur', ring: [null, null, null], ink: 'commune' }))).toHaveLength(0);
    castInScene(s, eff, undefined);
    expect(s.entities[0].tags.has('revele')).toBe(true);
  });
});
