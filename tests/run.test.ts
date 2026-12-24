import { describe, expect, it } from 'vitest';
import {
  BOSS,
  COLONNES,
  COMBAT,
  ENNEMIS,
  GARDIEN,
  KIT_DEPART,
  META,
  RANGEES,
  RUN,
  SIEGE,
} from '../src/config';
import { creerHasard, tirer } from '../src/systems/hasard';
import {
  type Run,
  affronterBoss,
  allerAuBoss,
  choisirRecompense,
  defendre,
  demarrerCombat,
  finirCombat,
  nouveauRun,
  regurgites,
  variante,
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
    expect(run.inventaire).toHaveLength(KIT_DEPART.length);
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
    // Sans défi : réussi, il donnerait un 2e choix.
    const depart = nouveauRun(5);
    const sansDefi = {
      ...depart,
      siege: {
        ...depart.siege,
        chemins: depart.siege.chemins.map((g) => ({ ...g, defi: undefined })),
      },
    };
    // Draft fixé : une relique ou une amélioration tirée n'ajouterait rien à l'inventaire.
    const run = {
      ...finirCombat(gagner(demarrerCombat(defendre(sansDefi, 0)))),
      draft: [{ type: 'trait' as const }, { type: 'impact' as const }, { type: 'rebond' as const }],
    };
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

  it('la 8e défense mène au draft ; puis le boss, dont la victoire gagne le run', () => {
    const derniere = demarrerCombat(defendre({ ...nouveauRun(9), numero: RUN.combats - 1 }, 0));
    let run = choisirRecompense(finirCombat(gagner(derniere)), 0);
    expect(run).toMatchObject({ numero: RUN.combats, etape: 'atelier' });
    run = allerAuBoss(run);
    expect(run.etape).toBe('boss');
    run = demarrerCombat(affronterBoss(run));
    expect(run.combat?.ennemis.map((e) => e.type)).toEqual(['devoreuse']);
    expect(run.combat?.mage.pv).toBe(7);
    // Phase 1 achevée d'un coup : répit quand même, elle garde 1 PV pour la phase 2.
    run = finirCombat(gagner(run, 6));
    expect(run).toMatchObject({
      etape: 'boss',
      pvBoss: 1,
      pvMage: 6 + BOSS.soinRepit,
      combat: undefined,
    });
    run = demarrerCombat(affronterBoss(run));
    expect(finirCombat(gagner(run)).etape).toBe('gagne');
  });

  it('perdre un combat perd le run', () => {
    const run = demarrerCombat(defendre(nouveauRun(9), 0));
    const perdu = run.combat && { ...run, combat: { ...run.combat, mage: { pv: 0, mana: 0 } } };
    if (!perdu?.combat) throw new Error();
    expect(issue(perdu.combat)).toBe('defaite');
    expect(finirCombat(perdu).etape).toBe('perdu');
  });

  it('variante du boss : élément le plus volé, ex æquo au hasard, rien volé = forme de base', () => {
    expect(variante(['givre', 'flamme', 'givre'], creerHasard(1))).toBe('givre');
    expect(variante([], creerHasard(1))).toBeNull();
    const tirages = new Set(
      Array.from({ length: 20 }, (_, g) => variante(['seve', 'foudre'], creerHasard(g))),
    );
    expect(tirages).toEqual(new Set(['seve', 'foudre']));
  });

  it('la variante est tirée une seule fois et le boss la porte', () => {
    const base = {
      ...nouveauRun(4),
      boss: undefined,
      numero: RUN.combats,
      etape: 'atelier' as const,
    };
    const run = allerAuBoss({ ...base, siege: { ...base.siege, butin: ['foudre'] } });
    expect(run.variante).toBe('foudre');
    expect(allerAuBoss({ ...run, hasard: 123 }).variante).toBe('foudre');
    expect(demarrerCombat(affronterBoss(run)).combat?.ennemis[0]?.element).toBe('foudre');
  });
});

describe('la Dévoreuse en deux phases (GDD §8)', () => {
  /** Combat de boss en phase 1, la Dévoreuse réglée à `pv`. */
  function auBoss(butin: Run['siege']['butin'], pv: number): Run {
    const base = {
      ...nouveauRun(4),
      boss: undefined,
      numero: RUN.combats,
      etape: 'atelier' as const,
    };
    const run = demarrerCombat(
      affronterBoss(allerAuBoss({ ...base, siege: { ...base.siege, butin } })),
    );
    if (!run.combat) throw new Error('pas de combat');
    const [boss] = run.combat.ennemis;
    if (!boss) throw new Error('pas de boss');
    return { ...run, combat: { ...run.combat, ennemis: [{ ...boss, pv }] } };
  }
  const moitie = ENNEMIS.devoreuse.pv / 2;

  it('au-dessus de la moitié de ses PV, le combat continue ; à la moitié, répit', () => {
    expect(finirCombat(auBoss([], moitie + 1)).etape).toBe('combat');
    const repit = finirCombat(auBoss([], moitie));
    expect(repit).toMatchObject({ etape: 'boss', pvBoss: moitie, combat: undefined });
  });

  it('le répit rend des PV au mage, sans dépasser son maximum', () => {
    const blesse = auBoss([], moitie);
    if (blesse.combat) blesse.combat.mage.pv = 4;
    expect(finirCombat(blesse).pvMage).toBe(4 + BOSS.soinRepit);
    expect(finirCombat(auBoss([], moitie)).pvMage).toBe(COMBAT.pvMage);
  });

  it('phase 2 : grille neuve, elle revient en haut avec ses PV, mana de départ (pas plein), Élémentaires des gemmes', () => {
    const repit = finirCombat(auBoss(['givre', 'flamme', 'givre'], moitie - 3));
    const combat = demarrerCombat(affronterBoss(repit)).combat;
    expect(combat?.mage.mana).toBe(COMBAT.manaDepart);
    expect(combat?.terrain[2]?.[1]?.decor).toBe('rocher');
    const [boss, ...autres] = combat?.ennemis ?? [];
    expect(boss).toMatchObject({ colonne: BOSS.depart[0], rangee: BOSS.depart[1], pv: moitie - 3 });
    expect(boss?.etat).toBeUndefined();
    expect(autres.map((e) => [e.type, e.element, e.colonne, e.rangee])).toEqual(
      ['givre', 'givre', 'flamme'].map((el, i) => ['elementaire', el, ...(BOSS.places[i] ?? [])]),
    );
    // Un second passage sous la moitié ne redonne pas de répit.
    const phase2 = demarrerCombat(affronterBoss(repit));
    if (!phase2.combat) throw new Error();
    expect(finirCombat(phase2).etape).toBe('combat');
  });

  it('régurgités : une par gemme volée, les plus volées d’abord (la variante en tête), 3 au plus', () => {
    expect(regurgites(['seve', 'givre', 'givre', 'foudre', 'givre', 'givre'], 'givre')).toEqual([
      'givre',
      'givre',
      'givre',
    ]);
    expect(regurgites(['seve', 'flamme', 'flamme'], 'flamme')).toEqual([
      'flamme',
      'flamme',
      'seve',
    ]);
    expect(regurgites(['seve', 'foudre'], 'foudre')).toEqual(['foudre', 'seve']);
    expect(regurgites([], null)).toEqual([]);
  });
});

describe('le pool de boss (GDD §8)', () => {
  const auSommet = (run: Run): Run => ({ ...run, numero: RUN.combats, etape: 'atelier' });

  it('chaque run tire son boss une fois pour toutes : la Dévoreuse ou le Gardien', () => {
    const tirages = Array.from({ length: 20 }, (_, g) => nouveauRun(g).boss ?? 'devoreuse');
    expect(new Set(tirages)).toEqual(new Set(['devoreuse', 'gardien']));
    expect(nouveauRun(3).boss).toBe(nouveauRun(3).boss);
  });

  it('le Gardien arrive avec ses 2 gardes, qui portent la variante', () => {
    const base = auSommet({ ...nouveauRun(4), boss: 'gardien' });
    const run = allerAuBoss({ ...base, siege: { ...base.siege, butin: ['seve'] } });
    const combat = demarrerCombat(affronterBoss(run)).combat;
    expect(combat?.ennemis.map((e) => [e.type, e.colonne, e.rangee, e.element])).toEqual([
      ['gardien', ...GARDIEN.depart, undefined],
      ...GARDIEN.gardes.map(([c, r]) => ['garde', c, r, 'seve']),
    ]);
    expect(combat?.ennemis[0]?.escorte).toBe('seve');
    expect(combat?.terrain[3]?.[0]?.decor).toBe('rocher');
  });

  it('répit du Gardien à la moitié de ses PV, puis phase 2 : socles, PV gardés, run gagné', () => {
    const run = demarrerCombat(
      affronterBoss(allerAuBoss(auSommet({ ...nouveauRun(4), boss: 'gardien' }))),
    );
    if (!run.combat) throw new Error('pas de combat');
    const [chef] = run.combat.ennemis;
    if (!chef) throw new Error('pas de boss');
    const moitie = ENNEMIS.gardien.pv / 2;
    const encore = { ...run, combat: { ...run.combat, ennemis: [{ ...chef, pv: moitie + 1 }] } };
    expect(finirCombat(encore).etape).toBe('combat');
    const blesse = { ...run, combat: { ...run.combat, ennemis: [{ ...chef, pv: moitie }] } };
    const repit = finirCombat(blesse);
    expect(repit).toMatchObject({ etape: 'boss', pvBoss: moitie });
    const phase2 = demarrerCombat(affronterBoss(repit));
    const [boss, ...autres] = phase2.combat?.ennemis ?? [];
    expect(boss).toMatchObject({ type: 'gardien', pv: moitie, phase2: true });
    expect(autres.map((e) => e.type)).toEqual(['garde', 'garde']);
    expect(phase2.combat?.terrain[2]?.[0]?.decor).toBe('socle');
    expect(finirCombat(gagner(phase2))).toMatchObject({ etape: 'gagne', eclats: META.gains.boss });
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
