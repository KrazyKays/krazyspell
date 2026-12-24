// Méta-progression (GDD §9, tranche 3d) : éclats gagnés en run, déblocages entre les runs.
import { describe, expect, it } from 'vitest';
import { ECOLES, GRIMOIRE_DEPART, KIT_DEPART, META, RUN } from '../src/config';
import { REACTIONS_CARNET, type Sort, coutSort } from '../src/systems/combat';
import {
  DEBLOCABLES,
  META_VIDE,
  crediter,
  debloquer,
  lireMeta,
  ecrireMeta,
  decouvrir,
  ecoles,
  porter,
  verrous,
} from '../src/systems/meta';
import { reserve } from '../src/systems/recompenses';
import {
  type Run,
  affronterBoss,
  allerAuBoss,
  defendre,
  demarrerCombat,
  finirCombat,
  nouveauRun,
} from '../src/systems/run';
import type { Groupe, Siege } from '../src/systems/siege';

const FONCEUR: Groupe = { distance: 3, ennemis: [['fonceur']] };
const siege = (chemins: Groupe[]): Siege => ({
  chemins,
  gemmes: ['flamme', 'givre', 'seve', 'foudre'],
  butin: [],
  vols: [],
  avancee: 0,
});
const gagner = (r: Run): Run => {
  if (!r.combat) throw new Error('pas de combat');
  return { ...r, combat: { ...r.combat, ennemis: [], tour: 0 } };
};
const memoire = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};

describe('verrous du tirage', () => {
  it('au premier run, les maillons et reliques verrouillés sont hors du tirage', () => {
    const run = nouveauRun(1, verrous(META_VIDE));
    const liste = reserve(run.inventaire, [], run.verrous);
    expect(liste.some((r) => r.type === 'eclat' || r.type === 'piege')).toBe(false);
    expect(liste.some((r) => r.type === 'relique' && r.relique === 'grandOeuvre')).toBe(false);
    expect(liste.some((r) => r.type === 'rebond')).toBe(true);
    expect(liste.some((r) => r.type === 'relique' && r.relique === 'echo')).toBe(true);
  });

  it('sans verrous (run sauvegardé avant la méta), tout reste dans le tirage', () => {
    const liste = reserve(nouveauRun(1).inventaire, []);
    expect(liste.some((r) => r.type === 'piege')).toBe(true);
  });
});

describe('éclats gagnés pendant le run', () => {
  const run = (groupe: Groupe): Run => ({
    ...nouveauRun(7),
    numero: 3,
    siege: siege([groupe, FONCEUR, FONCEUR, FONCEUR]),
  });

  it('une défense réussie rapporte 1 éclat, une élite 2 de plus', () => {
    expect(finirCombat(gagner(demarrerCombat(defendre(run(FONCEUR), 0)))).eclats).toBe(
      META.gains.defense,
    );
    const elite = { ...FONCEUR, nature: 'elite' as const };
    expect(finirCombat(gagner(demarrerCombat(defendre(run(elite), 0)))).eclats).toBe(
      META.gains.defense + META.gains.elite,
    );
  });

  it('vaincre la Dévoreuse rapporte le bonus du boss', () => {
    const base = {
      ...nouveauRun(4),
      boss: undefined,
      numero: RUN.combats,
      etape: 'atelier' as const,
      eclats: 5,
    };
    const repit = finirCombat(gagner(demarrerCombat(affronterBoss(allerAuBoss(base)))));
    expect(repit.eclats).toBe(5);
    const fin = finirCombat(gagner(demarrerCombat(affronterBoss(repit))));
    expect(fin).toMatchObject({ etape: 'gagne', eclats: 5 + META.gains.boss });
  });
});

describe('déblocages', () => {
  it('les éclats du run fini sont crédités', () => {
    expect(crediter(META_VIDE, { ...nouveauRun(1), eclats: 4 }).eclats).toBe(4);
    expect(crediter(META_VIDE, nouveauRun(1)).eclats).toBe(0);
  });

  it('débloquer coûte des éclats, une fois ; sans assez d’éclats, rien ne change', () => {
    const riche = { ...META_VIDE, eclats: 20 };
    const apres = debloquer(riche, 'piege');
    expect(apres).toEqual({ eclats: 20 - META.prix.maillon, debloques: ['piege'] });
    expect(debloquer(apres, 'piege')).toBe(apres);
    expect(debloquer({ ...META_VIDE, eclats: META.prix.relique - 1 }, 'concision').eclats).toBe(
      META.prix.relique - 1,
    );
    expect(verrous(apres)).toEqual([
      ...META.verrouilles.maillons.filter((d) => d !== 'piege'),
      ...META.verrouilles.reliques,
    ]);
  });

  it('une école et une option du sandbox ont leur prix, et ne verrouillent pas le tirage', () => {
    const riche = { ...META_VIDE, eclats: 30 };
    expect(debloquer(riche, 'tempete').eclats).toBe(30 - META.prix.ecole);
    expect(debloquer(riche, 'manaPlein').eclats).toBe(30 - META.prix.option);
    expect(verrous(META_VIDE)).not.toContain('tempete');
    expect(DEBLOCABLES).toContain('ronces');
  });

  it('les écoles proposées : l’Apprenti, puis celles débloquées', () => {
    expect(ecoles(META_VIDE)).toEqual(['apprenti']);
    expect(ecoles({ eclats: 0, debloques: ['ronces', 'piege'] })).toEqual(['apprenti', 'ronces']);
  });

  it('la méta survit à la sauvegarde ; corrompue, on repart de zéro', () => {
    const s = memoire();
    ecrireMeta(s, { eclats: 9, debloques: ['eclat'] });
    expect(lireMeta(s)).toEqual({ eclats: 9, debloques: ['eclat'] });
    s.setItem('krazyspell.meta', '{pas du json');
    expect(lireMeta(s)).toEqual(META_VIDE);
    expect(lireMeta(undefined)).toEqual(META_VIDE);
  });
});

describe('écoles de mage', () => {
  it('un run part avec le grimoire de son école, et le kit en est le contenu', () => {
    const run = nouveauRun(1, [], 'tempete');
    expect(run.grimoire).toEqual(ECOLES.tempete);
    expect(run.inventaire).toEqual(ECOLES.tempete.flat());
    expect(nouveauRun(1).inventaire).toEqual(KIT_DEPART);
  });

  it('le kit de chaque école est aussi cher à lancer que celui de l’Apprenti', () => {
    const cout = (sorts: readonly Sort[]) => sorts.reduce((t, s) => t + coutSort(s), 0);
    for (const ecole of Object.values(ECOLES)) expect(cout(ecole)).toBe(cout(GRIMOIRE_DEPART));
  });
});

describe('carnet des réactions', () => {
  it('une réaction découverte est notée et rapporte un éclat, une seule fois', () => {
    const { meta, nouvelles } = decouvrir(META_VIDE, ['Gel', 'Gel', 'Enchaînement !', 'Explosion']);
    expect(nouvelles).toEqual(['Gel']);
    expect(meta).toEqual({ eclats: META.gains.reaction, debloques: [], reactions: ['Gel'] });
    const encore = decouvrir(meta, ['Gel', 'Brume']);
    expect(encore.nouvelles).toEqual(['Brume']);
    expect(encore.meta.eclats).toBe(2 * META.gains.reaction);
    expect(decouvrir(encore.meta, ['Gel']).meta).toBe(encore.meta);
  });

  it('le carnet survit à la sauvegarde et à un déblocage', () => {
    const s = memoire();
    const riche = { eclats: 20, debloques: [], reactions: ['Gel'] };
    ecrireMeta(s, debloquer(riche, 'piege'));
    expect(lireMeta(s).reactions).toEqual(['Gel']);
    expect(REACTIONS_CARNET).toHaveLength(10);
  });
});

describe('skins', () => {
  it('un skin s’achète comme un déblocage, puis se porte ; le mage de base est toujours portable', () => {
    const riche = { ...META_VIDE, eclats: 10 };
    expect(debloquer(riche, 'mageOrage').eclats).toBe(10 - META.prix.skin);
    const achete = debloquer(riche, 'mageOrage');
    expect(porter(achete, 'mageOrage').skin).toBe('mageOrage');
    expect(porter(achete, 'mageRonces')).toBe(achete);
    expect(porter({ ...achete, skin: 'mageOrage' }, undefined).skin).toBeUndefined();
    expect(verrous(META_VIDE)).not.toContain('mageOrage');
  });

  it('le skin porté survit à la sauvegarde ; inconnu ou pas débloqué, il est ignoré', () => {
    const s = memoire();
    ecrireMeta(s, { eclats: 0, debloques: ['mageErudit'], skin: 'mageErudit' });
    expect(lireMeta(s).skin).toBe('mageErudit');
    ecrireMeta(s, { eclats: 0, debloques: [], skin: 'mageErudit' });
    expect(lireMeta(s).skin).toBeUndefined();
  });
});
