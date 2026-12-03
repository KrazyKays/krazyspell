/**
 * Réglages et mesures du prototype, stockés localement (clés `krazyspell-v2/*`,
 * PROTOTYPE § 2.2). Toute lecture ou écriture est protégée : un stockage indisponible
 * (navigation privée, données effacées) ne casse rien, on perd seulement la persistance.
 */
import { DEFAULT_GRID } from '../core/grid';

export interface Settings {
  grid: number;
  loupe: boolean;
  filigree: boolean;
  /** Longueur en px CSS de la barre qui égale une carte de 85,6 mm (étalonnage). */
  cardPx: number | null;
}

export interface ContourRecord {
  pointer: string;
  loupe: boolean;
  grid: number;
}

export interface Measures {
  frames: number[];
  lift: number[];
  contours: ContourRecord[];
}

const SETTINGS_KEY = 'krazyspell-v2/settings';
const MEASURES_KEY = 'krazyspell-v2/mesures';
const MAX_SAMPLES = 4000;

function read<T>(key: string): Partial<T> | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Partial<T>) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* stockage indisponible : on continue sans persistance */
  }
}

const savedSettings = read<Settings>(SETTINGS_KEY) ?? {};
export const settings: Settings = {
  grid: savedSettings.grid === 7 ? 7 : DEFAULT_GRID,
  loupe: savedSettings.loupe === true,
  filigree: savedSettings.filigree !== false,
  cardPx: typeof savedSettings.cardPx === 'number' ? savedSettings.cardPx : null,
};

export function saveSettings(): void {
  write(SETTINGS_KEY, settings);
}

const savedMeasures = read<Measures>(MEASURES_KEY) ?? {};
export const measures: Measures = {
  frames: Array.isArray(savedMeasures.frames) ? savedMeasures.frames : [],
  lift: Array.isArray(savedMeasures.lift) ? savedMeasures.lift : [],
  contours: Array.isArray(savedMeasures.contours) ? savedMeasures.contours : [],
};

let saveTimer = 0;
function scheduleSave(): void {
  if (saveTimer) return;
  saveTimer = window.setTimeout(() => {
    saveTimer = 0;
    write(MEASURES_KEY, measures);
  }, 800);
}

function push(list: number[], value: number): void {
  list.push(Math.round(value * 100) / 100);
  if (list.length > MAX_SAMPLES) list.splice(0, list.length - MAX_SAMPLES);
}

export function recordFrame(ms: number): void {
  push(measures.frames, ms);
  scheduleSave();
}

export function recordLift(ms: number): void {
  push(measures.lift, ms);
  scheduleSave();
}

export function recordContour(r: ContourRecord): void {
  measures.contours.push(r);
  scheduleSave();
}

export function resetMeasures(): void {
  measures.frames.length = 0;
  measures.lift.length = 0;
  measures.contours.length = 0;
  write(MEASURES_KEY, measures);
}

export function percentile(values: readonly number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}
