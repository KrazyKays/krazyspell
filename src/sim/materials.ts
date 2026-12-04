// Les matières de la simulation et leurs propriétés de base.

export const M = {
  AIR: 0,
  SOCLE: 1,
  PIERRE: 2,
  SABLE: 3,
  EAU: 4,
  GLACE: 5,
  FEU: 6,
  NUAGE: 7,
  PLANTE: 8,
  CENDRE: 9,
  BOIS: 10,
  TORCHE: 11,
  TORCHE_ALLUMEE: 12,
  BRASIER: 13,
  CHARBON: 14,
  MAISON: 15,
  SOURCE: 16,
  LUMIERE: 17,
  OMBRE: 18,
} as const;

export type Mat = (typeof M)[keyof typeof M];

export interface MatInfo {
  name: string;
  color: [number, number, number];
  /** Variation de teinte par case (grain visuel). */
  grain: number;
  /** Bloc solide (arrête les projectiles et les liquides). */
  solid: boolean;
  flammable: boolean;
}

export const MAT_INFO: Record<Mat, MatInfo> = {
  [M.AIR]: { name: 'air', color: [24, 22, 38], grain: 0, solid: false, flammable: false },
  [M.SOCLE]: { name: 'socle', color: [58, 52, 70], grain: 10, solid: true, flammable: false },
  [M.PIERRE]: { name: 'pierre', color: [128, 124, 136], grain: 16, solid: true, flammable: false },
  [M.SABLE]: { name: 'sable', color: [222, 190, 120], grain: 22, solid: true, flammable: false },
  [M.EAU]: { name: 'eau', color: [52, 120, 220], grain: 10, solid: false, flammable: false },
  [M.GLACE]: { name: 'glace', color: [176, 226, 250], grain: 14, solid: true, flammable: false },
  [M.FEU]: { name: 'feu', color: [250, 140, 40], grain: 60, solid: false, flammable: false },
  [M.NUAGE]: { name: 'nuage', color: [200, 206, 222], grain: 18, solid: false, flammable: false },
  [M.PLANTE]: { name: 'plante', color: [70, 170, 80], grain: 30, solid: true, flammable: true },
  [M.CENDRE]: { name: 'cendre', color: [92, 88, 92], grain: 16, solid: true, flammable: false },
  [M.BOIS]: { name: 'bois', color: [130, 84, 46], grain: 18, solid: true, flammable: true },
  [M.TORCHE]: { name: 'torche', color: [90, 70, 60], grain: 0, solid: true, flammable: false },
  [M.TORCHE_ALLUMEE]: { name: 'torche allumée', color: [255, 210, 90], grain: 50, solid: true, flammable: false },
  [M.BRASIER]: { name: 'brasier', color: [230, 70, 30], grain: 50, solid: true, flammable: false },
  [M.CHARBON]: { name: 'charbon', color: [44, 40, 44], grain: 10, solid: true, flammable: false },
  [M.MAISON]: { name: 'maison', color: [176, 110, 80], grain: 8, solid: true, flammable: false },
  [M.SOURCE]: { name: 'source', color: [90, 170, 240], grain: 20, solid: true, flammable: false },
  [M.LUMIERE]: { name: 'lumière', color: [255, 248, 200], grain: 14, solid: false, flammable: false },
  [M.OMBRE]: { name: 'ombre', color: [8, 6, 14], grain: 6, solid: false, flammable: false },
};

/** Matières que la magie ne touche jamais (décor de niveau). */
export function isProtected(m: Mat): boolean {
  return m === M.SOCLE || m === M.MAISON || m === M.SOURCE;
}
