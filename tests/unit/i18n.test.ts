import { describe, it, expect } from 'vitest';
import { UI_EN } from '../../src/i18n/en/ui';
import { DATA_EN } from '../../src/i18n/en/data';
import { GLYPHS, CIRCLES, INKS } from '../../src/data/glyphs';
import { ELEMENTS } from '../../src/data/elements';
import { INK_RECIPES, LOCATIONS, MATERIALS, RANKS } from '../../src/data/world';
import { CHARACTERS } from '../../src/data/characters';
import { TOOLS } from '../../src/data/tools';
import { WEATHERS } from '../../src/data/weather';
import { TAG_LABELS } from '../../src/ui/sceneView';
import { FAMILY_NAMES } from '../../src/ui/glyph';

// Même lecture que scripts/i18n-extract.mjs : chaînes littérales passées à t('…'),
// dans tous les fichiers de src/ui et dans src/main.ts (lus en texte brut via Vite).
const SOURCES = import.meta.glob(['../../src/ui/**/*.ts', '../../src/main.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const keys = new Set<string>();
for (const src of Object.values(SOURCES)) {
  for (const m of src.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'"));
}

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('traduction anglaise de l’interface', () => {
  it('trouve les chaînes de l’interface', () => {
    expect(Object.keys(SOURCES).some((f) => f.endsWith('src/main.ts'))).toBe(true);
    expect(Object.keys(SOURCES).length).toBeGreaterThan(20);
    expect(keys.size).toBeGreaterThan(400);
  });

  it('chaque clé t(…) de src/ui et src/main.ts a une traduction', () => {
    const missing = [...keys].filter((k) => !(k in UI_EN));
    expect(missing).toEqual([]);
  });

  it('aucune traduction n’est vide', () => {
    const empty = Object.entries(UI_EN).filter(([, v]) => !v.trim());
    expect(empty).toEqual([]);
  });

  it('les variables {x} de la clé se retrouvent dans la traduction', () => {
    const bad = Object.entries(UI_EN).filter(([k, v]) => vars(k).join() !== vars(v).join());
    expect(bad).toEqual([]);
  });

  it('les espaces de bord sont conservés (fragments concaténés)', () => {
    const bad = Object.entries(UI_EN).filter(([k, v]) => /^\s/.test(k) !== /^\s/.test(v) || /\s$/.test(k) !== /\s$/.test(v));
    expect(bad).toEqual([]);
  });

  it('les libellés des tags et des familles de glyphes sont traduits', () => {
    const labels = [...Object.values(TAG_LABELS), ...Object.values(FAMILY_NAMES)];
    expect(labels.filter((l) => !UI_EN[l])).toEqual([]);
  });
});

describe('surcouche anglaise des données', () => {
  it('chaque glyphe a son nom, son résumé, ses 3 propriétés et sa légende', () => {
    for (const g of GLYPHS) {
      const o = DATA_EN.glyphs?.[g.id];
      expect(o?.name?.trim(), g.id).toBeTruthy();
      expect(o?.summary?.trim(), g.id).toBeTruthy();
      expect(o?.lore?.trim(), g.id).toBeTruthy();
      expect(o?.properties?.length, g.id).toBe(g.properties.length);
      expect(o?.runeName, `${g.id} : le nom de rune ne se traduit pas`).toBeUndefined();
    }
  });

  it('chaque élément a son nom et sa description', () => {
    for (const id of Object.keys(ELEMENTS)) {
      expect(DATA_EN.elements?.[id]?.name?.trim(), id).toBeTruthy();
      expect(DATA_EN.elements?.[id]?.description?.trim(), id).toBeTruthy();
    }
  });

  it('chaque lieu a son nom et sa description', () => {
    for (const l of LOCATIONS) {
      expect(DATA_EN.locations?.[l.id]?.name?.trim(), l.id).toBeTruthy();
      expect(DATA_EN.locations?.[l.id]?.description?.trim(), l.id).toBeTruthy();
    }
  });

  it('la surcouche ne vise que des identifiants existants', () => {
    const glyphIds = new Set(GLYPHS.map((g) => g.id));
    const locIds = new Set(LOCATIONS.map((l) => l.id));
    expect(Object.keys(DATA_EN.glyphs ?? {}).filter((id) => !glyphIds.has(id))).toEqual([]);
    expect(Object.keys(DATA_EN.locations ?? {}).filter((id) => !locIds.has(id))).toEqual([]);
    expect(Object.keys(DATA_EN.elements ?? {}).filter((id) => !(id in ELEMENTS))).toEqual([]);
    const lists: [string, { id: string }[], Record<string, unknown> | undefined][] = [
      ['materials', MATERIALS, DATA_EN.materials],
      ['characters', CHARACTERS, DATA_EN.characters],
      ['tools', TOOLS, DATA_EN.tools],
      ['weathers', WEATHERS, DATA_EN.weathers],
      ['circles', CIRCLES, DATA_EN.circles],
      ['inks', INKS, DATA_EN.inks],
      ['recipes', INK_RECIPES, DATA_EN.recipes],
    ];
    for (const [what, list, overlay] of lists) {
      const ids = new Set(list.map((x) => x.id));
      expect(Object.keys(overlay ?? {}).filter((id) => !ids.has(id)), what).toEqual([]);
      expect(list.filter((x) => !overlay?.[x.id]).map((x) => x.id), `${what} sans traduction`).toEqual([]);
    }
    expect(RANKS.filter((r) => !DATA_EN.ranks?.[r.level]).map((r) => r.level)).toEqual([]);
  });
});
