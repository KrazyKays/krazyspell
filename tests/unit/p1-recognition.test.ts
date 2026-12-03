import { describe, expect, it } from 'vitest';
import { arrowShape, quantizeDir } from '../../src/core/arrow';
import { calibrationPlan, choosePersonal, evaluate, toFlat, type Sample } from '../../src/core/evaluate';
import type { P } from '../../src/core/geometry';
import { GLYPHS, type GlyphId } from '../../src/core/glyphs';
import { Q } from '../../src/core/grid';
import { cleanShape, Recognizer, referenceStrokes, spiralIndex } from '../../src/core/recognize';
import { readSheet, type Stroke } from '../../src/core/sheet';
import { rng, synth } from './synth';

/** Noms de travail (MAGIE § 2.2) : n'existent que dans la documentation et les tests. */
const NAME: Record<GlyphId, string> = {
  g01: 'Feu', g02: 'Eau', g03: 'Vent', g04: 'Pierre', g05: 'Lumière', g06: 'Sève', g07: 'Inversion',
  g08: 'Élan', g09: 'Tourbillon', g10: 'Tenue', g11: 'Guet', g12: 'Bord', g13: 'Garde', g14: 'Miroir',
};

const rec = new Recognizer();

function circle(cx: number, cy: number, r: number, sides = 64): P[] {
  const pts: P[] = [];
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    pts.push({ x: Math.round((cx + r * Math.cos(a)) * Q), y: Math.round((cy + r * Math.sin(a)) * Q) });
  }
  return pts;
}

let nextId = 1;
const stroke = (pts: P[], t0 = 0, t1 = t0 + 400): Stroke => ({ id: nextId++, pts, pointer: 'touch', loupe: false, t0, t1 });
/** Glyphe synthétique en traits horodatés, rapprochés dans le temps (un seul groupe). */
const glyphStrokes = (id: GlyphId, cx: number, cy: number, size: number, seed: number, t = 10_000, variant = 0) =>
  synth(referenceStrokes(id, variant), rng(seed), { cx: cx * Q, cy: cy * Q, size, shuffle: false }).map((s, i) => stroke(s, t + i * 600, t + i * 600 + 400));

describe('reconnaissance des 14 glyphes (tracés synthétiques)', () => {
  it('top-1 ≥ 97 % à n’importe quelle rotation, taille, ondulation, ordre et sens', () => {
    const r = rng(21);
    let ok = 0;
    let total = 0;
    const misses: string[] = [];
    for (const g of GLYPHS)
      for (let v = 0; v < g.templates.length; v++)
        for (let i = 0; i < 20; i++) {
          const res = rec.recognize(synth(referenceStrokes(g.id, v), r, { angle: r() * 360, size: 48 + r() * 120, wobble: 0.02 + r() * 0.03 }));
          total++;
          if (res.status !== 'non-lu' && res.ranked[0].id === g.id) ok++;
          else misses.push(`${NAME[g.id]}→${res.status === 'non-lu' ? '∅' : NAME[res.ranked[0].id]}`);
        }
    expect(ok / total, misses.join(', ')).toBeGreaterThanOrEqual(0.97);
  });

  it('aucune paire de glyphes ne se confond à 3 % ou plus', () => {
    const r = rng(5);
    const n: Record<string, number> = {};
    const conf: Record<string, number> = {};
    for (const g of GLYPHS)
      for (let i = 0; i < 30; i++) {
        const res = rec.recognize(synth(referenceStrokes(g.id, i % g.templates.length), r, { angle: (r() - 0.5) * 60, size: 48 + r() * 120 }));
        n[g.id] = (n[g.id] ?? 0) + 1;
        const got = res.ranked[0]?.id;
        if (res.status !== 'non-lu' && got !== g.id) {
          const key = [g.id, got].sort().join('/');
          conf[key] = (conf[key] ?? 0) + 1;
        }
      }
    for (const [key, k] of Object.entries(conf)) {
      const [a, b] = key.split('/') as GlyphId[];
      expect(k / (n[a] + n[b]), `${NAME[a]} / ${NAME[b]}`).toBeLessThan(0.03);
    }
  });

  it('l’ordre et le sens des traits sont indifférents', () => {
    const r = rng(9);
    for (const g of GLYPHS) {
      const s = synth(referenceStrokes(g.id), r, { shuffle: false });
      const a = rec.recognize(s);
      const b = rec.recognize([...s].reverse().map((t) => [...t].reverse()));
      expect(b.ranked[0].id, NAME[g.id]).toBe(a.ranked[0].id);
    }
  });

  it('lit le sens de la spirale sur la forme, pas sur le geste (A11)', () => {
    const r = rng(13);
    for (const variant of [0, 1])
      for (let i = 0; i < 20; i++) {
        const s = synth(referenceStrokes('g09', variant), r, { angle: r() * 360, size: 60 + r() * 100 });
        const reversed = s.map((t) => [...t].reverse());
        for (const strokes of [s, reversed]) {
          const res = rec.recognize(strokes);
          expect(res.ranked[0].id).toBe('g09');
          expect(res.ranked[0].template.variant).toBe(variant);
          expect(spiralIndex(strokes)).toBe(spiralIndex(s));
        }
      }
    expect(spiralIndex(referenceStrokes('g09', 0))).toBe(-spiralIndex(referenceStrokes('g09', 1)));
  });

  // Une rature est faite de demi-tours serrés : le trait repart presque sur lui-même (chaque
  // passage décale de moins de 15 % de la largeur). Un aller-retour plus ouvert, pointes à 30° ou
  // plus, est géométriquement un zigzag de feu, et les feux du joueur ont des pointes de 20 à 37° :
  // ceux-là sont lus comme un glyphe, c'est voulu. Le plafond de 2 % (PROTOTYPE § 5.2) se mesure
  // sur les gribouillis réels du joueur (#/calibration ; 0 sur 10 dans son corpus). Sous une case,
  // le tremblement du doigt brouille les demi-tours : une rature minuscule peut passer.
  it('les ratures (allers-retours serrés) sont lues comme un glyphe dans moins de 3 % des cas', () => {
    const r = rng(17);
    let accepted = 0;
    for (let i = 0; i < 300; i++) {
      const w = Q + r() * 1.5 * Q; // on rature un élément : au moins une case de large
      const k = 3 + Math.floor(r() * 6);
      const h = k * w * (0.03 + r() * 0.12);
      const a = r() * 6.28;
      const pts: P[] = [];
      for (let j = 0; j <= k * 8; j++) {
        const t = j / 8;
        const x = (t % 2 < 1 ? t % 1 : 1 - (t % 1)) * w - w / 2 + (r() - 0.5) * 6;
        const y = (j / (k * 8)) * h - h / 2 + (r() - 0.5) * 6;
        pts.push({ x: Math.round(250 + x * Math.cos(a) - y * Math.sin(a)), y: Math.round(250 + x * Math.sin(a) + y * Math.cos(a)) });
      }
      if (rec.recognize([pts]).status === 'lu' || arrowShape([pts])) accepted++;
    }
    expect(accepted / 300).toBeLessThan(0.03);
  });

  it('est déterministe', () => {
    const s = synth(referenceStrokes('g05'), rng(1));
    const a = rec.recognize(s);
    const b = new Recognizer().recognize(s);
    expect(b.ranked.map((c) => [c.id, c.d, c.angle])).toEqual(a.ranked.map((c) => [c.id, c.d, c.angle]));
  });

  it('nettoie en posant la forme propre à la position, la taille et l’orientation du tracé (R3)', () => {
    const s = synth(referenceStrokes('g13'), rng(4), { angle: 30, cx: 300, cy: 200, size: 100, wobble: 0.01, jitter: 0 });
    const res = rec.recognize(s);
    const clean = cleanShape(res);
    expect(clean).toHaveLength(2);
    const all = clean.flat();
    const cx = all.reduce((a, p) => a + p.x, 0) / all.length;
    const cy = all.reduce((a, p) => a + p.y, 0) / all.length;
    expect(Math.abs(cx - 300)).toBeLessThan(8);
    expect(Math.abs(cy - 200)).toBeLessThan(8);
    // Les bras de la croix propre sont penchés de 30° (à 90° près) comme le tracé.
    const [a, b] = clean[0];
    const deg = ((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 360) % 90;
    expect(Math.min(Math.abs(deg - 30), Math.abs(deg - 30 - 90), Math.abs(deg + 60))).toBeLessThan(6);
  });

  it('reconnaît un glyphe en moins de 30 ms en moyenne', () => {
    const r = rng(2);
    const samples = GLYPHS.map((g) => synth(referenceStrokes(g.id), r, { angle: r() * 360 }));
    const t = performance.now();
    for (const s of samples) rec.recognize(s);
    expect((performance.now() - t) / samples.length).toBeLessThan(30);
  });
});

describe('flèches', () => {
  const tail = { x: 4.5 * Q, y: 4.5 * Q };
  function arrow(dir: number, len = 2.5, oneStroke = true, tipFirst = false): P[][] {
    const d = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][dir];
    const norm = Math.hypot(d[0], d[1]);
    const ux = d[0] / norm;
    const uy = d[1] / norm;
    const tip = { x: tail.x + ux * len * Q, y: tail.y + uy * len * Q };
    const b = 0.4 * Q;
    const barb = (s: number) => ({ x: Math.round(tip.x - b * (ux * 0.87 - s * uy * 0.5)), y: Math.round(tip.y - b * (uy * 0.87 + s * ux * 0.5)) });
    const t = { x: Math.round(tip.x), y: Math.round(tip.y) };
    const shaft = [tail, { x: (tail.x + t.x) / 2 + 1, y: (tail.y + t.y) / 2 }, t].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
    if (oneStroke) {
      const s = [...shaft, barb(1), t, barb(-1)];
      return [tipFirst ? s.reverse() : s];
    }
    return [tipFirst ? [...shaft].reverse() : shaft, [barb(1), t, barb(-1)]];
  }

  it('la direction vient de la pointe, en un ou deux traits, dans les deux sens de tracé', () => {
    for (let dir = 0; dir < 8; dir++)
      for (const one of [true, false])
        for (const tipFirst of [false, true]) {
          const shape = arrowShape(arrow(dir, 2.5, one, tipFirst));
          expect(shape, `dir ${dir}`).not.toBeNull();
          expect(quantizeDir(shape!.tip.x - shape!.tail.x, shape!.tip.y - shape!.tail.y)).toBe(dir);
        }
  });

  it('un trait sans pointe, une croix, un V ou une double barre ne sont pas des flèches', () => {
    expect(arrowShape([[{ x: 0, y: 0 }, { x: 200, y: 0 }]])).toBeNull();
    for (const id of ['g13', 'g14', 'g08'] as GlyphId[]) expect(arrowShape(synth(referenceStrokes(id), rng(3), { size: 150 })), NAME[id]).toBeNull();
    expect(arrowShape([[{ x: 0, y: 0 }, { x: 100, y: 150 }, { x: 200, y: 0 }]])).toBeNull();
  });

  it('une pointe en aller-retour dont le retour manque la pointe reste une flèche (cas réel au doigt)', () => {
    const pts = [{ x: 269, y: 346 }, { x: 485, y: 346 }, { x: 468, y: 332 }, { x: 484, y: 340 }, { x: 464, y: 362 }];
    expect(arrowShape([pts])).toEqual({ tip: { x: 485, y: 346 }, tail: { x: 269, y: 346 } });
  });

  it('une longue flèche dont une barbe se replie près de la hampe reste lue (tracé de la CI)', () => {
    const pts = [[269, 346], [485, 346], [483, 345], [479, 343], [474, 339], [470, 336], [466, 332], [468, 332], [471, 334], [475, 336], [480, 337], [485, 340], [483, 345], [480, 349], [476, 353], [474, 356], [464, 362]].map(([x, y]) => ({ x, y }));
    expect(arrowShape([pts])).toEqual({ tip: { x: 485, y: 346 }, tail: { x: 269, y: 346 } });
  });

  it('une flèche tremblée reste lue dans la bonne direction', () => {
    const r = rng(31);
    let ok = 0;
    for (let i = 0; i < 160; i++) {
      const dir = i % 8;
      const [s] = arrow(dir, 1.5 + r() * 4, true, r() < 0.5);
      const noisy = s.flatMap((p, j) => {
        if (j === 0) return [p];
        const q = s[j - 1];
        const k = Math.max(1, Math.ceil(Math.hypot(p.x - q.x, p.y - q.y) / 6));
        return Array.from({ length: k }, (_, m) => ({ x: Math.round(q.x + ((p.x - q.x) * (m + 1)) / k + (r() - 0.5) * 4), y: Math.round(q.y + ((p.y - q.y) * (m + 1)) / k + (r() - 0.5) * 4) }));
      });
      const shape = arrowShape([noisy]);
      if (shape && quantizeDir(shape.tip.x - shape.tail.x, shape.tip.y - shape.tail.y) === dir) ok++;
    }
    expect(ok / 160).toBeGreaterThanOrEqual(0.95);
  });

  it('une flèche courte (moins d’une case) n’est pas lue', () => {
    expect(arrowShape(arrow(0, 0.7))).toBeNull();
  });
});

describe('lecture de la feuille (P1)', () => {
  const N = 9;

  it('un glyphe tracé dans un contour est lu, nettoyé et rattaché au contour ; son encre suit le palier', () => {
    const c = stroke(circle(4.5, 4.5, 2.2));
    const g = glyphStrokes('g13', 4.5, 4.5, 130, 1);
    const view = readSheet([c, ...g], N);
    expect(view.elements.map((e) => e.kind)).toEqual(['contour', 'glyphe']);
    const e = view.elements[1];
    if (e.kind !== 'glyphe') throw new Error();
    expect(e.glyph).toBe('g13');
    expect(e.contour).toBe(c.id);
    expect(e.strokeIds).toEqual(g.map((s) => s.id));
    expect(e.palier).toBe(2);
    expect(e.ink).toBe(2); // Garde : opérateur, coût fixe
    expect(view.ink).toBe(Math.ceil(view.elements[0].kind === 'contour' ? view.elements[0].ink + 2 : 0));
  });

  it('le palier de taille d’une matière se paie (petit ×0,5, grand ×1,5)', () => {
    const c = stroke(circle(4.5, 4.5, 2.2));
    const small = readSheet([c, ...glyphStrokes('g02', 4.5, 4.5, 50, 2)], N).elements[1];
    const big = readSheet([c, ...glyphStrokes('g02', 4.5, 4.5, 230, 2)], N).elements[1];
    if (small.kind !== 'glyphe' || big.kind !== 'glyphe') throw new Error(`${small.kind} ${big.kind}`);
    expect([small.palier, big.palier]).toEqual([1, 3]);
    expect([small.ink, big.ink]).toEqual([0.8, 2.4]);
  });

  it('un glyphe hors de tout contour n’est pas lu', () => {
    const view = readSheet(glyphStrokes('g01', 2, 2, 90, 3), N);
    expect(view.elements).toMatchObject([{ kind: 'brut', reason: 'hors-zone' }]);
    expect(view.ink).toBe(0);
  });

  it('les traits d’un glyphe se groupent s’ils se suivent de près ; au-delà de 1,5 s, non', () => {
    const c = stroke(circle(4.5, 4.5, 2.2));
    const [a, b] = synth(referenceStrokes('g13'), rng(5), { cx: 4.5 * Q, cy: 4.5 * Q, size: 90, shuffle: false });
    const near = readSheet([c, stroke(a, 1000, 1300), stroke(b, 1700, 2000)], N);
    expect(near.elements.map((e) => e.kind)).toEqual(['contour', 'glyphe']);
    const far = readSheet([c, stroke(a, 1000, 1300), stroke(b, 4000, 4300)], N);
    // Deux éléments séparés (chaque moitié est lue pour elle-même, glyphe ou non).
    expect(far.elements).toHaveLength(3);
    expect(far.elements.slice(1).every((e) => e.strokeIds.length === 1)).toBe(true);
  });

  it('une étoile ou un huit fermés ne sont pas des contours ; une petite boucle dans un contour non plus', () => {
    const c = stroke(circle(4.5, 4.5, 3));
    for (const id of ['g05', 'g07'] as GlyphId[]) {
      const view = readSheet([c, ...glyphStrokes(id, 4.5, 4.5, 150, 6)], N);
      expect(view.contours, NAME[id]).toBe(1);
      expect(view.elements[1]).toMatchObject({ kind: 'glyphe', glyph: id });
    }
    const eye = readSheet([c, ...glyphStrokes('g11', 4.5, 4.5, 130, 7)], N);
    expect(eye.contours).toBe(1);
    expect(eye.elements[1]).toMatchObject({ kind: 'glyphe', glyph: 'g11' });
  });

  it('une flèche qui part d’un contour : direction, longueur hors du contour, redressement, encre', () => {
    const c = stroke(circle(2.5, 4.5, 1.47)); // 3×3 autour de c5
    const shaft = [{ x: 2.5 * Q, y: 4.5 * Q }, { x: 6.3 * Q, y: 4.5 * Q }];
    const tip = shaft[1];
    const a = stroke([...shaft, { x: tip.x - 25, y: tip.y - 18 }, tip, { x: tip.x - 25, y: tip.y + 18 }].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })));
    const view = readSheet([c, a], N);
    const e = view.elements[1];
    expect(e).toMatchObject({ kind: 'fleche', dir: 0, length: 3, contour: c.id, relay: null });
    if (e.kind !== 'fleche') throw new Error();
    expect(e.from).toEqual({ x: 2.5 * Q, y: 4.5 * Q });
    expect(e.to).toEqual({ x: 6.5 * Q, y: 4.5 * Q });
    expect(e.ink).toBeCloseTo(4.3);
  });

  it('une flèche dont la pointe tombe dans un autre contour est un relais', () => {
    const a = stroke(circle(1.5, 4.5, 1.05));
    const b = stroke(circle(6.5, 4.5, 1.05));
    const tip = { x: 6.4 * Q, y: 4.5 * Q };
    const f = stroke([{ x: 1.5 * Q, y: 4.5 * Q }, tip, { x: tip.x - 25, y: tip.y - 18 }, tip, { x: tip.x - 25, y: tip.y + 18 }].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })));
    expect(readSheet([a, b, f], N).elements[2]).toMatchObject({ kind: 'fleche', relay: b.id });
  });

  it('au plus 4 glyphes par contour : le cinquième reste brut', () => {
    const c = stroke(circle(4.5, 4.5, 4));
    const spots = [[2.5, 2.5], [6.5, 2.5], [2.5, 6.5], [6.5, 6.5], [4.5, 4.5]];
    const gs = spots.flatMap(([x, y], i) => glyphStrokes('g01', x, y, 80, 30 + i, 10_000 * (i + 1)));
    const view = readSheet([c, ...gs], N);
    expect(view.glyphs).toBe(4);
    expect(view.elements[5]).toMatchObject({ kind: 'brut', reason: 'en-trop' });
  });

  it('un choix entre deux formes ambiguës est respecté', () => {
    const c = stroke(circle(4.5, 4.5, 2.2));
    const g = glyphStrokes('g12', 4.5, 4.5, 100, 8);
    const key = g.map((s) => s.id).join(',');
    const view = readSheet([c, ...g], N, { choices: new Map([[key, 'g04' as GlyphId]]) });
    expect(view.elements[1]).toMatchObject({ kind: 'glyphe', glyph: 'g04', status: 'lu' });
  });

  it('ce que rend la feuille ne contient ni nom de glyphe ni effet (R1, R3)', () => {
    const c = stroke(circle(4.5, 4.5, 2.2));
    const view = readSheet([c, ...glyphStrokes('g01', 4.5, 4.5, 90, 1)], N);
    const json = JSON.stringify(view).toLowerCase();
    for (const name of Object.values(NAME)) expect(json).not.toContain(name.toLowerCase());
    for (const w of ['brûle', 'chauffe', 'mouille', 'effet', 'dégât']) expect(json).not.toContain(w);
  });
});

describe('étalonnage', () => {
  it('le plan compte 105 tracés, reproductible à graine égale', () => {
    const a = calibrationPlan(9, 42);
    expect(a).toHaveLength(105);
    expect(calibrationPlan(9, 42)).toEqual(a);
    expect(a.filter((p) => p.kind === 'glyphe')).toHaveLength(75);
    expect(a.filter((p) => p.kind === 'contour')).toHaveLength(10);
  });

  it('évalue un corpus et en tire au plus 3 modèles personnels par forme', { timeout: 60_000 }, () => {
    const r = rng(77);
    const samples: Sample[] = [];
    for (const p of calibrationPlan(9, 3)) {
      if (p.kind === 'glyphe') {
        const s = synth(referenceStrokes(p.id, p.variant), r, { angle: p.angle + (r() - 0.5) * 20, size: p.mode === 'petit' ? 60 : 110 });
        samples.push({ prompt: p, strokes: toFlat(s), pointer: 'touch' });
      } else if (p.kind === 'contour') {
        const xs = p.cells.map((c) => c % 9);
        const ys = p.cells.map((c) => Math.floor(c / 9));
        const cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
        const rx = (Math.max(...xs) - Math.min(...xs) + 1) / 2 + 0.25;
        const ry = (Math.max(...ys) - Math.min(...ys) + 1) / 2 + 0.25;
        const pts: P[] = [];
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.9;
          pts.push({ x: Math.round((cx + rx * k * Math.cos(a)) * Q), y: Math.round((cy + ry * k * Math.sin(a)) * Q) });
        }
        samples.push({ prompt: p, strokes: toFlat([pts]), pointer: 'touch' });
      }
    }
    const report = evaluate(samples);
    expect(report.top1Reference!).toBeGreaterThanOrEqual(0.9);
    expect(report.top1Personal!).toBeGreaterThanOrEqual(0.9);
    expect(report.contours.total).toBe(10);
    expect(report.contours.cellErrors / report.contours.cells).toBeLessThan(0.05);
    const personal = choosePersonal(samples);
    const per: Record<string, number> = {};
    for (const t of personal.templates) per[t.id] = (per[t.id] ?? 0) + 1;
    expect(Math.max(...Object.values(per))).toBeLessThanOrEqual(6); // 3 par sens de spirale au plus
    for (const [id, k] of Object.entries(per)) if (id !== 'g09') expect(k).toBeLessThanOrEqual(3);
  });
});
