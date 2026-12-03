import { describe, expect, it } from 'vitest';

/**
 * Règles d'architecture (PROTOTYPE § 2.3 et § 4) :
 *  - le moteur (src/core) ne touche ni au DOM ni à l'interface ;
 *  - le moteur n'emploie pas de fonctions transcendantes pour décider (déterminisme, A18) ;
 *  - aucune dépendance d'exécution : le moteur n'importe que des modules du moteur.
 */
const RAW = import.meta.glob('../../src/core/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const core = Object.keys(RAW).map((k) => ({ path: k.replace(/^(\.\.\/)+/, ''), src: RAW[k] }));

describe('isolation du moteur', () => {
  it('le moteur n’importe que des modules du moteur', () => {
    expect(core.length).toBeGreaterThan(3);
    for (const f of core) {
      for (const m of f.src.matchAll(/from\s+'([^']+)'|import\s+'([^']+)'/g)) {
        const spec = m[1] ?? m[2];
        expect(spec.startsWith('./'), `${f.path} importe ${spec}`).toBe(true);
      }
    }
  });

  it('le moteur ne dépend ni du DOM ni de l’interface', () => {
    for (const f of core) {
      const src = f.src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(/\b(document|window|localStorage|navigator)\b/.test(src), `${f.path} touche au navigateur`).toBe(false);
    }
  });

  it('le moteur n’emploie pas de fonctions transcendantes (A18)', () => {
    for (const f of core) {
      expect(/Math\.(sin|cos|tan|atan2?|hypot|exp|log|pow)\b/.test(f.src), f.path).toBe(false);
    }
  });
});
