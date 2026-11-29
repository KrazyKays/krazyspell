/**
 * Surcouche anglaise du contenu (jalon 0.6), assemblée à partir des fichiers par domaine.
 * Chaque fichier est rédigé par un siège Traduction ; un champ absent reste en français.
 */
import type { ContentOverlay } from '../content';
import { LESSONS_EN } from './lessons';
import { LORE_EN } from './lore';
import { STORY_EN, ENDINGS_EN } from './story';
import { QUESTS_EN, PUZZLES_EN, DUELS_EN, COMMISSIONS_EN } from './game';
import { MASTERY_EN, ARCHETYPES_EN, BENCH_EN, REACTIONS_EN } from './misc';

export const CONTENT_EN: ContentOverlay = {
  lessons: LESSONS_EN,
  lore: LORE_EN,
  story: STORY_EN,
  endings: ENDINGS_EN,
  quests: QUESTS_EN,
  puzzles: PUZZLES_EN,
  duels: DUELS_EN,
  commissions: COMMISSIONS_EN,
  mastery: MASTERY_EN,
  archetypes: ARCHETYPES_EN,
  bench: BENCH_EN,
  reactions: REACTIONS_EN,
};
