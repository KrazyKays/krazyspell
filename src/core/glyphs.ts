/**
 * Les 14 glyphes (MAGIE § 2.2) : gabarits de référence et données de lecture.
 *
 * Les identifiants sont neutres (g01…g14) : le moteur et tout ce qu'il rend ne portent ni nom ni
 * effet (BRIEF R1, R3). La correspondance avec les noms de travail n'existe que dans la
 * documentation (docs/v2/MAGIE.md § 2.2) et dans les tests.
 *
 * Gabarits : traits en polylignes dans une boîte de 0 à 1000, y vers le bas. Le sens et l'ordre
 * des traits sont indifférents (reconnaissance par nuage de points).
 */

export type GlyphId = 'g01' | 'g02' | 'g03' | 'g04' | 'g05' | 'g06' | 'g07' | 'g08' | 'g09' | 'g10' | 'g11' | 'g12' | 'g13' | 'g14';

export type Rotation = 'aucune' | 'orientee' | 'chirale';

export interface GlyphDef {
  id: GlyphId;
  /** Description de la forme (documentation, jamais affichée en jeu). */
  forme: string;
  /** Gabarits : un seul, sauf la spirale (deux sens, CONSEIL A11). */
  /** Gabarits → traits → coordonnées à plat [x0, y0, x1, y1, …]. */
  templates: number[][][];
  rotation: Rotation;
  /** Longueur canonique L₁ en gouttes (côtés de case), MAGIE § 4.2. */
  l1: number;
  /** Le palier de taille se paie (matières et Élan). */
  force: boolean;
  /**
   * Croisements attendus, quand le gabarit ne les compte pas bien : un trait qui passe par une
   * pointe (œil) ou un arc posé sur une barre (Tenue) donne 0, 1 ou 2 croisements à la main.
   */
  croisements?: number;
}

export const GLYPHS: readonly GlyphDef[] = [
  {
    id: 'g01',
    forme: 'zigzag à 3 pointes',
    rotation: 'aucune',
    l1: 3.5,
    force: true,
    templates: [[[0, 700, 167, 0, 333, 700, 500, 0, 667, 700, 833, 0, 1000, 700]]],
  },
  {
    id: 'g02',
    forme: 'vague à 2 périodes',
    rotation: 'aucune',
    l1: 1.6,
    force: true,
    templates: [
      [
        [
          0, 250, 31, 154, 63, 73, 94, 19, 125, 0, 156, 19, 188, 73, 219, 154, 250, 250, 281, 346, 313, 427, 344, 481, 375, 500, 406, 481,
          438, 427, 469, 346, 500, 250, 531, 154, 563, 73, 594, 19, 625, 0, 656, 19, 688, 73, 719, 154, 750, 250, 781, 346, 813, 427, 844,
          481, 875, 500, 906, 481, 938, 427, 969, 346, 1000, 250,
        ],
      ],
    ],
  },
  {
    id: 'g03',
    forme: 'boucle sur tige (ℓ couché)',
    rotation: 'aucune',
    l1: 2.2,
    force: true,
    templates: [
      [
        [
          0, 0, 87, 15, 171, 41, 249, 77, 319, 122, 381, 173, 432, 230, 472, 290, 501, 352, 519, 412, 525, 470, 521, 523, 508, 568, 487,
          606, 460, 633, 429, 650, 396, 656, 363, 650, 332, 633, 305, 606, 284, 568, 271, 523, 267, 470, 273, 412, 291, 352, 320, 290, 360,
          230, 411, 173, 473, 122, 543, 77, 621, 41, 705, 15, 792, 0,
        ],
      ],
    ],
  },
  {
    id: 'g04',
    forme: 'escalier à 2 marches inégales',
    rotation: 'aucune',
    l1: 2.5,
    force: true,
    templates: [[[0, 1000, 600, 1000, 600, 500, 900, 500, 900, 0]]],
  },
  {
    id: 'g05',
    forme: 'étoile à 5 branches d’un trait',
    rotation: 'aucune',
    l1: 4.8,
    force: true,
    templates: [[[476, 0, 770, 905, 0, 345, 952, 345, 182, 905, 476, 0]]],
  },
  {
    id: 'g06',
    forme: 'trident',
    rotation: 'aucune',
    l1: 2.6,
    force: true,
    templates: [
      [
        [0, 0, 10, 300, 100, 520, 250, 620, 420, 650, 590, 620, 740, 520, 830, 300, 840, 0],
        [420, 0, 420, 1000],
      ],
    ],
  },
  {
    id: 'g07',
    forme: 'huit couché',
    rotation: 'aucune',
    l1: 2.9,
    force: false,
    templates: [
      [
        [
          1000, 177, 982, 252, 934, 311, 869, 345, 801, 354, 736, 344, 678, 321, 627, 290, 581, 254, 540, 216, 500, 177, 460, 138, 419, 100,
          373, 64, 322, 33, 264, 10, 199, 0, 131, 9, 66, 43, 18, 102, 0, 177, 18, 252, 66, 311, 131, 345, 199, 354, 264, 344, 322, 321, 373,
          290, 419, 254, 460, 216, 500, 177, 540, 138, 581, 100, 627, 64, 678, 33, 736, 10, 801, 0, 869, 9, 934, 43, 982, 102, 1000, 177,
        ],
      ],
    ],
  },
  {
    id: 'g08',
    forme: 'V barré',
    rotation: 'aucune',
    l1: 2.6,
    force: true,
    templates: [
      [
        [0, 0, 500, 1000, 1000, 0],
        [100, 330, 900, 330],
      ],
    ],
  },
  {
    id: 'g09',
    forme: 'spirale de 2 tours',
    rotation: 'chirale',
    l1: 3.1,
    force: false,
    templates: [
      [
        [
          425, 442, 433, 455, 436, 472, 434, 491, 424, 510, 408, 527, 385, 540, 357, 545, 327, 543, 296, 531, 267, 510, 245, 480, 230, 442,
          226, 399, 234, 355, 255, 312, 288, 275, 332, 246, 385, 230, 442, 227, 501, 241, 556, 271, 602, 317, 637, 375, 655, 442, 655, 514,
          635, 587, 596, 653, 539, 709, 467, 749, 385, 770, 298, 768, 212, 742, 133, 694, 68, 625, 22, 539, 0, 442, 4, 340, 35, 240, 92,
          149, 173, 75, 273, 24, 385, 0, 502, 5, 616, 42, 718, 109, 801, 202, 859, 315, 885, 442,
        ],
      ],
      [
        [
          460, 442, 452, 455, 449, 472, 451, 491, 461, 510, 477, 527, 500, 540, 528, 545, 558, 543, 589, 531, 618, 510, 640, 480, 655, 442,
          659, 399, 651, 355, 630, 312, 597, 275, 553, 246, 500, 230, 443, 227, 384, 241, 329, 271, 283, 317, 248, 375, 230, 442, 230, 514,
          250, 587, 289, 653, 346, 709, 418, 749, 500, 770, 587, 768, 673, 742, 752, 694, 817, 625, 863, 539, 885, 442, 881, 340, 850, 240,
          793, 149, 712, 75, 612, 24, 500, 0, 383, 5, 269, 42, 167, 109, 84, 202, 26, 315, 0, 442,
        ],
      ],
    ],
  },
  {
    id: 'g10',
    croisements: 1,
    forme: 'arc posé sur une barre qui dépasse',
    rotation: 'aucune',
    l1: 3,
    force: false,
    templates: [
      [
        [0, 500, 1000, 500],
        [
          200, 500, 206, 402, 223, 309, 251, 222, 288, 146, 333, 84, 385, 38, 441, 10, 500, 0, 559, 10, 615, 38, 667, 84, 712, 146, 749,
          222, 777, 309, 794, 402, 800, 500,
        ],
      ],
    ],
  },
  {
    id: 'g11',
    croisements: 1,
    forme: 'œil (amande et trait traversant)',
    rotation: 'aucune',
    l1: 3.6,
    force: false,
    templates: [
      [
        [
          150, 250, 162, 185, 197, 125, 253, 73, 325, 33, 409, 9, 500, 0, 591, 9, 675, 33, 747, 73, 803, 125, 838, 185, 850, 250, 838, 315,
          803, 375, 747, 427, 675, 467, 591, 491, 500, 500, 409, 491, 325, 467, 253, 427, 197, 375, 162, 315, 150, 250,
        ],
        [0, 250, 1000, 250],
      ],
    ],
  },
  {
    id: 'g12',
    forme: 'crochet (J)',
    rotation: 'aucune',
    l1: 1.8,
    force: false,
    templates: [[[473, 0, 473, 650, 459, 732, 419, 805, 358, 861, 281, 893, 198, 899, 118, 877, 50, 830, 0, 763]]],
  },
  {
    id: 'g13',
    forme: 'croix',
    rotation: 'aucune',
    l1: 2,
    force: false,
    templates: [
      [
        [500, 0, 500, 1000],
        [0, 500, 1000, 500],
      ],
    ],
  },
  {
    id: 'g14',
    forme: 'double barre',
    rotation: 'orientee',
    l1: 2,
    force: false,
    templates: [
      [
        [0, 0, 1000, 0],
        [0, 400, 1000, 400],
      ],
      // Barres très espacées, telles que la main les trace souvent.
      [
        [0, 0, 1000, 0],
        [0, 800, 1000, 800],
      ],
    ],
  },
];

export const GLYPH_BY_ID: ReadonlyMap<GlyphId, GlyphDef> = new Map(GLYPHS.map((g) => [g.id, g]));
