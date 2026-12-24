import { describe, expect, it } from 'vitest';
import { COMBAT, SPECIAUX } from '../src/config';
import { creerHasard } from '../src/systems/hasard';
import {
  type Run,
  choisirRecompense,
  defendre,
  meditationPossible,
  nouveauRun,
  resoudreSanctuaire,
} from '../src/systems/run';
import { ecrireRun, lireRun } from '../src/systems/sauvegarde';
import { type Groupe, type Siege, avancer, creerSiege, eboulement } from '../src/systems/siege';

// Sanctuaire (GDD §7, grilling du 2026-12-24) : 4e groupe spécial, au plus un par run.
const FONCEUR: Groupe = { distance: 3, ennemis: [['fonceur']] };
const SANCTUAIRE: Groupe = { distance: 2, ennemis: [], nature: 'sanctuaire' };

function siege(chemins: Groupe[], extra: Partial<Siege> = {}): Siege {
  return {
    chemins,
    gemmes: ['flamme', 'givre', 'seve', 'foudre'],
    butin: [],
    vols: [],
    avancee: 0,
    ...extra,
  };
}

function run(extra: Partial<Run> = {}): Run {
  return {
    ...nouveauRun(7),
    numero: 3,
    siege: siege([SANCTUAIRE, FONCEUR, FONCEUR, FONCEUR], { sanctuaire: true }),
    ...extra,
  };
}

describe('apparition du sanctuaire', () => {
  it('apparaît parmi les groupes spéciaux, puis plus jamais dans le même run', () => {
    let vus = 0;
    for (let g = 0; g < 400; g++) {
      const h = creerHasard(g);
      let s = creerSiege(h, 0);
      for (let tour = 1; tour <= 8; tour++) {
        s = avancer(s, h, tour % 4, 0, tour);
        const n = s.chemins.filter((c) => c.nature === 'sanctuaire').length;
        if (s.chemins[tour % 4]?.nature === 'sanctuaire') {
          vus++;
          expect(s.sanctuaire).toBe(true);
        }
        expect(n).toBeLessThanOrEqual(1);
      }
      // Une fois apparu, le siège s'en souvient : aucun autre ensuite, même parti.
      const apres = { ...s, chemins: s.chemins.map(() => FONCEUR) };
      if (s.sanctuaire) {
        for (let tour = 9; tour < 30; tour++) {
          const suite = avancer(apres, h, tour % 4, 0, tour);
          expect(suite.chemins.some((c) => c.nature === 'sanctuaire')).toBe(false);
        }
      }
    }
    expect(vus).toBeGreaterThan(20);
  });

  it('ignoré, il se dissipe à la tour sans voler, et le siège le note', () => {
    const s = siege([FONCEUR, { ...SANCTUAIRE, distance: 1 }, FONCEUR, FONCEUR], {
      sanctuaire: true,
    });
    const apres = avancer(s, creerHasard(3), 0, 1, 4);
    expect(apres.butin).toEqual([]);
    expect(apres.dissipes).toEqual([1]);
    expect(apres.sanctuaireDissipe).toBe(1);
    expect(apres.chemins[1]?.nature).not.toBe('sanctuaire');
  });

  it('l’éboulement ne le repousse pas : ce n’est pas une menace', () => {
    const s = siege([FONCEUR, { ...SANCTUAIRE, distance: 1 }, FONCEUR, FONCEUR]);
    expect(eboulement(s, 0).chemins[1]?.distance).toBe(1);
  });
});

describe('visite du sanctuaire', () => {
  it('se reposer : +5 PV plafonnés, puis l’Atelier ; les autres chemins avancent', () => {
    const visite = defendre(run({ pvMage: 3 }), 0);
    expect(visite.etape).toBe('sanctuaire');
    const fin = resoudreSanctuaire(visite, 'repos');
    expect(fin.pvMage).toBe(3 + SPECIAUX.sanctuaire.pv);
    expect(fin).toMatchObject({ etape: 'atelier', numero: 4 });
    expect(fin.siege.chemins[1]?.distance).toBe(2);
    expect(fin.siege.chemins[0]?.nature).not.toBe('sanctuaire');
    expect(resoudreSanctuaire(defendre(run({ pvMage: 8 }), 0), 'repos').pvMage).toBe(COMBAT.pvMage);
  });

  it('méditer : un draft de 3 améliorations seulement, une à prendre', () => {
    const fin = resoudreSanctuaire(defendre(run(), 0), 'meditation');
    expect(fin.etape).toBe('draft');
    expect(fin.draft).toHaveLength(3);
    expect(fin.draft?.every((r) => r.type === 'amelioration')).toBe(true);
    expect(fin.choix).toBeUndefined();
    const pris = choisirRecompense(fin, 0);
    expect(pris.inventaire.filter((m) => m.plus)).toHaveLength(1);
  });

  it('sans rien à améliorer, la méditation est impossible : seul le repos reste', () => {
    const tout = nouveauRun(7).inventaire.map((m) => ({ ...m, plus: true as const }));
    const r = defendre(run({ inventaire: tout }), 0);
    expect(meditationPossible(r)).toBe(false);
    expect(resoudreSanctuaire(r, 'meditation')).toBe(r);
    expect(meditationPossible(defendre(run(), 0))).toBe(true);
  });

  it('la visite en cours est sauvegardée et reprise', () => {
    const stock = new Map<string, string>();
    const s = {
      getItem: (k: string) => stock.get(k) ?? null,
      setItem: (k: string, v: string) => void stock.set(k, v),
      removeItem: (k: string) => void stock.delete(k),
    };
    const visite = defendre(run(), 0);
    ecrireRun(s, visite);
    expect(lireRun(s)).toMatchObject({ etape: 'sanctuaire', chemin: 0 });
  });
});
