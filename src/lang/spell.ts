// Analyse d'une incantation : du texte tapé au sort (ou aux ratés).
//
// Grammaire : VERBE ESSENCE [FORME] [mo ESSENCE]
//   - « mo » n'a de sens qu'avec une transformation : il dit en quoi changer.
//   - Répéter un mot (« pila pila ») intensifie le sort ; trop de répétitions le rend instable.
//   - Un sort mal construit ne s'annule pas en silence : il rate de façon lisible.

import { lookup, normalize, type EssenceId, type FormeId, type VerbId, type Word } from './lexicon';

export interface Token {
  raw: string;
  word?: Word;
  /** Nombre de répétitions consécutives du même mot. */
  count: number;
}

export type Mishap =
  | { kind: 'vide' }
  | { kind: 'inconnu'; raw: string }
  | { kind: 'sansVerbe' }
  | { kind: 'sansEssence' }
  | { kind: 'gestesMultiples' }
  | { kind: 'retourne' }
  | { kind: 'sansDestination' }
  | { kind: 'lienInutile' }
  | { kind: 'essenceEnTrop' }
  | { kind: 'formeEnTrop' }
  | { kind: 'instable' };

export interface Spell {
  verb?: VerbId;
  essence?: EssenceId;
  /** Essence d'arrivée (transformations). */
  into?: EssenceId;
  forme?: FormeId;
  /** 1 à 3. */
  magnitude: number;
  /** Le sort part du mage au lieu de la cible. */
  backfire: boolean;
  /** Essences qui s'échappent aux pieds du mage. */
  leak: EssenceId[];
  /** Le sort principal n'a pas lieu. */
  fizzle: boolean;
  /** Trop d'intensité : la magie déborde. */
  unstable: boolean;
  mishaps: Mishap[];
  syllables: number;
  tokens: Token[];
}

export const MAX_MAGNITUDE = 3;

function estimateSyllables(raw: string): number {
  const groups = normalize(raw).match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function tokenize(text: string): Token[] {
  const raws = text.split(/[\s,;.\-–—!?]+/).filter((s) => s.length > 0);
  const tokens: Token[] = [];
  for (const raw of raws) {
    const word = lookup(raw);
    const prev = tokens[tokens.length - 1];
    if (prev && prev.word && word && prev.word.text === word.text) {
      prev.count++;
      continue;
    }
    tokens.push({ raw, word, count: 1 });
  }
  return tokens;
}

export function countSyllables(tokens: Token[]): number {
  let n = 0;
  for (const t of tokens) n += (t.word ? t.word.syllables.length : estimateSyllables(t.raw)) * t.count;
  return n;
}

export function analyze(text: string): Spell {
  const tokens = tokenize(text);
  const spell: Spell = {
    magnitude: 1,
    backfire: false,
    leak: [],
    fizzle: false,
    unstable: false,
    mishaps: [],
    syllables: countSyllables(tokens),
    tokens,
  };
  if (tokens.length === 0) {
    spell.fizzle = true;
    spell.mishaps.push({ kind: 'vide' });
    return spell;
  }

  for (const t of tokens) if (!t.word) spell.mishaps.push({ kind: 'inconnu', raw: t.raw });
  const known = tokens.filter((t): t is Token & { word: Word } => !!t.word);

  let magnitude = 1;
  for (const t of known) magnitude += t.count - 1;
  if (magnitude > MAX_MAGNITUDE) {
    spell.unstable = true;
    spell.mishaps.push({ kind: 'instable' });
  }
  spell.magnitude = Math.min(magnitude, MAX_MAGNITUDE);

  const verbs = known.filter((t) => t.word.category === 'verbe');
  const essenceIdx = known.map((t, i) => (t.word.category === 'essence' ? i : -1)).filter((i) => i >= 0);
  const formes = known.filter((t) => t.word.category === 'forme');
  const moIdx = known.findIndex((t) => t.word.category === 'lien');

  if (formes.length > 0) spell.forme = formes[0]!.word.meaning as FormeId;
  if (formes.length > 1) spell.mishaps.push({ kind: 'formeEnTrop' });

  const essenceAt = (i: number) => known[i]!.word.meaning as EssenceId;

  if (verbs.length === 0) {
    spell.fizzle = true;
    if (essenceIdx.length > 0) {
      spell.leak = essenceIdx.map(essenceAt);
      spell.mishaps.push({ kind: 'sansVerbe' });
    } else {
      spell.mishaps.push(known.length === 0 ? { kind: 'vide' } : { kind: 'sansVerbe' });
    }
    return spell;
  }
  if (verbs.length > 1) {
    spell.fizzle = true;
    spell.mishaps.push({ kind: 'gestesMultiples' });
    return spell;
  }

  const verb = verbs[0]!.word.meaning as VerbId;
  spell.verb = verb;
  if (known[0]!.word.category !== 'verbe') {
    spell.backfire = true;
    spell.mishaps.push({ kind: 'retourne' });
  }

  const isTransform = verb === 'transformer' || verb === 'retablir';
  if (isTransform) {
    const before = essenceIdx.filter((i) => moIdx < 0 || i < moIdx);
    const after = moIdx >= 0 ? essenceIdx.filter((i) => i > moIdx) : [];
    if (before.length === 0) {
      spell.fizzle = true;
      spell.mishaps.push({ kind: 'sansEssence' });
      return spell;
    }
    spell.essence = essenceAt(before[0]!);
    if (after.length === 0) {
      spell.fizzle = true;
      spell.mishaps.push({ kind: 'sansDestination' });
      return spell;
    }
    spell.into = essenceAt(after[0]!);
    const extra = [...before.slice(1), ...after.slice(1)];
    if (extra.length > 0) {
      spell.leak = extra.map(essenceAt);
      spell.mishaps.push({ kind: 'essenceEnTrop' });
    }
  } else {
    if (essenceIdx.length === 0) {
      spell.fizzle = true;
      spell.mishaps.push({ kind: 'sansEssence' });
      return spell;
    }
    spell.essence = essenceAt(essenceIdx[0]!);
    if (moIdx >= 0) spell.mishaps.push({ kind: 'lienInutile' });
    if (essenceIdx.length > 1) {
      spell.leak = essenceIdx.slice(1).map(essenceAt);
      spell.mishaps.push({ kind: 'essenceEnTrop' });
    }
  }
  return spell;
}

/**
 * Description d'un raté, du point de vue de ce qu'on voit.
 * On décrit la structure du sort, jamais le sens des mots.
 */
export function describeMishap(m: Mishap): string {
  switch (m.kind) {
    case 'vide': return 'Rien ne se passe : il faut prononcer quelque chose.';
    case 'inconnu': return `« ${m.raw} » ne résonne pas : le mot se dissipe en fumée.`;
    case 'sansVerbe': return 'La magie sort de toi sans savoir quoi faire : elle se répand à tes pieds.';
    case 'sansEssence': return "Le geste est là, mais il ne porte rien : quelques étincelles, puis rien.";
    case 'gestesMultiples': return 'Deux gestes se contredisent : le sort avorte.';
    case 'retourne': return "Les mots sont dans le désordre : le sort s'est retourné contre toi.";
    case 'sansDestination': return 'La matière frémit, hésite… il manque quelque chose pour la guider.';
    case 'lienInutile': return 'Un mot de liaison flotte, inutile ici.';
    case 'essenceEnTrop': return "Une matière en trop n'a pas trouvé sa place : elle s'échappe à tes pieds.";
    case 'formeEnTrop': return "Le sort hésite entre plusieurs contours et n'en garde qu'un.";
    case 'instable': return 'Trop de répétitions : la magie déborde et explose !';
  }
}
