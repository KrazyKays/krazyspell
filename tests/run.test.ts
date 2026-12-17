import { describe, expect, it } from 'vitest';
import { COLONNES, RANGEES, RUN } from '../src/config';
import { creerHasard, tirer } from '../src/systems/hasard';
import {
  type Run,
  choisirRecompense,
  demarrerCombat,
  finirCombat,
  nouveauRun,
} from '../src/systems/run';
import { effacerRun, ecrireRun, lireRun } from '../src/systems/sauvegarde';
import { issue } from '../src/systems/combat';

function memoire() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

/** Gagne le combat en cours sans le jouer : tous les ennemis retirés. */
function gagner(run: Run, pvMage = 7): Run {
  if (!run.combat) throw new Error('pas de combat');
  return {
    ...run,
    combat: { ...run.combat, ennemis: [], mage: { ...run.combat.mage, pv: pvMage } },
  };
}

describe('hasard', () => {
  it('même graine, même suite ; l’état avance à chaque tirage', () => {
    const a = creerHasard(42);
    const b = creerHasard(42);
    const suite = () => [tirer(a, 10), tirer(a, 10), tirer(a, 10)];
    expect(suite()).toEqual([tirer(b, 10), tirer(b, 10), tirer(b, 10)]);
    expect(tirer(a, 10)).toBeGreaterThanOrEqual(0);
    expect(tirer(a, 10)).toBeLessThan(10);
  });
});

describe('run', () => {
  it('commence avec le kit, le grimoire de départ et les PV pleins, avant le combat 1', () => {
    const run = nouveauRun(1);
    expect(run).toMatchObject({ numero: 0, pvMage: 10, etape: 'combat' });
    expect(run.inventaire).toHaveLength(6);
    expect(run.combat).toBeUndefined();
  });

  it('un combat généré est reproductible et respecte la grille et le décor', () => {
    const a = demarrerCombat(nouveauRun(7));
    const b = demarrerCombat(nouveauRun(7));
    expect(a.combat).toEqual(b.combat);
    const combat = a.combat;
    if (!combat) throw new Error('pas de combat');
    expect(combat.ennemis.length).toBeGreaterThan(0);
    const cases = new Set<string>();
    for (const e of combat.ennemis) {
      expect(e.colonne).toBeGreaterThanOrEqual(0);
      expect(e.colonne).toBeLessThan(COLONNES);
      expect(e.rangee).toBeLessThan(RANGEES - 2);
      // Jamais sur un décor : ni obstacle, ni ravin, ni flaque, ni herbes.
      expect(combat.terrain[e.rangee]?.[e.colonne]?.decor).toBeUndefined();
      cases.add(`${e.colonne},${e.rangee}`);
    }
    expect(cases.size).toBe(combat.ennemis.length);
    expect(combat.mage.pv).toBe(10);
  });

  it('les combats suivants alignent plus d’ennemis (budget croissant)', () => {
    const premier = demarrerCombat(nouveauRun(3)).combat;
    const dernier = demarrerCombat({ ...nouveauRun(3), numero: RUN.combats - 1 }).combat;
    expect(dernier?.ennemis.length ?? 0).toBeGreaterThan(premier?.ennemis.length ?? 0);
  });

  it('victoire : les PV restants sont gardés et 3 maillons sont proposés', () => {
    const run = finirCombat(gagner(demarrerCombat(nouveauRun(5)), 7));
    expect(run).toMatchObject({ etape: 'draft', pvMage: 7 });
    expect(run.combat).toBeUndefined();
    expect(run.draft).toHaveLength(3);
  });

  it('choisir une récompense l’ajoute à l’inventaire et passe au combat suivant', () => {
    const run = finirCombat(gagner(demarrerCombat(nouveauRun(5))));
    const choisi = run.draft?.[1];
    const apres = choisirRecompense(run, 1);
    expect(apres.inventaire).toEqual([...run.inventaire, choisi]);
    expect(apres).toMatchObject({ numero: 1, etape: 'atelier' });
    expect(apres.draft).toBeUndefined();
  });

  it('le combat suivant reprend les PV du mage', () => {
    let run = finirCombat(gagner(demarrerCombat(nouveauRun(5)), 4));
    run = demarrerCombat(choisirRecompense(run, 0));
    expect(run.combat?.mage.pv).toBe(4);
  });

  it('gagner le dernier combat gagne le run ; perdre un combat perd le run', () => {
    const dernier = demarrerCombat({ ...nouveauRun(9), numero: RUN.combats - 1 });
    expect(finirCombat(gagner(dernier)).etape).toBe('gagne');
    const perdu = dernier.combat && {
      ...dernier,
      combat: { ...dernier.combat, mage: { pv: 0, mana: 0 } },
    };
    if (!perdu?.combat) throw new Error();
    expect(issue(perdu.combat)).toBe('defaite');
    expect(finirCombat(perdu).etape).toBe('perdu');
  });
});

describe('sauvegarde du run', () => {
  it('relit le run écrit, combat compris', () => {
    const stockage = memoire();
    const run = demarrerCombat(nouveauRun(11));
    ecrireRun(stockage, run);
    expect(lireRun(stockage)).toEqual(run);
  });

  it('rien, corrompu ou autre version : pas de run', () => {
    const stockage = memoire();
    expect(lireRun(stockage)).toBeUndefined();
    stockage.setItem('krazyspell.run', '{oups');
    expect(lireRun(stockage)).toBeUndefined();
    stockage.setItem('krazyspell.run', '{"version":99,"data":{}}');
    expect(lireRun(stockage)).toBeUndefined();
  });

  it("run incomplet (grimoire manquant) : pas de run plutôt qu'un écran noir", () => {
    const stockage = memoire();
    stockage.setItem('krazyspell.run', '{"version":1,"data":{"numero":0}}');
    expect(lireRun(stockage)).toBeUndefined();
  });

  it('effacer supprime la sauvegarde', () => {
    const stockage = memoire();
    ecrireRun(stockage, nouveauRun(1));
    effacerRun(stockage);
    expect(lireRun(stockage)).toBeUndefined();
  });
});
