import type { PuzzleDef, ReactionRule, SealDraft } from '../core/types';

/**
 * Énigmes de l'acte 1 (voir docs/GAME_DESIGN.md, § Énigmes).
 *
 * Chaque énigme est une petite scène systémique : des entités portant des tags,
 * des objectifs exprimés en tags/zones, et les règles de réaction globales
 * (src/data/reactions.ts). Les `rules` locales n'introduisent que des
 * mécanismes propres au lieu (sceaux gris des Ratureurs, objets fragiles…).
 *
 * `solution` est une solution de référence vérifiée par tests/unit/content.test.ts ;
 * ce n'est presque jamais la seule. Les commentaires « Autres voies » listent
 * les alternatives prévues par la conception.
 */

/** Sceau à l'encre commune ; l'anneau est complété de vides jusqu'à la capacité du cercle. */
function seal(core: string, ring: string[] = [], circle: 'simple' | 'double' = 'simple'): SealDraft {
  const slots = circle === 'double' ? 5 : 3;
  const padded: (string | null)[] = ring.map((g) => (g === '_' ? null : g));
  while (padded.length < slots) padded.push(null);
  return { circle, core, ring: padded, ink: 'commune' };
}

/**
 * Sceau gris des Ratureurs : une encre « effaçante » qui boit tout sort,
 * sauf la lumière, qui la fait pâlir et se défaire.
 */
function grisRules(puzzleId: string, minPower = 2): ReactionRule[] {
  return [
    {
      id: `${puzzleId}-gris-lumiere`,
      element: ['lumiere', 'eclat', 'cristal'],
      requires: ['sceau-gris'],
      minPower,
      remove: ['sceau-gris'],
      add: ['gris-dissous'],
      text: 'Sous la lumière, l’encre grise de {name} pâlit, se craquelle et s’efface comme une buée.',
      discovery: 'Dissoudre un sceau gris',
    },
    {
      id: `${puzzleId}-gris-absorbe`,
      element: '*',
      requires: ['sceau-gris'],
      text: 'Le sceau gris tracé sur {name} boit ton sort sans un frémissement. Il faudrait l’exposer à la lumière d’abord.',
    },
  ];
}

export const PUZZLES: PuzzleDef[] = [
  // ═══════════════════════ Chapitre 1 — rang 0 (cercle simple) ═══════════════════════
  {
    id: 'p-premieres-lueurs',
    title: 'Les premières lueurs',
    location: 'atelier',
    intro:
      'Le soir tombe sur la Plume Haute. Ysaline te confie l’allumage : la bougie du pupitre, et la grande lampe suspendue sous la charpente, que personne n’atteint sans échelle. « Et pas une étincelle sur mes parchemins. »',
    entities: [
      { id: 'bougie', name: 'Bougie du pupitre', description: 'Une bougie de suif, à portée de main.', zone: 'proche', tags: ['combustible', 'eteint'], icon: '🕯' },
      { id: 'lampe', name: 'Lampe de la charpente', description: 'Une lampe à huile pendue tout là-haut, hors de portée d’un sceau de contact.', zone: 'loin', tags: ['combustible', 'eteint'], icon: '🪔' },
      { id: 'parchemins', name: 'Pile de parchemins', description: 'Les copies d’Ysaline, sèches comme de l’amadou.', zone: 'proche', tags: ['inflammable'], icon: '📜' },
    ],
    goals: [
      { entity: 'bougie', hasTags: ['allume'], text: 'Allumer la bougie du pupitre.' },
      { entity: 'lampe', hasTags: ['allume'], text: 'Allumer la lampe de la charpente.' },
      { entity: 'parchemins', lacksTags: ['brule'], text: 'Ne pas brûler les parchemins.' },
    ],
    inkBudget: 10,
    parInk: 5,
    solution: [
      { draft: seal('flamme'), target: 'bougie' },
      { draft: seal('flamme', ['rayon']), target: 'lampe' },
    ],
    requiresGlyphs: ['flamme', 'rayon'],
    rewards: { savoir: 15, ink: 4 },
    conclusion:
      'Deux flammes, deux sceaux. Ysaline hoche la tête : « Le Contact pour ce qui est sous ta main, le Rayon pour ce qui est loin. Tu viens de comprendre la moitié de la magie : savoir où va ton sort. »',
    hint: 'Un sceau sans forme n’agit qu’au contact. Pour la lampe, ajoute un Rayon dans l’anneau.',
  },
  {
    id: 'p-fagots-trempes',
    title: 'Les fagots trempés',
    location: 'brumeval',
    intro:
      'Le four du boulanger Firmin est froid : la brume de la nuit a trempé ses fagots, et la ruelle du fournil est si noyée de brouillard que les clients ne trouvent plus la porte.',
    entities: [
      { id: 'fagots', name: 'Fagots du four', description: 'Du bois de chêne bien sec… hier. Ce matin, il ruisselle.', zone: 'proche', tags: ['combustible', 'mouille', 'eteint'], icon: '🪵' },
      { id: 'ruelle', name: 'Ruelle du fournil', description: 'Une brume laiteuse stagne au bout de la ruelle.', zone: 'loin', tags: ['brume'], icon: '🌫' },
    ],
    goals: [
      { entity: 'fagots', hasTags: ['allume'], text: 'Allumer les fagots du four.' },
      { entity: 'ruelle', hasTags: ['dissipe'], text: 'Dissiper la brume de la ruelle.' },
    ],
    inkBudget: 14,
    parInk: 7,
    // Autres voies : Flamme + Amplification (puissance 5 ≥ 4) sèche les fagots, puis une Flamme les allume.
    solution: [
      { draft: seal('souffle'), target: 'fagots' },
      { draft: seal('flamme'), target: 'fagots' },
      { draft: seal('souffle', ['rayon']), target: 'ruelle' },
    ],
    requiresGlyphs: ['souffle', 'flamme', 'rayon'],
    rewards: { savoir: 15, materials: { 'noix-galle': 2 } },
    conclusion:
      'Le four ronfle, la ruelle respire. Firmin te tend un pain encore brûlant : « Sécher d’abord, allumer ensuite. Comme pour la pâte : chaque chose dans l’ordre. »',
    hint: 'Une flamme faible siffle sur le bois mouillé. Sèche-le d’abord (le vent sèche), ou frappe plus fort.',
  },
  {
    id: 'p-feu-de-fenil',
    title: 'Le feu de fenil',
    location: 'brumeval',
    intro:
      'Une lanterne renversée ! Le fenil des Morvan flambe au fond de la cour, et la charrette de paille, juste devant toi, rougeoie déjà de braises. Chaque seconde compte — et chaque goutte d’encre aussi.',
    entities: [
      { id: 'fenil', name: 'Fenil en feu', description: 'Un vrai brasier. Un filet d’eau n’y suffira pas.', zone: 'loin', tags: ['incendie', 'chaud'], icon: '🔥' },
      { id: 'charrette', name: 'Charrette de paille', description: 'Des braises couvent dans la paille. Un souffle de trop, et elle s’embrase.', zone: 'proche', tags: ['braise', 'chaud'], icon: '🛒' },
    ],
    goals: [
      { entity: 'fenil', lacksTags: ['incendie'], text: 'Noyer l’incendie du fenil.' },
      { entity: 'charrette', hasTags: ['eteint'], text: 'Éteindre les braises de la charrette.' },
    ],
    rules: [
      {
        id: 'p-feu-de-fenil-braises-noyees',
        element: ['eau', 'brume', 'tempete', 'glace'],
        requires: ['braise'],
        remove: ['braise', 'chaud'],
        add: ['eteint', 'mouille'],
        text: 'Les braises de {name} grésillent et meurent sous l’eau.',
        discovery: 'Noyer des braises',
      },
    ],
    inkBudget: 12,
    parInk: 7,
    // Piège : un Souffle sur la charrette attise les braises (elles flambent) — il faut alors l’éteindre.
    solution: [
      { draft: seal('onde', ['rayon', 'amplification']), target: 'fenil' },
      { draft: seal('onde'), target: 'charrette' },
    ],
    requiresGlyphs: ['onde', 'rayon', 'amplification'],
    rewards: { savoir: 18, ink: 4 },
    conclusion:
      'La fumée blanchit, puis retombe. Les Morvan pleurent de soulagement. Tibo, arrivé en courant, n’en revient pas : « Tu as AMPLIFIÉ l’Onde ? On a le droit ? » — « On a le devoir », répond Ysaline derrière lui.',
    hint: 'Une Onde simple n’a que 2 de puissance : un incendie en demande 3. L’Amplification ajoute +2.',
  },
  {
    id: 'p-margelle',
    title: 'La margelle de la Source',
    location: 'atelier',
    intro:
      'La nuit, dans la cour de la Plume Haute, la Source d’Encre ne murmure plus. Le brasero de veille s’est éteint, la menthe du bassin a soif, et une crasse grise couvre la margelle. « Nettoie-la, dit Ysaline. Je veux voir ce qu’on cache dessous. »',
    entities: [
      { id: 'margelle', name: 'Margelle de la Source', description: 'La pierre est couverte d’une pellicule grise, grasse au toucher.', zone: 'proche', tags: ['sale', 'gravure'], icon: '⛲' },
      { id: 'brasero', name: 'Brasero de veille', description: 'Au fond de la cour. Il reste quelques braises sous la cendre, et de quoi brûler encore.', zone: 'loin', tags: ['braise', 'combustible'], icon: '🔥' },
      { id: 'menthe', name: 'Menthe du bassin', description: 'Le niveau de la Source a baissé : la menthe pend, assoiffée.', zone: 'proche', tags: ['vegetal', 'fane'], icon: '🌿' },
    ],
    goals: [
      { entity: 'margelle', hasTags: ['propre'], text: 'Laver la margelle.' },
      { entity: 'brasero', hasTags: ['allume'], text: 'Ranimer le brasero de veille.' },
      { entity: 'menthe', hasTags: ['fleuri'], text: 'Abreuver la menthe.' },
    ],
    inkBudget: 14,
    parInk: 7,
    // Autres voies : le brasero se rallume aussi d’une Flamme en Rayon (il est combustible).
    solution: [
      { draft: seal('onde'), target: 'margelle' },
      { draft: seal('onde'), target: 'menthe' },
      { draft: seal('souffle', ['rayon']), target: 'brasero' },
    ],
    requiresGlyphs: ['onde', 'souffle', 'rayon'],
    rewards: { savoir: 20, ink: 6 },
    conclusion:
      'Sous la crasse lavée apparaît un sceau que tu n’as jamais vu : tracé d’une encre grise, sans cœur, comme une rature. Ysaline pâlit. « Ce n’est pas la sécheresse qui tarit la Source. Quelqu’un l’efface. »',
    hint: 'L’Onde lave ce qui est sale et abreuve ce qui a soif. Le brasero est loin : il faut un Rayon.',
  },

  // ═══════════════════════ Fin du chapitre 1 / chapitre 2 — rang 1 ═══════════════════════
  {
    id: 'p-saule-grimpant',
    title: 'Le saule de Jessamine',
    location: 'lisiere',
    intro:
      'Jessamine cueille la résine tout en haut du vieux saule — mais l’échelle a pourri. « Fais-moi pousser un chemin, petit·e scribe. Et le saule a soif, lui aussi. »',
    entities: [
      { id: 'graines', name: 'Graines de lierre-lune', description: 'Une poignée de graines sèches au pied du saule.', zone: 'proche', tags: ['graine'], icon: '🌱' },
      { id: 'saule', name: 'Vieux saule', description: 'Ses longues branches pendent, ternes, loin au-dessus de toi.', zone: 'loin', tags: ['vegetal', 'fane'], icon: '🌳' },
      { id: 'nid', name: 'Nid de mésanges', description: 'Des oisillons piaillent dans une fourche du saule.', zone: 'loin', tags: ['vivant'], icon: '🐦' },
    ],
    goals: [
      { entity: 'graines', hasTags: ['liane'], text: 'Faire grimper une liane assez solide pour s’y hisser.' },
      { entity: 'saule', hasTags: ['fleuri'], text: 'Ranimer le vieux saule.' },
    ],
    inkBudget: 18,
    parInk: 12,
    // Pièges : la Sève sur une graine sèche ne fait rien ; Sève + Ascension (puissance 2) retombe.
    solution: [
      { draft: seal('onde'), target: 'graines' },
      { draft: seal('seve'), target: 'graines' },
      { draft: seal('seve', ['ascension', 'amplification']), target: 'graines' },
      { draft: seal('onde', ['rayon']), target: 'saule' },
    ],
    requiresGlyphs: ['onde', 'seve', 'ascension', 'amplification', 'rayon'],
    rewards: { savoir: 20, materials: { resine: 2, graines: 1 } },
    conclusion:
      'La liane s’enroule jusqu’à la fourche, et le saule, abreuvé, se met à luire de résine. Jessamine rit : « L’eau, puis la vie, puis l’élan. Les plantes aussi lisent les sceaux dans l’ordre. »',
    hint: 'Une graine ne germe que mouillée. Ensuite, la pousse doit grimper avec une puissance d’au moins 3.',
  },
  {
    id: 'p-filet-du-heron',
    title: 'Le filet du passeur',
    location: 'etang',
    intro:
      'Gaspard le passeur a laissé tomber son filet chargé de vase sur les roseaux, et la nuit tombe sur sa cabane. Un héron gris vous observe sans ciller.',
    entities: [
      { id: 'filet', name: 'Filet plein de vase', description: 'Lourd comme un sac de grain (poids 4).', zone: 'proche', tags: ['lourd', 'mouille'], weight: 4, icon: '🕸' },
      { id: 'cabane', name: 'Cabane du passeur', description: 'Une cabane sur pilotis, déjà noyée d’ombre.', zone: 'loin', tags: ['sombre'], icon: '🛖' },
      { id: 'heron', name: 'Héron cendré', description: 'Il pêche, imperturbable.', zone: 'loin', tags: ['vivant'], icon: '🦩' },
    ],
    goals: [
      { entity: 'filet', hasTags: ['souleve'], text: 'Soulever le filet hors des roseaux.' },
      { entity: 'cabane', hasTags: ['eclaire'], text: 'Éclairer la cabane.' },
    ],
    inkBudget: 14,
    parInk: 8,
    solution: [
      { draft: seal('souffle', ['ascension', 'amplification']), target: 'filet' },
      { draft: seal('lueur', ['rayon']), target: 'cabane' },
    ],
    requiresGlyphs: ['souffle', 'ascension', 'amplification', 'lueur', 'rayon'],
    rewards: { savoir: 20, materials: { 'plume-heron': 2 } },
    conclusion:
      'Le filet s’élève, ruisselant, et la cabane s’allume d’une clarté dorée. Gaspard te donne deux plumes de héron : « Pour tes calames. On dit qu’elles tracent plus droit. »',
    hint: 'Le vent ne soulève que ce qui pèse moins que sa puissance. Le filet pèse 4.',
  },
  {
    id: 'p-bief-detourne',
    title: 'La roue arrêtée',
    location: 'brumeval',
    intro:
      'À la sortie de Brumeval, le bief qui mène l’eau au moulin est à sec : un tronc barre le canal, la digue est éventrée. Au bout, la grande roue est immobile, et sur son axe, par-dessus le vieux sceau de Courant, quelqu’un a tracé un trait d’encre grise.',
    entities: [
      { id: 'tronc', name: 'Tronc en travers du bief', description: 'Un tronc de saule, gorgé d’eau, mais flottant (poids 2).', zone: 'proche', tags: ['obstacle', 'mobile', 'mouille'], weight: 2, icon: '🪵' },
      { id: 'digue', name: 'Digue du bief', description: 'Une brèche nette, trop nette pour être l’œuvre du courant.', zone: 'proche', tags: ['breche'], icon: '🧱' },
      { id: 'roue', name: 'Roue du moulin', description: 'Au loin, la roue à aubes. Un sceau gris couvre le vieux sceau de son axe (poids 3).', zone: 'loin', tags: ['roue-eau', 'arrete', 'sceau-gris', 'mecanisme'], weight: 3, icon: '☸' },
    ],
    goals: [
      { entity: 'tronc', zone: 'loin', text: 'Dégager le tronc du canal.' },
      { entity: 'digue', hasTags: ['colmate'], text: 'Colmater la digue.' },
      { entity: 'roue', lacksTags: ['sceau-gris'], text: 'Effacer le trait gris de l’axe.' },
      { entity: 'roue', hasTags: ['tourne'], text: 'Relancer la roue.' },
    ],
    rules: [
      ...grisRules('p-bief-detourne'),
      {
        id: 'p-bief-detourne-elan-roue',
        element: '*',
        vector: 'elan',
        requires: ['roue-eau', 'arrete'],
        powerVsWeight: true,
        remove: ['arrete'],
        add: ['tourne'],
        text: 'L’Élan pousse les aubes de {name} : un quart de tour, puis un tour entier. L’eau du bief prend le relais.',
        discovery: 'Relancer une roue',
      },
      {
        id: 'p-bief-detourne-elan-roue-faible',
        element: '*',
        vector: 'elan',
        requires: ['roue-eau', 'arrete'],
        text: '{name} oscille et retombe : la roue pèse 3, ton Élan n’a pas assez de puissance.',
      },
    ],
    inkBudget: 20,
    parInk: 13,
    // Autres voies : n’importe quel cœur porte l’Élan sur le tronc (il ne pèse que 2).
    // Élégance : Flamme + Rayon + Élan a déjà 3 de puissance (4 d’encre) ; Souffle + Rayon + Élan + Amplification
    // est un anneau parfait (trois harmonies) mais coûte 6.
    // Piège : un Élan sans Amplification ne relance pas la roue ; l’Élan sur le trait gris est bu.
    solution: [
      { draft: seal('souffle', ['elan']), target: 'tronc' },
      { draft: seal('roche'), target: 'digue' },
      { draft: seal('lueur', ['rayon']), target: 'roue' },
      { draft: seal('souffle', ['rayon', 'elan', 'amplification']), target: 'roue' },
    ],
    requiresGlyphs: ['souffle', 'elan', 'roche', 'lueur', 'rayon', 'amplification'],
    rewards: { savoir: 22, ink: 6 },
    conclusion:
      'L’eau s’engouffre de nouveau dans le bief et la roue repart. Le trait gris s’est défait à la lumière — mais tu as eu le temps d’en voir la forme : un cercle volontairement laissé ouvert. Une rature.',
    hint: 'L’encre grise boit tous les sorts… sauf la lumière. Commence par elle. Ensuite, un Élan assez puissant pour une roue de poids 3.',
  },
  {
    id: 'p-meule-chantante',
    title: 'La meule qui chante',
    location: 'moulin',
    intro:
      'La nouvelle meule, taillée à Tharn, chante la nuit — un son aigu qui fend la pierre. Le mur du moulin se lézarde, la poutre maîtresse aussi. Sur la meule luit un sceau gris.',
    entities: [
      { id: 'meule', name: 'Meule de Tharn', description: 'Fendillée, vibrante, marquée d’un sceau gris.', zone: 'proche', tags: ['fissure', 'sceau-gris'], icon: '◎' },
      { id: 'mur', name: 'Mur de la salle des meules', description: 'Une lézarde court du sol au plafond.', zone: 'proche', tags: ['fissure'], icon: '🧱' },
      { id: 'poutre', name: 'Poutre maîtresse', description: 'Une poutre de chêne posée sur des corbeaux de pierre fendus, là-haut.', zone: 'loin', tags: ['fissure'], icon: '═' },
    ],
    goals: [
      { entity: 'meule', lacksTags: ['sceau-gris'], text: 'Faire taire le sceau gris de la meule.' },
      { entity: 'meule', hasTags: ['consolide'], text: 'Consolider la meule.' },
      { entity: 'mur', hasTags: ['consolide'], text: 'Consolider le mur.' },
      { entity: 'poutre', hasTags: ['consolide'], text: 'Consolider les appuis de la poutre.' },
    ],
    rules: grisRules('p-meule-chantante'),
    inkBudget: 18,
    parInk: 11,
    // Élégance : une Sphère de Roche consolide meule ET mur d’un seul trait — à condition d’avoir dissous le sceau gris avant.
    solution: [
      { draft: seal('lueur'), target: 'meule' },
      { draft: seal('roche', ['sphere']) },
      { draft: seal('roche', ['rayon']), target: 'poutre' },
    ],
    requiresGlyphs: ['lueur', 'roche', 'sphere', 'rayon'],
    rewards: { savoir: 24, materials: { suie: 2, 'noix-galle': 2 } },
    conclusion:
      'La meule se tait. Mère Galoche pose la main sur la pierre, puis sur ton épaule. « Ce sceau-là venait de la carrière. Si quelqu’un trace du gris là-bas, c’est que toute la colline est malade. »',
    hint: 'Une Sphère touche tout ce qui est proche. Mais tant que le sceau gris tient, la meule boit la pierre : l’ordre compte.',
  },
  {
    id: 'p-oiseaux-de-papier',
    title: 'La volière de papier',
    location: 'atelier',
    intro:
      'Tibo a plié trois oiseaux de papier et veut les voir voler « tous en même temps ». Deux sont sur la table, le troisième sur la plus haute étagère. Entre eux, la fiole d’encre préférée d’Ysaline.',
    entities: [
      { id: 'oiseau-1', name: 'Oiseau bleu', description: 'Papier fin, poids 1.', zone: 'proche', tags: ['lourd'], weight: 1, icon: '🕊' },
      { id: 'oiseau-2', name: 'Oiseau rouge', description: 'Papier fin, poids 1.', zone: 'proche', tags: ['lourd'], weight: 1, icon: '🕊' },
      { id: 'oiseau-3', name: 'Oiseau doré', description: 'Plié dans du carton, poids 2. Il trône sur l’étagère.', zone: 'loin', tags: ['lourd'], weight: 2, icon: '🕊' },
      { id: 'fiole', name: 'Fiole d’encre d’Ysaline', description: 'Verre soufflé, mince comme une bulle.', zone: 'proche', tags: ['fragile'], icon: '⚗' },
    ],
    goals: [
      { entity: 'oiseau-1', hasTags: ['souleve'], text: 'Faire voler l’oiseau bleu.' },
      { entity: 'oiseau-2', hasTags: ['souleve'], text: 'Faire voler l’oiseau rouge.' },
      { entity: 'oiseau-3', hasTags: ['souleve'], text: 'Faire voler l’oiseau doré.' },
      { entity: 'fiole', lacksTags: ['brise'], text: 'Ne pas briser la fiole.' },
    ],
    rules: [
      {
        id: 'p-oiseaux-de-papier-fiole',
        element: '*',
        form: ['sphere'],
        requires: ['fragile'],
        minPower: 2,
        remove: ['fragile'],
        add: ['brise'],
        text: 'La Sphère enveloppe aussi {name}, qui se fêle et éclate. Une Sphère n’épargne rien de ce qui est proche…',
        discovery: 'La Sphère n’épargne rien',
      },
      {
        id: 'p-oiseaux-de-papier-fiole-tient',
        element: '*',
        form: ['sphere'],
        requires: ['fragile'],
        text: '{name} tinte doucement dans la Sphère, mais tient bon : l’effet était assez doux.',
      },
    ],
    inkBudget: 16,
    parInk: 9,
    // Piège : amplifier la Sphère (ou y mettre une Flamme) brise la fiole. Autre voie : deux sorts de contact (3 + 3).
    solution: [
      { draft: seal('souffle', ['sphere', 'ascension']) },
      { draft: seal('souffle', ['rayon', 'ascension']), target: 'oiseau-3' },
    ],
    requiresGlyphs: ['souffle', 'sphere', 'ascension', 'rayon'],
    rewards: { savoir: 20, ink: 6 },
    conclusion:
      'Les trois oiseaux tournoient sous la charpente. Tibo applaudit, puis se fige : « Si tu avais amplifié… la fiole… » Ysaline, sur le seuil : « La prudence est un glyphe aussi. On ne le trace pas, on le pense. »',
    hint: 'La Sphère abaisse la puissance de 1 : juste assez pour des oiseaux de papier, et assez doux pour le verre.',
  },
  {
    id: 'p-ronces-grises',
    title: 'Les ronces grises',
    location: 'lisiere',
    intro:
      'Le sentier des herboristes a disparu sous des ronces luisantes d’une sève grise. Elles barrent le passage jusqu’à une borne gravée où quelqu’un a tracé un sceau gris. Juste à côté, la haie de saules que Jessamine soigne depuis vingt ans.',
    entities: [
      { id: 'ronces', name: 'Ronces grises', description: 'Gorgées d’une sève grise et humide. Elles brûleraient, une fois sèches.', zone: 'proche', tags: ['vegetal', 'obstacle', 'inflammable', 'mouille'], icon: '🌿' },
      { id: 'haie', name: 'Haie de saules', description: 'Sèche et saine. Jessamine y tient comme à ses yeux.', zone: 'proche', tags: ['vegetal', 'inflammable'], icon: '🌳' },
      { id: 'borne', name: 'Borne des herboristes', description: 'Une vieille borne gravée, barrée d’un sceau gris.', zone: 'loin', tags: ['sceau-gris', 'gravure'], icon: '🪨' },
    ],
    goals: [
      { entity: 'ronces', lacksTags: ['obstacle'], text: 'Dégager le sentier des ronces.' },
      { entity: 'haie', lacksTags: ['brule'], text: 'Épargner la haie de saules.' },
      { entity: 'borne', lacksTags: ['sceau-gris'], text: 'Effacer le sceau gris de la borne.' },
    ],
    rules: [
      {
        id: 'p-ronces-grises-sechees',
        element: ['feu', 'embrasement'],
        requires: ['inflammable', 'mouille'],
        minPower: 4,
        remove: ['mouille'],
        add: ['sec'],
        text: 'La chaleur fait siffler la sève grise de {name}, qui sèche sans prendre feu.',
      },
      {
        id: 'p-ronces-grises-fument',
        element: ['feu', 'embrasement'],
        requires: ['inflammable', 'mouille'],
        text: '{name} fume et crachote : trop humide pour brûler. Sèche-les d’abord.',
      },
      ...grisRules('p-ronces-grises'),
    ],
    inkBudget: 14,
    parInk: 7,
    // Piège : une Sphère de Flamme brûle aussi la haie. Astuce : mouiller la haie d’une Onde la protège.
    solution: [
      { draft: seal('souffle'), target: 'ronces' },
      { draft: seal('flamme'), target: 'ronces' },
      { draft: seal('lueur', ['rayon']), target: 'borne' },
    ],
    requiresGlyphs: ['souffle', 'flamme', 'lueur', 'rayon'],
    rewards: { savoir: 22, materials: { resine: 2, graines: 2 } },
    conclusion:
      'Sous le sceau effacé, la borne laisse lire un mot gravé par les anciens scribes, et, griffonné par-dessus, un autre : « RATURE ». Jessamine crache par terre. « Les Ratureurs. Je croyais qu’ils n’étaient qu’une histoire pour faire peur aux apprentis. »',
    hint: 'Les ronces sont trempées de sève : sèche-les (vent, ou flamme très puissante) avant de les brûler. Et vise juste.',
  },

  // ═══════════════════════ Chapitres 2–3 — rang 2 ═══════════════════════
  {
    id: 'p-glaciere',
    title: 'La glacière du moulin',
    location: 'moulin',
    intro:
      'Jour de marché : les poissons de Gaspard et les fromages de Mère Galoche attendent dans la cave du moulin, et la chaleur monte. Le four à pain, lui, doit rester allumé.',
    entities: [
      { id: 'poissons', name: 'Panier de poissons', description: 'Ils ne passeront pas la journée sans froid.', zone: 'proche', tags: ['perissable'], icon: '🐟' },
      { id: 'fromages', name: 'Meules de fromage', description: 'Elles suent déjà.', zone: 'proche', tags: ['perissable'], icon: '🧀' },
      { id: 'four', name: 'Four à pain', description: 'Allumé depuis l’aube, juste à côté.', zone: 'proche', tags: ['combustible', 'allume', 'chaud'], icon: '🔥' },
    ],
    goals: [
      { entity: 'poissons', hasTags: ['conserve'], text: 'Conserver les poissons.' },
      { entity: 'fromages', hasTags: ['conserve'], text: 'Conserver les fromages.' },
      { entity: 'four', hasTags: ['allume'], text: 'Le four doit être allumé à la fin.' },
    ],
    inkBudget: 16,
    parInk: 9,
    // Deux voies : deux Givres persistants au contact (10), ou une Sphère (7) qui éteint le four… qu’on rallume (2).
    solution: [
      { draft: seal('givre', ['sphere', 'persistance']) },
      { draft: seal('flamme'), target: 'four' },
    ],
    requiresGlyphs: ['givre', 'sphere', 'persistance', 'flamme'],
    rewards: { savoir: 24, materials: { 'noix-galle': 3 } },
    conclusion:
      'Le givre durable tient la cave au frais, et le four ronfle de nouveau. Galoche compte sur ses doigts : « Une sphère et une flamme, ça fait moins d’encre que deux givres ? Ma foi, t’es plus économe que mon défunt mari. »',
    hint: 'Un froid bref ne conserve rien : il faut la Persistance. Et une Sphère touche aussi le four…',
  },
  {
    id: 'p-roue-a-aubes',
    title: 'La roue à aubes',
    location: 'moulin',
    intro:
      'L’eau est revenue dans le bief, mais la grande roue ne tourne toujours pas : son axe est grippé de rouille. Et les ailes de toile pendent, faute de vent régulier.',
    entities: [
      { id: 'roue', name: 'Roue à aubes', description: 'Son axe de fer gémit, grippé par la rouille.', zone: 'proche', tags: ['roue-eau', 'arrete', 'grippe', 'mecanisme'], icon: '☸' },
      { id: 'ailes', name: 'Ailes du moulin', description: 'Quatre ailes de toile, immobiles, là-haut.', zone: 'loin', tags: ['moulin', 'arrete'], icon: '✣' },
    ],
    goals: [
      { entity: 'roue', hasTags: ['tourne'], text: 'Faire tourner la roue à aubes.' },
      { entity: 'ailes', hasTags: ['tourne'], text: 'Faire tourner les ailes.' },
    ],
    rules: [
      {
        id: 'p-roue-a-aubes-grippee',
        element: ['eau', 'tempete'],
        form: ['courant'],
        requires: ['roue-eau', 'grippe'],
        text: 'Le Courant pousse {name}, qui grince… mais l’axe grippé la retient. Il faut d’abord le dégripper.',
      },
    ],
    inkBudget: 24,
    parInk: 14,
    // Élégance : la Vapeur instable (Onde + Flamme + Liaison, sans Équilibre) suffit à dégripper : 6 au lieu de 8.
    solution: [
      { draft: seal('onde', ['flamme', 'liaison', 'equilibre']), target: 'roue' },
      { draft: seal('onde', ['courant']), target: 'roue' },
      { draft: seal('souffle', ['courant']), target: 'ailes' },
    ],
    requiresGlyphs: ['onde', 'flamme', 'liaison', 'equilibre', 'courant', 'souffle'],
    rewards: { savoir: 26, ink: 10 },
    conclusion:
      'La roue tourne, les ailes tournent, et le moulin se remet à moudre avec un bruit de tonnerre heureux. Pour la première fois depuis des semaines, il y aura de la farine pour tout le Val.',
    hint: 'Un Courant fait tourner ce qui tourne… si rien ne le retient. La rouille ne cède qu’à la Vapeur (Onde + Flamme liées).',
  },
  {
    id: 'p-eboulis-de-tharn',
    title: 'L’éboulis de Tharn',
    location: 'carriere',
    intro:
      'Le chemin de la veine d’argent est coupé : un rocher en travers, une faille ouverte par le dernier « chant » de la colline, et au-delà, une galerie noire comme de l’encre.',
    entities: [
      { id: 'rocher', name: 'Rocher éboulé', description: 'Il bouge si on le pousse fort (poids 4).', zone: 'proche', tags: ['mobile', 'lourd', 'obstacle'], weight: 4, icon: '🪨' },
      { id: 'faille', name: 'Faille', description: 'Trois pas de vide entre toi et la galerie.', zone: 'loin', tags: ['gouffre'], icon: '⟋' },
      { id: 'galerie', name: 'Galerie d’argent', description: 'Une bouche obscure dans la paroi.', zone: 'loin', tags: ['sombre'], icon: '⛏' },
    ],
    goals: [
      { entity: 'rocher', zone: 'loin', text: 'Repousser le rocher hors du chemin.' },
      { entity: 'faille', hasTags: ['pont'], text: 'Jeter un pont sur la faille.' },
      { entity: 'galerie', hasTags: ['eclaire'], text: 'Éclairer la galerie.' },
    ],
    inkBudget: 20,
    parInk: 13,
    // Autres voies : pont de glace (Givre + Rempart), pont de racines (Sève + Rempart, puissance 4, cercle double).
    solution: [
      { draft: seal('souffle', ['elan', 'amplification']), target: 'rocher' },
      { draft: seal('roche', ['rempart']), target: 'faille' },
      { draft: seal('lueur', ['rayon']), target: 'galerie' },
    ],
    requiresGlyphs: ['souffle', 'elan', 'amplification', 'roche', 'rempart', 'lueur', 'rayon'],
    rewards: { savoir: 26, materials: { 'poussiere-argent': 3 } },
    conclusion:
      'Dans la galerie éclairée, la veine d’argent scintille… et, par terre, traînent des pieux de bois couverts d’encre grise. Oriane serre les dents : « Ils plantent ça dans la roche pour la faire chanter. Pour la fendre. »',
    hint: 'L’Élan ne repousse que ce qui pèse moins que sa puissance. Un Rempart de pierre fait un pont.',
  },
  {
    id: 'p-gue-du-confluent',
    title: 'Le gué du confluent',
    location: 'etang',
    intro:
      'Pour atteindre le Vieux Phare, il faut franchir le chenal du confluent. La barque de Basile dérive au milieu de l’étang, et la berge est semée de graines de saule.',
    entities: [
      { id: 'gue', name: 'Chenal du confluent', description: 'Une eau vive et profonde, au fond d’une berge creusée. Des graines de saule tapissent la rive.', zone: 'proche', tags: ['eau', 'gouffre', 'graine'], icon: '🌊' },
      { id: 'barque', name: 'Barque de Basile', description: 'Elle dérive au loin, amarre rompue (poids 2).', zone: 'loin', tags: ['mobile'], weight: 2, icon: '🛶' },
    ],
    goals: [
      { entity: 'gue', hasTags: ['praticable'], text: 'Rendre le chenal franchissable.' },
      { entity: 'barque', zone: 'proche', text: 'Ramener la barque de Basile.' },
    ],
    inkBudget: 16,
    parInk: 7,
    // Trois traversées : geler l’eau (Givre), pont de pierre (Roche + Rempart), ou liane (Onde, Sève, Sève + Ascension + Amplification).
    // Piège : l’Élan éloigne la barque au lieu de la rapprocher.
    solution: [
      { draft: seal('givre'), target: 'gue' },
      { draft: seal('onde', ['rayon', 'attraction']), target: 'barque' },
    ],
    requiresGlyphs: ['givre', 'onde', 'rayon', 'attraction'],
    rewards: { savoir: 26, materials: { 'plume-heron': 2 } },
    conclusion:
      'Basile récupère sa barque d’une main tâtonnante et rit en t’entendant décrire ton passage. « Trois scribes, trois ponts, disait mon maître. Viens. Le phare n’a pas brillé depuis douze ans, et j’ai besoin d’yeux. »',
    hint: 'Il y a au moins trois façons de franchir une eau : la geler, l’enjamber, ou y faire pousser un chemin. Pour la barque : un vecteur qui rapproche, porté par un Rayon.',
  },
  {
    id: 'p-mecanisme-du-phare',
    title: 'Le mécanisme du phare',
    location: 'phare',
    intro:
      'L’escalier du phare tourne dans le noir complet. En haut, les rouages qui faisaient pivoter la lanterne sont soudés de rouille, et la lanterne elle-même est froide. « La trappe des Archives s’ouvre avec le faisceau », murmure Basile.',
    entities: [
      { id: 'joueur', name: 'Toi', description: 'Tu ne vois pas tes propres mains.', zone: 'proche', tags: ['joueur'], icon: '🧑' },
      { id: 'rouages', name: 'Rouages de la lanterne', description: 'Des engrenages de bronze, grippés de vert-de-gris.', zone: 'proche', tags: ['mecanisme', 'grippe'], icon: '⚙' },
      { id: 'lanterne', name: 'Lanterne du phare', description: 'Une grande lanterne à huile, tout en haut de la cage.', zone: 'loin', tags: ['lanterne', 'combustible', 'eteint'], icon: '🏮' },
    ],
    goals: [
      { entity: 'joueur', hasTags: ['eclaire-soi'], text: 'Porter ta propre lumière pour monter.' },
      { entity: 'rouages', hasTags: ['libre'], text: 'Dégripper les rouages.' },
      { entity: 'lanterne', hasTags: ['allume'], text: 'Rallumer la lanterne.' },
    ],
    inkBudget: 22,
    parInk: 13,
    // Autres voies : la lanterne est à huile — une Flamme en Rayon l’allume aussi.
    // Élégance : la Vapeur instable (sans Équilibre, 6 au lieu de 8) suffit à dégripper.
    solution: [
      { draft: seal('lueur', ['miroir']) },
      { draft: seal('onde', ['flamme', 'liaison', 'equilibre']), target: 'rouages' },
      { draft: seal('lueur', ['rayon']), target: 'lanterne' },
    ],
    requiresGlyphs: ['lueur', 'miroir', 'onde', 'flamme', 'liaison', 'equilibre', 'rayon'],
    rewards: { savoir: 28, ink: 10, materials: { 'pierre-lune': 1 } },
    conclusion:
      'La lanterne pivote, son faisceau balaie l’étang… et, là où il touche l’eau, une trappe de pierre s’ouvre au fond, entourée de bulles. Basile pleure sans bruit. « Les Archives. Elles respirent encore. »',
    hint: 'Le Miroir retourne un sort vers toi. La rouille cède à la Vapeur. La lanterne est loin.',
  },

  {
    id: 'p-mur-d-eau',
    title: 'Le mur d’eau',
    location: 'etang',
    intro:
      'Le faisceau du phare a ouvert la trappe au fond de l’étang : un puits d’escaliers s’enfonce sous l’eau, tenu sec par d’anciens sceaux fatigués. Par la bouche du puits, l’étang commence à s’engouffrer. Plus bas, la porte haute des Archives porte des traits gris.',
    entities: [
      { id: 'bouche', name: 'Bouche du puits', description: 'L’eau de l’étang s’y déverse en cascade. Il faudrait un mur pour la retenir.', zone: 'loin', tags: ['passage', 'eau'], icon: '🌀' },
      { id: 'marches', name: 'Marches noyées de vase', description: 'Une boue grise et collante couvre l’escalier.', zone: 'proche', tags: ['boue', 'mouille'], icon: '🪜' },
      { id: 'porte', name: 'Porte haute des Archives', description: 'Une porte de Seuil. Quelqu’un a essayé de la forcer à l’encre grise.', zone: 'loin', tags: ['porte', 'sceau-gris'], icon: '🚪' },
    ],
    goals: [
      { entity: 'bouche', hasTags: ['bloque'], text: 'Dresser un mur qui retienne l’étang.' },
      { entity: 'marches', hasTags: ['praticable'], text: 'Rendre l’escalier praticable.' },
      { entity: 'porte', lacksTags: ['sceau-gris'], text: 'Effacer l’encre grise de la porte haute.' },
    ],
    rules: [
      ...grisRules('p-mur-d-eau'),
      {
        id: 'p-mur-d-eau-boue-gelee',
        element: ['givre', 'glace', 'blizzard'],
        requires: ['boue'],
        minPower: 2,
        remove: ['mouille'],
        add: ['gele', 'praticable'],
        text: 'La vase de {name} durcit sous le gel : on peut y poser le pied sans glisser.',
      },
      {
        id: 'p-mur-d-eau-boue-vent',
        element: ['vent'],
        requires: ['boue', 'mouille'],
        minPower: 3,
        remove: ['mouille'],
        add: ['sec', 'praticable'],
        text: 'Un vent puissant croûte la vase de {name} : elle tient sous le pied.',
      },
    ],
    inkBudget: 20,
    parInk: 11,
    // Le mur : Roche + Rempart (pierre) ou un Rempart de Glace (Onde + Givre + Liaison, cercle double).
    // L’escalier : geler la vase (Givre), la croûter au vent (puissance 3), ou l’assécher (Sécheresse, rang 3).
    solution: [
      { draft: seal('roche', ['rempart']), target: 'bouche' },
      { draft: seal('givre'), target: 'marches' },
      { draft: seal('lueur', ['rayon']), target: 'porte' },
    ],
    requiresGlyphs: ['roche', 'rempart', 'givre', 'lueur', 'rayon'],
    rewards: { savoir: 28, materials: { 'pierre-lune': 1 } },
    conclusion:
      'Ton Rempart tient. Derrière lui, l’étang pèse de tout son poids et ruisselle le long d’un mur que tu as écrit toi-même. La porte haute, lavée de son gris, s’apaise sous les doigts de Basile.',
    hint: 'Un Rempart de pierre barre un passage. La vase gèle comme l’eau. L’encre grise ne craint que la lumière.',
  },

  // ═══════════════════════ Chapitre 3 — rang 3 ═══════════════════════
  {
    id: 'p-pieux-gris',
    title: 'Les pieux gris',
    location: 'carriere',
    intro:
      'Deux pieux d’encre grise sont fichés dans la roche de Tharn : l’un à tes pieds, l’autre en haut de la paroi qu’ils ont fendue. Tant qu’ils restent plantés, la colline chante.',
    entities: [
      { id: 'pieu-bas', name: 'Pieu gris (au pied)', description: 'Enfoncé jusqu’à la garde.', zone: 'proche', tags: ['fixe', 'arrachable'], icon: '📍' },
      { id: 'pieu-haut', name: 'Pieu gris (paroi)', description: 'Planté haut, hors de portée de main.', zone: 'loin', tags: ['fixe', 'arrachable'], icon: '📍' },
      { id: 'paroi', name: 'Paroi fendue', description: 'La roche s’ouvre en étoile autour du pieu.', zone: 'loin', tags: ['fissure'], icon: '⛰' },
    ],
    goals: [
      { entity: 'pieu-bas', hasTags: ['arrache'], text: 'Arracher le pieu du bas.' },
      { entity: 'pieu-haut', hasTags: ['arrache'], text: 'Arracher le pieu de la paroi.' },
      { entity: 'paroi', hasTags: ['consolide'], text: 'Consolider la paroi.' },
    ],
    inkBudget: 24,
    parInk: 16,
    // Piège : Spirale et Rayon côte à côte dans le cercle simple s’entrechoquent (instable, puissance 2 < 3).
    // Solution : le cercle double, en les séparant par un emplacement vide.
    solution: [
      { draft: seal('souffle', ['spirale']), target: 'pieu-bas' },
      { draft: seal('souffle', ['spirale', '_', 'rayon'], 'double'), target: 'pieu-haut' },
      { draft: seal('roche', ['rayon']), target: 'paroi' },
    ],
    requiresGlyphs: ['souffle', 'spirale', 'rayon', 'roche'],
    rewards: { savoir: 30, materials: { 'poussiere-argent': 2, 'pierre-lune': 1 } },
    conclusion:
      'Le second pieu s’arrache dans un dernier cri de pierre, puis le silence. Un vrai silence, pour la première fois depuis des mois. Oriane examine ton sceau double : « Tu as laissé un trou exprès entre la Spirale et le Rayon ? … Pas mal. »',
    hint: 'Deux glyphes en conflit ne se gênent que s’ils sont voisins. Le cercle double a de la place pour les séparer.',
  },
  {
    id: 'p-feu-eternel',
    title: 'La lueur qui ne faiblit plus',
    location: 'phare',
    intro:
      'Basile voudrait que le phare ne s’éteigne plus jamais — sans huile, sans gardien. « Un sceau ancré, permanent. Dans le verre de la lanterne, pas dans un être vivant, hein. » Il te montre aussi un vieux socle où trônait jadis une lentille de cristal.',
    entities: [
      { id: 'lanterne', name: 'Lanterne du sommet', description: 'Une lanterne de verre épais, en haut de la cage.', zone: 'loin', tags: ['lanterne', 'eteint'], icon: '🏮' },
      { id: 'socle', name: 'Socle de la lentille', description: 'Un socle de pierre vide, à hauteur de main.', zone: 'proche', tags: ['socle'], icon: '◇' },
    ],
    goals: [
      { entity: 'lanterne', hasTags: ['eternelle'], text: 'Allumer une lueur éternelle dans la lanterne.' },
      { entity: 'socle', hasTags: ['lentille'], text: 'Faire pousser une lentille de cristal sur le socle.' },
    ],
    inkBudget: 30,
    parInk: 21,
    solution: [
      { draft: seal('lueur', ['persistance', 'ancrage', 'rayon'], 'double'), target: 'lanterne' },
      { draft: seal('roche', ['lueur', 'liaison', 'persistance']), target: 'socle' },
    ],
    requiresGlyphs: ['lueur', 'persistance', 'ancrage', 'rayon', 'roche', 'liaison'],
    rewards: { savoir: 32, ink: 12, materials: { 'pierre-lune': 1 } },
    conclusion:
      'La lanterne s’allume d’une lumière blanche, immobile, que le cristal recueille et renvoie loin sur la Vélise. Basile tend la main vers la chaleur qu’il ne voit pas. « Voilà ce qu’est l’Ancrage, quand on le trace dans la pierre et le verre : une promesse. »',
    hint: 'Persistance et Ancrage ensemble donnent un effet permanent. La lanterne est loin, et l’anneau simple n’a que trois places. Le cristal naît de la Roche liée à la Lueur, et ne pousse que s’il dure.',
  },
  {
    id: 'p-guetteur-gris',
    title: 'Le guetteur gris',
    location: 'archives',
    intro:
      'Dans la galerie des Archives, une silhouette d’encre grise monte la garde sous une lampe de veille : un guetteur, tracé par la Plume Grise. Pour passer, il faut ne pas être vu.',
    entities: [
      { id: 'joueur', name: 'Toi', description: 'Ta silhouette se découpe nettement dans la lumière de la lampe.', zone: 'proche', tags: ['joueur'], icon: '🧑' },
      { id: 'guetteur', name: 'Guetteur d’encre grise', description: 'Une ombre sans visage, tournée vers le couloir.', zone: 'loin', tags: ['guetteur'], icon: '👁' },
      { id: 'lampe', name: 'Lampe de veille', description: 'Elle éclaire tout le couloir.', zone: 'loin', tags: ['lanterne', 'allume'], icon: '🏮' },
    ],
    goals: [
      { entity: 'joueur', hasTags: ['dissimule'], text: 'Te dissimuler.' },
      { entity: 'lampe', hasTags: ['eteint'], text: 'Éteindre la lampe de veille.' },
    ],
    rules: [
      {
        id: 'p-guetteur-gris-manteau-brume',
        element: ['brume'],
        requires: ['joueur'],
        add: ['dissimule'],
        remove: ['eclaire-soi'],
        text: 'Tu t’enveloppes d’un manteau de brume : ta silhouette se dilue dans le couloir.',
        discovery: 'Manteau de brume',
      },
    ],
    inkBudget: 16,
    parInk: 8,
    // Autres voies : l’Ombre en Rayon éteint aussi la lampe ; un manteau de brume (Onde + Souffle + Liaison + Miroir, cercle double) dissimule aussi.
    // Piège : porter la Lumière sur soi annule la dissimulation.
    solution: [
      { draft: seal('lueur', ['inversion', 'miroir']) },
      { draft: seal('onde', ['rayon']), target: 'lampe' },
    ],
    requiresGlyphs: ['lueur', 'inversion', 'miroir', 'onde', 'rayon'],
    rewards: { savoir: 30, ink: 8 },
    conclusion:
      'Tu passes à un souffle du guetteur, fondu·e dans le noir. Il ne tourne pas la tête. Sur le mur, au bout du couloir, une phrase tracée à l’encre grise : « Tu retournes la lumière contre elle-même. Tu vois ? Les Interdits ne sont qu’un manque d’imagination. »',
    hint: 'L’Inversion change la Lumière en Ombre ; le Miroir la retourne vers toi. Pour la lampe : de l’eau, de loin.',
  },
  {
    id: 'p-salle-des-sceaux',
    title: 'La salle des sceaux',
    location: 'archives',
    intro:
      'La salle des sceaux est à demi noyée. Le bassin déborde sur les étagères, un héron captif est englué d’encre grise, et la lanterne de garde, qui protégeait la salle des eaux, est morte. Quelqu’un est passé ici juste avant toi, et a laissé un mot sur le pupitre : « Montre-moi ce que vaut ta prudence. »',
    entities: [
      { id: 'bassin', name: 'Bassin débordant', description: 'L’eau monte vers les rayonnages les plus anciens.', zone: 'proche', tags: ['eau'], icon: '🌊' },
      { id: 'heron', name: 'Héron captif', description: 'Englué d’une encre grise ancrée dans ses plumes. C’est un être vivant.', zone: 'proche', tags: ['vivant', 'corrompu'], icon: '🦩' },
      { id: 'garde', name: 'Lanterne de garde', description: 'Elle tenait l’eau à distance tant qu’elle brillait.', zone: 'proche', tags: ['lanterne', 'eteint'], icon: '🏮' },
    ],
    goals: [
      { entity: 'bassin', lacksTags: ['eau'], text: 'Retirer l’eau du bassin.' },
      { entity: 'heron', hasTags: ['purifie'], text: 'Libérer le héron de l’encre grise.' },
      { entity: 'garde', hasTags: ['eternelle'], text: 'Rallumer la lanterne de garde pour toujours.' },
    ],
    inkBudget: 28,
    parInk: 16,
    // Autres voies : geler le bassin (Givre, 3) est plus économe que l’assécher (Sécheresse, cercle double, 6).
    // Interdit : ancrer quoi que ce soit sur le héron est une transgression (2e étoile perdue).
    solution: [
      { draft: seal('onde', ['inversion'], 'double'), target: 'bassin' },
      { draft: seal('flamme', ['lueur', 'liaison']), target: 'heron' },
      { draft: seal('lueur', ['persistance', 'ancrage']), target: 'garde' },
    ],
    requiresGlyphs: ['onde', 'inversion', 'flamme', 'lueur', 'liaison', 'persistance', 'ancrage'],
    rewards: { savoir: 35, ink: 12, materials: { 'pierre-lune': 2 } },
    conclusion:
      'Le bassin se tait, le héron s’envole par la trappe, la lanterne de garde brille d’une lumière qui ne finira pas. Sous le mot du pupitre, une seconde ligne apparaît, comme si on l’avait écrite en te regardant : « Tu as ancré la lumière dans le verre et pas dans l’oiseau. Moi, j’aurais choisi l’oiseau : il aurait volé pour toujours. » À côté, une plume grise. Elle t’attend à la Plume Haute.',
    hint: 'L’Éclat (Flamme liée à la Lueur) purifie sans rien ancrer. Une lueur éternelle demande Persistance et Ancrage — dans un objet.',
  },
];

export const puzzleById = new Map(PUZZLES.map((p) => [p.id, p]));
