import type { GameState } from './types';
import { migrate } from './game';
import { t } from '../i18n';

const KEY = 'atelier-des-sceaux/sauvegarde';

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveState(s: GameState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* stockage indisponible (navigation privée) : la partie continue en mémoire */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* rien */
  }
}

export function exportState(s: GameState): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s))));
}

/** Un objet ressemble-t-il à une sauvegarde de l’Atelier ? (évite d’écraser la partie avec n’importe quel JSON) */
export function looksLikeSave(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const r = raw as Record<string, unknown>;
  return typeof r.playerName === 'string' && typeof r.day === 'number' && !!r.glyphs && typeof r.glyphs === 'object';
}

/** Décode un code de sauvegarde. Lève une erreur si le code n’est pas une sauvegarde valide. */
export function importState(code: string): GameState {
  const json = decodeURIComponent(escape(atob(code.trim())));
  const raw: unknown = JSON.parse(json);
  if (!looksLikeSave(raw)) throw new Error(t('Ce code ne contient pas une sauvegarde de L’Atelier des Sceaux.'));
  return migrate(raw);
}
