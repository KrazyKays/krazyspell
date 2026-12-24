// Run (GDD §2, §7) : le siège choisit le combat, PV du mage persistants, un maillon à choisir
// parmi 3 après chaque victoire. Pur : état → nouvel état.
import {
  BOSS,
  COMBAT,
  ECOLES,
  type Ecole,
  GARDIEN,
  KIT_DEPART,
  META,
  NIVEAUX,
  RUN,
  SPECIAUX,
} from '../config';
import type { Deblocable } from './meta';
import { defiReussi } from './defis';
import {
  type Combat,
  type Element,
  type Maillon,
  type Placement,
  type Relique,
  type Sort,
  creerCombat,
  issue,
  taille,
  manaDepart,
} from './combat';
import {
  type Recompense,
  applicable,
  obtenir,
  prix,
  reserve,
  tirerRecompenses,
} from './recompenses';
import { type Hasard, creerHasard, tirer } from './hasard';
import { regles } from './niveaux';
import {
  ELEMENTS,
  type Groupe,
  type Siege,
  type TirerEtal,
  avanceeMenace,
  avancer,
  creerSiege,
  eboulement,
  indexChampion,
  volerGemme,
} from './siege';

/** 'boss' : présentation de la Dévoreuse ; 'marchand', 'evenement' : visites sans combat (GDD §7-8). */
export type EtapeRun =
  | 'siege'
  | 'boss'
  | 'marchand'
  | 'evenement'
  | 'sanctuaire'
  | 'combat'
  | 'draft'
  | 'atelier'
  | 'gagne'
  | 'perdu';

export interface Run {
  /** État du hasard, sauvegardé avec le run. */
  hasard: number;
  /** Index de la défense en cours ou à venir, à partir de 0. */
  numero: number;
  siege: Siege;
  /** Chemin défendu par le combat en cours. */
  chemin?: number;
  /** Boss du sommet, tiré au départ du run ; absent = la Dévoreuse (et runs d'avant le pool). */
  boss?: 'gardien';
  /** Variante du boss, tirée une fois en arrivant devant lui ; null = forme de base. */
  variante?: Element | null;
  /** PV de la Dévoreuse gardés au répit ; présent = phase 2 (GDD §8). */
  pvBoss?: number;
  pvMage: number;
  /** Monnaie du run, dépensée chez le marchand (GDD §7). */
  or: number;
  inventaire: Maillon[];
  grimoire: Sort[];
  etape: EtapeRun;
  combat?: Combat;
  /** Reliques passives (GDD §7) ; absent = aucune. */
  reliques?: Relique[];
  /** Récompenses proposées après une victoire. */
  draft?: Recompense[];
  /** Maillons encore à prendre dans le draft (2 après une élite) ; absent = 1. */
  choix?: number;
  /** Au moins un achat pendant la visite en cours chez le marchand. */
  achete?: boolean;
  /** Maillons et reliques hors du tirage, figés au départ du run ; absent = rien (run d'avant la méta). */
  verrous?: Deblocable[];
  /** Éclats gagnés pendant ce run, crédités à la méta à sa fin. */
  eclats?: number;
  /** Niveau de difficulté, figé au départ ; absent = niveau de base (et runs d'avant les niveaux). */
  niveau?: number;
  /** École du départ, pour noter la victoire ; absent = run d'avant les niveaux. */
  ecole?: Ecole;
}

export function nouveauRun(
  graine: number,
  verrous?: readonly Deblocable[],
  ecole: Ecole = 'apprenti',
  niveau = 0,
): Run {
  const h = creerHasard(graine);
  const siege = creerSiege(h, 0, niveau);
  // Tirage à part : le reste du run (siège, combats) ne dépend pas du boss.
  const gardien = tirer(creerHasard(graine ^ 0x5bd1e995), 2) === 1;
  return {
    hasard: h.etat,
    ...(gardien && { boss: 'gardien' as const }),
    numero: 0,
    siege,
    pvMage: COMBAT.pvMage,
    or: 0,
    // L'Apprenti garde l'ordre de son kit (sauvegardes, tests) ; une autre école a son grimoire pour kit.
    inventaire: ecole === 'apprenti' ? [...KIT_DEPART] : ECOLES[ecole].flat(),
    grimoire: ECOLES[ecole].map((s) => [...s]),
    etape: 'siege',
    ecole,
    ...(niveau > 0 && { niveau }),
    ...(verrous && { verrous: [...verrous] }),
  };
}

/**
 * Le joueur choisit le chemin à défendre : combat (généré à l'entrée de la scène), ou visite du
 * marchand ou de l'événement qui s'y trouve.
 */
export function defendre(run: Run, chemin: number): Run {
  const groupe = run.siege.chemins[chemin];
  if (run.etape !== 'siege' || !groupe) return run;
  const etape =
    groupe.nature === 'marchand' || groupe.nature === 'evenement' || groupe.nature === 'sanctuaire'
      ? groupe.nature
      : 'combat';
  return { ...run, chemin, etape };
}

/** Groupe du chemin en cours de défense ou de visite. */
function groupeEnCours(run: Run): Groupe | undefined {
  return run.siege.chemins[run.chemin ?? -1];
}

/** Fin d'une visite : un tour du siège passe, les autres chemins avancent (GDD §7). */
function apresVisite(run: Run, h: Hasard, siege: Siege = run.siege): Run {
  const avance = avancer(
    siege,
    h,
    run.chemin ?? 0,
    SPECIAUX.etapesVisite,
    run.numero + 1,
    tirerEtal(run),
    run.niveau,
  );
  return { ...run, hasard: h.etat, siege: avance, chemin: undefined, achete: undefined };
}

/** Achat chez le marchand : un maillon de son étal (index), ou le soin (une fois par visite). */
export function acheter(run: Run, quoi: number | 'soin'): Run {
  const groupe = groupeEnCours(run);
  if (run.etape !== 'marchand' || !groupe) return run;
  const chemins = [...run.siege.chemins];
  if (quoi === 'soin') {
    if (run.or < SPECIAUX.prixSoin || groupe.soigne) return run;
    chemins[run.chemin ?? 0] = { ...groupe, soigne: true };
    return {
      ...run,
      or: run.or - SPECIAUX.prixSoin,
      pvMage: Math.min(COMBAT.pvMage, run.pvMage + regles(run.niveau).soins.marchand),
      siege: { ...run.siege, chemins },
      achete: true,
    };
  }
  const offre = groupe.etal?.[quoi];
  if (!offre || run.or < prix(offre) || !applicable(run, offre)) return run;
  chemins[run.chemin ?? 0] = { ...groupe, etal: groupe.etal?.filter((_, i) => i !== quoi) };
  return {
    ...obtenir(run, offre),
    or: run.or - prix(offre),
    siege: { ...run.siege, chemins },
    achete: true,
  };
}

/** Partir de chez le marchand ; reparti bredouille, il vole la gemme de son chemin (GDD §7). */
export function quitterMarchand(run: Run): Run {
  if (run.etape !== 'marchand') return run;
  const h = creerHasard(run.hasard);
  const suite = apresVisite(run, h);
  const siege = run.achete ? suite.siege : volerGemme(suite.siege, h, run.chemin ?? 0);
  return { ...suite, hasard: h.etat, siege, numero: run.numero + 1, etape: 'atelier' };
}

/** Choix 0 ou 1 de l'événement visité (GDD §7) ; l'autel mène à un draft avant l'Atelier. */
export function resoudreEvenement(run: Run, choix: 0 | 1): Run {
  const groupe = groupeEnCours(run);
  if (run.etape !== 'evenement' || !groupe) return run;
  const h = creerHasard(run.hasard);
  const fin = (r: Run, siege?: Siege): Run => ({
    ...apresVisite(r, h, siege),
    numero: r.numero + 1,
    etape: 'atelier',
  });
  switch (groupe.evenement) {
    case 'source':
      return choix === 0
        ? fin({
            ...run,
            pvMage: Math.min(COMBAT.pvMage, run.pvMage + regles(run.niveau).soins.source),
          })
        : fin({ ...run, or: run.or + SPECIAUX.source.or });
    case 'autel': {
      if (choix === 1) return fin(run);
      const pvMage = Math.max(1, run.pvMage - SPECIAUX.autel.pv);
      const draft = tirage(run, h);
      return { ...apresVisite({ ...run, pvMage }, h), draft, etape: 'draft' };
    }
    case 'eboulement':
      return choix === 0
        ? fin(run, eboulement(run.siege, run.chemin ?? 0))
        : fin({ ...run, or: run.or + SPECIAUX.eboulement.or });
    default:
      return fin(run);
  }
}

/** Améliorations que l'ermite peut offrir : une par sorte de maillon possédée non améliorée. */
function ameliorations(run: Run): Recompense[] {
  return reserve(run.inventaire, [], run.verrous).filter((r) => r.type === 'amelioration');
}

export function meditationPossible(run: Run): boolean {
  return ameliorations(run).length > 0;
}

/**
 * Sanctuaire (GDD §7) : se reposer (+PV, puis l'Atelier) ou méditer (une amélioration gratuite au
 * choix parmi 3, par un draft). Méditer sans rien à améliorer ne fait rien.
 */
export function resoudreSanctuaire(run: Run, choix: 'repos' | 'meditation'): Run {
  if (run.etape !== 'sanctuaire' || !groupeEnCours(run)) return run;
  if (choix === 'meditation' && !meditationPossible(run)) return run;
  const h = creerHasard(run.hasard);
  if (choix === 'repos') {
    const pvMage = Math.min(COMBAT.pvMage, run.pvMage + regles(run.niveau).soins.sanctuaire);
    return { ...apresVisite({ ...run, pvMage }, h), numero: run.numero + 1, etape: 'atelier' };
  }
  const draft = tirerRecompenses(h, ameliorations(run), RUN.choixDraft);
  return { ...apresVisite(run, h), draft, etape: 'draft' };
}

/** Après la 8e défense : le boss, dont la variante est fixée une fois pour toutes. */
export function enRouteVersBoss(run: Run): boolean {
  return run.numero >= RUN.combats;
}

export function allerAuBoss(run: Run): Run {
  if (!enRouteVersBoss(run)) return run;
  if (run.variante !== undefined) return { ...run, etape: 'boss' };
  const h = creerHasard(run.hasard);
  return { ...run, hasard: h.etat, variante: variante(run.siege.butin, h), etape: 'boss' };
}

export function affronterBoss(run: Run): Run {
  return run.etape === 'boss' ? { ...run, etape: 'combat' } : run;
}

/** Élément le plus volé, tiré au hasard parmi les ex æquo ; null si rien n'a été volé (GDD §8). */
export function variante(butin: readonly Element[], h: Hasard): Element | null {
  const compte = (e: Element) => butin.filter((b) => b === e).length;
  const max = Math.max(0, ...ELEMENTS.map(compte));
  if (max === 0) return null;
  const premiers = ELEMENTS.filter((e) => compte(e) === max);
  return premiers[tirer(h, premiers.length)] ?? null;
}

/** Phase 2 : une gemme volée = un Élémentaire, les plus volées d'abord, la variante en tête. */
export function regurgites(butin: readonly Element[], variante: Element | null): Element[] {
  const compte = (e: Element) => butin.filter((b) => b === e).length;
  const enTete = (e: Element) => Number(e === variante);
  return [...butin]
    .sort(
      (a, b) =>
        compte(b) - compte(a) || enTete(b) - enTete(a) || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b),
    )
    .slice(0, BOSS.regurgites);
}

/** Élémentaires de la phase 2 ; undefined tant qu'on est en phase 1. */
export function elementairesBoss(run: Run): Element[] | undefined {
  return run.pvBoss === undefined ? undefined : regurgites(run.siege.butin, run.variante ?? null);
}

/** Génère le combat du chemin défendu, aux règles du niveau du run. */
export function demarrerCombat(run: Run): Run {
  if (run.combat) return { ...run, etape: 'combat' };
  const pret = genererCombat(run);
  if (run.niveau && pret.combat) pret.combat.niveau = run.niveau;
  return pret;
}

/** Gabarit fait main, ennemis du groupe placés au hasard ; ou l'arène du boss. */
function genererCombat(run: Run): Run {
  if (enRouteVersBoss(run) && run.boss === 'gardien') {
    const variante = run.variante ?? undefined;
    const avec = (p: readonly [number, number], type: 'gardien' | 'garde'): Placement =>
      variante ? [p[0], p[1], type, variante] : [p[0], p[1], type];
    const phase2 = run.pvBoss !== undefined;
    const combat = creerCombat(
      [avec(GARDIEN.depart, 'gardien'), ...GARDIEN.gardes.map((p) => avec(p, 'garde'))],
      phase2 ? GARDIEN.arene2 : GARDIEN.arene,
    );
    combat.mage.pv = run.pvMage;
    if (run.reliques) combat.reliques = run.reliques;
    combat.mage.mana = manaDepart(run.reliques);
    const [gardien] = combat.ennemis;
    if (phase2 && gardien) Object.assign(gardien, { pv: run.pvBoss, phase2: true });
    return { ...run, combat, etape: 'combat' };
  }
  if (enRouteVersBoss(run)) {
    const [colonne, rangee] = BOSS.depart;
    const variante = run.variante ?? null;
    const elementaires = elementairesBoss(run) ?? [];
    const combat = creerCombat(
      [
        variante ? [colonne, rangee, 'devoreuse', variante] : [colonne, rangee, 'devoreuse'],
        ...elementaires.map((element, i): Placement => {
          const [c, r] = BOSS.places[i] ?? [0, 0];
          return [c, r, 'elementaire', element];
        }),
      ],
      BOSS.arene,
    );
    combat.mage.pv = run.pvMage;
    if (run.reliques) combat.reliques = run.reliques;
    combat.mage.mana = manaDepart(run.reliques);
    const boss = combat.ennemis[0];
    if (run.pvBoss !== undefined && boss) {
      boss.pv = run.pvBoss;
    }
    return { ...run, combat, etape: 'combat' };
  }
  const h = creerHasard(run.hasard);
  const gabarit = RUN.gabarits[tirer(h, RUN.gabarits.length)] ?? [];
  // Cases de départ libres : premières rangées, sans aucun décor.
  const libres: [number, number][] = [];
  for (let rangee = 0; rangee < RUN.rangeesDepart; rangee++) {
    for (let colonne = 0; colonne < (gabarit[rangee]?.length ?? 0); colonne++) {
      if (gabarit[rangee]?.[colonne] === '.') libres.push([colonne, rangee]);
    }
  }
  const placements: Placement[] = [];
  const groupe = groupeEnCours(run);
  for (const [type, element] of groupe?.ennemis ?? []) {
    if (libres.length === 0) break;
    const [colonne, rangee] = libres.splice(tirer(h, libres.length), 1)[0] ?? [0, 0];
    placements.push(element ? [colonne, rangee, type, element] : [colonne, rangee, type]);
  }
  const combat = creerCombat(placements, gabarit);
  combat.mage.pv = run.pvMage;
  if (groupe?.defi) {
    combat.defi = { nom: groupe.defi, pv: run.pvMage, reactions: 0, enchainements: 0 };
  }
  if (run.reliques) combat.reliques = run.reliques;
  combat.mage.mana = manaDepart(run.reliques);
  // Les ennemis gardent l'ordre du groupe : le champion de l'élite est au même index.
  const champion =
    groupe?.nature === 'elite' ? combat.ennemis[indexChampion(groupe.ennemis)] : undefined;
  if (champion) {
    champion.champion = true;
    champion.pv *= SPECIAUX.champion.pv;
    champion.pvMax *= SPECIAUX.champion.pv;
  }
  return { ...run, hasard: h.etat, combat, etape: 'combat' };
}

/**
 * À appeler quand le combat est fini : victoire → le siège avance selon la durée du combat, puis
 * draft (ou run gagné) ; défaite → run perdu.
 */
export function finirCombat(run: Run): Run {
  const combat = run.combat;
  if (!combat) return run;
  const fin = issue(combat);
  const base = { ...run, combat: undefined, chemin: undefined, pvMage: combat.mage.pv };
  if (fin === 'defaite') return { ...base, etape: 'perdu' };
  // Répit à la moitié de ses PV (GDD §8) ; achevée d'un coup en phase 1, elle garde 1 PV.
  if (enRouteVersBoss(run) && run.pvBoss === undefined) {
    const boss = combat.ennemis.find((e) => taille(e) > 1);
    const soin = regles(run.niveau).soins.repit;
    const repit = { ...base, pvMage: Math.min(COMBAT.pvMage, base.pvMage + soin) };
    if (!boss) return { ...repit, pvBoss: 1, etape: 'boss' };
    if (boss.pv <= boss.pvMax / 2) return { ...repit, pvBoss: boss.pv, etape: 'boss' };
  }
  if (fin === 'en cours') return run;
  const eclats = (gain: number) => (run.eclats ?? 0) + gain;
  if (enRouteVersBoss(run)) {
    const gain = META.gains.boss + NIVEAUX.eclats * (run.niveau ?? 0);
    return { ...base, eclats: eclats(gain), etape: 'gagne' };
  }
  const h = creerHasard(run.hasard);
  const groupe = groupeEnCours(run);
  const elite = groupe?.nature === 'elite';
  const defi = defiReussi(combat);
  const force = (groupe?.ennemis ?? []).reduce((t, [type]) => t + RUN.couts[type], 0);
  const or = run.or + (SPECIAUX.orBase + force) * (elite ? 2 : 1);
  const siege = avancer(
    run.siege,
    h,
    run.chemin ?? 0,
    avanceeMenace(combat),
    run.numero + 1,
    tirerEtal(run),
    run.niveau,
  );
  const draft = tirage(run, h);
  return {
    ...base,
    hasard: h.etat,
    siege,
    or,
    draft,
    eclats: eclats(
      META.gains.defense + (elite ? META.gains.elite : 0) + (defi ? SPECIAUX.defis.eclats : 0),
    ),
    ...(elite && { choix: SPECIAUX.choixElite }),
    ...(defi && { choix: SPECIAUX.defis.choix }),
    etape: 'draft',
  };
}

/** Étal d'un marchand qui apparaît : tiré comme un draft, selon ce que le joueur possède à ce moment. */
const tirerEtal =
  (run: Run): TirerEtal =>
  (h) =>
    tirerRecompenses(
      h,
      reserve(run.inventaire, run.reliques ?? [], run.verrous),
      SPECIAUX.tailleEtal,
    );

/** Draft (victoire, élite, autel) : 3 récompenses selon ce que le joueur possède. */
function tirage(run: Run, h: Hasard): Recompense[] {
  return tirerRecompenses(
    h,
    reserve(run.inventaire, run.reliques ?? [], run.verrous),
    RUN.choixDraft,
  );
}

export function choisirRecompense(run: Run, index: number): Run {
  const choisi = run.draft?.[index];
  if (!choisi) return run;
  const pris = obtenir(run, choisi);
  const reste = (run.choix ?? 1) - 1;
  if (reste > 0) return { ...pris, draft: run.draft?.filter((_, i) => i !== index), choix: reste };
  return {
    ...pris,
    choix: undefined,
    numero: run.numero + 1,
    draft: undefined,
    etape: 'atelier',
  };
}
