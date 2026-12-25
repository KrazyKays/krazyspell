// Constantes d'équilibrage et de mise en page (AGENTS.md §6 : pas de valeur magique ailleurs).
import type { Maillon, Placement, Sort, TypeEnnemi } from './systems/combat';

/** Taille logique du jeu, portrait ; le canvas est mis à l'échelle (FIT). */
export const LARGEUR_JEU = 720;
export const HAUTEUR_JEU = 1280;

/** Grille de combat (GDD §3). */
export const COLONNES = 5;
export const RANGEES = 7;
export const TAILLE_CASE = 128;

/** Palette provisoire : tons terreux, les couleurs vives sont réservées à la magie (GDD §11). */
export const COULEURS = {
  fond: 0xe8dcc2,
  case: 0xd4c29c,
  caseCiblable: 0xe6d3a8,
  trait: 0x3b2a1e,
  texte: '#3b2a1e',
  texteClair: '#f6eedc',
  /** Mise en garde (vol du marchand) : rouge de la frappe, doublé d'un texte explicite. */
  texteAlerte: '#a8322a',
  mannequin: 0x8a6a48,
  /** Jeton des groupes de monstres sur la carte du siège (chiffre en texteClair dessus). */
  jeton: 0x68632f,
  corne: 0xe6d3a8,
  frappe: 0xa8322a,
  flamme: 0xf28c28,
  givre: 0x7cc6e8,
  seve: 0x5cb83a,
  foudre: 0xf2d43a,
  /** Mouillé : bleu sourd, distinct du Givre (et goutte au lieu du losange). */
  mouille: 0x3f6f96,
  flaque: 0x8fb0bd,
  ravin: 0x2e2119,
  rocher: 0x8f877b,
  brume: 0xf6eedc,
  /** Particules des réactions (sans élément propre). */
  etincelle: 0xfff4d6,
  bouton: 0xd4c29c,
  boutonChoisi: 0xf2c46a,
  /** Déjà débloqué (écran Éclats), doublé d'une coche. */
  boutonAcquis: 0xb9c48a,
  /** Ventre de cristal de la Dévoreuse (la forme de sa variante y est posée). */
  cristal: 0xdff3f2,
  boutonInactif: 0xb8a988,
} as const;

/** Mise en page du sandbox (coordonnées du jeu logique 720×1280). */
export const MISE_EN_PAGE = {
  hautGrille: 120,
  ecartCase: 6,
  /** Opacité des cases sur le sol du combat : au repos, puis quand un sort est prêt à viser. */
  opaciteCase: 0.25,
  opaciteCible: 0.6,
  /** Coins du cadre des boutons (pixels de l'image panneau, ni étirés ni déformés), puis
   * épaisseur visible du bois, que le texte ne doit pas recouvrir. */
  coinPanneau: 18,
  bordPanneau: 10,
  /** Écran titre : les lignes de boutons, sous la tour et le mage de l'illustration. */
  titre: { lignes: [884, 988, 1092, 1196] as const, hauteur: 96 },
  /** Ligne du mage et du haut-parleur, entre la grille (1016) et les sorts (1109). */
  yMage: 1062,
  ySorts: 1184,
  hauteurBouton: 150,
  largeurBoutonGrimoire: 160,
  largeurBoutonVitesse: 100,
  /** Haut-parleur, à gauche en combat (loin de « Fin du tour ») et en haut à gauche de l'écran titre. */
  boutonVolume: { largeur: 100, hauteur: 80 },
  marge: 16,
  /** Macondo (titres, boutons, chiffres) et Alegreya (textes longs), chargées avant le jeu (main.ts). */
  police: 'Macondo, Georgia, serif',
  policeTexte: 'Alegreya, Georgia, serif',
  /** Durée des déplacements et effets, en ms. */
  dureeAnimation: 250,
} as const;

/**
 * Durées des étapes d'animation à la vitesse ×1, en ms : un peu au ralenti (GDD §11),
 * divisées par la vitesse choisie (×2, ×4).
 */
export const ANIMATION = {
  /** Vol du sort depuis le mage jusqu'à sa première case. */
  vol: 550,
  /** Déplacement du point d'effet entre deux cases (après Repousser). */
  trajet: 350,
  impact: 350,
  /** Trajet et impact sur chaque case traversée par un Trait. */
  caseTrait: 110,
  /** En plus de l'impact quand l'élément du sort change en cours de chaîne. */
  changement: 400,
  degats: 200,
  reaction: 650,
  terrain: 450,
  deplacement: 250,
  collision: 200,
  mort: 250,
  frappe: 350,
  insensible: 350,
} as const;

/** Effets sonores (GDD §11), synthétisés dans systems/sons.ts. */
export const SON = {
  /** Échantillons par seconde. */
  frequence: 44100,
  /** Muet, Faible, Moyen, Fort. */
  volumes: [0, 0.25, 0.55, 1],
  /** Demi-tons ajoutés au fil des éléments d'un sort (pentatonique : toujours juste). */
  gamme: [0, 2, 4, 7, 9, 12],
  /** Le même son n'est pas rejoué avant ce délai (ms). */
  ecartMin: 60,
  /** Retard du coup reçu sur le tir qui le cause (s, à la vitesse ×1). */
  retardTir: 0.12,
} as const;

/** Musique (GDD §11), composée dans systems/musique.ts. */
export const MUSIQUE = {
  /** Échantillons par seconde : moitié de ceux des effets, pour la mémoire et le temps de calcul. */
  frequence: 22050,
  /** Niveau moyen (RMS) de chaque thème, avant le volume : aucun ne sort plus fort qu'un autre. */
  niveau: 0.1,
  /** Muet, Faible, Moyen, Fort : nettement sous les effets. */
  volumes: [0, 0.1, 0.2, 0.4],
  /** Passage d'un thème à l'autre (s). */
  fondu: 0.8,
  /** Baisse sous la victoire et la défaite : niveau, puis durée (s) avant de remonter. */
  baisse: { niveau: 0.2, duree: 1.5 },
} as const;

/** Mise en page de l'éditeur de sorts (scène Atelier). */
export const MISE_EN_PAGE_ATELIER = {
  yOnglets: 180,
  hauteurOnglet: 90,
  /** Chaîne du sort, colonne de gauche. */
  xChaine: 32,
  largeurChaine: 380,
  yChaine: 270,
  hauteurMaillon: 80,
  ecartMaillon: 12,
  /** Aperçu fantôme, colonne de droite. */
  xApercu: 448,
  yApercu: 320,
  caseApercu: 48,
  yActions: 900,
  hauteurAction: 90,
  yInventaire: 1010,
  hauteurInventaire: 86,
} as const;

/** Nombre max d'erreurs gardées par le mode debug (évite un rapport géant en boucle d'erreurs). */
export const DEBUG_MAX_ERREURS = 20;

/** Combat (GDD §3-5). Ordres de grandeur à régler dans le sandbox. */
export const COMBAT = {
  pvMage: 10,
  /** Plusieurs sorts par tour, chacun une fois (décision du 2026-12-22). */
  manaDepart: 5,
  manaParTour: 5,
  manaMax: 12,
  /** Coût de chaque maillon ; un sort coûte la somme. */
  coutMaillon: 1,
  /** Le Trait traverse toute la colonne : il coûte plus qu'une autre forme. */
  coutTrait: 2,
  /** Chaque maillon au-delà du premier ajoute ce bonus au multiplicateur de puissance. */
  bonusParMaillon: 0.5,
  degatsElement: 2,
  degatsReaction: 4,
  /** Réaction sur un état posé par un autre sort du même tour (Enchaînement). */
  degatsEnchainement: 2,
  degatsCollision: 1,
  /** Pièges actifs au plus ; un de plus remplace le plus ancien. */
  piegesMax: 2,
  /** Dégâts aux voisins d'Embrasement, Surcharge et Éclats (non multipliés). */
  degatsVoisins: 2,
  /** Ronces gelées : tours d'immobilisation, dégâts à chaque tour où l'ennemi force. */
  toursRonces: 2,
  degatsRonces: 1,
  /** Tours joueur pendant lesquels un état reste après avoir été posé. */
  dureeEtat: 2,
  /** Palier 2 (GDD §5) : Gelé ne bouge ni n'attaque pendant N tours, puis fond en Mouillé. */
  toursGele: 1,
  /** Palier 2 de la Sève : Entravé n'avance que tout droit, d'une case. */
  toursEntrave: 2,
  /** Brûlé : dégâts au début de chaque tour ennemi. */
  degatsBrule: 1,
  /** Chargé : dégât en plus sur chaque coup reçu. */
  bonusCharge: 1,
  /** Brume (Mouillé + Flamme) : tours pendant lesquels elle arrête les Traits. */
  toursBrume: 2,
  /** Explosion d'un baril, à chaque ennemi de la zone 3×3. */
  degatsBaril: 3,
} as const;

/** PV et dégâts au mage (au contact, ou par tir pour le Tireur) de chaque rôle (GDD §6). */
export const ENNEMIS: Record<TypeEnnemi, { pv: number; degats: number }> = {
  mannequin: { pv: 6, degats: 2 },
  fonceur: { pv: 18, degats: 2 },
  tireur: { pv: 12, degats: 1 },
  volant: { pv: 12, degats: 2 },
  elementaire: { pv: 24, degats: 2 },
  /** Boss (GDD §8), provisoires ; le garde du Gardien frappe comme un Fonceur. */
  devoreuse: { pv: 100, degats: 3 },
  gardien: { pv: 100, degats: 3 },
  garde: { pv: 8, degats: 2 },
};

/** Le Gardien (GDD §8, 2e boss) : immobile, Insensible tant qu'un de ses gardes vit. */
export const GARDIEN = {
  /** Tours ennemis entre la chute du dernier garde et leur relève (plus court en phase 2). */
  toursOuverte: 3,
  toursOuvertePhase2: 2,
  /** Un rocher encastré dans un socle l'assomme N tours : blessable même gardé, ne frappe pas. */
  toursAssomme: 2,
  /** Il frappe le sol tous les N tours ennemis (annulé s'il est Gelé ou Entravé). */
  cadence: 3,
  /** Case en haut à gauche de ses 2×2 cases, et ses 2 gardes au départ, devant lui. */
  depart: [1, 0] as const,
  gardes: [
    [1, 2],
    [2, 2],
  ] as readonly (readonly [number, number])[],
  /** Relève : les 2 premières cases libres, dans cet ordre, autour de lui. */
  releve: [
    [1, 2],
    [2, 2],
    [0, 2],
    [3, 2],
    [0, 1],
    [3, 1],
    [0, 0],
    [3, 0],
  ] as readonly (readonly [number, number])[],
  /** Arène : deux rochers pour s'abriter des gardes, une flaque pour les mouiller. */
  arene: ['.....', '.....', '.....', 'R...R', '..~..', '.....', '.....'] as readonly string[],
  /** Phase 2 : un socle de chaque côté, son rocher juste dessous (un Repousser ↑ ou un Attirer). */
  arene2: ['.....', '.....', 'S...S', 'R...R', '..~..', '.....', '.....'] as readonly string[],
};

/** La Dévoreuse (GDD §8, jalon 4). */
export const BOSS = {
  /** Elle descend d'une rangée tous les N tours ennemis. */
  toursParRangee: 2,
  /** Dégâts de son crachat sur le mage (arrêté par la brume, ou si elle est Gelée). */
  crachat: 1,
  /** Elle crache un tour sur N, dès le premier : ceux où elle ne descend pas, sauf éveillée. */
  toursParCrachat: 2,
  /** PV rendus au mage pendant le répit. */
  soinRepit: 3,
  /** Case en haut à gauche de ses 2×2 cases au départ. */
  depart: [1, 0] as const,
  /** Arène : un rocher et des herbes à écraser, une flaque qui la mouille, un baril qui explose sur elle. */
  arene: ['.....', '.....', '.R...', '..~..', '..B..', 'H...H', '.....'] as readonly string[],
  /** Phase 2 : au plus N Élémentaires régurgités, placés dans cet ordre autour d'elle. */
  regurgites: 3,
  places: [
    [0, 1],
    [4, 1],
    [3, 0],
  ] as readonly (readonly [number, number])[],
};

/**
 * Ennemis d'entraînement du sandbox, rangée 0 en haut : chacun croise un décor qui le met en valeur
 * (le Fonceur charge dans les herbes, le Tireur tire au-dessus de la flaque, que la brume peut
 * bloquer, le Volant survole la flaque, l'Élémentaire de feu passe sous le ravin).
 */
export const ENNEMIS_SANDBOX: readonly Placement[] = [
  [1, 0, 'fonceur'],
  [3, 0, 'tireur'],
  [4, 2, 'volant'],
  [2, 2, 'elementaire', 'flamme'],
];

/**
 * Gabarit du sandbox (GDD §3 : grilles faites main), une ligne par rangée, rangée 0 en haut.
 * '.' vide, '~' flaque, 'V' ravin, 'B' baril, 'R' rocher, 'H' hautes herbes.
 * Pensé avec ENNEMIS_SANDBOX : chaque décor est sur le chemin ou à portée d'un ennemi.
 */
export const GABARIT_SANDBOX: readonly string[] = [
  '.....',
  '..V.R',
  'HH...',
  'HH.~~',
  '...~~',
  'B....',
  '.....',
];

/**
 * Run linéaire (tranche 3a, GDD §2 : 8 à 10 combats ; le boss viendra au jalon 4).
 * Chaque combat : un gabarit tiré au hasard, des ennemis achetés avec un budget qui grandit.
 */
export const RUN = {
  combats: 8,
  budgetDepart: 5,
  budgetParCombat: 1.5,
  maxEnnemis: 6,
  /** Les ennemis apparaissent dans ces premières rangées, jamais sur un décor. */
  rangeesDepart: 3,
  /** Coût de chaque rôle dans le budget ; 0 = jamais tiré (le mannequin reste au sandbox). */
  couts: {
    mannequin: 0,
    fonceur: 2,
    tireur: 2,
    volant: 2,
    elementaire: 3,
    devoreuse: 0,
    gardien: 0,
    garde: 0,
  } satisfies Record<TypeEnnemi, number>,
  choixDraft: 3,
  /** Réserve du draft : un exemplaire de chaque maillon (améliorations et reliques : tranche 3c). */
  recompenses: [
    { type: 'impact' },
    { type: 'trait' },
    { type: 'element', element: 'flamme' },
    { type: 'element', element: 'givre' },
    { type: 'element', element: 'seve' },
    { type: 'element', element: 'foudre' },
    { type: 'repousser', direction: 'haut' },
    { type: 'rebond' },
    { type: 'eclat' },
    { type: 'attirer' },
    { type: 'amplifier' },
    { type: 'elargir' },
    { type: 'piege' },
  ] satisfies Maillon[] as readonly Maillon[],
  /** Gabarits faits main (GDD §3), même notation que GABARIT_SANDBOX. */
  gabarits: [
    GABARIT_SANDBOX,
    // Marais : des flaques partout, un rocher au milieu.
    ['.....', '.....', '~~.~~', '~...~', '..R..', '.~~~.', '.....'],
    // Carrière : rochers, baril central, ravins.
    ['.....', 'R...R', '..B..', '.V.V.', '.....', 'H...H', 'HH.HH'],
    // Prairie : un grand massif d'herbes autour d'un baril.
    ['.....', '.....', '.H.H.', 'HHBHH', '.H.H.', '..~..', '.....'],
  ] as readonly (readonly string[])[],
} as const;

/** Siège de la tour (GDD §7, tranche 3b) : 4 chemins (nord, est, sud, ouest) vers les gemmes. */
export const SIEGE = {
  /** Étapes d'un chemin : un nouveau groupe apparaît à cette distance de la tour. */
  etapes: 3,
  /** Les chemins non défendus avancent d'une étape tous les N tours de combat. */
  toursParEtape: 3,
  /** Distances des 4 premiers groupes, mélangées : ils n'arrivent pas tous ensemble. */
  distancesDepart: [2, 2, 3, 3],
} as const;

/** Niveaux de difficulté (GDD §7) : le niveau N ajoute la N-ième règle à celles d'avant. */
export const NIVEAUX = {
  max: 5,
  /** Niveau 1 : la menace avance plus vite. */
  toursParEtape: 2,
  /** Niveau 2 : dégâts en plus du champion d'une élite. */
  degatsChampion: 2,
  /** Niveau 3 : PV rendus par chaque soin du run. */
  soins: { sanctuaire: 3, source: 1, marchand: 1, repit: 1 },
  /** Niveau 4 : dans chaque groupe ordinaire (RUN.maxEnnemis reste le plafond). */
  ennemisEnPlus: 2,
  /** Niveau 5 : la Dévoreuse descend plus vite et crache plus fort, le Gardien relève ses gardes plus tôt en phase 1. */
  boss: { toursParRangee: 1, crachat: 2, toursOuverte: 2 },
  /** Éclats en plus par niveau, pour un boss vaincu. */
  eclats: 2,
} as const;

/** Maillon amélioré (« + », GDD §7) : un élément frappe plus fort, les autres coûtent moins. */
export const AMELIORATION = { degatsElement: 1, reductionCout: 1 } as const;

/** Reliques passives d'un run (GDD §7, tranche 3c-2), une fois chacune. */
export const RELIQUES = {
  reservoir: { manaMax: 15, manaDepart: 8 },
  grandOeuvre: { maillons: 5, puissance: 0.5 },
  echo: { reduction: 1 },
  concision: { maillons: 3, degats: 1 },
  catalyseur: { degats: 2 },
  chaussetrappe: { pieges: 3 },
} as const;

/** Groupes spéciaux du siège et or du run (GDD §7, tranche 3c). */
export const SPECIAUX = {
  /** Un groupe qui réapparaît est spécial 1 fois sur N. */
  uneChanceSur: 4,
  /** Or d'une victoire : base + coût des ennemis du groupe (×2 pour une élite). */
  orBase: 5,
  /** Offres de l'étal du marchand, tirées comme un draft. */
  tailleEtal: 3,
  prixMaillon: 30,
  prixAmelioration: 40,
  prixRelique: 60,
  prixSoin: 20,
  soin: 3,
  /** Le plus fort d'une élite : PV multipliés, dégâts en plus. */
  champion: { pv: 2, degats: 1 },
  /** Gemmes volées par une élite qui atteint la tour ; maillons à choisir après l'avoir battue. */
  volsElite: 2,
  choixElite: 2,
  /** Une visite sans combat fait avancer les autres chemins comme un combat de 3 tours. */
  etapesVisite: 1,
  source: { pv: 3, or: 15 },
  /** Défis de combat (GDD §7) : un combat ordinaire sur N en porte un ; réussi, il rapporte. */
  defis: {
    uneChanceSur: 2,
    toursEclair: 3,
    reactionsAlchimiste: 3,
    enchainementsVirtuose: 1,
    eclats: 1,
    choix: 2,
  },
  autel: { pv: 2 },
  /** Sanctuaire (au plus un par run) : PV du repos. */
  sanctuaire: { pv: 5 },
  eboulement: { or: 20 },
} as const;

/** Kit de départ (GDD §4) : un exemplaire ne sert que dans un sort à la fois. */
export const KIT_DEPART: readonly Maillon[] = [
  { type: 'impact' },
  { type: 'impact' },
  { type: 'trait' },
  { type: 'element', element: 'flamme' },
  { type: 'element', element: 'givre' },
  { type: 'repousser', direction: 'haut' },
  { type: 'impact' },
  { type: 'element', element: 'seve' },
];

/** Inventaire du sandbox : le kit de départ, plus de quoi essayer toutes les réactions et tous les effets. */
export const INVENTAIRE_SANDBOX: readonly Maillon[] = [
  ...KIT_DEPART,
  { type: 'element', element: 'seve' },
  { type: 'element', element: 'foudre' },
  { type: 'rebond' },
  { type: 'eclat' },
  { type: 'attirer' },
  { type: 'amplifier' },
  { type: 'elargir' },
  { type: 'piege' },
];

/** Grimoire de départ, composé avec tout le kit ; 4 emplacements (GDD §4), le dernier vide. */
export const GRIMOIRE_DEPART: readonly Sort[] = [
  [{ type: 'impact' }, { type: 'element', element: 'flamme' }],
  [{ type: 'trait' }, { type: 'element', element: 'givre' }],
  [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }],
  [{ type: 'impact' }, { type: 'element', element: 'seve' }],
];

/**
 * Écoles de mage (GDD §9, tranche 3d-2) : un autre kit de départ, pas plus fort. Le kit est
 * exactement le contenu du grimoire de départ, comme pour l'Apprenti.
 */
export type Ecole = 'apprenti' | 'tempete' | 'ronces';

export const ECOLES: Record<Ecole, readonly Sort[]> = {
  apprenti: GRIMOIRE_DEPART,
  tempete: [
    [{ type: 'impact' }, { type: 'element', element: 'foudre' }],
    [{ type: 'trait' }, { type: 'element', element: 'givre' }],
    [
      { type: 'impact' },
      { type: 'element', element: 'givre' },
      { type: 'rebond' },
      { type: 'element', element: 'foudre' },
    ],
  ],
  ronces: [
    [{ type: 'impact' }, { type: 'element', element: 'seve' }],
    [{ type: 'trait' }, { type: 'element', element: 'flamme' }],
    [
      { type: 'impact' },
      { type: 'attirer' },
      { type: 'element', element: 'seve' },
      { type: 'element', element: 'flamme' },
    ],
  ],
};

/**
 * Adversaires du sandbox (option « Adversaire au choix ») : un groupe et sa grille. Le mélange est
 * le combat d'entraînement par défaut.
 */
export type Adversaire =
  'melange' | 'fonceurs' | 'tireurs' | 'volants' | 'elementaires' | 'devoreuse' | 'gardien';

export const ADVERSAIRES_SANDBOX: Record<
  Adversaire,
  { ennemis: readonly Placement[]; gabarit: readonly string[] }
> = {
  melange: { ennemis: ENNEMIS_SANDBOX, gabarit: GABARIT_SANDBOX },
  fonceurs: {
    ennemis: [
      [0, 0, 'fonceur'],
      [2, 0, 'fonceur'],
      [4, 0, 'fonceur'],
    ],
    gabarit: GABARIT_SANDBOX,
  },
  tireurs: {
    ennemis: [
      [0, 0, 'tireur'],
      [2, 0, 'tireur'],
      [4, 0, 'tireur'],
    ],
    gabarit: GABARIT_SANDBOX,
  },
  volants: {
    ennemis: [
      [0, 0, 'volant'],
      [2, 0, 'volant'],
      [4, 0, 'volant'],
    ],
    gabarit: GABARIT_SANDBOX,
  },
  elementaires: {
    ennemis: [
      [0, 0, 'elementaire', 'flamme'],
      [2, 0, 'elementaire', 'givre'],
      [4, 0, 'elementaire', 'seve'],
      [2, 2, 'elementaire', 'foudre'],
    ],
    gabarit: GABARIT_SANDBOX,
  },
  devoreuse: { ennemis: [[BOSS.depart[0], BOSS.depart[1], 'devoreuse']], gabarit: BOSS.arene },
  gardien: {
    ennemis: [
      [GARDIEN.depart[0], GARDIEN.depart[1], 'gardien'],
      ...GARDIEN.gardes.map(([c, r]): Placement => [c, r, 'garde']),
    ],
    // L'arène de la phase 2 : on peut y essayer les socles.
    gabarit: GARDIEN.arene2,
  },
};

/**
 * Méta-progression (GDD §9) : éclats gagnés à chaque run, gardés d'un run à l'autre, pour débloquer
 * des maillons et des reliques du tirage (de la variété, jamais de puissance).
 */
export const META = {
  verrouilles: {
    maillons: ['eclat', 'attirer', 'elargir', 'piege'],
    reliques: ['grandOeuvre', 'concision', 'chaussetrappe'],
    ecoles: ['tempete', 'ronces'],
    options: ['adversaire', 'manaPlein'],
    skins: ['mageOrage', 'mageRonces', 'mageErudit'],
  },
  prix: { maillon: 8, relique: 12, ecole: 15, option: 6, skin: 5 },
  /** Par défense gagnée, en plus pour une élite, pour la Dévoreuse vaincue, par réaction découverte. */
  gains: { defense: 1, elite: 2, boss: 10, reaction: 1 },
} as const;
