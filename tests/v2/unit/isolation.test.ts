import { describe, expect, it } from 'vitest';

/**
 * Règle d'isolation du prototype (PROTOTYPE § 2.3) :
 *  - rien dans src/v2 n'importe hors de src/v2 ;
 *  - le moteur (src/v2/core) ne touche ni au DOM ni à l'interface ;
 *  - le moteur n'emploie pas de fonctions transcendantes pour décider (déterminisme, A18).
 */
const RAW = import.meta.glob('../../../src/v2/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const all = Object.keys(RAW).map((k) => ({ path: k.replace(/^(\.\.\/)+/, ''), src: RAW[k] }));
const core = all.filter((f) => f.path.startsWith('src/v2/core/'));

function resolve(from: string, spec: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const s of spec.split('/')) {
    if (s === '..') parts.pop();
    else if (s !== '.') parts.push(s);
  }
  return parts.join('/');
}

describe('isolation du prototype v2', () => {
  it('src/v2 n’importe rien de la 0.6', () => {
    expect(all.length).toBeGreaterThan(5);
    for (const f of all) {
      for (const m of f.src.matchAll(/from\s+'([^']+)'|import\s+'([^']+)'/g)) {
        const spec = m[1] ?? m[2];
        if (!spec.startsWith('.')) continue;
        expect(resolve(f.path, spec).startsWith('src/v2/'), `${f.path} importe ${spec}`).toBe(true);
      }
    }
  });

  it('le moteur ne dépend ni du DOM ni de l’interface', () => {
    expect(core.length).toBeGreaterThan(0);
    for (const f of core) {
      const src = f.src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(/\b(document|window|localStorage|navigator)\b/.test(src), `${f.path} touche au navigateur`).toBe(false);
      expect(/from\s+'\.\.\/ui/.test(src), `${f.path} importe l’interface`).toBe(false);
    }
  });

  it('le moteur n’emploie pas de fonctions transcendantes (A18)', () => {
    for (const f of core) {
      expect(/Math\.(sin|cos|tan|atan2?|hypot|exp|log|pow)\b/.test(f.src), f.path).toBe(false);
    }
  });
});
