import { describe, expect, it } from 'vitest';
import { COMBAT, ENNEMIS, RUN, SPECIAUX } from '../src/config';
import { creerCombat, finDuTour } from '../src/systems/combat';
import { creerHasard } from '../src/systems/hasard';
import {
  type Run,
  acheter,
  choisirRecompense,
  defendre,
  demarrerCombat,
  finirCombat,
  nouveauRun,
  quitterMarchand,
  resoudreEvenement,
} from '../src/systems/run';
import { applicable } from '../src/systems/recompenses';
import { ecrireRun, lireRun } from '../src/systems/sauvegarde';
import { type Groupe, type Siege, avancer, creerSiege } from '../src/systems/siege';

// Groupes spéciaux du siège (GDD §7, tranche 3c) : marchand, élite, événement, et l'or.
const FONCEUR: Groupe = { distance: 3, ennemis: [['fonceur']] };

function siege(chemins: Groupe[]): Siege {
  return {
    chemins,
    gemmes: ['flamme', 'givre', 'seve', 'foudre'],
    butin: [],
    vols: [],
    avancee: 0,
  };
}

/** Run au tour 3 avec un siège fixe, le joueur sur le chemin 0. */
function run(chemins: Groupe[], extra: Partial<Run> = {}): Run {
  return { ...nouveauRun(7), numero: 3, siege: siege(chemins), or: 0, ...extra };
}

const MARCHAND: Groupe = {
  distance: 2,
  ennemis: [],
  nature: 'marchand',
  etal: [{ type: 'trait' }, { type: 'element', element: 'seve' }, { type: 'impact' }],
};
const evenement = (nom: Groupe['evenement']): Groupe => ({
  distance: 2,
  ennemis: [],
  nature: 'evenement',
  evenement: nom,
});

/** Gagne le combat en cours sans le jouer : tous les ennemis retirés, au tour 0. */
function gagner(r: Run): Run {
  if (!r.combat) throw new Error('pas de combat');
  return { ...r, combat: { ...r.combat, ennemis: [], tour: 0 } };
}

describe('apparition des groupes spéciaux', () => {
  it('aucun au départ ; à la réapparition, environ 1 sur 4, jamais deux du même type', () => {
    const natures: (string | undefined)[] = [];
    for (let g = 0; g < 200; g++) {
      const h = creerHasard(g);
      let s = creerSiege(h, 0);
      expect(s.chemins.every((c) => !c.nature)).toBe(true);
      s = avancer(s, h, 0, 0, 1);
      natures.push(s.chemins[0]?.nature);
      const presents = s.chemins.map((c) => c.nature).filter(Boolean);
      expect(new Set(presents).size).toBe(presents.length);
    }
    const speciaux = natures.filter(Boolean).length;
    expect(speciaux).toBeGreaterThan(30);
    expect(speciaux).toBeLessThan(75);
    expect(new Set(natures)).toEqual(
      new Set([undefined, 'elite', 'marchand', 'evenement', 'sanctuaire']),
    );
  });

  it('un marchand apparaît avec un étal de 3 maillons distincts ; un événement, avec son nom', () => {
    for (let g = 0; g < 200; g++) {
      const h = creerHasard(g);
      const groupe = avancer(creerSiege(h, 0), h, 0, 0, 1).chemins[0];
      if (groupe?.nature === 'marchand') {
        expect(groupe.ennemis).toEqual([]);
        expect(new Set(groupe.etal?.map((m) => JSON.stringify(m))).size).toBe(3);
      }
      if (groupe?.nature === 'evenement')
        expect(['source', 'autel', 'eboulement']).toContain(groupe.evenement);
    }
  });
});

describe('arrivée à la tour', () => {
  it('l’élite vole 2 gemmes, le marchand 1, l’événement se dissipe sans voler', () => {
    const s = siege([
      FONCEUR,
      { distance: 1, ennemis: [['fonceur']], nature: 'elite' },
      { ...MARCHAND, distance: 1 },
      { ...evenement('source'), distance: 1 },
    ]);
    const apres = avancer(s, creerHasard(3), 0, 1, 4);
    expect(apres.butin).toHaveLength(3);
    expect(apres.butin[0]).toBe('givre');
    expect(apres.butin[2]).toBe('seve');
    expect(apres.vols.map((v) => v.chemin)).toEqual([1, 1, 2]);
    expect(apres.dissipes).toEqual([3]);
  });
});

describe('or et élite', () => {
  it('une victoire rapporte l’or de base plus la force du groupe ; l’élite, le double', () => {
    const groupe: Groupe = { distance: 3, ennemis: [['fonceur'], ['tireur']] };
    const gain = SPECIAUX.orBase + RUN.couts.fonceur + RUN.couts.tireur;
    const normal = finirCombat(
      gagner(demarrerCombat(defendre(run([groupe, FONCEUR, FONCEUR, FONCEUR]), 0))),
    );
    expect(normal.or).toBe(gain);
    const elite = finirCombat(
      gagner(
        demarrerCombat(
          defendre(run([{ ...groupe, nature: 'elite' }, FONCEUR, FONCEUR, FONCEUR]), 0),
        ),
      ),
    );
    expect(elite.or).toBe(2 * gain);
  });

  it('le champion de l’élite (son plus fort) a 2 fois ses PV, frappe plus fort et porte la marque', () => {
    const groupe: Groupe = {
      distance: 3,
      ennemis: [['fonceur'], ['elementaire', 'givre']],
      nature: 'elite',
    };
    const combat = demarrerCombat(defendre(run([groupe, FONCEUR, FONCEUR, FONCEUR]), 0)).combat;
    const champion = combat?.ennemis.find((e) => e.champion);
    const pv = SPECIAUX.champion.pv * ENNEMIS.elementaire.pv;
    expect(champion).toMatchObject({ type: 'elementaire', pv, pvMax: pv });
    expect(combat?.ennemis.filter((e) => e.champion)).toHaveLength(1);
    // Au contact du mage, il frappe avec un dégât de plus.
    const contact = creerCombat([[0, 6, 'fonceur']]);
    const [fonceur] = contact.ennemis;
    if (!fonceur) throw new Error();
    fonceur.champion = true;
    const { evenements } = finDuTour(contact);
    expect(evenements).toContainEqual({
      type: 'frappe',
      id: 1,
      degats: 2 + SPECIAUX.champion.degats,
    });
  });

  it('après une élite, on choisit 2 maillons parmi 3', () => {
    const elite: Groupe = { ...FONCEUR, nature: 'elite' };
    let r = finirCombat(
      gagner(demarrerCombat(defendre(run([elite, FONCEUR, FONCEUR, FONCEUR]), 0))),
    );
    // Draft fixé : une relique ou une amélioration tirée n'ajouterait rien à l'inventaire.
    r = { ...r, draft: [{ type: 'trait' }, { type: 'impact' }, { type: 'rebond' }] };
    const inventaire = r.inventaire.length;
    r = choisirRecompense(r, 0);
    expect(r).toMatchObject({ etape: 'draft', numero: 3 });
    expect(r.draft).toHaveLength(RUN.choixDraft - 1);
    r = choisirRecompense(r, 1);
    expect(r).toMatchObject({ etape: 'atelier', numero: 4 });
    expect(r.inventaire).toHaveLength(inventaire + 2);
  });
});

describe('marchand', () => {
  const chez = (or: number, pvMage: number = COMBAT.pvMage) =>
    defendre(run([MARCHAND, { ...FONCEUR, distance: 2 }, FONCEUR, FONCEUR], { or, pvMage }), 0);

  it('aller le voir ouvre son étal, sans combat', () => {
    expect(chez(0)).toMatchObject({ etape: 'marchand', chemin: 0 });
    expect(chez(0).combat).toBeUndefined();
  });

  it('acheter un maillon : l’or baisse, le maillon passe dans l’inventaire et quitte l’étal', () => {
    const avant = chez(40);
    const apres = acheter(avant, 1);
    expect(apres.or).toBe(40 - SPECIAUX.prixMaillon);
    expect(apres.inventaire.at(-1)).toEqual({ type: 'element', element: 'seve' });
    expect(apres.siege.chemins[0]?.etal).toHaveLength(2);
    // Plus assez d'or : rien ne change.
    expect(acheter(apres, 0)).toBe(apres);
  });

  it('le soin rend 3 PV, sans dépasser le maximum, une seule fois', () => {
    const blesse = acheter(chez(100, 5), 'soin');
    expect(blesse).toMatchObject({ pvMage: 5 + SPECIAUX.soin, or: 100 - SPECIAUX.prixSoin });
    expect(acheter(blesse, 'soin')).toBe(blesse);
    expect(acheter(chez(100, COMBAT.pvMage - 1), 'soin').pvMage).toBe(COMBAT.pvMage);
  });

  it('partir : un tour du siège passe, les autres chemins avancent d’une étape', () => {
    const apres = quitterMarchand(acheter(chez(40), 0));
    expect(apres).toMatchObject({ etape: 'atelier', numero: 4, chemin: undefined });
    expect(apres.siege.chemins.slice(1).map((c) => c.distance)).toEqual([1, 2, 2]);
    expect(apres.siege.butin).toEqual([]);
  });

  it('reparti bredouille, il vole la gemme de son chemin', () => {
    const apres = quitterMarchand(chez(40));
    expect(apres.siege.butin).toEqual(['flamme']);
    expect(apres.siege.vols).toContainEqual({ chemin: 0, element: 'flamme' });
  });
});

describe('événements', () => {
  const devant = (nom: Groupe['evenement'], extra: Partial<Run> = {}) =>
    defendre(
      run(
        [evenement(nom), { ...FONCEUR, distance: 1 }, FONCEUR, { ...FONCEUR, distance: 2 }],
        extra,
      ),
      0,
    );

  it('s’y rendre ouvre l’événement, sans combat', () => {
    expect(devant('source')).toMatchObject({ etape: 'evenement' });
    expect(devant('source').combat).toBeUndefined();
  });

  it('source claire : +3 PV ou +15 or, puis un tour du siège passe', () => {
    const pv = resoudreEvenement(devant('source', { pvMage: 4 }), 0);
    expect(pv).toMatchObject({ pvMage: 4 + SPECIAUX.source.pv, etape: 'atelier', numero: 4 });
    expect(resoudreEvenement(devant('source'), 1).or).toBe(SPECIAUX.source.or);
    // Le chemin à 1 étape atteint la tour pendant ce tour.
    expect(pv.siege.butin).toEqual(['givre']);
  });

  it('autel fêlé : −2 PV contre un maillon au choix parmi 3, ou rien', () => {
    const offrande = resoudreEvenement(devant('autel'), 0);
    expect(offrande).toMatchObject({ pvMage: COMBAT.pvMage - SPECIAUX.autel.pv, etape: 'draft' });
    expect(offrande.draft).toHaveLength(RUN.choixDraft);
    expect(choisirRecompense(offrande, 0)).toMatchObject({ etape: 'atelier', numero: 4 });
    // Jamais mortel : il laisse au moins 1 PV.
    expect(resoudreEvenement(devant('autel', { pvMage: 2 }), 0).pvMage).toBe(1);
    expect(resoudreEvenement(devant('autel'), 1)).toMatchObject({
      pvMage: COMBAT.pvMage,
      etape: 'atelier',
      numero: 4,
    });
  });

  it('éboulement : le groupe le plus proche recule d’une étape (il n’arrive pas), ou +20 or', () => {
    const repousse = resoudreEvenement(devant('eboulement'), 0);
    expect(repousse.siege.butin).toEqual([]);
    expect(repousse.siege.chemins[1]?.distance).toBe(1);
    expect(resoudreEvenement(devant('eboulement'), 1).or).toBe(SPECIAUX.eboulement.or);
  });
});

describe('sauvegarde', () => {
  it('relit l’or et l’étape marchand ; un run sans or (avant la 3c) en a 0', () => {
    const m = new Map<string, string>();
    const stockage = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
    const r = defendre(run([MARCHAND, FONCEUR, FONCEUR, FONCEUR], { or: 12 }), 0);
    ecrireRun(stockage, r);
    expect(lireRun(stockage)).toMatchObject({ or: 12, etape: 'marchand' });
    const ancien: Partial<Run> = { ...r };
    delete ancien.or;
    ecrireRun(stockage, ancien as Run);
    expect(lireRun(stockage)?.or).toBe(0);
  });
});

describe('améliorations et reliques en run', () => {
  const MARCHAND_RELIQUE: Groupe = {
    ...MARCHAND,
    etal: [
      { type: 'relique', relique: 'echo' },
      { type: 'amelioration', maillon: { type: 'element', element: 'foudre' } },
      { type: 'amelioration', maillon: { type: 'element', element: 'flamme' } },
    ],
  };
  const chez = (extra: Partial<Run>) =>
    defendre(run([MARCHAND_RELIQUE, FONCEUR, FONCEUR, FONCEUR], { or: 200, ...extra }), 0);

  it('une relique coûte 60 or et rejoint les reliques du run, une seule fois', () => {
    const apres = acheter(chez({}), 0);
    expect(apres).toMatchObject({ or: 200 - SPECIAUX.prixRelique, reliques: ['echo'] });
    expect(acheter(chez({ reliques: ['echo'] }), 0).or).toBe(200);
  });

  it('une amélioration sans exemplaire à améliorer ne s’achète pas', () => {
    expect(acheter(chez({}), 1).or).toBe(200);
    const apres = acheter(chez({}), 2);
    expect(apres.or).toBe(200 - SPECIAUX.prixAmelioration);
    expect(apres.inventaire).toContainEqual({ type: 'element', element: 'flamme', plus: true });
  });

  it('le combat reçoit les reliques du run', () => {
    const r = demarrerCombat(
      defendre(run([FONCEUR, FONCEUR, FONCEUR, FONCEUR], { reliques: ['catalyseur'] }), 0),
    );
    expect(r.combat?.reliques).toEqual(['catalyseur']);
  });

  it('le draft ne propose jamais plus d’une relique ni une relique possédée', () => {
    for (let graine = 1; graine < 40; graine++) {
      const r = demarrerCombat(
        defendre(
          { ...run([FONCEUR, FONCEUR, FONCEUR, FONCEUR], { reliques: ['echo'] }), hasard: graine },
          0,
        ),
      );
      // Combat sans ennemi : victoire.
      const draft = finirCombat({ ...r, combat: creerCombat([]) }).draft ?? [];
      const reliques = draft.filter((d) => d.type === 'relique');
      expect(reliques.length).toBeLessThanOrEqual(1);
      expect(reliques).not.toContainEqual({ type: 'relique', relique: 'echo' });
    }
  });

  it('l’étal d’un nouveau marchand suit ce que le joueur possède', () => {
    const possede: Partial<Run> = { inventaire: [{ type: 'impact' }], reliques: ['echo'] };
    const proche = { ...FONCEUR, distance: 1 };
    let marchands = 0;
    for (let graine = 1; graine < 200; graine++) {
      const avant = defendre(run([MARCHAND, proche, proche, proche], possede), 0);
      const apres = quitterMarchand({ ...avant, hasard: graine, achete: true });
      for (const groupe of apres.siege.chemins.slice(1)) {
        if (groupe.nature !== 'marchand') continue;
        marchands++;
        for (const offre of groupe.etal ?? []) expect(applicable(apres, offre)).toBe(true);
      }
    }
    expect(marchands).toBeGreaterThan(10);
  });
});
