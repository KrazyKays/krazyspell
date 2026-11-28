/**
 * Tests de contenu (siège Game design) : énigmes, quêtes, commissions, économie.
 */
import { describe, expect, it } from 'vitest';
import type { PuzzleDef, QuestDef, SealDraft, SpellRequirement } from '../../src/core/types';
import { meetsRequirement, readSeal, unmetRequirements } from '../../src/core/spell';
import { castInScene, createScene, puzzleSolved, reachable } from '../../src/core/world';
import { PUZZLES } from '../../src/data/puzzles';
import { QUESTS } from '../../src/data/quests';
import { COMMISSION_TEMPLATES } from '../../src/data/commissions';
import { LESSONS } from '../../src/data/lessons';
import { LORE } from '../../src/data/lore';
import { CHARACTERS } from '../../src/data/characters';
import { CIRCLES, GLYPHS, circleById, glyphById } from '../../src/data/glyphs';
import { INK_RECIPES, LOCATIONS, MATERIALS, RANKS, locationById, recipeById } from '../../src/data/world';

// ─────────── Référentiel de la bible (docs/COUNCIL.md) ───────────

/** Table des leçons de la bible : id → rang, glyphes enseignés. */
const BIBLE_LESSONS: Record<string, { rank: number; teaches: string[] }> = {
  'l-premier-trait': { rank: 0, teaches: ['flamme'] },
  'l-cercle-ferme': { rank: 0, teaches: ['rayon'] },
  'l-onde-souffle': { rank: 0, teaches: ['onde', 'souffle'] },
  'l-moduler': { rank: 0, teaches: ['amplification'] },
  'l-terre-lumiere': { rank: 1, teaches: ['roche', 'lueur'] },
  'l-seve': { rank: 1, teaches: ['seve', 'persistance'] },
  'l-mouvement': { rank: 1, teaches: ['ascension', 'elan'] },
  'l-sphere-prudence': { rank: 1, teaches: ['sphere', 'attenuation'] },
  'l-givre': { rank: 2, teaches: ['givre', 'ephemere'] },
  'l-double-cercle': { rank: 2, teaches: ['rempart', 'courant'] },
  'l-liaison': { rank: 2, teaches: ['liaison', 'equilibre'] },
  'l-miroir-attraction': { rank: 2, teaches: ['miroir', 'attraction'] },
  'l-revers': { rank: 3, teaches: ['inversion', 'spirale'] },
  'l-interdits': { rank: 3, teaches: ['ancrage', 'seuil'] },
};
const MAIN_QUESTS = [
  'q1-bienvenue',
  'q1-premieres-commandes',
  'q1-la-source',
  'q2-la-roue-arretee',
  'q2-pierre-qui-chante',
  'q2-ronces',
  'q3-le-phare-eteint',
  'q3-sous-les-eaux',
  'q3-la-plume-grise',
];
/** Déblocage des lieux par quête (bible). */
const LOCATION_UNLOCKS: Record<string, string> = {
  lisiere: 'q1-premieres-commandes',
  etang: 'q1-premieres-commandes',
  moulin: 'q2-la-roue-arretee',
  carriere: 'q2-pierre-qui-chante',
  phare: 'q3-le-phare-eteint',
  archives: 'q3-sous-les-eaux',
};
const START_LOCATIONS = ['atelier', 'brumeval'];
/** Savoir supposé par leçon quand lessons.ts ne le donne pas encore (rang 0/1/2/3). */
const ASSUMED_LESSON_SAVOIR = [12, 16, 20, 24];

const glyphToLesson = new Map<string, string>();
for (const [id, l] of Object.entries(BIBLE_LESSONS)) for (const g of l.teaches) glyphToLesson.set(g, id);

const lessonSavoir = (id: string): number =>
  LESSONS.find((l) => l.id === id)?.rewards.savoir ?? ASSUMED_LESSON_SAVOIR[BIBLE_LESSONS[id].rank];

const questById = new Map(QUESTS.map((q) => [q.id, q]));
const puzzleById = new Map(PUZZLES.map((p) => [p.id, p]));

function draftGlyphs(d: SealDraft): string[] {
  return [d.core, ...d.ring].filter((g): g is string => Boolean(g));
}

/** Rang minimal pour qu'une énigme soit jouable : glyphes + cercle de la solution. */
function puzzleTier(p: PuzzleDef): number {
  let t = 0;
  for (const g of p.requiresGlyphs) t = Math.max(t, BIBLE_LESSONS[glyphToLesson.get(g)!].rank);
  for (const step of p.solution) t = Math.max(t, circleById.get(step.draft.circle)!.rank);
  return t;
}

/** Rang minimal pour terminer une quête (objectifs + quêtes prérequises). */
function questTier(q: QuestDef, seen = new Set<string>()): number {
  if (seen.has(q.id)) throw new Error(`Cycle de prérequis : ${q.id}`);
  seen.add(q.id);
  let t = 0;
  for (const r of q.requires) t = Math.max(t, questTier(questById.get(r)!, new Set(seen)));
  for (const o of q.objectives) {
    if (o.type === 'lesson') t = Math.max(t, BIBLE_LESSONS[o.lesson].rank);
    if (o.type === 'learnGlyph') t = Math.max(t, BIBLE_LESSONS[glyphToLesson.get(o.glyph)!].rank);
    if (o.type === 'puzzle') t = Math.max(t, puzzleTier(puzzleById.get(o.puzzle)!));
    if (o.type === 'rank') t = Math.max(t, o.level);
    if (o.type === 'craft') t = Math.max(t, recipeById.get(o.recipe)!.rank);
  }
  return t;
}

/** Toutes les quêtes prérequises (transitivement), la quête comprise. */
function ancestry(id: string, acc = new Set<string>()): Set<string> {
  if (acc.has(id)) return acc;
  acc.add(id);
  for (const r of questById.get(id)!.requires) ancestry(r, acc);
  return acc;
}

/** Lieux accessibles au moment de jouer une quête (débloqués par ses prérequis). */
function locationsFor(q: QuestDef): Set<string> {
  const locs = new Set(START_LOCATIONS);
  for (const a of ancestry(q.id)) {
    if (a === q.id) continue;
    for (const l of questById.get(a)!.rewards.locations ?? []) locs.add(l);
  }
  return locs;
}

/** Glyphes que la quête et ses prérequis font apprendre (leçons exigées). */
function glyphsTaughtBy(q: QuestDef): Set<string> {
  const out = new Set<string>();
  for (const a of ancestry(q.id))
    for (const o of questById.get(a)!.objectives)
      if (o.type === 'lesson') for (const g of BIBLE_LESSONS[o.lesson].teaches) out.add(g);
  return out;
}

// ─────────── Identifiants & références ───────────

describe('identifiants et références', () => {
  const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

  it('ids uniques', () => {
    unique(PUZZLES.map((p) => p.id));
    unique(QUESTS.map((q) => q.id));
    unique(COMMISSION_TEMPLATES.map((c) => c.id));
    for (const p of PUZZLES) {
      unique(p.entities.map((e) => e.id));
      unique((p.rules ?? []).map((r) => r.id));
    }
  });

  it('volume minimal de contenu', () => {
    expect(PUZZLES.length).toBeGreaterThanOrEqual(16);
    expect(QUESTS.filter((q) => !q.main).length).toBeGreaterThanOrEqual(8);
    expect(COMMISSION_TEMPLATES.length).toBeGreaterThanOrEqual(18);
  });

  it('les 9 quêtes principales de la bible existent', () => {
    for (const id of MAIN_QUESTS) {
      const q = questById.get(id);
      expect(q, id).toBeDefined();
      expect(q!.main).toBe(true);
    }
    expect(QUESTS.filter((q) => q.main).map((q) => q.id).sort()).toEqual([...MAIN_QUESTS].sort());
    expect(questById.get('q1-bienvenue')!.requiresFlags).toContain('intro-vue');
  });

  it('les lieux sont débloqués par les quêtes de la bible', () => {
    for (const [loc, quest] of Object.entries(LOCATION_UNLOCKS)) {
      const givers = QUESTS.filter((q) => q.rewards.locations?.includes(loc)).map((q) => q.id);
      expect(givers, loc).toEqual([quest]);
    }
  });

  it('chaque lieu de la bible accueille au moins une énigme (hors Cime)', () => {
    for (const loc of LOCATIONS.filter((l) => l.id !== 'cime'))
      expect(PUZZLES.some((p) => p.location === loc.id), loc.id).toBe(true);
  });

  const checkReward = (where: string, r: QuestDef['rewards']) => {
    for (const m of Object.keys(r.materials ?? {}))
      expect(MATERIALS.some((x) => x.id === m), `${where} : matériau ${m}`).toBe(true);
    for (const l of r.locations ?? []) expect(locationById.has(l), `${where} : lieu ${l}`).toBe(true);
    for (const g of r.glyphs ?? []) expect(glyphById.has(g), `${where} : glyphe ${g}`).toBe(true);
    for (const l of r.lessons ?? []) expect(BIBLE_LESSONS[l], `${where} : leçon ${l}`).toBeDefined();
    if (LORE.length) for (const l of r.lore ?? []) expect(LORE.some((x) => x.id === l), `${where} : lore ${l}`).toBe(true);
  };

  it('références des énigmes', () => {
    for (const p of PUZZLES) {
      expect(locationById.has(p.location), p.id).toBe(true);
      for (const g of p.requiresGlyphs) expect(glyphById.has(g), `${p.id} : ${g}`).toBe(true);
      for (const g of p.goals) expect(p.entities.some((e) => e.id === g.entity), `${p.id} : ${g.entity}`).toBe(true);
      for (const r of p.rules ?? []) expect(r.id.startsWith(`${p.id}-`), r.id).toBe(true);
      expect(p.goals.length).toBeGreaterThanOrEqual(1);
      expect(p.goals.length).toBeLessThanOrEqual(3);
      expect(p.entities.length).toBeGreaterThanOrEqual(2);
      expect(p.entities.length).toBeLessThanOrEqual(6);
      expect(p.parInk).toBeLessThanOrEqual(p.inkBudget);
      expect(p.rewards.savoir).toBeGreaterThanOrEqual(15);
      expect(p.rewards.savoir).toBeLessThanOrEqual(35);
      checkReward(p.id, p.rewards);
    }
  });

  it('références des quêtes', () => {
    const giverIds = new Set(CHARACTERS.map((c) => c.id));
    for (const q of QUESTS) {
      if (giverIds.size) expect(giverIds.has(q.giver), `${q.id} : ${q.giver}`).toBe(true);
      for (const r of q.requires) expect(questById.has(r), `${q.id} → ${r}`).toBe(true);
      for (const o of q.objectives) {
        if (o.type === 'lesson') expect(BIBLE_LESSONS[o.lesson], `${q.id} : ${o.lesson}`).toBeDefined();
        if (o.type === 'learnGlyph') expect(glyphById.has(o.glyph)).toBe(true);
        if (o.type === 'puzzle') expect(puzzleById.has(o.puzzle), `${q.id} : ${o.puzzle}`).toBe(true);
        if (o.type === 'craft') expect(recipeById.has(o.recipe), `${q.id} : ${o.recipe}`).toBe(true);
        if (o.type === 'visit') expect(locationById.has(o.location)).toBe(true);
        if (o.type === 'rank') expect(RANKS.some((r) => r.level === o.level)).toBe(true);
      }
      expect(q.rewards.savoir ?? 0).toBeGreaterThanOrEqual(20);
      expect(q.rewards.savoir ?? 0).toBeLessThanOrEqual(50);
      checkReward(q.id, q.rewards);
      questTier(q); // pas de cycle
    }
  });

  it('les leçons de la bible existent dans lessons.ts (quand elles y sont écrites)', () => {
    for (const l of LESSONS) {
      const b = BIBLE_LESSONS[l.id];
      if (!b) continue;
      expect([...l.teaches].sort()).toEqual([...b.teaches].sort());
    }
  });

  it('références des commissions', () => {
    for (const c of COMMISSION_TEMPLATES) {
      expect(locationById.has(c.location), c.id).toBe(true);
      for (const g of c.requiresGlyphs) expect(glyphById.has(g), `${c.id} : ${g}`).toBe(true);
      expect(c.reward.savoir ?? 0).toBeGreaterThanOrEqual(6);
      expect(c.reward.savoir ?? 0).toBeLessThanOrEqual(12);
      if (c.text.includes('{power}')) expect(c.powerRange, c.id).toBeDefined();
      checkReward(c.id, c.reward);
    }
  });
});

// ─────────── Énigmes : rejouer la solution de référence ───────────

describe('énigmes', () => {
  for (const p of PUZZLES) {
    it(`${p.id} : la solution de référence résout l’énigme`, () => {
      const scene = createScene(p);
      expect(puzzleSolved(scene, p), 'résolue avant tout lancer').toBe(false);
      const allowed = new Set(p.requiresGlyphs);
      for (const [i, step] of p.solution.entries()) {
        for (const g of draftGlyphs(step.draft)) expect(allowed.has(g), `${p.id} #${i} : ${g} hors requiresGlyphs`).toBe(true);
        expect(step.draft.ink).toBe('commune');
        const effect = readSeal(step.draft);
        expect(['stable', 'instable'], `${p.id} #${i} : ${effect.notes.map((n) => n.text).join(' / ')}`).toContain(effect.status);
        if (step.target) {
          expect(reachable(scene, effect).map((e) => e.id), `${p.id} #${i} : cible`).toContain(step.target);
        }
        const out = castInScene(scene, effect, step.target, p.rules ?? []);
        expect(out.ok, `${p.id} #${i} : ${out.lines.join(' ')}`).toBe(true);
        expect(scene.transgression).toBe(false);
      }
      expect(scene.inkSpent).toBeLessThanOrEqual(p.inkBudget);
      expect(puzzleSolved(scene, p), `${p.id} non résolue : ${JSON.stringify(scene.entities.map((e) => [e.id, e.zone, [...e.tags]]))}`).toBe(true);
    });
  }

  it('courbe : les 4 premières énigmes n’utilisent que les glyphes de rang 0', () => {
    for (const p of PUZZLES.slice(0, 4)) expect(puzzleTier(p), p.id).toBe(0);
  });

  it('chaque énigme est référencée par une quête', () => {
    const referenced = new Set(QUESTS.flatMap((q) => q.objectives.flatMap((o) => (o.type === 'puzzle' ? [o.puzzle] : []))));
    for (const p of PUZZLES) expect(referenced.has(p.id), p.id).toBe(true);
  });

  it('rang 3 : au moins deux énigmes, et le cercle double ne sert qu’à partir du rang 2', () => {
    expect(PUZZLES.filter((p) => puzzleTier(p) === 3).length).toBeGreaterThanOrEqual(2);
    for (const p of PUZZLES)
      for (const s of p.solution)
        if (s.draft.circle === 'double') expect(puzzleTier(p)).toBeGreaterThanOrEqual(2);
  });

  it('l’Interdit : ancrer un sceau sur un être vivant est une transgression', () => {
    const p = puzzleById.get('p-salle-des-sceaux')!;
    const scene = createScene(p);
    castInScene(scene, readSeal({ circle: 'simple', core: 'lueur', ring: ['persistance', 'ancrage', null], ink: 'commune' }), 'heron', p.rules);
    expect(scene.transgression).toBe(true);
  });

  it('fausses pistes instructives', () => {
    // La Sphère amplifiée brise la fiole de la volière.
    const v = puzzleById.get('p-oiseaux-de-papier')!;
    let scene = createScene(v);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['sphere', 'ascension', 'amplification'], ink: 'commune' }), undefined, v.rules);
    expect(scene.entities.find((e) => e.id === 'fiole')!.tags.has('brise')).toBe(true);
    // Spirale et Rayon voisins dans le cercle simple : trop faible pour arracher un pieu.
    const pg = puzzleById.get('p-pieux-gris')!;
    scene = createScene(pg);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['rayon', 'spirale', null], ink: 'commune' }), 'pieu-haut', pg.rules);
    expect(scene.entities.find((e) => e.id === 'pieu-haut')!.tags.has('arrache')).toBe(false);
    // … mais l’ordre compte (jalon 0.2) : la Spirale en tête du sceau stabilise assez pour arracher.
    scene = createScene(pg);
    castInScene(scene, readSeal({ circle: 'simple', core: 'souffle', ring: ['spirale', 'rayon', null], ink: 'commune' }), 'pieu-haut', pg.rules);
    expect(scene.entities.find((e) => e.id === 'pieu-haut')!.tags.has('arrache')).toBe(true);
    // Le gué se franchit aussi par un pont de pierre (solutions multiples).
    const g = puzzleById.get('p-gue-du-confluent')!;
    scene = createScene(g);
    castInScene(scene, readSeal({ circle: 'simple', core: 'roche', ring: ['rempart', null, null], ink: 'commune' }), 'gue', g.rules);
    expect(scene.entities.find((e) => e.id === 'gue')!.tags.has('praticable')).toBe(true);
  });
});

// ─────────── Commissions : chaque modèle est satisfaisable ───────────

const S = (core: string, ring: (string | null)[], circle = 'simple'): SealDraft => {
  const slots = circleById.get(circle)!.slots;
  return { circle, core, ring: [...ring, ...Array(slots - ring.length).fill(null)], ink: 'commune' };
};

/** Dessin de référence par modèle, valable à la puissance MAXIMALE de powerRange. */
const COMMISSION_REFERENCE: Record<string, SealDraft> = {
  'c-four-de-firmin': S('flamme', []),
  'c-lanterne-du-clocher': S('flamme', ['rayon']),
  'c-farine-humide': S('souffle', []),
  'c-abreuvoir': S('onde', ['amplification']),
  'c-cheminee-de-tibo': S('flamme', []),
  'c-brume-du-marche': S('souffle', ['rayon', 'amplification']),
  'c-feu-de-la-saint-jean': S('flamme', ['amplification']),
  'c-defi-d-oriane': S('flamme', ['amplification']),
  'c-muret-de-l-enclos': S('roche', ['persistance']),
  'c-semis-de-jessamine': S('seve', ['amplification']),
  'c-veilleuse-d-odile': S('lueur', ['persistance']),
  'c-barque-au-large': S('souffle', ['elan', 'amplification']),
  'c-malle-du-grenier': S('souffle', ['ascension', 'amplification']),
  'c-potager-de-clemence': S('onde', ['sphere']),
  'c-vitraux-de-la-chapelle': S('lueur', ['sphere', 'attenuation']),
  'c-etal-du-poissonnier': S('givre', ['persistance']),
  'c-ailes-du-moulin': S('souffle', ['courant', 'amplification']),
  'c-passerelle-de-glace': S('givre', ['rempart']),
  'c-forge-d-hector': S('onde', ['flamme', 'liaison', 'equilibre']),
  'c-clefs-de-basile': S('onde', ['rayon', 'attraction']),
  'c-escalier-du-phare': S('lueur', ['miroir']),
  'c-pepiniere': S('seve', ['onde', 'liaison']),
  'c-allumettes-d-oriane': S('flamme', ['ephemere']),
  'c-cave-inondee': S('onde', ['inversion'], 'double'),
  'c-balise-du-confluent': S('lueur', ['persistance', 'ancrage']),
  'c-lampes-du-seuil': S('lueur', ['seuil']),
  'c-tourbillon-des-carriers': S('souffle', ['spirale']),
};

describe('commissions', () => {
  for (const c of COMMISSION_TEMPLATES) {
    it(`${c.id} est satisfaisable avec les glyphes requis`, () => {
      const draft = COMMISSION_REFERENCE[c.id];
      expect(draft, `dessin de référence manquant pour ${c.id}`).toBeDefined();
      for (const g of draftGlyphs(draft)) expect(c.requiresGlyphs, `${c.id} : ${g}`).toContain(g);
      const tier = Math.max(...c.requiresGlyphs.map((g) => BIBLE_LESSONS[glyphToLesson.get(g)!].rank));
      expect(circleById.get(draft.circle)!.rank).toBeLessThanOrEqual(Math.max(tier, 0));
      const req: SpellRequirement = { ...c.requirement };
      if (c.powerRange) req.minPower = c.powerRange[1];
      const effect = readSeal(draft);
      expect(meetsRequirement(effect, req), `${c.id} : ${unmetRequirements(effect, req).join(' ')}`).toBe(true);
    });
  }

  it('assez de commandes de rang 0 pour le chapitre 1 (au moins 3 tirables)', () => {
    const rank0 = COMMISSION_TEMPLATES.filter((c) => c.requiresGlyphs.every((g) => BIBLE_LESSONS[glyphToLesson.get(g)!].rank === 0));
    expect(rank0.length).toBeGreaterThanOrEqual(3);
    // Dès la leçon du premier trait et du Rayon, au moins 3 commandes sont possibles.
    const early = COMMISSION_TEMPLATES.filter((c) => c.requiresGlyphs.every((g) => ['flamme', 'rayon', 'onde', 'souffle'].includes(g)));
    expect(early.length).toBeGreaterThanOrEqual(3);
    for (const c of rank0) expect(START_LOCATIONS, c.id).toContain(c.location);
  });
});

// ─────────── Progression : jamais de blocage ───────────

describe('progression', () => {
  it('chaque quête ne demande que des lieux déjà débloqués', () => {
    for (const q of QUESTS) {
      const locs = locationsFor(q);
      for (const o of q.objectives) {
        if (o.type === 'visit') expect(locs.has(o.location), `${q.id} : ${o.location}`).toBe(true);
        if (o.type === 'puzzle') expect(locs.has(puzzleById.get(o.puzzle)!.location), `${q.id} : ${o.puzzle}`).toBe(true);
      }
    }
  });

  it('chaque énigme de quête utilise des glyphes enseignés par la quête ou ses prérequis', () => {
    for (const q of QUESTS) {
      const taught = glyphsTaughtBy(q);
      for (const o of q.objectives)
        if (o.type === 'puzzle')
          for (const g of puzzleById.get(o.puzzle)!.requiresGlyphs) expect(taught.has(g), `${q.id} / ${o.puzzle} : ${g}`).toBe(true);
    }
  });

  it('les leçons de rang r ne sont exigées qu’après un objectif de rang r (fil principal)', () => {
    // Une quête qui exige une leçon de rang r doit avoir, elle ou ses prérequis, un objectif « rang ≥ r ».
    for (const q of QUESTS) {
      const maxRankObjective = Math.max(
        0,
        ...[...ancestry(q.id)].flatMap((a) => questById.get(a)!.objectives.flatMap((o) => (o.type === 'rank' ? [o.level] : []))),
      );
      for (const o of q.objectives)
        if (o.type === 'lesson' && q.main) expect(BIBLE_LESSONS[o.lesson].rank, `${q.id} : ${o.lesson}`).toBeLessThanOrEqual(maxRankObjective);
    }
  });

  it('les rangs 1, 2 et 3 sont atteignables par le contenu de palier inférieur', () => {
    // Somme prudente : leçons + énigmes + quêtes jouables au palier r (sans découvertes, signatures ni commissions).
    for (const r of [0, 1, 2]) {
      const lessons = Object.entries(BIBLE_LESSONS)
        .filter(([, l]) => l.rank <= r)
        .reduce((s, [id]) => s + lessonSavoir(id), 0);
      const puzzles = PUZZLES.filter((p) => puzzleTier(p) <= r).reduce((s, p) => s + (p.rewards.savoir ?? 0), 0);
      const quests = QUESTS.filter((q) => questTier(q) <= r).reduce((s, q) => s + (q.rewards.savoir ?? 0), 0);
      const total = lessons + puzzles + quests;
      const next = RANKS.find((x) => x.level === r + 1)!.savoir;
      expect(total, `palier ${r} : ${lessons} (leçons) + ${puzzles} (énigmes) + ${quests} (quêtes) < ${next}`).toBeGreaterThanOrEqual(next);
    }
  });

  it('le fil principal suit l’ordre des chapitres', () => {
    for (const q of QUESTS)
      for (const r of q.requires) expect(questById.get(r)!.chapter, `${q.id} → ${r}`).toBeLessThanOrEqual(q.chapter);
    const tiers = MAIN_QUESTS.map((id) => questTier(questById.get(id)!));
    for (let i = 1; i < tiers.length; i++) expect(tiers[i]).toBeGreaterThanOrEqual(tiers[i - 1]);
  });

  it('recettes et cercles cités existent', () => {
    expect(INK_RECIPES.length).toBeGreaterThan(0);
    expect(CIRCLES.length).toBeGreaterThan(0);
    expect(GLYPHS.length).toBeGreaterThan(0);
  });
});
