/** Applique les réglages d’affichage, de son et d’accessibilité (jalon 0.5). */
import type { GameState } from '../core/types';
import { audio } from './audio';

export function applySettings(s: GameState['settings']) {
  const root = document.documentElement;
  root.classList.toggle('reduced-motion', !!s.reducedMotion);
  root.classList.toggle('high-contrast', !!s.highContrast);
  root.lang = s.lang ?? 'fr';
  audio.configure(s);
}
