// Les cours, leurs démonstrations et leurs exercices.
//
// Règle de conception : le professeur montre, il n'explique jamais le sens d'un mot.
// Les exercices posent un problème concret ; c'est au joueur de deviner quels mots
// le résolvent. Chaque exercice a une solution de référence, vérifiée par les tests.

import { M } from '../sim/materials';
import type { Caster, Cell } from '../sim/cast';
import { H, W, World, type Zone } from '../sim/world';

export interface Scene {
  caster: Caster;
  build(world: World): void;
}

export interface DemoStep {
  words: string;
  target: Cell;
  /** Réplique du professeur, affichée avant le sort. */
  say?: string;
  /** Temps d'attente après le sort (ticks). */
  wait?: number;
}

export interface ExerciseState {
  /** Ticks écoulés depuis le début de l'essai. */
  ticks: number;
  /** Mémoire libre de l'exercice (pour les conditions qui durent). */
  memo: Record<string, number>;
}

export type Verdict = 'win' | 'fail' | null;

export interface SolutionStep {
  words: string;
  target: Cell;
  /** Ticks à attendre avant de lancer ce sort. */
  at?: number;
}

export interface Exercise {
  id: string;
  title: string;
  brief: string;
  /** Indice facultatif, révélé à la demande. */
  hint?: string;
  scene: Scene;
  /** Syllabes maximum (total des sorts lancés) pour l'étoile d'élégance. */
  par: number;
  zones?: { zone: Zone; label: string }[];
  onTick?(world: World, st: ExerciseState): void;
  /** Texte d'état affiché sous l'objectif (compte à rebours…). */
  status?(world: World, st: ExerciseState): string | null;
  check(world: World, st: ExerciseState): Verdict;
  failText?: string;
  solution: SolutionStep[];
  /** Ticks maximum pour que la solution de référence réussisse (tests). */
  solveWithin: number;
  /** Mots scellés : un sort qui les contient s'éteint. */
  forbidden?: string[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  intro: string;
  demo: { scene: Scene; steps: DemoStep[] };
  /** Mots entendus pendant la démonstration. */
  teaches: string[];
  exercises: Exercise[];
  reward?: { word: string; text: string; icon: string };
}

// --- Outils de construction --------------------------------------------------

const GROUND = 48;

function ground(w: World, y = GROUND): void {
  w.fillRect(0, y, W - 1, H - 1, M.SOCLE);
}
function dig(w: World, x0: number, y0: number, x1: number, y1: number): void {
  w.fillRect(x0, y0, x1, y1, M.AIR);
}
function torch(w: World, x: number, top: number): void {
  w.fillRect(x, top + 1, x, GROUND - 1, M.SOCLE);
  w.set(x, top, M.TORCHE);
}
const standing = (x: number): Caster => ({ x, y: GROUND - 1 });

const FLOOD_DELAY = 15 * 60;
const FLOOD_END = FLOOD_DELAY + 600;
const LAKE: Zone = { x0: 36, y0: 48, x1: 65, y1: 55 };
const MARSH: Zone = { x0: 26, y0: 46, x1: 40, y1: 52 };
const GARDEN: Zone = { x0: 26, y0: 40, x1: 50, y1: 47 };
/** Matières sur lesquelles on peut marcher. */
const FIRM = new Set<number>([M.PIERRE, M.GLACE, M.BOIS, M.PLANTE, M.SABLE, M.CENDRE]);

// --- Cours I : premiers mots -------------------------------------------------

const course1: Course = {
  id: 'c1',
  title: 'Cours I',
  subtitle: 'Premiers mots',
  intro:
    "Bienvenue à l'Académie. Ici, on n'apprend pas la magie dans les livres : on la regarde, on l'imite, on se trompe. Observe bien ce que je dis, et ce qui se passe.",
  teaches: ['dori', 'vora', 'sélu', 'kami', 'pila', 'stéla'],
  demo: {
    scene: {
      caster: standing(20),
      build(w) {
        ground(w);
        w.fillRect(28, 45, 31, 47, M.BOIS);
      },
    },
    steps: [
      { words: 'dori vora pila', target: [29, 42], say: 'Regarde cette caisse.', wait: 110 },
      { words: 'dori sélu pila', target: [29, 39], say: 'Et maintenant…', wait: 120 },
      { words: 'dori kami stéla', target: [35, 44], say: 'Une dernière chose.', wait: 90 },
      { words: 'dori sélu pila', target: [33, 38], say: 'Encore une fois, ailleurs.', wait: 120 },
    ],
  },
  exercises: [
    {
      id: 'c1e1',
      title: 'Les trois torches',
      brief: 'Allume les trois torches de la salle.',
      scene: {
        caster: standing(30),
        build(w) {
          ground(w);
          torch(w, 18, 42);
          torch(w, 38, 42);
          torch(w, 44, 42);
        },
      },
      par: 14,
      check: (w) => (w.count(M.TORCHE) === 0 && w.count(M.TORCHE_ALLUMEE) === 3 ? 'win' : null),
      solution: [
        { words: 'dori vora pila', target: [18, 38] },
        { words: 'dori vora pila pila', target: [41, 38] },
      ],
      solveWithin: 240,
    },
    {
      id: 'c1e2',
      title: 'Le brasier',
      brief: "Un brasier s'est déclaré dans l'atelier. Éteins-le.",
      scene: {
        caster: standing(20),
        build(w) {
          ground(w);
          w.fillRect(30, 47, 33, 47, M.BRASIER);
          w.fillRect(40, 43, 45, 47, M.BOIS);
        },
      },
      par: 6,
      check: (w) => (w.count(M.BRASIER) === 0 ? 'win' : null),
      solution: [{ words: 'dori sélu pila', target: [31, 40] }],
      solveWithin: 400,
    },
    {
      id: 'c1e3',
      title: 'La crue',
      brief: "Une crue arrive par la gauche. Protège les maisons : pas une goutte ne doit les toucher.",
      hint: "L'eau suit le sol. Que t'a montré le professeur pour l'arrêter ?",
      scene: {
        caster: standing(34),
        build(w) {
          ground(w);
          w.fillRect(2, 28, 7, 29, M.SOCLE);
          w.set(4, 30, M.SOURCE, 0);
          w.fillRect(72, 43, 78, 47, M.MAISON);
          w.fillRect(84, 44, 89, 47, M.MAISON);
        },
      },
      par: 6,
      zones: [{ zone: { x0: 70, y0: 40, x1: 91, y1: 47 }, label: 'village' }],
      onTick(w, st) {
        if (st.ticks === FLOOD_DELAY) w.setAux(4, 30, 220);
      },
      status(_w, st) {
        if (st.ticks < FLOOD_DELAY) return `La crue arrive dans ${Math.ceil((FLOOD_DELAY - st.ticks) / 60)} s`;
        if (st.ticks < FLOOD_END) return 'Tiens bon…';
        return null;
      },
      check(w, st) {
        for (let y = 40; y <= 47; y++) for (let x = 70; x <= 91; x++) if (w.get(x, y) === M.EAU) return 'fail';
        return st.ticks >= FLOOD_END ? 'win' : null;
      },
      failText: "L'eau a atteint le village.",
      solution: [{ words: 'dori kami stéla', target: [45, 44] }],
      solveWithin: FLOOD_END + 5,
    },
  ],
};


// --- Cours II : à rebours ----------------------------------------------------

const course2: Course = {
  id: 'c2',
  title: 'Cours II',
  subtitle: 'À rebours',
  intro: 'Tu connais quelques mots. Mais un mot a toujours un envers. Écoute bien.',
  teaches: ['rido', 'ravo'],
  demo: {
    scene: {
      caster: standing(30),
      build(w) {
        ground(w);
        w.fillRect(18, 45, 21, 47, M.BOIS);
        dig(w, 40, 48, 50, 51);
        w.fillRect(40, 48, 50, 51, M.EAU);
      },
    },
    steps: [
      { words: 'dori vora pila', target: [19, 42], say: 'Tu connais celui-ci.', wait: 50 },
      { words: 'rido vora pila', target: [19, 44], say: 'Ce que la langue fait, elle sait le défaire.', wait: 100 },
      { words: 'dori ravo pila', target: [45, 47], say: 'Il suffit de prendre les mots… à rebours.', wait: 160 },
    ],
  },
  exercises: [
    {
      id: 'c2e1',
      title: 'La rigole',
      brief: "Un éboulement bloque la rigole. Le jardin, à droite, a besoin d'eau.",
      scene: {
        caster: standing(30),
        build(w) {
          ground(w);
          w.fillRect(2, 28, 7, 29, M.SOCLE);
          w.set(4, 30, M.SOURCE, 260);
          w.fillRect(41, 40, 44, 47, M.PIERRE);
          dig(w, 60, 48, 80, 51);
          w.fillRect(60, 47, 60, 47, M.AIR);
        },
      },
      par: 6,
      zones: [{ zone: { x0: 60, y0: 44, x1: 80, y1: 51 }, label: 'jardin' }],
      check: (w) => (w.count(M.EAU, { x0: 60, y0: 44, x1: 80, y1: 51 }) >= 40 ? 'win' : null),
      solution: [{ words: 'rido kami pila', target: [42, 46] }],
      solveWithin: 1500,
    },
    {
      id: 'c2e2',
      title: 'Le lac',
      brief: 'Gèle le lac, pour que la caravane puisse passer.',
      scene: {
        caster: standing(34),
        build(w) {
          ground(w);
          dig(w, 36, 48, 65, 55);
          w.fillRect(36, 48, 65, 55, M.EAU);
        },
      },
      par: 8,
      zones: [{ zone: LAKE, label: 'lac' }],
      check: (w) => (w.count(M.GLACE, LAKE) >= 168 ? 'win' : null),
      solution: [{ words: 'dori ravo pila pila', target: [46, 51] }],
      solveWithin: 1200,
    },
    {
      id: 'c2e3',
      title: 'Le ravin',
      brief: 'Jette un pont au-dessus du ravin, au niveau du sol.',
      hint: 'Un mur, ça se tient debout. Toi, il te faudrait… le contraire.',
      scene: {
        caster: standing(37),
        build(w) {
          ground(w);
          dig(w, 41, GROUND, 57, H - 2);
        },
      },
      par: 10,
      zones: [{ zone: { x0: 41, y0: GROUND - 1, x1: 57, y1: GROUND + 1 }, label: 'pont' }],
      check(w) {
        for (let x = 41; x <= 57; x++) {
          let ok = false;
          for (let y = GROUND - 1; y <= GROUND + 1; y++) if (FIRM.has(w.get(x, y))) ok = true;
          if (!ok) return null;
        }
        return 'win';
      },
      solution: [{ words: 'dori kami lasté lasté', target: [49, GROUND] }],
      solveWithin: 30,
    },
  ],
  reward: {
    word: 'vani',
    text: "En rangeant la salle, tu trouves un parchemin déchiré. On n'y lit qu'un mot, « vani », griffonné à côté du dessin d'une petite pousse.",
    icon: '🌱',
  },
};


// --- Cours III : loin et autrement -------------------------------------------

const course3: Course = {
  id: 'c3',
  title: 'Cours III',
  subtitle: 'Loin, et autrement',
  intro: 'Ta magie ne porte pas loin, et elle ne sait que faire ou défaire. Voyons comment aller plus loin.',
  teaches: ['tavé', 'ménu', 'mo'],
  demo: {
    scene: {
      caster: standing(12),
      build(w) {
        ground(w);
        w.fillRect(60, 45, 63, 47, M.BOIS);
        dig(w, 18, 48, 25, 50);
        w.fillRect(18, 48, 25, 50, M.EAU);
      },
    },
    steps: [
      { words: 'dori vora pila', target: [61, 42], say: 'Cette caisse, là-bas…', wait: 70 },
      { words: 'tavé vora pila', target: [61, 44], say: 'Trop loin. Alors autrement.', wait: 160 },
      { words: 'ménu sélu pila mo kami', target: [21, 49], say: 'Et ceci, pour finir.', wait: 120 },
    ],
  },
  exercises: [
    {
      id: 'c3e1',
      title: 'Les fanaux',
      brief: 'Allume les deux fanaux, en haut des tours.',
      scene: {
        caster: standing(12),
        build(w) {
          ground(w);
          torch(w, 55, 36);
          torch(w, 75, 26);
        },
      },
      par: 12,
      check: (w) => (w.count(M.TORCHE) === 0 && w.count(M.TORCHE_ALLUMEE) === 2 ? 'win' : null),
      solution: [
        { words: 'tavé vora pila', target: [55, 34] },
        { words: 'tavé vora pila', target: [75, 24] },
      ],
      solveWithin: 300,
    },
    {
      id: 'c3e2',
      title: 'Le marais',
      brief: 'Change le marais en terre ferme.',
      scene: {
        caster: standing(20),
        build(w) {
          ground(w);
          dig(w, 26, 48, 40, 52);
          w.fillRect(26, 48, 40, 52, M.EAU);
        },
      },
      par: 14,
      zones: [{ zone: MARSH, label: 'marais' }],
      check(w) {
        if (w.count(M.EAU, MARSH) > 3) return null;
        let solid = 0;
        for (let y = MARSH.y0; y <= MARSH.y1; y++) for (let x = MARSH.x0; x <= MARSH.x1; x++) if (FIRM.has(w.get(x, y))) solid++;
        return solid >= 60 ? 'win' : null;
      },
      solution: [{ words: 'ménu sélu pila pila pila mo kami', target: [33, 50] }],
      solveWithin: 30,
    },
    {
      id: 'c3e3',
      title: 'Le jardin',
      brief: "Le jardin de l'Académie n'est plus que cendres. Fais-le refleurir.",
      hint: 'Le parchemin trouvé au cours précédent pourrait servir… avec un peu de verlan.',
      scene: {
        caster: standing(20),
        build(w) {
          ground(w);
          w.fillRect(26, 46, 50, 47, M.CENDRE);
        },
      },
      par: 12,
      zones: [{ zone: GARDEN, label: 'jardin' }],
      check: (w) => (w.count(M.PLANTE, GARDEN) >= 30 ? 'win' : null),
      solution: [{ words: 'ménu niva lasté lasté mo vani', target: [34, 46] }],
      solveWithin: 30,
    },
  ],
};


// --- Examen : sans démonstration ---------------------------------------------
// Chaque épreuve demande un mot qui n'a jamais été enseigné : il faut l'avoir
// déduit (verlan) ou trouvé en expérimentant.

const WELL_POOL: Zone = { x0: 30, y0: 48, x1: 37, y1: 50 };
const CROWN = { cx: 46, cy: 44 };
const RAIN_GARDEN: Zone = { x0: 36, y0: 28, x1: 56, y1: 48 };

const exam: Course = {
  id: 'exam',
  title: 'Examen',
  subtitle: 'Fin de première année',
  intro:
    "Plus de démonstration. Tout ce qu'il te faut, tu l'as déjà entendu… ou tu peux le deviner. Certaines épreuves scellent des mots : à toi de faire sans.",
  teaches: [],
  demo: {
    scene: {
      caster: standing(20),
      build(w) {
        ground(w);
        w.fillRect(60, 40, 62, 47, M.SOCLE);
        w.set(61, 39, M.TORCHE_ALLUMEE);
      },
    },
    steps: [],
  },
  exercises: [
    {
      id: 'exam1',
      title: 'Le puits',
      brief: "Le bassin est à sec. Fais remonter l'eau du puits jusqu'au bassin, sans en créer ni en lancer.",
      hint: 'Projeter, c’est envoyer loin de soi. Et l’inverse ?',
      forbidden: ['dori', 'tavé'],
      scene: {
        caster: standing(28),
        build(w) {
          ground(w);
          dig(w, WELL_POOL.x0, WELL_POOL.y0, WELL_POOL.x1, WELL_POOL.y1);
          dig(w, 40, GROUND, 42, 58);
          w.fillRect(40, 51, 42, 58, M.EAU);
        },
      },
      par: 10,
      zones: [
        { zone: WELL_POOL, label: 'bassin' },
        { zone: { x0: 40, y0: GROUND, x1: 42, y1: 58 }, label: 'puits' },
      ],
      check: (w) => (w.count(M.EAU, WELL_POOL) >= 12 ? 'win' : null),
      solution: [{ words: 'véta sélu pila pila pila', target: [41, 55] }],
      solveWithin: 900,
    },
    {
      id: 'exam2',
      title: 'La couronne',
      brief: 'Fais pousser une couronne de verdure autour de la statue — sans rien toucher à l’intérieur.',
      hint: 'Une boule, c’est plein. Il te faudrait… le contraire.',
      scene: {
        caster: standing(32),
        build(w) {
          ground(w);
          w.fillRect(45, 43, 47, 47, M.SOCLE);
          w.set(46, 42, M.SOCLE);
        },
      },
      par: 6,
      check(w) {
        let ring = 0;
        for (let y = CROWN.cy - 7; y <= CROWN.cy + 7; y++)
          for (let x = CROWN.cx - 7; x <= CROWN.cx + 7; x++) {
            if (w.get(x, y) === M.AIR || w.get(x, y) === M.SOCLE) continue;
            const d = Math.hypot(x - CROWN.cx, y - CROWN.cy);
            if (d < 2.6) return 'fail';
            if (d <= 5.6 && w.get(x, y) === M.PLANTE) ring++;
          }
        return ring >= 14 ? 'win' : null;
      },
      failText: "L'intérieur de la couronne doit rester libre autour de la statue.",
      solution: [{ words: 'dori vani lapi', target: [CROWN.cx, CROWN.cy] }],
      solveWithin: 30,
    },
    {
      id: 'exam3',
      title: 'La pluie',
      brief: 'Les jeunes pousses, là-bas, ont soif. Fais-les grandir — mais le mot de l’eau est scellé.',
      hint: 'Ce qui tombe du ciel n’est pas toujours de l’eau… au départ.',
      forbidden: ['sélu', 'lusé'],
      scene: {
        caster: standing(20),
        build(w) {
          ground(w);
          dig(w, 38, GROUND, 54, GROUND);
          w.fillRect(38, GROUND, 54, GROUND, M.PLANTE);
          w.set(37, GROUND - 1, M.SOCLE);
          w.set(55, GROUND - 1, M.SOCLE);
        },
      },
      par: 10,
      zones: [{ zone: RAIN_GARDEN, label: 'pousses' }],
      check: (w) => (w.count(M.PLANTE, RAIN_GARDEN) >= 30 ? 'win' : null),
      solution: [{ words: 'tavé mika pila pila', target: [46, 34] }],
      solveWithin: 3000,
    },
  ],
  reward: {
    word: 'lumi',
    text: "Le jury te remet ton diplôme de première année. Au dos, quelqu'un a écrit à la main : « lumi — pour la deuxième année ». Le mot semble briller faiblement.",
    icon: '🎓',
  },
};

export const COURSES: Course[] = [course1, course2, course3, exam];

export const LAB: Scene = {
  caster: standing(50),
  build(w) {
    ground(w);
    w.fillRect(34, 44, 38, 47, M.BOIS);
    dig(w, 20, 48, 30, 51);
    w.fillRect(20, 48, 30, 51, M.EAU);
    w.fillRect(64, 47, 66, 47, M.BRASIER);
    w.fillRect(54, 44, 58, 47, M.SABLE);
    w.fillRect(72, 46, 82, 47, M.CENDRE);
    torch(w, 90, 40);
  },
};

export function findExercise(id: string): { course: Course; exercise: Exercise; index: number } | undefined {
  for (const course of COURSES) {
    const index = course.exercises.findIndex((e) => e.id === id);
    if (index >= 0) return { course, exercise: course.exercises[index]!, index };
  }
  return undefined;
}
