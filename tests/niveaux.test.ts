import { describe, expect, it } from 'vitest';
import { COMBAT, ENNEMIS, GARDIEN, META, NIVEAUX, RUN, SPECIAUX } from '../src/config';
import { type Combat, creerCombat, finDuTour, intention } from '../src/systems/combat';
import { creerHasard } from '../src/systems/hasard';
import { META_VIDE, crediter, ecrireMeta, lireMeta } from '../src/systems/meta';
import {
  type Run,
  defendre,
  demarrerCombat,
  finirCombat,
  nouveauRun,
  resoudreSanctuaire,
} from '../src/systems/run';
import { avancer, creerSiege, toursAvantAvancee } from '../src/systems/siege';

const graines = Array.from({ length: 60 }, (_, g) => g);

describe('règles des niveaux', () => {
  it('niveau 1 : la menace avance tous les 2 tours', () => {
    const run = demarrerCombat(defendre(nouveauRun(3, [], 'apprenti', 1), 0));
    expect(run.combat && toursAvantAvancee(run.combat)).toBe(1);
    const base = demarrerCombat(defendre(nouveauRun(3), 0));
    expect(base.combat && toursAvantAvancee(base.combat)).toBe(2);
  });

  it('niveau 2 : une élite au départ, jamais deux à la fois, et plus souvent ensuite', () => {
    const elites = (niveau: number) => {
      let total = 0;
      for (const g of graines) {
        const h = creerHasard(g);
        let s = creerSiege(h, 0, niveau);
        const depart = s.chemins.filter((c) => c.nature === 'elite');
        expect(depart).toHaveLength(niveau >= 2 ? 1 : 0);
        expect(depart[0]?.defi).toBeUndefined();
        for (let n = 1; n < 8; n++) {
          s = avancer(s, h, n % 4, 1, n, undefined, niveau);
          const presentes = s.chemins.filter((c) => c.nature === 'elite').length;
          expect(presentes).toBeLessThanOrEqual(1);
          total += presentes;
        }
      }
      return total;
    };
    expect(elites(2)).toBeGreaterThan(elites(1));
  });

  it('niveau 2 : le champion d’une élite frappe plus fort', () => {
    const champion = (niveau: number) => {
      const run = nouveauRun(3, [], 'apprenti', niveau);
      const [premier, ...autres] = run.siege.chemins;
      if (!premier) throw new Error();
      const elite = { ...premier, ennemis: [['fonceur'] as const], nature: 'elite' as const };
      const siege = { ...run.siege, chemins: [elite, ...autres] };
      const { combat } = demarrerCombat(defendre({ ...run, siege }, 0));
      const [e] = combat?.ennemis ?? [];
      if (!combat || !e) throw new Error();
      e.rangee = 6; // au contact du mage
      return COMBAT.pvMage - finDuTour(combat).combat.mage.pv;
    };
    const { degats } = ENNEMIS.fonceur;
    expect(champion(1)).toBe(degats + SPECIAUX.champion.degats);
    expect(champion(2)).toBe(degats + NIVEAUX.degatsChampion);
  });

  it('niveau 3 : le repos rend moins de PV', () => {
    const repos = (niveau: number) => {
      const run: Run = { ...nouveauRun(7, [], 'apprenti', niveau), pvMage: 1, chemin: 0 };
      return resoudreSanctuaire({ ...run, etape: 'sanctuaire' }, 'repos').pvMage;
    };
    expect(repos(2)).toBe(1 + SPECIAUX.sanctuaire.pv);
    expect(repos(3)).toBe(1 + NIVEAUX.soins.sanctuaire);
  });

  it('niveau 4 : les groupes ordinaires grossissent, sans dépasser le plafond', () => {
    const effectif = (niveau: number, numero: number) =>
      graines.flatMap((g) =>
        creerSiege(creerHasard(g), numero, niveau)
          .chemins.filter((c) => !c.nature)
          .map((c) => c.ennemis.length),
      );
    const moyenne = (l: number[]) => l.reduce((t, n) => t + n, 0) / l.length;
    expect(moyenne(effectif(4, 0)) - moyenne(effectif(3, 0))).toBeCloseTo(NIVEAUX.ennemisEnPlus, 0);
    expect(Math.max(...effectif(4, 7))).toBe(RUN.maxEnnemis);
  });

  it('niveau 5 : la Dévoreuse descend à chaque tour, et crache plus fort un tour sur deux', () => {
    let combat: Combat = { ...creerCombat([[1, 0, 'devoreuse']]), niveau: 5 };
    const vu: unknown[] = [];
    for (let t = 0; t < 3; t++) {
      const intentions = combat.ennemis.map((e) => intention(combat, e));
      combat = finDuTour(combat).combat;
      vu.push([...intentions, combat.ennemis[0]?.rangee, combat.mage.pv]);
    }
    const pv = COMBAT.pvMage;
    const { crachat } = NIVEAUX.boss;
    expect(vu).toEqual([
      ['avancerTirer', 1, pv - crachat],
      ['avancer', 2, pv - crachat],
      ['avancerTirer', 3, pv - 2 * crachat],
    ]);
  });

  it('niveau 5 : les Ronces gelées arrêtent sa descente, pas son crachat', () => {
    const combat = { ...creerCombat([[1, 0, 'devoreuse']]), niveau: 5 };
    for (const e of combat.ennemis) e.ronces = 2;
    const a = (tour: number) => combat.ennemis.map((e) => intention({ ...combat, tour }, e));
    expect([a(0), a(1)]).toEqual([['tirer'], ['retenu']]);
  });

  it('niveau 5 : une brume arrête son crachat, pas sa descente ; bloquée, elle crache sur place', () => {
    const combat = { ...creerCombat([[1, 0, 'devoreuse']]), niveau: 5 };
    const sous = combat.terrain[4]?.[2];
    if (sous) sous.brume = 2;
    expect(combat.ennemis.map((e) => intention(combat, e))).toEqual(['avancer']);
    const bloquee = {
      ...creerCombat([
        [1, 0, 'devoreuse'],
        [1, 2, 'mannequin'],
      ]),
      niveau: 5,
    };
    expect(bloquee.ennemis.map((e) => intention(bloquee, e))[0]).toBe('tirer');
  });

  it('niveau 5 : le Gardien relève ses gardes un tour plus tôt, en phase 1 seulement', () => {
    const ouvert = (niveau: number, phase2?: true) => {
      const combat = { ...creerCombat([[1, 0, 'gardien']]), niveau };
      if (phase2) for (const e of combat.ennemis) e.phase2 = phase2;
      let etat = finDuTour(combat).combat;
      let tours = 0;
      while (etat.ennemis.length === 1 && tours < 9) {
        etat = finDuTour(etat).combat;
        tours++;
      }
      return tours;
    };
    expect(ouvert(4)).toBe(GARDIEN.toursOuverte);
    expect(ouvert(5)).toBe(GARDIEN.toursOuverte - 1);
    expect(ouvert(4, true)).toBe(GARDIEN.toursOuvertePhase2);
    expect(ouvert(5, true)).toBe(GARDIEN.toursOuvertePhase2);
  });
});

describe('déblocage des niveaux', () => {
  const gagne = (niveau: number, extra: Partial<Run> = {}): Run => ({
    ...nouveauRun(1, [], 'tempete', niveau),
    etape: 'gagne',
    ...extra,
  });

  it('gagner ouvre et propose le niveau suivant ; perdre ou rejouer plus bas, non', () => {
    const un = crediter(META_VIDE, gagne(0));
    expect(un).toMatchObject({ niveauOuvert: 1, niveau: 1, victoires: { tempete: 0 } });
    expect(crediter(META_VIDE, { ...gagne(0), etape: 'perdu' })).toEqual(META_VIDE);
    const trois = { ...un, niveauOuvert: 3, niveau: 0, victoires: { tempete: 2 } };
    expect(crediter(trois, gagne(0))).toEqual(trois);
  });

  it('le dernier niveau n’en ouvre pas d’autre', () => {
    const fin = crediter({ ...META_VIDE, niveauOuvert: 5, niveau: 5 }, gagne(NIVEAUX.max));
    expect(fin).toMatchObject({ niveauOuvert: 5, niveau: 5, victoires: { tempete: 5 } });
  });

  it('un run d’avant les niveaux ouvre le niveau 1, sans école notée', () => {
    const fin = crediter(META_VIDE, gagne(0, { ecole: undefined }));
    expect(fin.niveauOuvert).toBe(1);
    expect(fin.victoires).toBeUndefined();
  });

  it('un boss vaincu rapporte 2 éclats de plus par niveau', () => {
    const run = nouveauRun(1, [], 'apprenti', 3);
    const combat = { ...creerCombat([]), mage: { pv: COMBAT.pvMage, mana: 0 } };
    const fin = finirCombat({ ...run, numero: RUN.combats, variante: null, pvBoss: 5, combat });
    expect(fin).toMatchObject({ etape: 'gagne', eclats: META.gains.boss + 3 * NIVEAUX.eclats });
  });

  it('survit à la sauvegarde ; une valeur abîmée est ignorée', () => {
    let texte: string | null = null;
    const s = { getItem: () => texte, setItem: (_: string, v: string) => void (texte = v) };
    const meta = { ...META_VIDE, niveauOuvert: 2, niveau: 1, victoires: { apprenti: 1 } };
    ecrireMeta(s, meta);
    expect(lireMeta(s)).toEqual(meta);
    const abime = { ...META_VIDE, niveauOuvert: 2, niveau: 4, victoires: { inconnue: 1 } };
    texte = JSON.stringify({ version: 1, data: abime });
    expect(lireMeta(s)).toEqual({ ...META_VIDE, niveauOuvert: 2 });
  });
});
