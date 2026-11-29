import type { GlyphDef, LocationDef, MaterialDef, Character, ElementInfoLike } from './types';

/** Surcouche anglaise des données du jeu, par identifiant. Rédigé par le siège Traduction. */
export interface DataOverlay {
  glyphs?: Record<string, Partial<GlyphDef>>;
  locations?: Record<string, Partial<LocationDef>>;
  materials?: Record<string, Partial<MaterialDef>>;
  characters?: Record<string, Partial<Character>>;
  tools?: Record<string, Partial<{ name: string; description: string; effectText: string }>>;
  weathers?: Record<string, Partial<{ name: string; text: string }>>;
  ranks?: Record<number, string>;
  elements?: Record<string, Partial<ElementInfoLike>>;
}

export const DATA_EN: DataOverlay = {};
