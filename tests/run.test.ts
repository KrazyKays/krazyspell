import { describe, expect, it } from 'vitest';
import { COLONNES, RANGEES, RUN, SIEGE } from '../src/config';
import { creerHasard, tirer } from '../src/systems/hasard';
import {
  type Run,
  choisirRecompense,
  defendre,
  demarrerCombat,
  finirCombat,
  nouveauRun,
} from '../src/systems/run';
import { effacerRun, ecrireRun, lireRun } from '../src/systems/sauvegarde';
import { type Combat, issue } from '../src/systems/combat';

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
  it('commence au siège avec le kit, le grimoire de départ et les PV pleins', () => {
    const run = nouveauRun(1);
    expect(run).toMatchObject({ numero: 0, pvMage: 10, etape: 'siege' });
    expect(run.inventaire).toHaveLength(6);
    expect(run.combat).toBeUndefined();
  });

  it('un combat généré est reproductible et respecte la grille et le décor', () => {
    const a = demarrerCombat(defendre(nouveauRun(7), 0));
    const b = demarrerCombat(defendre(nouveauRun(7), 0));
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

  it('défendre un chemin lance le combat contre son groupe', () => {
    const run = nouveauRun(3);
    const apres = demarrerCombat(defendre(run, 2));
    expect(apres).toMatchObject({ chemin: 2, etape: 'combat' });
    const groupe = run.siege.chemins[2]?.ennemis.map(([type]) => type).sort();
    expect(apres.combat?.ennemis.map((e) => e.type).sort()).toEqual(groupe);
    expect(defendre(run, 9)).toBe(run);
  });

  it('victoire en 3 tours : les autres chemins avancent d’une étape, le défendu repart du bout', () => {
    let run = demarrerCombat(defendre(nouveauRun(5), 1));
    if (!run.combat) throw new Error();
    run = { ...run, combat: { ...run.combat, tour: 2 } };
    const avant = run.siege.chemins.map((c) => c.distance);
    const apres = finirCombat(gagner(run)).siege.chemins.map((c) => c.distance);
    apres.forEach((d, i) => {
      if (i === 1) expect(d).toBe(SIEGE.etapes);
      else if ((avant[i] ?? 0) > 1) expect(d).toBe((avant[i] ?? 0) - 1);
    });
  });

  it('victoire : les PV restants sont gardés et 3 maillons sont proposés', () => {
    const run = finirCombat(gagner(demarrerCombat(defendre(nouveauRun(5), 0)), 7));
    expect(run).toMatchObject({ etape: 'draft', pvMage: 7 });
    expect(run.combat).toBeUndefined();
    expect(run.draft).toHaveLength(3);
  });

  it('choisir une récompense l’ajoute à l’inventaire et passe au combat suivant', () => {
    const run = finirCombat(gagner(demarrerCombat(defendre(nouveauRun(5), 0))));
    const choisi = run.draft?.[1];
    const apres = choisirRecompense(run, 1);
    expect(apres.inventaire).toEqual([...run.inventaire, choisi]);
    expect(apres).toMatchObject({ numero: 1, etape: 'atelier' });
    expect(apres.draft).toBeUndefined();
  });

  it('le combat suivant reprend les PV du mage', () => {
    let run = finirCombat(gagner(demarrerCombat(defendre(nouveauRun(5), 0)), 4));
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
    const run = demarrerCombat(defendre(nouveauRun(11), 0));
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

  it('un run de la version 1 (sans siège) est repris avec un siège neuf, combat en cours compris', () => {
    const stockage = memoire();
    const ancien = structuredClone(demarrerCombat(defendre(nouveauRun(11), 0))) as Partial<Run>;
    delete ancien.siege;
    delete ancien.chemin;
    delete (ancien.combat as Partial<Combat>).tour;
    stockage.setItem('krazyspell.run', JSON.stringify({ version: 1, data: ancien }));
    const run = lireRun(stockage);
    expect(run).toMatchObject({ numero: 0, etape: 'combat', chemin: 0, combat: { tour: 0 } });
    expect(run?.siege.chemins).toHaveLength(4);
  });

  it('effacer supprime la sauvegarde', () => {
    const stockage = memoire();
    ecrireRun(stockage, nouveauRun(1));
    effacerRun(stockage);
    expect(lireRun(stockage)).toBeUndefined();
  });
});
