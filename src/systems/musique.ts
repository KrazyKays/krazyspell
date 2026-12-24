// Musique composée et synthétisée par le code (GDD §11) : du calcul pur, sans API audio.
// Do majeur et la mineur : les mêmes notes que la montée des sorts, qui sonne donc toujours juste.
import { MUSIQUE } from '../config';

type Instrument = 'luth' | 'basse' | 'flute' | 'tambour' | 'grelot';

/**
 * Une voix : une case par croche. Un nom de note (`Bb4`) ou `x` (percussion) l'attaque, `-` la
 * prolonge, `.` est un silence, `|` sépare les mesures. Plus courte que le thème, elle se répète.
 */
interface Voix {
  instrument: Instrument;
  gain: number;
  notes: string;
}

interface Partition {
  /** Durée d'une croche, en secondes. */
  croche: number;
  voix: Voix[];
}

const ACCORDS = {
  C: ['C3', 'G3', 'E4'],
  Dm: ['D3', 'A3', 'F4'],
  Em: ['E3', 'B3', 'G4'],
  F: ['F3', 'C4', 'A4'],
  G: ['G2', 'D3', 'B3'],
  Am: ['A2', 'E3', 'C4'],
  Bb: ['Bb2', 'F3', 'D4'],
} as const;

/** Déroule un motif d'accompagnement (0, 1, 2 : notes de l'accord) sur une suite d'accords. */
function accompagner(accords: string, motif: string): string {
  return accords
    .split(' ')
    .map((a) => motif.replace(/\d/g, (n) => ACCORDS[a as keyof typeof ACCORDS][Number(n)] ?? '.'))
    .join(' | ');
}

const repeter = (mesure: string, fois: number) => Array<string>(fois).fill(mesure).join(' | ');
const suite = (...sections: string[]) => sections.join(' | ');

// Calme : une ronde à 6/8, luth seul puis flûte.
const CALME_A = `E5 - G5 E5 - C5 | D5 - E5 C5 - - | A4 - C5 F5 - E5 | D5 - - . . G4 |
  E5 - G5 E5 - C5 | A5 - G5 E5 - C5 | D5 - E5 D5 - B4 | C5 - - . . .`;
const CALME_B = `A4 - C5 E5 - - | D5 - C5 B4 - G4 | A4 - C5 F5 - E5 | E5 - - . . E5 |
  A5 - G5 E5 - A5 | G5 - E5 D5 - - | F5 - E5 D5 - C5 | D5 - - . . .`;
const CALME_C = `G5 - E5 C5 - E5 | G5 - A5 G5 - - | A5 - G5 F5 - C5 | D5 - E5 D5 - - |
  E5 - G5 E5 - C5 | A5 - G5 E5 - C5 | D5 - E5 D5 - B4 | C5 - - . . .`;

// Combat : la même famille de mélodie, à quatre temps et en mineur.
const COMBAT_A = `A4 . A4 C5 . E5 D5 C5 | A4 . E5 . D5 C5 D5 - | G4 . G4 B4 . D5 C5 B4 |
  G4 . D5 . C5 B4 G4 - | A4 . C5 F5 . E5 D5 C5 | B4 . D5 G5 . F5 E5 D5 |
  E5 . E5 D5 C5 . B4 . | A4 - - . E4 . G4 .`;
const COMBAT_B = `D5 - F5 - A5 - G5 F5 | E5 - - C5 E5 - - . | D5 - G5 - F5 - E5 D5 |
  E5 - - - C5 - . . | A5 - G5 F5 C5 - F5 - | G5 - E5 - C5 - E5 - | D5 - E5 D5 B4 - D5 - |
  A4 - - - . . . .`;
const COMBAT_CONTRECHANT = `E5 - - - C5 - - - | A5 - - - G5 - E5 - | D5 - - - G4 - - - |
  G5 - - - D5 - - - | C5 - - - A4 - - - | D5 - - - G5 - - - | E5 - - - - - - - | A4 - - - . . . .`;
const COMBAT_ACCORDS = 'Am Am G G F G Am Am Dm Am G C F C G Am Am Am G G F G Am Am';

// Boss : le luth descend, le si bémol assombrit.
const BOSS_A = `A3 . . A3 C4 . B3 A3 | E4 - . D4 C4 . A3 . | Bb3 . . Bb3 D4 . C4 Bb3 |
  A3 - - . E3 . G3 . | A3 . . A3 C4 . B3 A3 | F4 - . E4 C4 . A3 . | G4 . E4 . B3 . E4 . |
  A3 - - - . . . .`;
const BOSS_B = `D5 - - - A4 - F4 A4 | C5 - B4 A4 E4 - - - | D5 - - - Bb4 - F4 Bb4 |
  C5 - A4 - F4 - - - | F5 - E5 D5 A4 - D5 - | E5 - - C5 A4 - - - | G4 - B4 - E5 - D5 B4 |
  A4 - - - - - . .`;
const BOSS_ACCORDS = 'Am Am Bb Am Am F Em Am Dm Am Bb F Dm Am Em Am';

const BOSS: Partition = {
  croche: 0.24,
  voix: [
    { instrument: 'luth', gain: 0.9, notes: suite(BOSS_A, repeter('. . . . . . . .', 8)) },
    { instrument: 'flute', gain: 0.5, notes: suite(repeter('. . . . . . . .', 8), BOSS_B) },
    { instrument: 'basse', gain: 0.9, notes: accompagner(BOSS_ACCORDS, '0 . 0 0 . 0 1 .') },
    { instrument: 'tambour', gain: 0.8, notes: 'x . . . x . x .' },
  ],
};

const PARTITIONS = {
  calme: {
    croche: 0.24,
    voix: [
      { instrument: 'luth', gain: 0.8, notes: suite(CALME_A, repeter('. . . . . .', 16)) },
      {
        instrument: 'flute',
        gain: 0.45,
        notes: suite(repeter('. . . . . .', 8), CALME_B, CALME_C),
      },
      {
        instrument: 'luth',
        gain: 0.45,
        notes: accompagner('C C F G C Am G C Am G F C Am G F G C C F G C Am G C', '0 . 1 2 . 1'),
      },
      {
        instrument: 'tambour',
        gain: 0.35,
        notes: suite(repeter('. . . . . .', 8), repeter('x . . . . x', 16)),
      },
      {
        instrument: 'grelot',
        gain: 0.2,
        notes: suite(repeter('. . . . . .', 16), repeter('. . x x . .', 8)),
      },
    ],
  },
  combat: {
    croche: 0.225,
    voix: [
      {
        instrument: 'luth',
        gain: 0.85,
        notes: suite(COMBAT_A, repeter('. . . . . . . .', 8), COMBAT_A),
      },
      {
        instrument: 'flute',
        gain: 0.45,
        notes: suite(repeter('. . . . . . . .', 8), COMBAT_B, COMBAT_CONTRECHANT),
      },
      { instrument: 'basse', gain: 0.75, notes: accompagner(COMBAT_ACCORDS, '0 . . 0 . . 1 .') },
      { instrument: 'luth', gain: 0.35, notes: accompagner(COMBAT_ACCORDS, '. . 2 . 1 . . 1') },
      { instrument: 'tambour', gain: 0.65, notes: 'x . . x . . x .' },
      { instrument: 'grelot', gain: 0.25, notes: '. . x . . . x x' },
    ],
  },
  boss: BOSS,
  // Phase 2 : le même thème, avec une basse martelée et des percussions serrées en plus.
  boss2: {
    croche: BOSS.croche,
    voix: [
      ...BOSS.voix,
      { instrument: 'basse', gain: 0.6, notes: accompagner(BOSS_ACCORDS, '. 0 . . 0 . . 0') },
      { instrument: 'luth', gain: 0.4, notes: accompagner(BOSS_ACCORDS, '2 . . 2 . . . 2') },
      { instrument: 'tambour', gain: 0.6, notes: '. . x x . x . x' },
      { instrument: 'grelot', gain: 0.35, notes: 'x . x x x . x x' },
    ],
  },
} satisfies Record<string, Partition>;

export type Theme = keyof typeof PARTITIONS;
export const THEMES = Object.keys(PARTITIONS) as Theme[];

const DEMI_TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as const;

/** Fréquence d'une note (`A4` = 440 Hz) ; une faute de frappe dans une partition lève une erreur. */
export function frequenceNote(nom: string): number {
  const m = /^([A-G])(b?)([2-6])$/.exec(nom);
  if (!m) throw new Error(`Note inconnue : ${nom}`);
  const demiTons = DEMI_TONS[m[1] as keyof typeof DEMI_TONS] - (m[2] ? 1 : 0) - 9;
  return 440 * 2 ** (Number(m[3]) - 4 + demiTons / 12);
}

/** Notes d'une voix : case d'attaque, nom, nombre de cases tenues. */
export function lireVoix(notes: string): { cases: number; attaques: [number, string, number][] } {
  const cases = notes.split(/[\s|]+/).filter(Boolean);
  const attaques: [number, string, number][] = [];
  cases.forEach((c, i) => {
    const derniere = attaques.at(-1);
    if (c === '-' && derniere) derniere[2] += 1;
    else if (c !== '.') attaques.push([i, c, 1]);
  });
  return { cases: cases.length, attaques };
}

export function voixDe(theme: Theme): Voix[] {
  return PARTITIONS[theme].voix;
}

const casesTheme = (theme: Theme) => Math.max(...voixDe(theme).map((v) => lireVoix(v.notes).cases));

/** Durée de la boucle, en secondes. */
export const dureeTheme = (theme: Theme) => casesTheme(theme) * PARTITIONS[theme].croche;

/** Harmoniques (amplitude) des instruments à cordes : la basse en a plus, pour les téléphones. */
const CORDES = { luth: [1, 0.55, 0.35, 0.2, 0.1], basse: [1, 0.8, 0.6, 0.4, 0.25, 0.15] };

/** Une note jouée seule ; `tenue` (s) ne compte que pour la flûte, le reste sonne et s'éteint. */
function jouerNote(
  instrument: Instrument,
  nom: string,
  tenue: number,
  frequence: number,
): Float32Array {
  const duree = { luth: 1.1, basse: 0.7, flute: tenue, tambour: 0.22, grelot: 0.07 }[instrument];
  const n = Math.floor(duree * frequence);
  const sortie = new Float32Array(n);
  const f = nom === 'x' ? 0 : frequenceNote(nom);
  let graine = 1;
  let avant = 0;
  for (let i = 0; i < n; i++) {
    const t = i / frequence;
    const w = 2 * Math.PI * f * t;
    graine = (graine * 16807) % 2147483647;
    const bruit = (graine / 2147483647) * 2 - 1;
    // Attaque et extinction en rampe : ni clic au début, ni coupure à la fin.
    const bord = (a: number, r: number) => Math.min(1, t / a, (duree - t) / r);
    let v = 0;
    if (instrument === 'luth' || instrument === 'basse') {
      CORDES[instrument].forEach((a, k) => {
        v += a * Math.exp(-(3 + 1.8 * k) * t) * Math.sin(w * (k + 1));
      });
      v *= 0.5 * bord(0.004, 0.1);
    } else if (instrument === 'flute') {
      const vibrato = 0.02 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t * 2) * 2 * Math.PI;
      const phase = w + vibrato * 3;
      v = Math.sin(phase) + 0.25 * Math.sin(2 * phase) + 0.08 * Math.sin(3 * phase) + 0.04 * bruit;
      v *= bord(0.04, 0.06);
    } else if (instrument === 'tambour') {
      // Une peau dont la hauteur retombe, avec le choc de la main.
      const peau = Math.sin(2 * Math.PI * (110 * t + 6 * (1 - Math.exp(-25 * t))));
      v = (peau * Math.exp(-14 * t) + 0.4 * bruit * Math.exp(-90 * t)) * bord(0.002, 0.03);
    } else {
      // Différence de bruits successifs : il ne reste que l'aigu.
      v = (bruit - avant) * 0.5 * Math.exp(-60 * t) * bord(0.002, 0.02);
      avant = bruit;
    }
    sortie[i] = v;
  }
  return sortie;
}

/** Boucle complète, mono ; ce qui résonne après la fin déborde sur le début : la reprise est continue. */
export function composer(theme: Theme, frequence: number): Float32Array<ArrayBuffer> {
  const { croche } = PARTITIONS[theme];
  const cases = casesTheme(theme);
  const sortie = new Float32Array(Math.round(cases * croche * frequence));
  // Chaque note n'est synthétisée qu'une fois, puis recopiée : la composition reste rapide.
  const notes = new Map<string, Float32Array>();
  for (const voix of voixDe(theme)) {
    const { cases: longueur, attaques } = lireVoix(voix.notes);
    for (let debut = 0; debut < cases; debut += longueur) {
      for (const [position, nom, tenue] of attaques) {
        const cle = `${voix.instrument} ${nom} ${voix.instrument === 'flute' ? tenue : ''}`;
        const note = notes.get(cle) ?? jouerNote(voix.instrument, nom, tenue * croche, frequence);
        notes.set(cle, note);
        let k = Math.round((debut + position) * croche * frequence);
        for (const v of note) {
          if (k >= sortie.length) k -= sortie.length;
          sortie[k] = (sortie[k] ?? 0) + v * voix.gain;
          k++;
        }
      }
    }
  }
  const moyen = Math.sqrt(sortie.reduce((s, v) => s + v * v, 0) / sortie.length);
  return sortie.map((v) => (v / moyen) * MUSIQUE.niveau);
}
