// Le lexique de la langue magique.
//
// Chaque mot a deux syllabes : le verlan (syllabes inversées) donne toujours
// l'opposé. Seules les formes « à l'endroit » sont déclarées ici, les formes
// verlan sont dérivées par la règle — c'est la règle que le joueur doit découvrir.

export type Category = 'verbe' | 'essence' | 'forme' | 'lien';

export type VerbId = 'creer' | 'detruire' | 'projeter' | 'attirer' | 'transformer' | 'retablir';
export type EssenceId =
  | 'feu' | 'glace'
  | 'eau' | 'sable'
  | 'pierre' | 'nuage'
  | 'vie' | 'cendre'
  | 'lumiere' | 'ombre';
export type FormeId = 'boule' | 'anneau' | 'mur' | 'sol';
export type LienId = 'vers';

export interface Word {
  /** Graphie canonique (avec accents). */
  text: string;
  syllables: [string, string] | [string];
  category: Category;
  meaning: VerbId | EssenceId | FormeId | LienId;
  /** Vrai si le mot est obtenu en appliquant le verlan à un mot de base. */
  verlan: boolean;
}

interface BaseWord {
  syllables: [string, string] | [string];
  category: Category;
  meaning: Word['meaning'];
  /** Sens obtenu en verlan (absent : le mot n'a pas de verlan, ex. monosyllabe). */
  opposite?: Word['meaning'];
}

const BASE: BaseWord[] = [
  { syllables: ['do', 'ri'], category: 'verbe', meaning: 'creer', opposite: 'detruire' },
  { syllables: ['ta', 'vé'], category: 'verbe', meaning: 'projeter', opposite: 'attirer' },
  { syllables: ['mé', 'nu'], category: 'verbe', meaning: 'transformer', opposite: 'retablir' },
  { syllables: ['vo', 'ra'], category: 'essence', meaning: 'feu', opposite: 'glace' },
  { syllables: ['sé', 'lu'], category: 'essence', meaning: 'eau', opposite: 'sable' },
  { syllables: ['ka', 'mi'], category: 'essence', meaning: 'pierre', opposite: 'nuage' },
  { syllables: ['va', 'ni'], category: 'essence', meaning: 'vie', opposite: 'cendre' },
  { syllables: ['lu', 'mi'], category: 'essence', meaning: 'lumiere', opposite: 'ombre' },
  { syllables: ['pi', 'la'], category: 'forme', meaning: 'boule', opposite: 'anneau' },
  { syllables: ['sté', 'la'], category: 'forme', meaning: 'mur', opposite: 'sol' },
  { syllables: ['mo'], category: 'lien', meaning: 'vers' },
];

export function verlanOf(syllables: readonly string[]): string[] {
  return [...syllables].reverse();
}

function buildLexicon(): Word[] {
  const out: Word[] = [];
  for (const b of BASE) {
    out.push({ text: b.syllables.join(''), syllables: b.syllables, category: b.category, meaning: b.meaning, verlan: false });
    if (b.opposite && b.syllables.length === 2) {
      const v = verlanOf(b.syllables) as [string, string];
      out.push({ text: v.join(''), syllables: v, category: b.category, meaning: b.opposite, verlan: true });
    }
  }
  return out;
}

export const LEXICON: readonly Word[] = buildLexicon();

/** Clé de comparaison : minuscules, sans accents (on peut taper « selu » pour « sélu »). */
export function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

const BY_KEY = new Map(LEXICON.map((w) => [normalize(w.text), w]));

export function lookup(token: string): Word | undefined {
  return BY_KEY.get(normalize(token));
}

export function wordByMeaning(meaning: Word['meaning']): Word {
  const w = LEXICON.find((x) => x.meaning === meaning);
  if (!w) throw new Error(`Aucun mot pour ${meaning}`);
  return w;
}
