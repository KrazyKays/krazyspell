/**
 * Contrat de données central de « L'Atelier des Sceaux ».
 *
 * Tout le contenu (glyphes, leçons, quêtes, énigmes, lore) est décrit par des
 * données typées ici. Le moteur (`spell.ts`, `world.ts`, `progression.ts`) ne
 * connaît que ces types : ajouter du contenu ne demande jamais de toucher au moteur.
 */

// ───────────────────────────── Glyphes ─────────────────────────────

/** Familles de glyphes. Chaque famille a une place et un rôle dans le sceau. */
export type GlyphFamily =
  | 'coeur' // essence élémentaire, se place au centre (ou dans l'anneau via Liaison)
  | 'forme' // façon dont l'effet se déploie dans l'espace
  | 'vecteur' // direction / mouvement imprimé à l'effet
  | 'modulateur'; // altère puissance, durée, stabilité, nature

/** Éléments de base portés par les glyphes-cœurs. */
export type BaseElement = 'feu' | 'eau' | 'vent' | 'pierre' | 'lumiere' | 'seve' | 'givre' | 'son';

/** Éléments obtenus par inversion d'un élément de base. */
export type InvertedElement = 'ombre' | 'secheresse' | 'fletrissure' | 'calme' | 'effritement' | 'silence';

/** Éléments composés obtenus par fusion (Liaison) de deux cœurs. */
export type CompoundElement =
  | 'vapeur'
  | 'glace'
  | 'magma'
  | 'boue'
  | 'cristal'
  | 'croissance'
  | 'embrasement'
  | 'brume'
  | 'blizzard'
  | 'eclat'
  | 'tempete'
  | 'racine'
  | 'resonance'
  | 'chant';

export type Element = BaseElement | InvertedElement | CompoundElement;

export type FormId = 'contact' | 'rayon' | 'sphere' | 'rempart' | 'courant';
export type VectorId = 'ascension' | 'elan' | 'attraction' | 'spirale';
export type DurationClass = 'instant' | 'bref' | 'durable' | 'permanent';

export interface GlyphDef {
  id: string;
  /** Nom usuel français. */
  name: string;
  /** Nom « inscrit » dans la langue des sceaux (lore). */
  runeName: string;
  family: GlyphFamily;
  /** Chemin SVG (viewBox 0 0 100 100) utilisé pour l'affichage et le tracé. */
  path: string;
  /** Coût d'encre de base. */
  ink: number;
  /** Variation de stabilité appliquée au sceau. */
  stability: number;
  /** Variation de puissance. */
  power?: number;
  /** Pour un cœur : l'élément porté. */
  element?: BaseElement;
  /** Pour une forme. */
  form?: FormId;
  /** Pour un vecteur. */
  vector?: VectorId;
  /** Glyphes en harmonie lorsqu'ils sont adjacents dans l'anneau (+stabilité). */
  harmonies?: string[];
  /** Glyphes en conflit lorsqu'ils sont adjacents dans l'anneau, ou avec le cœur (–stabilité). */
  conflicts?: string[];
  /** Description pédagogique courte, toujours visible. */
  summary: string;
  /**
   * Propriétés révélées progressivement selon le niveau de compréhension
   * (index 0 → niveau 1, etc.). Le grimoire affiche « ??? » tant que non comprises.
   */
  properties: string[];
  /** Texte de lore (origine, anecdote). */
  lore: string;
  /** Rang minimal pour pouvoir l'apprendre. */
  rank: number;
}

/** Cadres de sceau : définissent la capacité de l'anneau et les bonus globaux. */
export interface CircleDef {
  id: string;
  name: string;
  slots: number;
  /** Stabilité de départ. */
  baseStability: number;
  /** Bonus de puissance. */
  power: number;
  /** Multiplicateur appliqué au coût d'encre total. */
  inkMultiplier: number;
  rank: number;
  summary: string;
}

/** Encres : choix fait à la table à dessin, consomment une ressource. */
export interface InkDef {
  id: string;
  name: string;
  power: number;
  stability: number;
  summary: string;
  /** Couleur d'affichage du trait. */
  color: string;
}

// ───────────────────────────── Sceaux ─────────────────────────────

/** Ce que le joueur dessine. L'anneau est ordonné (sens horaire) : l'adjacence compte. */
export interface SealDraft {
  circle: string;
  core: string | null;
  ring: (string | null)[];
  ink: string;
}

export type SealStatus = 'stable' | 'instable' | 'echec' | 'incomplet';

export interface SealNote {
  kind: 'harmonie' | 'conflit' | 'contradiction' | 'fusion' | 'inversion' | 'info' | 'erreur';
  text: string;
  /** Variation de stabilité associée, pour l'affichage. */
  delta?: number;
}

/** Lecture complète et déterministe d'un sceau. */
export interface SpellEffect {
  status: SealStatus;
  elements: Element[];
  form: FormId;
  vectors: VectorId[];
  power: number;
  duration: DurationClass;
  anchored: boolean;
  triggered: boolean;
  /** Le sceau prend-il pour cible le lanceur ? */
  self: boolean;
  /** Voile : l’effet est une illusion (n’agit que sur ce qui peut être trompé). */
  illusory: boolean;
  /** Mémoire : l’effet peut être rappelé une fois, sans encre. */
  memorized: boolean;
  /** Temps : l’effet se produit au lancer suivant. */
  delayed: boolean;
  stability: number;
  inkCost: number;
  notes: SealNote[];
  /** Signature canonique servant à reconnaître les sorts déjà découverts. */
  signature: string;
}

/** Sort sauvegardé dans le grimoire par le joueur. */
export interface SavedSpell {
  id: string;
  name: string;
  draft: SealDraft;
  createdDay: number;
}

// ───────────────────────────── Prédicats ─────────────────────────────

/** Exigence portant sur un effet de sort (commissions, défis, objectifs). */
export interface SpellRequirement {
  element?: Element | Element[];
  form?: FormId | FormId[];
  vector?: VectorId;
  minPower?: number;
  maxPower?: number;
  duration?: DurationClass | DurationClass[];
  minStability?: number;
  maxInk?: number;
  anchored?: boolean;
  triggered?: boolean;
  self?: boolean;
  illusory?: boolean;
  memorized?: boolean;
  delayed?: boolean;
}

// ───────────────────────────── Monde (énigmes) ─────────────────────────────

export type Zone = 'proche' | 'loin';

/** Entité d'une scène d'énigme ; ses `tags` évoluent sous l'effet des sorts. */
export interface EntityDef {
  id: string;
  name: string;
  description: string;
  zone: Zone;
  tags: string[];
  /** Poids (pour Ascension / Élan / Attraction). */
  weight?: number;
  /** Icône (un caractère/emoji sobre) pour l'affichage. */
  icon?: string;
}

/**
 * Règle de réaction : quand un élément touche une entité portant certains tags.
 * Les règles sont évaluées dans l'ordre ; la première qui correspond s'applique
 * (sauf `continue: true`).
 */
export interface ReactionRule {
  id: string;
  element: Element | Element[] | '*';
  /** Tous ces tags doivent être présents. */
  requires: string[];
  /** Aucun de ces tags ne doit être présent. */
  forbids?: string[];
  minPower?: number;
  /** Stabilité minimale du sceau (un tracé tremblé ne suffit pas). */
  minStability?: number;
  maxPower?: number;
  /** L'effet doit (ou ne doit pas) être ancré / à Seuil. */
  anchored?: boolean;
  triggered?: boolean;
  /** Puissance comparée au poids de l'entité (pour les vecteurs). */
  powerVsWeight?: boolean;
  form?: FormId[];
  vector?: VectorId;
  duration?: DurationClass[];
  add?: string[];
  remove?: string[];
  /** Déplace l'entité vers une zone. */
  moveTo?: Zone;
  text: string;
  /** Nom de la réaction pour le carnet d'expériences (découverte). */
  discovery?: string;
  continue?: boolean;
  /**
   * Règle d’illusion : ne s’applique qu’aux effets voilés (Voile). Les effets voilés,
   * eux, n’activent QUE les règles d’illusion.
   */
  illusory?: boolean;
  /**
   * Signaux d’instant (scène entière) : posés par cette règle, ils ne durent que le
   * temps d’un lancer (effets différés compris). Sert à exiger que deux effets
   * arrivent ENSEMBLE — ce que seul le Temps permet.
   */
  pulse?: string[];
  /** Signaux d’instant requis (posés plus tôt dans le même lancer). */
  requiresPulse?: string[];
}

export interface PuzzleGoal {
  entity: string;
  hasTags?: string[];
  lacksTags?: string[];
  zone?: Zone;
  /** Texte affiché dans la liste des objectifs. */
  text: string;
}

/**
 * Étape d’une solution : un lancer (`draft`), ou une action sans encre :
 * `recall` rappelle l’effet mémorisé (Mémoire), `wait` laisse le temps passer (Temps).
 */
export type PuzzleStep =
  | { draft: SealDraft; target?: string; action?: undefined }
  | { action: 'recall'; target?: string }
  | { action: 'wait' };

export interface PuzzleDef {
  id: string;
  title: string;
  location: string;
  intro: string;
  entities: EntityDef[];
  goals: PuzzleGoal[];
  /** Encre disponible pour l'énigme (budget). */
  inkBudget: number;
  /** Encre « élégante » : réussir à ce coût ou moins donne la 3e étoile. */
  parInk: number;
  /** Règles propres à cette énigme, évaluées avant les règles globales. */
  rules?: ReactionRule[];
  /** Solution de référence (vérifiée par les tests) : suite de lancers. */
  solution: PuzzleStep[];
  /** Glyphes nécessaires connus pour que l'énigme soit proposée. */
  requiresGlyphs: string[];
  rewards: Reward;
  conclusion: string;
  hint: string;
}

// ───────────────────────────── Progression ─────────────────────────────

export interface Reward {
  savoir?: number;
  ink?: number;
  materials?: Record<string, number>;
  glyphs?: string[];
  lessons?: string[];
  locations?: string[];
  flags?: string[];
  lore?: string[];
}

export interface MaterialDef {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface InkRecipe {
  id: string;
  name: string;
  /** Matériaux consommés. */
  inputs: Record<string, number>;
  /** Encre commune produite (unités) ou encre spéciale (flacons). */
  output: { ink?: number; specialInk?: string; amount?: number };
  rank: number;
  summary: string;
}

export interface RankDef {
  level: number;
  title: string;
  savoir: number;
  /** Texte de cérémonie au passage de rang. */
  text: string;
  unlocks: Reward;
}

export interface LocationDef {
  id: string;
  name: string;
  description: string;
  /** Matériaux récoltables une fois par jour. */
  gather: Record<string, number>;
  /** Position sur la carte (pourcentage). */
  x: number;
  y: number;
  /** Personnage présent, pour l'ambiance et les commissions. */
  npc?: string;
}

// ───────────────────────────── Leçons ─────────────────────────────

export type LessonStep =
  | { type: 'dialogue'; speaker: string; text: string }
  | { type: 'observe'; glyph: string; text: string }
  | { type: 'trace'; glyph: string; text: string; repetitions?: number }
  | {
      type: 'quiz';
      question: string;
      choices: string[];
      answer: number;
      explanation: string;
    }
  | {
      type: 'challenge';
      text: string;
      requirement: SpellRequirement;
      /** Texte d'aide si le joueur bloque. */
      hint: string;
    };

export interface LessonDef {
  id: string;
  title: string;
  /** Petite phrase de résumé (liste des leçons). */
  summary: string;
  mentor: string;
  /** Leçons à avoir terminées avant. */
  requires: string[];
  /** Drapeaux narratifs requis (leçons de l’acte 2…). */
  requiresFlags?: string[];
  rank: number;
  steps: LessonStep[];
  /** Glyphes enseignés (débloqués à la fin). */
  teaches: string[];
  rewards: Reward;
}

// ───────────────────────────── Quêtes ─────────────────────────────

export type QuestObjective =
  | { type: 'lesson'; lesson: string; text: string }
  | { type: 'learnGlyph'; glyph: string; text: string }
  | { type: 'cast'; requirement: SpellRequirement; text: string; count?: number }
  | { type: 'puzzle'; puzzle: string; text: string }
  | { type: 'discover'; count: number; text: string }
  | { type: 'craft'; recipe: string; text: string }
  | { type: 'visit'; location: string; text: string }
  | { type: 'commissions'; count: number; text: string }
  | { type: 'rank'; level: number; text: string }
  | { type: 'saveSpell'; text: string }
  | { type: 'duel'; duel: string; text: string }
  | { type: 'flag'; flag: string; text: string };

export interface QuestDef {
  id: string;
  title: string;
  chapter: number;
  giver: string;
  description: string;
  /** Quêtes à avoir terminées pour que celle-ci apparaisse. */
  requires: string[];
  /** Drapeaux narratifs requis. */
  requiresFlags?: string[];
  objectives: QuestObjective[];
  rewards: Reward;
  /** Texte de conclusion. */
  epilogue: string;
  /** Quête principale (fil narratif) ou secondaire. */
  main: boolean;
}

// ───────────────────────────── Commissions (rejouabilité) ─────────────────────────────

export interface CommissionTemplate {
  id: string;
  client: string;
  location: string;
  /** Texte avec variables {power} etc. */
  text: string;
  requirement: SpellRequirement;
  /** Puissance minimale tirée dans [min, max] et injectée dans requirement.minPower. */
  powerRange?: [number, number];
  /** Glyphes qu'il faut connaître pour que la commission soit proposée. */
  requiresGlyphs: string[];
  reward: Reward;
}

export interface Commission {
  id: string;
  templateId: string;
  client: string;
  location: string;
  text: string;
  requirement: SpellRequirement;
  reward: Reward;
  day: number;
}

// ───────────────────────────── Lore ─────────────────────────────

export interface Character {
  id: string;
  name: string;
  title: string;
  description: string;
  /** Couleur d'accent de ses répliques. */
  color: string;
}

export interface LoreEntry {
  id: string;
  title: string;
  category: 'monde' | 'histoire' | 'magie' | 'personnages' | 'lieux' | 'interdits';
  text: string;
  /** Visible dès le départ ? Sinon débloqué par récompense. */
  initial?: boolean;
}

/** Scène narrative : suite de répliques, jouée une fois quand ses conditions sont remplies. */
export interface StoryScene {
  id: string;
  title: string;
  /** Déclencheur : drapeau, fin de quête, passage de rang… */
  trigger:
    | { type: 'start' }
    | { type: 'flag'; flag: string }
    | { type: 'questDone'; quest: string }
    | { type: 'rank'; level: number };
  lines: { speaker: string; text: string }[];
  /** Drapeaux posés à la fin de la scène. */
  setsFlags?: string[];
  /** Choix proposé à la fin de la scène (jalon 0.5) : chaque option pose ses drapeaux. */
  choice?: SceneChoice;
}

export interface SceneChoice {
  prompt: string;
  options: {
    id: string;
    text: string;
    flags: string[];
    /** Répliques jouées juste après le choix. */
    reply?: { speaker: string; text: string }[];
  }[];
}

/** Condition d’un fragment d’épilogue (jalon 0.5). */
export interface EndingCondition {
  flags?: string[];
  notFlags?: string[];
  /** Les sept mains doivent inclure / exclure ces personnages. */
  handsInclude?: string[];
  handsExclude?: string[];
  maxTransgressions?: number;
  minTransgressions?: number;
}

/** Fragment d’épilogue : l’épilogue est composé des fragments dont la condition est remplie, dans l’ordre. */
export interface EndingFragment {
  id: string;
  when: EndingCondition;
  title?: string;
  lines: { speaker: string; text: string }[];
}

// ───────────────────────────── Sauvegarde ─────────────────────────────

export interface GameState {
  version: number;
  playerName: string;
  day: number;
  savoir: number;
  rank: number;
  ink: number;
  specialInks: Record<string, number>;
  materials: Record<string, number>;
  /** Niveau de compréhension par glyphe (1 = appris, 2 = étudié, 3 = maîtrisé). */
  glyphs: Record<string, number>;
  /** Nombre de lancers réussis par glyphe (fait progresser la compréhension). */
  glyphUses: Record<string, number>;
  lessonsDone: string[];
  lessonsUnlocked: string[];
  puzzlesDone: Record<string, number>; // id -> étoiles
  questsDone: string[];
  questsActive: string[];
  questProgress: Record<string, number[]>;
  locations: string[];
  gatheredToday: string[];
  discoveries: string[];
  signatures: string[];
  spells: SavedSpell[];
  flags: string[];
  lore: string[];
  scenesSeen: string[];
  commissions: Commission[];
  commissionsDone: number;
  /** File de scènes narratives à jouer. */
  pendingScenes: string[];
  /** Journal des derniers événements. */
  log: { day: number; text: string }[];
  settings: {
    reducedMotion: boolean;
    textSpeed: number;
    /** Jalon 0.5 : son, lecture à voix haute, contraste, langue. */
    sound?: boolean;
    music?: boolean;
    volume?: number;
    voice?: boolean;
    highContrast?: boolean;
    lang?: 'fr' | 'en';
  };
  // ─── Jalon 0.2 ───
  /** Outils d'atelier fabriqués. */
  tools: string[];
  /** Outils posés sur le pupitre (actifs). */
  equipped: string[];
  /** Ligatures forgées (« a+b »), utilisables comme un emplacement. */
  ligatures: string[];
  // ─── Jalon 0.3 ───
  /** Jour de préparation de chaque flacon d’encre spéciale (le plus ancien est utilisé en premier). */
  inkBatches: Record<string, number[]>;
  /** Duels remportés (id → nombre de victoires). */
  duelsWon: Record<string, number>;
  // ─── Jalon 0.4 ───
  /** Meilleurs résultats au défi du jour, par date (AAAA-MM-JJ). */
  dailyRecords: Record<string, DailyRecord>;
  /** Énigmes créées ou importées par le joueur. */
  customPuzzles: import('./share').CustomPuzzle[];
  // ─── Jalon 0.5 ───
  /** Choix faits dans les scènes (id de scène → id d’option). */
  choices: Record<string, string>;
  /** Les sept mains choisies pour défaire le premier sceau. */
  hands: string[];
  /** Nombre de fois où le joueur a frôlé le Premier Interdit. */
  transgressions: number;
  /** Fin atteinte (ids des fragments d’épilogue), une fois l’acte 3 terminé. */
  ending: string[] | null;
  // ─── Jalon 0.6 : Nouvelle partie + ───
  /** Cycle de jeu (1 = première partie). */
  cycle?: number;
  /** Souvenir des glyphes des cycles précédents : niveau de compréhension retrouvé en les réapprenant. */
  glyphMemory?: Record<string, number>;
  /** Énigmes remixées résolues (id → étoiles). */
  remixDone?: Record<string, number>;
}

// ───────────────────────────── Duels de sceaux (jalon 0.3) ─────────────────────────────

/**
 * Un duel ne blesse personne : on DÉSARME. L’adversaire trace des sceaux ;
 * le joueur les lit et répond par un contre-sceau. Chaque contre réussi entame
 * la Résolution adverse ; chaque sceau non contré entame la Concentration du joueur.
 */
export interface DuelSeal {
  draft: SealDraft;
  /** Réplique de l’adversaire au moment de tracer. */
  line: string;
  /** La lecture est voilée : le joueur doit lire le dessin lui-même. */
  hidden?: boolean;
}

export interface DuelDef {
  id: string;
  title: string;
  /** Id de personnage ou nom libre. */
  opponent: string;
  location: string;
  intro: string;
  /** Texte de victoire. */
  outro: string;
  /** Texte de défaite (on peut réessayer). */
  defeat: string;
  /** Nombre de contres nécessaires pour désarmer. */
  resolution: number;
  /** Concentration du joueur au départ. */
  concentration: number;
  /** Sceaux adverses, joués dans l’ordre puis en boucle. */
  seals: DuelSeal[];
  requiresGlyphs: string[];
  rewards: Reward;
  /** Duel amical (rejouable, sans enjeu narratif). */
  friendly?: boolean;
}

// ───────────────────────────── Défi du jour (jalon 0.4) ─────────────────────────────

export interface DailyRecord {
  tier: number;
  ink: number;
  casts: number;
  stars: number;
  par: number;
}
