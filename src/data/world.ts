import type { InkRecipe, LocationDef, MaterialDef, RankDef } from '../core/types';

export const MATERIALS: MaterialDef[] = [
  { id: 'noix-galle', name: 'Noix de galle', description: 'Excroissance de chêne riche en tanin : la base de toute encre.', icon: '🌰' },
  { id: 'suie', name: 'Suie fine', description: 'Raclée au-dessus des lampes de l’atelier. Donne le noir profond.', icon: '🜃' },
  { id: 'resine', name: 'Résine de saule', description: 'Ambre tendre des Saules de la Lisière. Lie et stabilise.', icon: '💧' },
  { id: 'graines', name: 'Graines de lumen', description: 'Petites graines dorées qui luisent faiblement la nuit.', icon: '✦' },
  { id: 'plume-heron', name: 'Plume de héron', description: 'On en taille les meilleurs calames.', icon: '🪶' },
  { id: 'poussiere-argent', name: 'Poussière d’argent', description: 'Paillettes tirées des veines de la carrière de Tharn.', icon: '✧' },
  { id: 'pierre-lune', name: 'Pierre de lune', description: 'Pierre laiteuse qui garde la clarté des nuits. Rare.', icon: '☾' },
];

export const INK_RECIPES: InkRecipe[] = [
  {
    id: 'r-commune',
    name: 'Encre commune',
    inputs: { 'noix-galle': 2, suie: 1 },
    output: { ink: 12 },
    rank: 0,
    summary: 'Broyer la noix de galle, mêler à la suie, laisser reposer. Produit 12 unités d’encre.',
  },
  {
    id: 'r-commune-fine',
    name: 'Encre commune fine',
    inputs: { 'noix-galle': 2, suie: 2, 'plume-heron': 1 },
    output: { ink: 24 },
    rank: 1,
    summary: 'Filtrée au calame de héron : deux fois plus de réserve pour à peine plus d’effort.',
  },
  {
    id: 'r-ambree',
    name: 'Encre ambrée',
    inputs: { resine: 2, 'noix-galle': 1 },
    output: { specialInk: 'ambree', amount: 2 },
    rank: 1,
    summary: 'La résine fondue rend le trait souple et sûr : +15 de stabilité par sceau.',
  },
  {
    id: 'r-argentee',
    name: 'Encre argentée',
    inputs: { 'poussiere-argent': 2, suie: 1 },
    output: { specialInk: 'argentee', amount: 2 },
    rank: 2,
    summary: 'Paillettes d’argent en suspension : +1 de puissance, –5 de stabilité.',
  },
  {
    id: 'r-nocturne',
    name: 'Encre nocturne',
    inputs: { 'pierre-lune': 1, 'poussiere-argent': 1, graines: 2 },
    output: { specialInk: 'nocturne', amount: 2 },
    rank: 3,
    summary: 'Broyée au clair de lune : +2 de puissance, –15 de stabilité. Pour les sceaux audacieux.',
  },
];

export const LOCATIONS: LocationDef[] = [
  {
    id: 'atelier',
    name: 'Atelier de la Plume Haute',
    description: 'Une maison-tour aux fenêtres rondes, pleine de pupitres, d’odeur de papier et de bocaux d’encre. Ici, on apprend, on expérimente, on se repose.',
    gather: { suie: 2 },
    x: 50,
    y: 22,
    npc: 'ysaline',
  },
  {
    id: 'brumeval',
    name: 'Brumeval',
    description: 'Le village aux toits d’ardoise, serré contre la Vélise. Marché le jeudi, brume tous les matins.',
    gather: { 'noix-galle': 3 },
    x: 44,
    y: 44,
    npc: 'galoche',
  },
  {
    id: 'lisiere',
    name: 'La Lisière des Saules',
    description: 'Là où les champs cèdent à la forêt. Les saules y pleurent une résine dorée ; on y entend parfois chanter des sceaux très anciens.',
    gather: { resine: 2, graines: 2 },
    x: 18,
    y: 38,
    npc: 'jessamine',
  },
  {
    id: 'etang',
    name: 'L’Étang aux Hérons',
    description: 'Une eau immobile et grise où les hérons pêchent sans bruit. Les anciens disent qu’une bibliothèque dort au fond.',
    gather: { 'plume-heron': 2 },
    x: 30,
    y: 66,
  },
  {
    id: 'moulin',
    name: 'Le Moulin de la Vélise',
    description: 'Grande roue à aubes et ailes de toile : le moulin moud le grain de toute la vallée — quand il tourne.',
    gather: { 'noix-galle': 2, suie: 1 },
    x: 66,
    y: 52,
    npc: 'galoche',
  },
  {
    id: 'carriere',
    name: 'La Carrière de Tharn',
    description: 'Une entaille blanche dans la colline. La roche y est veinée d’argent et, depuis peu, elle chante la nuit.',
    gather: { 'poussiere-argent': 2 },
    x: 80,
    y: 30,
  },
  {
    id: 'phare',
    name: 'Le Vieux Phare',
    description: 'Un phare de rivière, au confluent, qui guidait jadis les barges. Sa lanterne est froide depuis des années.',
    gather: { 'pierre-lune': 1 },
    x: 74,
    y: 78,
    npc: 'basile',
  },
  {
    id: 'archives',
    name: 'Les Archives englouties',
    description: 'Une bibliothèque de l’Ordre, noyée lors de la crue d’il y a cinquante ans. Ses sceaux protecteurs tiennent encore l’eau à distance… presque.',
    gather: { 'pierre-lune': 1, 'poussiere-argent': 1 },
    x: 26,
    y: 84,
    npc: 'basile',
  },
  {
    id: 'col',
    name: 'Le Col des Échos',
    description: 'Un passage taillé entre deux falaises où chaque bruit revient sept fois. Les Ratureurs y ont posé des guetteurs et des sceaux de silence.',
    gather: { 'poussiere-argent': 1, resine: 1 },
    x: 82,
    y: 18,
  },
  {
    id: 'monastere',
    name: 'Le Monastère des Copistes',
    description: 'Accroché à la montagne, le monastère garde les doubles de tous les registres de l’Ordre — et quelques pages que l’Ordre aurait préféré perdre.',
    gather: { 'noix-galle': 2, 'pierre-lune': 1 },
    x: 66,
    y: 8,
  },
  {
    id: 'cime',
    name: 'La Cime des Vents',
    description: 'Le sommet où naît la Vélise, battu par des vents qui portent encore l’écho des premiers sceaux.',
    gather: { 'pierre-lune': 1, 'poussiere-argent': 1, resine: 1, graines: 1 },
    x: 88,
    y: 10,
  },
];

export const RANKS: RankDef[] = [
  { level: 0, title: 'Novice', savoir: 0, text: '', unlocks: {} },
  {
    level: 1,
    title: 'Apprenti·e',
    savoir: 100,
    text: 'Maîtresse Ysaline épingle à ton col une petite plume de cuivre. « Tu sais fermer un cercle. Maintenant, apprends à le remplir. »',
    unlocks: { ink: 12, materials: { resine: 1 } },
  },
  {
    level: 2,
    title: 'Compagnon·ne',
    savoir: 320,
    text: 'On te confie un compas d’argent : tu peux désormais tracer le Cercle double. « Cinq emplacements, c’est cinq fois plus de façons de te tromper », sourit Oriane.',
    unlocks: { ink: 18, materials: { 'poussiere-argent': 2 } },
  },
  {
    level: 3,
    title: 'Scribe',
    savoir: 650,
    text: 'Ton nom est inscrit au registre de l’Ordre. Ysaline te remet la clef de l’armoire des glyphes interdits — « pour que tu saches ce que tu ne traceras jamais ».',
    unlocks: { ink: 24, materials: { 'pierre-lune': 1 } },
  },
  {
    level: 4,
    title: 'Maître·sse d’encre',
    savoir: 1600,
    text: 'Le Cercle étoilé t’est enseigné à la lueur d’une seule bougie, comme le veut la tradition. Sept emplacements : de quoi écrire des phrases, et plus seulement des mots.',
    unlocks: { ink: 30 },
  },
];

export const materialById = new Map(MATERIALS.map((m) => [m.id, m]));
export const locationById = new Map(LOCATIONS.map((l) => [l.id, l]));
export const recipeById = new Map(INK_RECIPES.map((r) => [r.id, r]));
