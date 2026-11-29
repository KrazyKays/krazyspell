/**
 * Duels de sceaux (jalon 0.3) — moteur pur et déterministe.
 *
 * On ne blesse personne : on DÉSARME. À chaque passe, l’adversaire trace un
 * sceau ; le joueur le LIT (parfois sans l’aide de la lecture : il faut alors
 * reconnaître les glyphes dessinés) et répond par un contre-sceau.
 *
 * Résolution d’une menace (dans l’ordre) :
 *  1. Contre : ton élément dissipe le sien (table COUNTERS) à puissance ≥ → Résolution adverse −1
 *     (−2 si ton sceau est d’une stabilité ≥ 90 : « contre parfait »).
 *  2. Renvoi : Miroir + même élément, puissance ≥ → Résolution −2.
 *  3. Parade : Rempart de puissance ≥, sauf contre une Spirale → rien ne passe.
 *  4. Leurre : un sceau voilé (Voile) stable attire le sceau adverse sur l’illusion → rien ne passe.
 *     L’adversaire ne s’y laisse prendre qu’une fois par duel.
 *  5. Sinon le sceau adverse t’atteint : Concentration −puissance (moitié, arrondie au-dessus,
 *     si tu avais le bon élément mais trop peu de puissance).
 *
 * Un sceau adverse portant le Temps n’arrive qu’à la passe suivante, en plus du sceau
 * de cette passe-là. Une Sphère traite toutes les menaces de la passe ; les autres
 * formes n’en traitent qu’une (la plus puissante). Un contre-sceau portant le Temps
 * reste en GARDE et s’applique en plus à la passe suivante. Un contre-sceau portant
 * la Mémoire peut être rejoué gratuitement une fois.
 */
import type { DuelDef, SealDraft, SpellEffect } from './types';
import { readSeal } from './spell';
import { COUNTERS, ELEMENTS } from '../data/elements';
import { t } from '../i18n';

export const PERFECT_STABILITY = 90;

export interface Threat {
  effect: SpellEffect;
  draft: SealDraft;
  line: string;
  hidden: boolean;
  /** Arrivée différée depuis la passe précédente. */
  late: boolean;
}

export interface DuelState {
  round: number;
  resolution: number;
  concentration: number;
  /** Sceaux adverses différés (Temps) qui arriveront à la prochaine passe. */
  incomingLate: Threat[];
  /** Contre-sceau en garde (Temps) pour la passe suivante. */
  guard: SpellEffect | null;
  /** Contre-sceau mémorisé, rejouable une fois sans encre. */
  memory: SealDraft | null;
  decoyUsed: boolean;
  log: string[];
  outcome: 'victoire' | 'defaite' | null;
}

export function startDuel(def: DuelDef): DuelState {
  return {
    round: 0,
    resolution: def.resolution,
    concentration: def.concentration,
    incomingLate: [],
    guard: null,
    memory: null,
    decoyUsed: false,
    log: [],
    outcome: null,
  };
}

/** Nombre maximal de passes : au-delà, l’adversaire l’emporte à l’usure. */
export const maxRounds = (def: DuelDef) => def.seals.length * 2 + 2;

/** Le sceau que l’adversaire trace à cette passe. */
export function currentSeal(state: DuelState, def: DuelDef): Threat {
  const s = def.seals[state.round % def.seals.length];
  return { effect: readSeal(s.draft), draft: s.draft, line: s.line, hidden: !!s.hidden, late: false };
}

/** Les menaces à affronter à cette passe : le sceau du moment (s’il n’est pas différé) + les retardataires. */
export function threatsNow(state: DuelState, def: DuelDef): Threat[] {
  const cur = currentSeal(state, def);
  const now = cur.effect.delayed ? [] : [cur];
  return [...state.incomingLate.map((t) => ({ ...t, late: true })), ...now];
}

export type Verdict = 'contre' | 'contre-parfait' | 'renvoi' | 'parade' | 'leurre' | 'partiel' | 'touche';

export interface ThreatResult {
  threat: Threat;
  verdict: Verdict;
  resolutionLoss: number;
  concentrationLoss: number;
  text: string;
}

/** Évalue un contre-sceau face à une menace (sans muter l’état). */
export function judge(answer: SpellEffect | null, threat: Threat, decoyUsed: boolean): ThreatResult {
  const te = threat.effect;
  const tel = te.elements[0];
  const name = ELEMENTS[tel]?.name ?? '?';
  const base = { threat, resolutionLoss: 0, concentrationLoss: 0 };
  const ok = answer && (answer.status === 'stable' || answer.status === 'instable');
  if (!ok || !answer) return { ...base, verdict: 'touche', concentrationLoss: te.power, text: t('Le sceau de {name} t’atteint de plein fouet.', { name }) };
  const ael = answer.elements[0];
  const counters = COUNTERS[tel] ?? [];
  const rightElement = counters.includes(ael);
  if (rightElement && answer.power >= te.power) {
    const perfect = answer.stability >= PERFECT_STABILITY;
    return {
      ...base,
      verdict: perfect ? 'contre-parfait' : 'contre',
      resolutionLoss: perfect ? 2 : 1,
      text: perfect
        ? t('Contre parfait : ton {mine} défait son {name} sans une bavure. L’adversaire vacille.', { mine: ELEMENTS[ael].name, name })
        : t('Contre : ton {mine} dissipe son {name}.', { mine: ELEMENTS[ael].name, name }),
    };
  }
  if (answer.self && ael === tel && answer.power >= te.power)
    return { ...base, verdict: 'renvoi', resolutionLoss: 2, text: t('Renvoi : ton Miroir lui retourne son propre {name}. Sa plume tremble.', { name }) };
  if (answer.form === 'rempart' && answer.power >= te.power && !te.vectors.includes('spirale'))
    return { ...base, verdict: 'parade', text: t('Parade : ton rempart arrête son {name}.', { name }) };
  if (answer.illusory && answer.status === 'stable' && !decoyUsed)
    return { ...base, verdict: 'leurre', text: t('Leurre : son {name} s’abat sur ton illusion. Il ne s’y laissera pas prendre deux fois.', { name }) };
  if (rightElement)
    return {
      ...base,
      verdict: 'partiel',
      concentrationLoss: Math.ceil(te.power / 2),
      text: t('Bon élément, mais trop faible ({mine} contre {theirs}) : son {name} passe à moitié.', { mine: answer.power, theirs: te.power, name }),
    };
  return { ...base, verdict: 'touche', concentrationLoss: te.power, text: t('Ton sceau ne répond pas à son {name}, qui t’atteint.', { name }) };
}

const rank = (r: ThreatResult) => r.resolutionLoss * 100 - r.concentrationLoss;

/**
 * Joue une passe. `answer` est l’effet du contre-sceau (null si le joueur laisse passer),
 * `answerDraft` sert à la Mémoire. Mute et renvoie l’état.
 */
export function playRound(state: DuelState, def: DuelDef, answer: SpellEffect | null, answerDraft: SealDraft | null): ThreatResult[] {
  if (state.outcome) return [];
  const cur = currentSeal(state, def);
  const threats = threatsNow(state, def);
  const results: ThreatResult[] = [];
  const guard = state.guard;
  state.guard = null;
  let decoy = state.decoyUsed;

  // Assignation : la Sphère répond à tout ; sinon la réponse va à la menace où elle fait le plus d’effet,
  // la garde (Temps) éventuelle à une autre.
  const remaining = [...threats];
  const take = (eff: SpellEffect | null) => {
    if (!remaining.length) return;
    let bestI = 0;
    let best: ThreatResult | null = null;
    remaining.forEach((t, i) => {
      const r = judge(eff, t, decoy);
      if (!best || rank(r) > rank(best)) {
        best = r;
        bestI = i;
      }
    });
    remaining.splice(bestI, 1);
    if (best!.verdict === 'leurre') decoy = true;
    results.push(best!);
  };
  if (answer && answer.form === 'sphere' && answer.status !== 'echec') {
    for (const t of threats) {
      const r = judge(answer, t, decoy);
      if (r.verdict === 'leurre') decoy = true;
      results.push(r);
    }
    remaining.length = 0;
  } else {
    take(answer);
    if (guard) take(guard);
    for (const t of remaining) results.push(judge(null, t, decoy));
  }
  state.decoyUsed = decoy;

  for (const r of results) {
    state.resolution -= r.resolutionLoss;
    state.concentration -= r.concentrationLoss;
    state.log.unshift(r.text);
  }
  if (answer?.delayed && answer.status !== 'echec') {
    state.guard = answer;
    state.log.unshift(t('⧗ Ton contre-sceau reste en garde pour la passe suivante.'));
  }
  if (answer?.memorized && answerDraft && answer.status !== 'echec') state.memory = answerDraft;

  state.incomingLate = cur.effect.delayed ? [cur] : [];
  if (cur.effect.delayed) state.log.unshift(t('⧗ Son sceau ne s’est pas encore abattu : il arrivera à la passe suivante.'));
  state.round += 1;
  if (state.resolution <= 0) {
    state.resolution = 0;
    state.outcome = 'victoire';
  } else if (state.concentration <= 0) {
    state.concentration = 0;
    state.outcome = 'defaite';
  } else if (state.round >= maxRounds(def)) {
    state.outcome = 'defaite';
    state.log.unshift(t('Le duel s’éternise : tu cèdes à l’épuisement.'));
  }
  return results;
}
