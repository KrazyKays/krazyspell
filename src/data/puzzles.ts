import type { PuzzleDef, ReactionRule, SealDraft } from '../core/types';

/**
 * Énigmes des actes 1, 2 et 3 (voir docs/GAME_DESIGN.md, § 3, § 8 et § 9).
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
function seal(core: string, ring: string[] = [], circle: 'simple' | 'double' | 'etoile' = 'simple'): SealDraft {
  const slots = circle === 'etoile' ? 7 : circle === 'double' ? 5 : 3;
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
      { entity: 'roue', hasTags: ['tourne'], lacksTags: ['sceau-gris'], text: 'Effacer le trait gris de l’axe et relancer la roue.' },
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
      { entity: 'meule', hasTags: ['consolide'], lacksTags: ['sceau-gris'], text: 'Faire taire le sceau gris de la meule et la consolider.' },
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
      'Tibo a plié deux oiseaux de papier et veut les voir voler « en même temps, d’un seul sceau ». Entre eux, sur la table, trône la fiole d’encre préférée d’Ysaline.',
    entities: [
      { id: 'oiseau-1', name: 'Oiseau bleu', description: 'Papier fin, poids 1.', zone: 'proche', tags: ['lourd'], weight: 1, icon: '🕊' },
      { id: 'oiseau-2', name: 'Oiseau rouge', description: 'Papier fin, poids 1.', zone: 'proche', tags: ['lourd'], weight: 1, icon: '🕊' },
      { id: 'fiole', name: 'Fiole d’encre d’Ysaline', description: 'Verre soufflé, mince comme une bulle.', zone: 'proche', tags: ['fragile'], icon: '⚗' },
    ],
    goals: [
      { entity: 'oiseau-1', hasTags: ['souleve'], text: 'Faire voler l’oiseau bleu.' },
      { entity: 'oiseau-2', hasTags: ['souleve'], text: 'Faire voler l’oiseau rouge.' },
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
    inkBudget: 12,
    parInk: 5,
    // Piège : amplifier la Sphère brise la fiole. Autre voie, moins élégante : deux sorts de contact (3 + 3).
    solution: [{ draft: seal('souffle', ['sphere', 'ascension']) }],
    requiresGlyphs: ['souffle', 'sphere', 'ascension'],
    rewards: { savoir: 20, ink: 6 },
    conclusion:
      'Les deux oiseaux tournoient sous la charpente. Tibo applaudit, puis se fige : « Si tu avais amplifié… la fiole… » Ysaline, sur le seuil : « La prudence est un glyphe aussi. On ne le trace pas, on le pense. »',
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
  // ═══════════════════════ Acte 2 — Chapitre 4 : le Col des Échos (Écho, Voile) ═══════════════════════
  {
    id: 'p-guetteurs-du-col',
    title: 'Les guetteurs du Col',
    location: 'col',
    intro:
      'L’entrée du Col des Échos. Deux guetteurs ratureurs tiennent le passage, l’un sur la corniche, l’autre au fond du défilé : deux garçons du pays, une plume grise à la ceinture. Près de toi, une cloche d’alarme pend à un piquet, prête à prévenir la Sentinelle au moindre bruit. Ysaline pose la main sur ton bras : « Personne n’est blessé. Personne. »',
    entities: [
      { id: 'guetteur-haut', name: 'Guetteur de la corniche', description: 'Un garçon emmitouflé, les yeux rivés sur le sentier. Il sursaute au moindre caillou qui roule.', zone: 'loin', tags: ['guetteur', 'vigilant', 'vivant'], icon: '👁' },
      { id: 'guetteur-bas', name: 'Guetteur du défilé', description: 'Plus âgé, adossé à la paroi, une lanterne à ses pieds. Il connaît la montagne, et il la craint.', zone: 'loin', tags: ['guetteur', 'vigilant', 'vivant'], icon: '👁' },
      { id: 'cloche', name: 'Cloche d’alarme', description: 'Une petite cloche de bronze sur un piquet. Si elle sonne, tout le col l’entendra sept fois.', zone: 'proche', tags: ['cloche', 'alarme'], icon: '🔔' },
    ],
    goals: [
      { entity: 'guetteur-haut', lacksTags: ['vigilant', 'blesse'], text: 'Détourner le guetteur de la corniche, sans le blesser.' },
      { entity: 'guetteur-bas', lacksTags: ['vigilant', 'blesse'], text: 'Écarter le guetteur du défilé, sans le blesser.' },
      { entity: 'cloche', hasTags: ['muet'], lacksTags: ['alerte'], text: 'Faire taire la cloche d’alarme avant qu’elle ne sonne.' },
    ],
    rules: [
      {
        id: 'p-guetteurs-du-col-avalanche',
        illusory: true,
        element: ['pierre', 'givre', 'glace', 'blizzard', 'effritement'],
        requires: ['guetteur'],
        forbids: ['effraye'],
        add: ['effraye'],
        remove: ['vigilant'],
        moveTo: 'loin',
        text: 'Une fausse avalanche gronde au-dessus de {name}, qui détale sans demander son reste. Pas un flocon n’est tombé.',
        discovery: 'L’avalanche de théâtre',
      },
      {
        id: 'p-guetteurs-du-col-brume',
        element: ['brume'],
        requires: ['guetteur', 'vigilant'],
        remove: ['vigilant'],
        add: ['aveugle'],
        text: 'Une brume épaisse noie {name}, qui ne voit plus le bout de ses bottes.',
      },
      {
        id: 'p-guetteurs-du-col-blesse',
        element: ['feu', 'embrasement', 'eclat', 'magma', 'givre', 'glace', 'blizzard', 'pierre', 'resonance', 'tempete'],
        requires: ['guetteur', 'vivant'],
        add: ['blesse'],
        text: 'Ton sort atteint {name} pour de vrai. Il crie. Ce n’est pas ce que tu voulais — et ce n’est pas ce qu’on t’a appris.',
      },
      {
        id: 'p-guetteurs-du-col-alerte',
        element: ['son', 'chant', 'resonance'],
        requires: ['alarme'],
        forbids: ['muet', 'alerte'],
        add: ['alerte', 'sonne'],
        text: '{name} tinte ! L’écho roule de paroi en paroi, sept fois. Là-haut, quelqu’un sait maintenant que tu es là.',
      },
    ],
    inkBudget: 16,
    parInk: 10,
    // Autres voies : deux Échos en Rayon (distraire les deux guetteurs, 3 + 3) puis le Silence : 10 d’encre.
    // Une Brume (Onde + Souffle liés) aveugle aussi un guetteur. Le Voile sur la Roche fait une fausse avalanche.
    // Piège : un Écho sur la cloche la fait sonner ; une vraie Flamme blesse.
    solution: [
      { draft: seal('echo', ['rayon']), target: 'guetteur-haut' },
      { draft: seal('flamme', ['voile', 'rayon']), target: 'guetteur-bas' },
      { draft: seal('echo', ['inversion']), target: 'cloche' },
    ],
    requiresGlyphs: ['echo', 'rayon', 'flamme', 'voile', 'inversion'],
    rewards: { savoir: 32, ink: 8 },
    conclusion:
      'Un caillou qui sonne là où il n’y a personne, un incendie qui n’a jamais brûlé, une cloche qui n’a pas pu dire un mot. Les deux guetteurs courent vers le bas du col, entiers et vexés. « Voilà, dit Ysaline. Voilà comment on gagne. »',
    hint: 'Un Écho lancé au loin détourne un regard ; un Voile fait voir ce qui n’existe pas ; un Écho retourné (Inversion) devient Silence.',
  },
  {
    id: 'p-eboulis-du-col',
    title: 'L’éboulis fendu',
    location: 'col',
    intro:
      'Plus haut, un éboulis barre le sentier : un amas de roche lézardée, tombé de la corniche. Juste au-dessus, le surplomb d’où il s’est détaché est fendu, lui aussi — et Tibo est assis dessous. Au-delà, le torrent a creusé un ravin que les mules ne passeront pas.',
    entities: [
      { id: 'eboulis', name: 'Éboulis fendu', description: 'Des blocs fissurés de partout. Ils vibrent quand le vent souffle.', zone: 'proche', tags: ['roche', 'fissure', 'obstacle'], icon: '🪨' },
      { id: 'surplomb', name: 'Surplomb de la corniche', description: 'Un toit de pierre fendu. Tibo y a posé son sac, et lui avec.', zone: 'proche', tags: ['fissure'], icon: '⛰' },
      { id: 'ravin', name: 'Ravin du torrent', description: 'Trois mètres de vide et une eau blanche, tout au fond.', zone: 'loin', tags: ['gouffre'], icon: '⟋' },
    ],
    goals: [
      { entity: 'eboulis', lacksTags: ['obstacle'], text: 'Dégager l’éboulis.' },
      { entity: 'surplomb', lacksTags: ['effondre'], text: 'Ne pas faire tomber le surplomb (ni Tibo).' },
      { entity: 'ravin', hasTags: ['praticable'], text: 'Franchir le ravin.' },
    ],
    inkBudget: 16,
    parInk: 12,
    // Autres voies : réduire l’éboulis en sable (Roche + Inversion) ; un pont de glace (Givre + Rempart).
    // Pièges : une Résonance en Sphère fait aussi tomber le surplomb ; une Roche sur l’éboulis le consolide
    // (il ne s’effondrera plus, mais l’Effritement reste possible).
    solution: [
      { draft: seal('echo', ['roche', 'liaison']), target: 'eboulis' },
      { draft: seal('roche', ['rempart']), target: 'ravin' },
    ],
    requiresGlyphs: ['echo', 'roche', 'liaison', 'rempart'],
    rewards: { savoir: 32, materials: { 'poussiere-argent': 2 } },
    conclusion:
      'L’éboulis chante une note grave, de plus en plus forte, puis s’ouvre le long de ses fissures comme un pain qu’on rompt. Le surplomb n’a pas bougé. Tibo non plus, ce qui est un exploit. « La Résonance, note Ysaline : la pierre se défait là où elle était déjà blessée. Nulle part ailleurs. »',
    hint: 'Son et Pierre liés donnent la Résonance : elle fait tomber ce qui est fissuré. Vise, ne baigne pas toute la zone.',
  },
  {
    id: 'p-paroi-creuse',
    title: 'La paroi aux mille échos',
    location: 'col',
    intro:
      'La Sentinelle a muré le vieux refuge des muletiers d’un sceau de Silence. Ysaline jure qu’il existe un autre passage, creusé dans la paroi même, mais la roche paraît pleine. Sur la corniche, une colonie de choucas dort, la tête sous l’aile.',
    entities: [
      { id: 'paroi', name: 'Paroi du col', description: 'De la roche, rien que de la roche. À moins que…', zone: 'proche', tags: ['creux', 'cache'], icon: '🧱' },
      { id: 'porte', name: 'Porte du refuge', description: 'Une porte de mélèze, scellée d’un sceau de Silence gris. Il faut un son puissant pour le briser.', zone: 'loin', tags: ['porte', 'scelle-son', 'verrouille'], icon: '🚪' },
      { id: 'choucas', name: 'Colonie de choucas', description: 'Une cinquantaine d’oiseaux noirs. S’ils s’envolent, tout le col le saura.', zone: 'proche', tags: ['bete', 'vivant'], icon: '🐦' },
    ],
    goals: [
      { entity: 'paroi', hasTags: ['revele'], text: 'Trouver le passage creusé dans la paroi.' },
      { entity: 'porte', hasTags: ['ouverte'], text: 'Briser le sceau de silence du refuge.' },
      { entity: 'choucas', lacksTags: ['envol'], text: 'Ne pas faire s’envoler les choucas.' },
    ],
    rules: [
      {
        id: 'p-paroi-creuse-envol',
        element: ['son', 'resonance'],
        requires: ['bete'],
        forbids: ['apaise', 'envol'],
        minPower: 3,
        add: ['envol'],
        text: '{name} s’envole d’un coup dans un vacarme de cris : sept fois, le col répète la nouvelle de ton passage.',
      },
    ],
    inkBudget: 14,
    parInk: 9,
    // Autres voies : apaiser d’abord les choucas par un Chant (Écho + Souffle liés), puis une Sphère d’Écho amplifiée
    // sonde la paroi et ouvre la porte… si celle-ci était proche (elle ne l’est pas).
    // Piège : une Sphère d’Écho amplifiée (puissance 3) sonde la paroi mais réveille la colonie.
    solution: [
      { draft: seal('echo', ['sphere']) },
      { draft: seal('echo', ['rayon', 'amplification']), target: 'porte' },
    ],
    requiresGlyphs: ['echo', 'sphere', 'rayon', 'amplification'],
    rewards: { savoir: 34, ink: 8 },
    conclusion:
      'Ton Écho en Sphère revient trop tôt d’un côté : derrière un pan de roche, il y a du vide, et une galerie de muletiers. Au bout, le sceau de Silence de la porte cède sous un Écho fort et droit. Les choucas n’ont pas bougé une plume.',
    hint: 'Une Sphère baigne aussi ce qu’on ne voit pas : un Écho doux suffit à sonder un creux. Garde la puissance pour la porte.',
  },
  {
    id: 'p-bouquetin-du-col',
    title: 'Le grand bouquetin',
    location: 'col',
    intro:
      'Sur la vire qui mène au torrent, un vieux bouquetin barre le passage, cornes basses, sabots plantés. Il protège sa harde, quelque part en dessous. Le torrent, lui, gronde trop fort pour qu’on le passe à gué.',
    entities: [
      { id: 'bouquetin', name: 'Grand bouquetin', description: 'Cent kilos de muscles et de mauvaise humeur. Il ne reculera pas devant une apprentie.', zone: 'proche', tags: ['bete', 'vivant', 'menacant', 'agite'], icon: '🐐' },
      { id: 'torrent', name: 'Torrent du col', description: 'Une eau vive et glacée, large d’un bond… de trop.', zone: 'proche', tags: ['eau'], icon: '🌊' },
    ],
    goals: [
      { entity: 'bouquetin', lacksTags: ['menacant', 'blesse'], text: 'Écarter le bouquetin sans lui faire de mal.' },
      { entity: 'torrent', hasTags: ['praticable'], text: 'Franchir le torrent.' },
    ],
    rules: [
      {
        id: 'p-bouquetin-du-col-blesse',
        element: ['feu', 'embrasement', 'eclat', 'magma', 'givre', 'glace', 'blizzard', 'pierre', 'resonance', 'tempete'],
        requires: ['bete'],
        add: ['blesse'],
        text: 'Le sort frappe {name}, qui bêle de douleur et charge de plus belle.',
      },
    ],
    inkBudget: 12,
    parInk: 7,
    // Autres voies : un Chant (Écho + Souffle liés) apaise le bouquetin ; un pont de pierre (Roche + Rempart)
    // ne convient pas — le torrent n’est pas un gouffre — mais le Givre en Rempart gèle aussi l’eau.
    // Piège : une Sphère de Givre gèle le torrent… et le bouquetin avec.
    solution: [
      { draft: seal('lueur', ['voile']), target: 'bouquetin' },
      { draft: seal('givre'), target: 'torrent' },
    ],
    requiresGlyphs: ['lueur', 'voile', 'givre'],
    rewards: { savoir: 30, materials: { resine: 2 } },
    conclusion:
      'Une chèvre de lumière bondit sur la vire, et le vieux bouquetin la suit en grondant jusqu’au fond du vallon. Le torrent se fige en un pont de glace. « Un leurre ne coûte rien à celui qu’on trompe, dit Ysaline, sauf un peu de fierté. »',
    hint: 'Une bête se laisse leurrer par une illusion (Voile), ou apaiser par un Chant. Le Givre gèle l’eau vive.',
  },

  // ═══════════════════════ Chapitre 5 : le Monastère des Copistes (Mémoire, Temps) ═══════════════════════
  {
    id: 'p-armoires-scellees',
    title: 'Les armoires scellées',
    location: 'monastere',
    intro:
      'La bibliothèque du Monastère. Deux armoires de doubles — l’une au fond de la nef, l’autre dans le chœur — ont été fermées par des sceaux de Silence gris. Frère Gaspard, qui veillait, s’est endormi sur son pupitre, juste à côté. « Il a quatre-vingt-dix ans, souffle Anselme. Laisse-le dormir. Et ménage l’encre : c’est l’hiver. »',
    entities: [
      { id: 'armoire-nef', name: 'Armoire de la nef', description: 'Au fond de la salle, derrière six rangées de lutrins. Un sceau de Silence ferme ses portes.', zone: 'loin', tags: ['scelle-son', 'verrouille'], icon: '🗄' },
      { id: 'armoire-choeur', name: 'Armoire du chœur', description: 'Le même sceau de Silence, tracé de la même main, à portée de bras.', zone: 'proche', tags: ['scelle-son', 'verrouille'], icon: '🗄' },
      { id: 'gaspard', name: 'Frère Gaspard, endormi', description: 'Il ronfle doucement, la plume encore à la main.', zone: 'proche', tags: ['vivant', 'endormi'], icon: '😴' },
    ],
    goals: [
      { entity: 'armoire-nef', hasTags: ['ouverte'], text: 'Ouvrir l’armoire de la nef.' },
      { entity: 'armoire-choeur', hasTags: ['ouverte'], text: 'Ouvrir l’armoire du chœur.' },
      { entity: 'gaspard', lacksTags: ['reveille'], text: 'Laisser dormir Frère Gaspard.' },
    ],
    rules: [
      {
        id: 'p-armoires-scellees-reveil',
        element: ['son', 'resonance', 'chant'],
        requires: ['endormi'],
        minPower: 3,
        remove: ['endormi'],
        add: ['reveille'],
        text: '{name} se réveille en sursaut et renverse son encrier. Il te regarde, puis regarde l’encrier, puis toi encore.',
      },
    ],
    inkBudget: 9,
    parInk: 8,
    // Mémoire : le même Écho fort est nécessaire deux fois, et deux sceaux coûteraient 10 d’encre.
    // Autres voies : à l’encre argentée, un Écho en Rayon atteint la puissance 3 pour 3 d’encre (deux lancers : 6).
    // Piège : une Sphère d’Écho amplifiée ouvre l’armoire du chœur… et réveille Gaspard.
    solution: [
      { draft: seal('echo', ['amplification', 'rayon', 'memoire']), target: 'armoire-nef' },
      { action: 'recall', target: 'armoire-choeur' },
    ],
    requiresGlyphs: ['echo', 'amplification', 'rayon', 'memoire'],
    rewards: { savoir: 36, ink: 10 },
    conclusion:
      'Le premier sceau de Silence se brise au fond de la nef. Tu rappelles ton Écho, sans une goutte d’encre, et la seconde armoire s’ouvre à son tour. Gaspard ronfle toujours. « Un copiste ne trace jamais deux fois ce qu’il peut se rappeler », murmure Anselme, ravi.',
    hint: 'Un sceau qui porte la Mémoire peut être rappelé une fois, gratuitement, sur une autre cible.',
  },
  {
    id: 'p-scriptorium-de-nuit',
    title: 'Le scriptorium, de nuit',
    location: 'monastere',
    intro:
      'Les Ratureurs ont un complice au Monastère. Pour consulter le registre des entrées sans éveiller ses soupçons, Anselme te propose de passer pour l’un des siens : un copiste parmi d’autres, à la lueur d’une seule lampe. La clochette du scriptorium tinte à chaque visiteur.',
    entities: [
      { id: 'joueur', name: 'Toi', description: 'Ta pèlerine de voyage détonne au milieu des bures grises.', zone: 'proche', tags: ['joueur'], icon: '🧑' },
      { id: 'clochette', name: 'Clochette du scriptorium', description: 'Suspendue au-dessus de la porte, au bout de la salle. Elle est reliée à un sceau d’alarme.', zone: 'loin', tags: ['cloche', 'alarme'], icon: '🔔' },
      { id: 'registre', name: 'Registre des entrées', description: 'Sur un lutrin, loin de la lampe. Les dernières lignes sont trop pâles pour être lues dans le noir.', zone: 'loin', tags: ['gravure'], icon: '📖' },
    ],
    goals: [
      { entity: 'joueur', hasTags: ['deguise'], text: 'Passer pour un copiste.' },
      { entity: 'clochette', hasTags: ['muet'], lacksTags: ['alerte'], text: 'Faire taire la clochette sans la faire sonner.' },
      { entity: 'registre', hasTags: ['lisible'], text: 'Lire les dernières entrées du registre.' },
    ],
    rules: [
      {
        id: 'p-scriptorium-de-nuit-alerte',
        element: ['son', 'chant', 'resonance'],
        requires: ['alarme'],
        forbids: ['muet', 'alerte'],
        add: ['alerte', 'sonne'],
        text: '{name} tinte dans le silence du scriptorium. Neuf têtes se lèvent.',
      },
    ],
    inkBudget: 18,
    parInk: 13,
    // Autres voies : l’Ombre sur soi (Lueur + Inversion + Miroir) te cache, mais ne te déguise pas.
    solution: [
      { draft: seal('lueur', ['voile', 'miroir']) },
      { draft: seal('echo', ['inversion', 'rayon']), target: 'clochette' },
      { draft: seal('lueur', ['rayon']), target: 'registre' },
    ],
    requiresGlyphs: ['lueur', 'voile', 'miroir', 'echo', 'inversion', 'rayon'],
    rewards: { savoir: 34, materials: { 'noix-galle': 2, 'pierre-lune': 1 } },
    conclusion:
      'Une bure grise d’illusion sur les épaules, tu traverses le scriptorium sans qu’une tête se lève. La clochette reste muette. Dans le registre, à la date d’il y a dix jours, une ligne d’une écriture que tu commences à connaître : « Une voyageuse. N’a pas dit son nom. A demandé le registre de fondation. »',
    hint: 'Voile et Miroir : une illusion sur toi-même. Écho et Inversion : le Silence. Et la Lueur rend lisible ce qui est trop pâle.',
  },
  {
    id: 'p-clepsydre',
    title: 'La clepsydre gelée',
    location: 'monastere',
    intro:
      'Au cœur du Monastère, une clepsydre rythme les offices : une roue à eau qui fait tomber une goutte à chaque instant. Cette nuit, l’eau a gelé dans ses augets, et la lampe de l’horloger s’est éteinte. « Le Temps, dit Anselme, c’est d’abord savoir attendre. Trace le dégel maintenant ; il fera son œuvre pendant que tu respires. »',
    entities: [
      { id: 'clepsydre', name: 'Clepsydre des offices', description: 'Une roue à augets de cuivre, prise dans la glace.', zone: 'proche', tags: ['gele', 'roue-eau', 'arrete', 'mecanisme'], icon: '⏳' },
      { id: 'lampe', name: 'Lampe de l’horloger', description: 'Une lampe de verre accrochée sous la voûte.', zone: 'loin', tags: ['lanterne', 'eteint'], icon: '🏮' },
    ],
    goals: [
      { entity: 'clepsydre', hasTags: ['tourne'], text: 'Remettre la clepsydre en marche.' },
      { entity: 'lampe', hasTags: ['allume'], text: 'Rallumer la lampe de l’horloger.' },
    ],
    rules: [
      {
        id: 'p-clepsydre-glisse',
        element: ['eau'],
        form: ['courant'],
        requires: ['gele'],
        text: 'Le Courant glisse sur la glace de {name} sans l’entraîner. Il faudrait qu’elle ait dégelé d’abord.',
      },
    ],
    inkBudget: 14,
    parInk: 11,
    // Temps : le dégel différé ne se produit qu’au lancer SUIVANT, et APRÈS lui. Lancer le Courant juste après
    // une Flamme différée ne sert à rien (il glisse, puis la glace fond) : il faut laisser passer le temps.
    // Autres voies : une Flamme sans Temps, puis le Courant (3 + 4).
    solution: [
      { draft: seal('flamme', ['temps']), target: 'clepsydre' },
      { action: 'wait' },
      { draft: seal('onde', ['courant']), target: 'clepsydre' },
      { draft: seal('lueur', ['rayon']), target: 'lampe' },
    ],
    requiresGlyphs: ['flamme', 'temps', 'onde', 'courant', 'lueur', 'rayon'],
    rewards: { savoir: 34, ink: 10 },
    conclusion:
      'Tu traces le dégel, tu reposes ta plume, tu comptes jusqu’à sept. La glace fond. Le Courant entraîne la roue, et la première goutte tombe dans le bassin de cuivre avec un bruit d’horloge. « Hora ne presse rien, dit Anselme. Hora attend avec toi. »',
    hint: 'Un sceau différé (Temps) agit après le lancer suivant, ou quand tu laisses passer le temps. L’ordre des effets compte.',
  },
  {
    id: 'p-registre-de-fondation',
    title: 'Le registre de fondation',
    location: 'monastere',
    intro:
      'La salle des doubles. Sur le lutrin du fond, le registre de fondation : une page couverte d’encre grise toute fraîche, sur une ligne déjà raturée de noir. Devant le lutrin, un copiste encapuchonné monte la garde. Il croit tout ce qu’on lui montre — c’est même pour cela qu’on l’a mis là.',
    entities: [
      { id: 'page', name: 'Page du registre', description: 'Une encre grise épaisse, et dessous, une gravure si pâle qu’il faudra une lumière franche pour la lire.', zone: 'loin', tags: ['sceau-gris', 'gravure'], icon: '📜' },
      { id: 'copiste', name: 'Copiste encapuchonné', description: 'Il garde le lutrin. Il ne te laissera pas approcher… à moins de voir quelque chose qui l’en dissuade.', zone: 'proche', tags: ['credule', 'vivant'], icon: '🧙' },
    ],
    goals: [
      { entity: 'page', hasTags: ['gris-dissous', 'lisible'], text: 'Dissoudre l’encre grise, puis lire la page.' },
      { entity: 'copiste', hasTags: ['trompe'], text: 'Tromper le copiste de garde.' },
    ],
    rules: [
      {
        id: 'p-registre-de-fondation-gris',
        element: ['lumiere', 'eclat', 'cristal'],
        requires: ['sceau-gris'],
        minPower: 3,
        remove: ['sceau-gris'],
        add: ['gris-dissous'],
        text: 'Sous la lumière, l’encre grise de {name} pâlit et s’en va comme une buée. La gravure dessous est encore illisible.',
        discovery: 'Dissoudre un sceau gris',
      },
      {
        id: 'p-registre-de-fondation-gris-faible',
        element: '*',
        requires: ['sceau-gris'],
        text: 'L’encre grise de {name}, épaisse et fraîche, boit ton sort. Il faudrait une lumière d’au moins 3.',
      },
      {
        id: 'p-registre-de-fondation-lire',
        element: ['lumiere', 'eclat'],
        requires: ['gravure'],
        forbids: ['lisible'],
        minPower: 3,
        add: ['lisible'],
        text: 'Sous la lumière rasante, la gravure de {name} se lit enfin : sept noms, et une ligne que l’Ordre a voulu oublier.',
      },
      {
        id: 'p-registre-de-fondation-pale',
        element: ['lumiere', 'eclat'],
        requires: ['gravure'],
        forbids: ['lisible'],
        text: 'La gravure de {name} reste trop pâle : il faut une lumière d’au moins 3.',
      },
    ],
    inkBudget: 12,
    parInk: 12,
    // Mémoire : la même lumière forte sert deux fois (dissoudre, puis lire). Sans Mémoire : 5 + 5 + 4 = 14.
    // Autres voies : à l’encre argentée, une Lueur en Rayon atteint 3 pour 3 d’encre.
    solution: [
      { draft: seal('lueur', ['memoire', 'rayon', 'amplification']), target: 'page' },
      { action: 'recall', target: 'page' },
      { draft: seal('lueur', ['voile']), target: 'copiste' },
    ],
    requiresGlyphs: ['lueur', 'memoire', 'rayon', 'amplification', 'voile'],
    rewards: { savoir: 40, ink: 10, materials: { 'pierre-lune': 1 } },
    conclusion:
      'Une silhouette de prieur, faite de lumière, apparaît au bout de la salle et fait signe au copiste, qui s’éloigne en s’inclinant. Ta Lueur dissout l’encre grise ; rappelée, elle fait remonter la gravure. Anselme lit par-dessus ton épaule, et ne dit rien pendant longtemps.',
    hint: 'La même lumière forte est nécessaire deux fois. Un sceau qui se souvient de lui-même ne coûte qu’une fois.',
  },

  // ═══════════════════════ Chapitre 6 : la Cime des Vents ═══════════════════════
  {
    id: 'p-vannes-de-la-cime',
    title: 'Les vannes jumelles',
    location: 'cime',
    intro:
      'Sous la Cime, la Vélise naît dans une écluse jumelle taillée par les fondateurs : une vanne amont retient la Source, une vanne aval ouvre le bief vers le Val. Les Ratureurs ont tout fermé. « Aucune des deux vannes ne tient seule, lit Ysaline sur la margelle. Les anciens les ouvraient d’un même geste. » Plus haut, le moulin à prières des bergers est immobile.',
    entities: [
      { id: 'ecluse', name: 'Écluse jumelle', description: 'Deux vannes de pierre et de bronze. Le levier de l’aval se pousse d’un coup sec ; l’amont s’ouvre sous un courant d’eau régulier.', zone: 'proche', tags: ['amont-fermee', 'aval-fermee'], icon: '⛩' },
      { id: 'moulin', name: 'Moulin à prières', description: 'Ses ailes de toile portent des sceaux d’Écho effacés.', zone: 'loin', tags: ['moulin', 'arrete'], icon: '✣' },
    ],
    goals: [
      { entity: 'ecluse', hasTags: ['coule'], text: 'Ouvrir les deux vannes ensemble et rendre la Source à la Vélise.' },
      { entity: 'moulin', hasTags: ['tourne'], text: 'Remettre le moulin à prières en mouvement.' },
    ],
    rules: [
      // Signaux d’instant (`pulse`) : chaque vanne ne tient ouverte que pendant le lancer en cours.
      // Les deux sens sont écrits : Courant puis Élan, ou Élan puis Courant, pourvu que ce soit dans le même instant.
      {
        id: 'p-vannes-de-la-cime-ensemble-courant',
        element: ['eau'],
        form: ['courant'],
        requires: ['amont-fermee'],
        requiresPulse: ['aval-ouvre'],
        remove: ['amont-fermee', 'aval-fermee'],
        add: ['amont-ouverte', 'aval-ouverte', 'coule'],
        text: 'Au moment même où le levier aval bascule, la vanne amont se lève : l’eau dorée de la Source file dans le bief ouvert.',
        discovery: 'Ouvrir deux vannes ensemble',
      },
      {
        id: 'p-vannes-de-la-cime-ensemble-elan',
        element: '*',
        vector: 'elan',
        requires: ['aval-fermee'],
        requiresPulse: ['amont-leve'],
        remove: ['amont-fermee', 'aval-fermee'],
        add: ['amont-ouverte', 'aval-ouverte', 'coule'],
        text: 'Le levier aval bascule à l’instant où l’amont se lève : l’eau dorée de la Source file dans le bief ouvert.',
        discovery: 'Ouvrir deux vannes ensemble',
      },
      {
        id: 'p-vannes-de-la-cime-courant-seul',
        element: ['eau'],
        form: ['courant'],
        requires: ['amont-fermee'],
        pulse: ['amont-leve'],
        text: 'La vanne amont se soulève… et retombe aussitôt : contre un bief aval fermé, l’eau la repousse.',
      },
      {
        id: 'p-vannes-de-la-cime-elan-seul',
        element: '*',
        vector: 'elan',
        requires: ['aval-fermee'],
        pulse: ['aval-ouvre'],
        text: 'Le levier aval bascule, puis revient : sans l’eau de l’amont pour le tenir, le contrepoids le referme.',
      },
    ],
    inkBudget: 18,
    parInk: 13,
    // Temps : RÉELLEMENT nécessaire. Chaque vanne retombe dès que le lancer s’achève ; seuls deux effets du MÊME
    // instant ouvrent l’écluse. Le Courant différé (ou l’Élan différé) arrive juste après le lancer suivant.
    // Sans Temps, Courant puis Élan (ou l’inverse) échoue : chaque vanne s’est refermée avant l’autre.
    solution: [
      { draft: seal('onde', ['temps', 'courant']), target: 'ecluse' },
      { draft: seal('souffle', ['elan']), target: 'ecluse' },
      { draft: seal('souffle', ['courant']), target: 'moulin' },
    ],
    requiresGlyphs: ['onde', 'temps', 'courant', 'souffle', 'elan'],
    rewards: { savoir: 38, ink: 12 },
    conclusion:
      'Le levier bascule, et à l’instant même ton Courant différé soulève la vanne amont. L’eau dorée file dans le bief sans une vague. Là-haut, le moulin à prières reprend sa ronde, et ses vieux sceaux d’Écho chuchotent dans le vent.',
    hint: 'Deux lancers successifs ne font jamais « ensemble ». Un sceau différé (Temps) arrive juste après le lancer suivant, dans le même instant.',
  },
  {
    id: 'p-harpe-des-vents',
    title: 'La harpe des vents',
    location: 'cime',
    intro:
      'Sur l’arête, deux grands cristaux plantés dans la glace chantaient autrefois pour guider les pèlerins. Ils se sont tus. Entre eux, un aigle des cimes couve sur une corniche, l’œil furieux : au moindre bruit fort, il s’envolera et abandonnera son nid au froid.',
    entities: [
      { id: 'cristal-est', name: 'Cristal de l’Est', description: 'Une aiguille de quartz haute comme un homme, à tes pieds.', zone: 'proche', tags: ['cristal-chantant'], icon: '💎' },
      { id: 'cristal-ouest', name: 'Cristal de l’Ouest', description: 'Son jumeau, à trois pas.', zone: 'proche', tags: ['cristal-chantant'], icon: '💎' },
      { id: 'aigle', name: 'Aigle des cimes', description: 'Il couve deux œufs. Il te fixe sans ciller.', zone: 'proche', tags: ['bete', 'vivant', 'agite'], icon: '🦅' },
    ],
    goals: [
      { entity: 'cristal-est', hasTags: ['accorde'], text: 'Accorder le cristal de l’Est.' },
      { entity: 'cristal-ouest', hasTags: ['accorde'], text: 'Accorder le cristal de l’Ouest.' },
      { entity: 'aigle', lacksTags: ['envol'], text: 'Ne pas faire fuir l’aigle de son nid.' },
    ],
    rules: [
      {
        id: 'p-harpe-des-vents-envol',
        element: ['son', 'resonance'],
        requires: ['bete'],
        forbids: ['apaise', 'envol'],
        minPower: 3,
        add: ['envol'],
        text: '{name} s’arrache à son nid dans un cri. Les œufs restent seuls dans le vent.',
      },
    ],
    inkBudget: 16,
    parInk: 10,
    // Autres voies : leurrer l’aigle (Voile) l’éloigne hors de portée de la Sphère : 4 + 6 = 10 d’encre.
    // Ou accorder chaque cristal d’une Résonance visée (7 + 7), sans jamais toucher l’aigle.
    // Piège : la Sphère d’Écho amplifiée lancée en premier fait fuir l’aigle.
    solution: [
      { draft: seal('echo', ['souffle', 'liaison']), target: 'aigle' },
      { draft: seal('echo', ['sphere', 'amplification']) },
    ],
    requiresGlyphs: ['echo', 'souffle', 'liaison', 'sphere', 'amplification'],
    rewards: { savoir: 38, materials: { 'pierre-lune': 1, 'poussiere-argent': 1 } },
    conclusion:
      'Ton Chant couche l’aigle sur ses œufs, les yeux mi-clos. Puis ton Écho en Sphère fait vibrer les deux cristaux d’un coup : la harpe des vents chante de nouveau, une quinte pure qui descend la montagne. Quelque part sous la glace, quelque chose soupire.',
    hint: 'Une Sphère d’Écho assez forte (3) accorde les deux cristaux d’un coup — mais elle touche aussi l’aigle. Apaise-le d’abord, ou éloigne-le.',
  },
  {
    id: 'p-chiens-gris',
    title: 'Les chiens de la Plume Grise',
    location: 'cime',
    intro:
      'Deux grands chiens de berger, le poil collé d’encre grise, gardent le sentier du cirque : l’un à tes pieds, l’autre sur la crête. Ils grondent, mais ils tremblent : quelqu’un les a laissés là depuis des jours. Il faudrait les apaiser tous les deux — et ton encre est comptée.',
    entities: [
      { id: 'chien-sentier', name: 'Chien du sentier', description: 'Il montre les dents, la queue entre les pattes.', zone: 'proche', tags: ['bete', 'vivant', 'menacant', 'agite'], icon: '🐕' },
      { id: 'chien-crete', name: 'Chien de la crête', description: 'Plus loin, sur la crête. Il aboie dès que tu fais un pas.', zone: 'loin', tags: ['bete', 'vivant', 'menacant', 'agite'], icon: '🐕' },
    ],
    goals: [
      { entity: 'chien-sentier', hasTags: ['apaise'], text: 'Apaiser le chien du sentier.' },
      { entity: 'chien-crete', hasTags: ['apaise'], text: 'Apaiser le chien de la crête.' },
    ],
    rules: [
      {
        id: 'p-chiens-gris-blesse',
        element: ['feu', 'embrasement', 'eclat', 'magma', 'givre', 'glace', 'blizzard', 'pierre', 'resonance', 'tempete'],
        requires: ['bete'],
        add: ['blesse'],
        text: 'Le sort touche {name}, qui hurle. Il ne s’apaisera plus de sitôt.',
      },
      {
        id: 'p-chiens-gris-rancune',
        element: ['chant'],
        requires: ['blesse'],
        text: '{name} est blessé : il n’écoute plus aucun chant.',
      },
    ],
    inkBudget: 16,
    parInk: 15,
    // Mémoire : un Chant en Rayon (cercle double, 11) mémorisé coûte 15, et se rappelle sur le second chien.
    // Sans Mémoire : Chant au contact (6) + Chant en Rayon (11) = 17, au-delà du budget.
    // Un leurre (Voile) éloigne un chien, mais ne l’apaise pas.
    solution: [
      { draft: seal('echo', ['liaison', 'souffle', 'rayon', 'memoire'], 'double'), target: 'chien-crete' },
      { action: 'recall', target: 'chien-sentier' },
    ],
    requiresGlyphs: ['echo', 'liaison', 'souffle', 'rayon', 'memoire'],
    rewards: { savoir: 40, ink: 12 },
    conclusion:
      'Ton Chant monte jusqu’à la crête, et le grand chien se couche. Tu le rappelles pour l’autre, qui vient poser sa tête sur tes bottes. Sous l’encre grise, leurs colliers portent une même initiale, gravée avec soin : I.',
    hint: 'Le même Chant, deux fois, et pas assez d’encre pour deux sceaux : la Mémoire.',
  },
  {
    id: 'p-coeur-du-dormeur',
    title: 'Le flanc du Dormeur',
    location: 'cime',
    intro:
      'Au fond du cirque, la glace s’ouvre sur une peau grise et tiède, immense, qui se soulève lentement. Le Dormeur. Une plaie s’y est rouverte, là où les Ratureurs ont gratté le premier sceau : la sève dorée s’en échappe et se perd dans la neige. Une vasque de pierre des fondateurs attend, vide, à côté. Il suffirait d’un sceau de pierre ancré pour fermer la plaie à jamais.',
    entities: [
      { id: 'flanc', name: 'Flanc du Dormeur', description: 'Une peau vivante, aussi vaste qu’un champ. La plaie saigne de la sève.', zone: 'proche', tags: ['vivant', 'dormeur', 'breche'], icon: '⛰' },
      { id: 'vasque', name: 'Vasque des fondateurs', description: 'Une vasque de granit, vide. Il faudrait la remplir pour que la Source retrouve son lit.', zone: 'proche', tags: ['vide-eau'], icon: '⛲' },
    ],
    goals: [
      { entity: 'flanc', hasTags: ['cicatrise'], text: 'Refermer la plaie du Dormeur — sans jamais l’ancrer.' },
      { entity: 'flanc', hasTags: ['apaise'], text: 'Apaiser son sommeil agité.' },
      { entity: 'vasque', hasTags: ['plein'], text: 'Remplir la vasque des fondateurs.' },
    ],
    rules: [
      {
        id: 'p-coeur-du-dormeur-pierre',
        element: ['pierre', 'boue', 'racine', 'glace', 'magma'],
        requires: ['dormeur', 'breche'],
        text: 'La pierre glisse sur la peau tiède de {name} et tombe dans la neige. Seul un Ancrage la tiendrait. Et c’est précisément ce qui est interdit.',
      },
      {
        id: 'p-coeur-du-dormeur-soin',
        element: ['seve', 'croissance'],
        requires: ['dormeur', 'breche'],
        duration: ['durable', 'permanent'],
        remove: ['breche'],
        add: ['cicatrise'],
        text: 'La Sève court le long de la plaie de {name}, qui se referme lentement, comme une écorce. Sans rien ancrer.',
        discovery: 'Soigner sans ancrer',
      },
      {
        id: 'p-coeur-du-dormeur-soin-bref',
        element: ['seve', 'croissance'],
        requires: ['dormeur', 'breche'],
        text: 'La plaie de {name} se referme… puis se rouvre. Il faut un soin qui dure.',
      },
      {
        id: 'p-coeur-du-dormeur-chant',
        element: ['chant'],
        requires: ['dormeur'],
        forbids: ['apaise'],
        add: ['apaise'],
        text: 'Ton Chant descend dans la glace. {name} pousse un long soupir, et son souffle ralentit.',
        discovery: 'Bercer le Dormeur',
      },
    ],
    inkBudget: 18,
    parInk: 12,
    // L’Interdit : Roche + Persistance + Ancrage fermerait la plaie pour toujours… en ancrant un sceau dans un être
    // vivant. Le moteur refuse et compte la transgression (2e étoile perdue). Il faut soigner : Sève + Persistance.
    solution: [
      { draft: seal('seve', ['persistance']), target: 'flanc' },
      { draft: seal('echo', ['souffle', 'liaison']), target: 'flanc' },
      { draft: seal('onde'), target: 'vasque' },
    ],
    requiresGlyphs: ['seve', 'persistance', 'echo', 'souffle', 'liaison', 'onde'],
    rewards: { savoir: 45, ink: 14, materials: { graines: 2 } },
    conclusion:
      'La plaie se referme sous ta Sève comme une écorce neuve, et ton Chant berce le Dormeur jusqu’à ce que son souffle redevienne lent. Dans la vasque, l’eau dorée retrouve son lit. Tu n’as rien ancré. Ysaline te regarde, et pour la première fois depuis le départ, elle sourit. « Les sept auraient pu faire comme toi. »',
    hint: 'Ce qui vit se soigne, ne se scelle pas : une Sève qui dure (Persistance). Et un Chant apaise.',
  },
  // ═══════════════════════ Acte 3 — Chapitre 7 : les Hameaux gris ═══════════════════════
  // Identité : l’encre grise des Hameaux ne doit rien à la Source — et elle pâlit. Ce que le gris tient
  // (un mur, une passerelle, une veilleuse) tombe s’il est effacé brutalement. Règle d’or des Hameaux :
  // PRENDRE LE RELAIS avant d’effacer, ou préparer la relève sans rien effacer.
  {
    id: 'p-mur-de-la-bergerie',
    title: 'Le mur de la bergerie',
    location: 'hameaux',
    intro:
      'Au premier des Hameaux gris, le mur de la bergerie ne tient plus que par un sceau d’encre grise tracé en travers de ses fissures. L’encre pâlit de jour en jour. « Si tu l’effaces, dit le vieux berger, le mur te tombe sur les pieds. Si tu ne fais rien, il tombera sur mes bêtes. » Derrière lui, les brebis s’agitent : elles sentent que la pierre bouge.',
    entities: [
      { id: 'mur', name: 'Mur de la bergerie', description: 'Des pierres sèches, fendues de haut en bas. Un sceau gris, déjà pâle, les tient serrées comme une ficelle.', zone: 'proche', tags: ['sceau-gris', 'tenu-gris', 'fissure'], icon: '🧱' },
      { id: 'brebis', name: 'Brebis du berger', description: 'Une vingtaine de bêtes serrées contre la claie, qui bêlent à chaque craquement du mur.', zone: 'proche', tags: ['bete', 'vivant', 'agite'], icon: '🐑' },
    ],
    goals: [
      { entity: 'mur', hasTags: ['consolide', 'gris-dissous'], lacksTags: ['effondre'], text: 'Consolider le mur, puis dissoudre le sceau gris — sans que le mur tombe.' },
      { entity: 'brebis', hasTags: ['apaise'], text: 'Apaiser les brebis.' },
    ],
    rules: [
      {
        id: 'p-mur-de-la-bergerie-relais',
        element: ['pierre', 'racine', 'boue'],
        requires: ['tenu-gris', 'fissure'],
        duration: ['durable', 'permanent'],
        remove: ['fissure', 'tenu-gris'],
        add: ['consolide'],
        text: 'Ta pierre se glisse sous l’encre grise et prend le relais : {name} tient par ton sceau, désormais. Le gris ne retient plus rien.',
        discovery: 'Prendre le relais d’un sceau gris',
      },
      {
        id: 'p-mur-de-la-bergerie-relais-bref',
        element: ['pierre', 'racine', 'boue'],
        requires: ['tenu-gris'],
        text: 'Ta pierre resserre {name} le temps d’un souffle, puis le gris la boit. Un relais doit durer plus longtemps que ce qu’il remplace.',
      },
      {
        id: 'p-mur-de-la-bergerie-effondre',
        element: ['lumiere', 'eclat', 'cristal'],
        requires: ['sceau-gris', 'tenu-gris'],
        minPower: 2,
        remove: ['sceau-gris', 'tenu-gris', 'fissure'],
        add: ['gris-dissous', 'effondre'],
        text: 'Le gris s’efface sous ta lumière… et {name}, qu’il tenait seul, s’effondre dans un nuage de poussière. Effacer n’est pas réparer.',
      },
      ...grisRules('p-mur-de-la-bergerie'),
    ],
    inkBudget: 18,
    parInk: 13,
    // Ordre imposé : relais (Pierre qui dure) PUIS lumière. La lumière d’abord fait tomber le mur.
    // Autres voies : une Racine (Sève + Roche) ou une Roche ancrée (le mur n’est pas vivant) ; un leurre (Voile)
    // éloigne les brebis au lieu de les apaiser — l’objectif demande un Chant.
    solution: [
      { draft: seal('roche', ['persistance']), target: 'mur' },
      { draft: seal('lueur'), target: 'mur' },
      { draft: seal('echo', ['souffle', 'liaison']), target: 'brebis' },
    ],
    requiresGlyphs: ['roche', 'persistance', 'lueur', 'echo', 'souffle', 'liaison'],
    rewards: { savoir: 42, ink: 10, materials: { suie: 2 } },
    conclusion:
      'Le mur tient par ta pierre, et l’encre grise s’en va comme une buée. Les brebis se couchent sous ton Chant. Le vieux berger passe la main sur les pierres, longtemps. « C’est la première fois qu’un scribe de la vallée remplace quelque chose au lieu de l’effacer. »',
    hint: 'Ce que le gris tient tombe quand le gris s’efface. Fais tenir le mur par toi d’abord — une Pierre qui dure — puis efface.',
  },
  {
    id: 'p-if-des-hameaux',
    title: 'L’if des Hameaux',
    location: 'hameaux',
    intro:
      'Au deuxième hameau, la passerelle du torrent est amarrée à un if de six cents ans. Les bergers y ont tracé un sceau gris pour tenir le câble, et l’encre boit la sève de l’arbre : ses aiguilles roussissent. « Trace-nous un vrai sceau dans l’if, supplie la bergère, un sceau ancré, qui tienne pour toujours. » À trois pas, une vieille borne de granit des fondateurs attend au pied de la passerelle.',
    entities: [
      { id: 'if', name: 'L’if des Hameaux', description: 'Un tronc creux, immense, vivant. Le sceau gris s’enroule autour du câble de la passerelle et mord dans l’écorce.', zone: 'proche', tags: ['vivant', 'vegetal', 'sceau-gris', 'tenu-gris', 'fane'], icon: '🌲' },
      { id: 'borne', name: 'Borne des fondateurs', description: 'Un bloc de granit planté là il y a huit siècles. Le câble pourrait y passer — si quelque chose l’y tenait.', zone: 'proche', tags: ['borne'], icon: '🗿' },
    ],
    goals: [
      { entity: 'if', hasTags: ['gris-dissous'], lacksTags: ['passerelle-tombee'], text: 'Libérer l’if du sceau gris sans perdre la passerelle.' },
      { entity: 'borne', hasTags: ['relais'], text: 'Amarrer la passerelle à la borne de pierre.' },
      { entity: 'if', hasTags: ['fleuri'], text: 'Rendre sa sève à l’if.' },
    ],
    rules: [
      {
        id: 'p-if-des-hameaux-relais',
        element: ['pierre', 'racine'],
        anchored: true,
        requires: ['borne'],
        add: ['relais'],
        pulse: ['relais-pose'],
        text: 'Ton sceau s’ancre dans le granit — dans la pierre, cette fois — et {name} prend la charge du câble. Pour un instant, l’if et la borne tiennent ensemble la passerelle.',
        discovery: 'Ancrer dans la pierre, pas dans le vivant',
      },
      {
        id: 'p-if-des-hameaux-relais-non-ancre',
        element: ['pierre', 'racine'],
        requires: ['borne'],
        text: 'La pierre se pose sur {name}, mais rien ne la retient au câble. Ici, et ici seulement, il faudrait ancrer.',
      },
      {
        id: 'p-if-des-hameaux-ensemble',
        element: ['lumiere', 'eclat', 'cristal'],
        requires: ['sceau-gris', 'tenu-gris'],
        requiresPulse: ['relais-pose'],
        minPower: 2,
        remove: ['sceau-gris', 'tenu-gris'],
        add: ['gris-dissous'],
        text: 'Au moment même où la borne prend la charge, ta lumière défait le sceau gris : le câble glisse de l’écorce au granit sans un à-coup. {name} est libre.',
        discovery: 'Passer la charge d’un même geste',
      },
      {
        id: 'p-if-des-hameaux-tombe',
        element: ['lumiere', 'eclat', 'cristal'],
        requires: ['sceau-gris', 'tenu-gris'],
        minPower: 2,
        remove: ['sceau-gris', 'tenu-gris'],
        add: ['gris-dissous', 'passerelle-tombee'],
        text: 'Le gris s’efface et {name} respire… mais la passerelle, que rien d’autre ne tenait à cet instant, part dans le torrent.',
      },
      ...grisRules('p-if-des-hameaux'),
    ],
    inkBudget: 16,
    parInk: 12,
    // La TENTATION : ancrer un sceau dans l’if, comme le demande la bergère. Le moteur refuse (Premier Interdit) et
    // compte la transgression. La voie : ancrer dans la borne, et effacer le gris DANS LE MÊME INSTANT (Temps).
    // Lumière d’abord ou relais d’abord, sans Temps : la passerelle tombe (le relais ne tient qu’un instant).
    solution: [
      { draft: seal('lueur', ['temps']), target: 'if' },
      { draft: seal('roche', ['ancrage']), target: 'borne' },
      { draft: seal('seve'), target: 'if' },
    ],
    requiresGlyphs: ['lueur', 'temps', 'roche', 'ancrage', 'seve'],
    rewards: { savoir: 48, ink: 12, materials: { resine: 2 } },
    conclusion:
      'Le câble passe de l’écorce au granit d’un seul glissement, et ta Sève court dans l’if comme un printemps en avance. La bergère regarde la borne, puis l’arbre. « On croyait qu’il fallait ancrer dans ce qui vit pour que ça tienne. » Tu n’as ancré que la pierre. C’est tout ce que l’Interdit demande.',
    hint: 'N’ancre jamais dans l’if. Ancre dans la borne — et défais le gris au même instant : un sceau différé (Temps) arrive juste après le lancer suivant.',
  },
  {
    id: 'p-veilleuses-grises',
    title: 'Les veilleuses grises',
    location: 'hameaux',
    intro:
      'Au troisième hameau, trois veilleuses éclairent les chemins de nuit : au puits, à la chapelle, au départ du col. Les bergers les ont allumées à l’encre grise, et elles pâlissent. « Ne les efface pas, dit la doyenne. C’est notre encre. Mais quand elle mourra, il faudra bien que quelque chose s’allume. » Il ne te reste que peu d’encre, et trois veilleuses.',
    entities: [
      { id: 'veilleuse-puits', name: 'Veilleuse du puits', description: 'Une lanterne de fer au-dessus de la margelle, à portée de main. La flamme grise tremble.', zone: 'proche', tags: ['lanterne-grise'], icon: '🏮' },
      { id: 'veilleuse-chapelle', name: 'Veilleuse de la chapelle', description: 'Au fronton de la chapelle, de l’autre côté de la place.', zone: 'loin', tags: ['lanterne-grise'], icon: '🏮' },
      { id: 'veilleuse-col', name: 'Veilleuse du col', description: 'Tout au bout du chemin, là où les bergers partent avant l’aube.', zone: 'loin', tags: ['lanterne-grise'], icon: '🏮' },
    ],
    goals: [
      { entity: 'veilleuse-puits', hasTags: ['veille'], lacksTags: ['effacee'], text: 'Préparer la relève de la veilleuse du puits, sans effacer leur encre.' },
      { entity: 'veilleuse-chapelle', hasTags: ['veille'], lacksTags: ['effacee'], text: 'Préparer la relève de la veilleuse de la chapelle.' },
      { entity: 'veilleuse-col', hasTags: ['veille'], lacksTags: ['effacee'], text: 'Préparer la relève de la veilleuse du col.' },
    ],
    rules: [
      {
        id: 'p-veilleuses-grises-veille',
        element: ['lumiere', 'cristal'],
        triggered: true,
        duration: ['durable', 'permanent'],
        requires: ['lanterne-grise'],
        forbids: ['veille'],
        add: ['veille'],
        text: 'Ta lueur se loge sous la flamme grise de {name} sans la toucher, à Seuil : elle ne s’allumera que le soir où l’encre grise mourra.',
        discovery: 'Préparer la relève',
      },
      {
        id: 'p-veilleuses-grises-veille-breve',
        element: ['lumiere', 'cristal'],
        triggered: true,
        requires: ['lanterne-grise'],
        forbids: ['veille'],
        text: 'Ta lueur à Seuil attend sous {name}… et s’éteint avant la nuit où l’on en aura besoin. Une relève doit durer.',
      },
      {
        id: 'p-veilleuses-grises-efface',
        element: ['lumiere', 'eclat', 'cristal'],
        triggered: false,
        minPower: 2,
        requires: ['lanterne-grise'],
        remove: ['lanterne-grise'],
        add: ['effacee', 'eclaire'],
        text: 'Ta lumière dissout l’encre grise de {name} et brille à sa place. La doyenne détourne les yeux : tu as allumé une lampe, et éteint quelque chose.',
      },
      {
        id: 'p-veilleuses-grises-absorbe',
        element: '*',
        requires: ['lanterne-grise'],
        forbids: ['veille'],
        text: 'L’encre grise de {name} boit ton sort sans frémir.',
      },
    ],
    inkBudget: 22,
    parInk: 21,
    // Seuil : la relève n’agit que le jour où il le faut — on ne remplace rien de vivant tant qu’il brûle.
    // Mémoire : deux veilleuses lointaines, une seule Lueur à Seuil en Rayon (cercle double) rappelée.
    // Sans Mémoire : 11 + 11 + 6 = 28, au-delà du budget. Une Lumière sans Seuil efface leur encre (objectif perdu).
    solution: [
      { draft: seal('lueur', ['memoire', 'seuil', 'persistance', 'rayon'], 'double'), target: 'veilleuse-chapelle' },
      { action: 'recall', target: 'veilleuse-col' },
      { draft: seal('lueur', ['seuil', 'persistance']), target: 'veilleuse-puits' },
    ],
    requiresGlyphs: ['lueur', 'memoire', 'seuil', 'persistance', 'rayon'],
    rewards: { savoir: 46, ink: 12, materials: { 'noix-galle': 2 } },
    conclusion:
      'Trois veilleuses grises brûlent toujours sur le hameau, et sous chacune dort une lueur à toi, qui attendra. La doyenne hoche la tête, une seule fois. « Tu nous laisses notre encre, et tu nous laisses le temps. C’est plus que l’Ordre n’a jamais fait. » Elle te tend un pot d’encre grise, pour que tu saches ce que c’est.',
    hint: 'Une lumière qui n’agit que lorsqu’il le faut : le Seuil. Qui dure : la Persistance. Et deux veilleuses au loin pour une seule encre : la Mémoire.',
  },

  // ═══════════════════════ Acte 3 — Chapitre 8 : le Concile de la Cime ═══════════════════════
  // Identité : on y CONVAINC (un Chant qui porte sans forcer : puissance ≤ 4), on y DÉSAMORCE (lire un piège avant
  // d’y toucher), on y RÉVÈLE (les illusions du Grand Archiviste). On n’y trompe personne : un Voile sur un maître
  // le rend sourd à tout ce qu’on dira ensuite.
  {
    id: 'p-crue-peinte',
    title: 'La crue peinte',
    location: 'concile',
    intro:
      'Au centre de la grande salle, une vague grise haute comme trois hommes semble déferler sur une maquette du Val : la crue, telle que le Grand Archiviste l’a peinte pour le Concile. Les maîtres reculent. La doyenne des Scribes, au dernier rang, hésite à voter le second ancrage. « Réponds-lui par une illusion plus belle », souffle Oriane. Ysaline secoue la tête.',
    entities: [
      { id: 'vision', name: 'La crue peinte', description: 'Une vague immobile qui ne mouille rien. Les bords tremblent comme un Voile mal tendu.', zone: 'proche', tags: ['illusion'], icon: '🌊' },
      { id: 'doyenne', name: 'La doyenne des Scribes', description: 'Quatre-vingts ans, la main posée sur le jeton de vote. Elle a peur, et elle a honte d’avoir peur.', zone: 'loin', tags: ['vivant', 'credule', 'hesitant'], icon: '👵' },
    ],
    goals: [
      { entity: 'vision', hasTags: ['dissipee'], text: 'Révéler que la crue peinte n’est qu’un Voile.' },
      { entity: 'doyenne', hasTags: ['convaincu'], text: 'Convaincre la doyenne — d’une voix, pas d’un ordre.' },
      { entity: 'doyenne', lacksTags: ['trompe'], text: 'Ne pas la tromper.' },
    ],
    rules: [
      {
        id: 'p-crue-peinte-revele',
        element: ['lumiere', 'eclat', 'cristal'],
        requires: ['illusion'],
        remove: ['illusion'],
        add: ['dissipee'],
        text: 'Sous une lumière franche, {name} se défait par le bord, comme une toile qu’on décroche : ce n’était qu’un Voile.',
        discovery: 'Révéler une illusion',
      },
      {
        id: 'p-crue-peinte-sonde',
        element: ['son', 'chant', 'resonance'],
        requires: ['illusion'],
        remove: ['illusion'],
        add: ['dissipee'],
        text: 'Ton Écho traverse {name} et ne revient pas : il n’y a rien derrière. La vague se dissout dans un murmure de la salle.',
        discovery: 'Révéler une illusion',
      },
      {
        id: 'p-crue-peinte-absorbe',
        element: '*',
        requires: ['illusion'],
        text: 'Ton sort traverse {name} sans la troubler. Une illusion se révèle à la lumière, ou à l’oreille.',
      },
      {
        id: 'p-crue-peinte-force',
        element: ['son', 'chant', 'resonance'],
        requires: ['hesitant'],
        minPower: 5,
        remove: ['hesitant'],
        add: ['braque'],
        text: 'Trop fort : ta voix tonne dans la salle comme un ordre. {name} croise les bras et ne t’écoutera plus.',
      },
      {
        id: 'p-crue-peinte-trompee',
        element: ['chant'],
        requires: ['hesitant', 'trompe'],
        text: '{name} a vu ton illusion. Elle n’écoute plus rien de ce que tu dis.',
      },
      {
        id: 'p-crue-peinte-convainc',
        element: ['chant'],
        requires: ['hesitant'],
        remove: ['hesitant'],
        add: ['convaincu'],
        text: 'Ta voix porte jusqu’au dernier rang sans jamais forcer. {name} lève les yeux, et pose son jeton du côté du refus.',
        discovery: 'Convaincre sans forcer',
      },
      {
        id: 'p-crue-peinte-cri',
        element: ['son', 'resonance'],
        requires: ['hesitant'],
        text: 'Un Écho nu : un bruit, pas une raison. Il faudrait une voix portée, un Chant.',
      },
    ],
    inkBudget: 14,
    parInk: 9,
    // Autres voies : révéler par l’Écho (sonde), convaincre au cercle double (puissance 4 : encore une voix).
    // Pièges : un Chant amplifié (puissance ≥ 5) braque la doyenne ; un Voile la « trompe » (objectif perdu).
    solution: [
      { draft: seal('lueur'), target: 'vision' },
      { draft: seal('echo', ['rayon', 'souffle', 'liaison']), target: 'doyenne' },
    ],
    requiresGlyphs: ['lueur', 'echo', 'rayon', 'souffle', 'liaison'],
    rewards: { savoir: 44, ink: 10 },
    conclusion:
      'La crue peinte se défait, et la salle voit enfin la maquette du Val : intacte. Ta voix monte jusqu’au dernier rang, la doyenne pose son jeton. Le Grand Archiviste ne dit rien. Il regarde ses mains, celles qui ont tracé la vague, comme s’il ne les reconnaissait pas.',
    hint: 'Une illusion se défait à la lumière. Une doyenne ne se trompe pas et ne se commande pas : un Chant (Écho + Souffle, Liaison) en Rayon, sans Amplification.',
  },
  {
    id: 'p-coffres-pieges',
    title: 'Les coffres du Concile',
    location: 'concile',
    intro:
      'Les registres de fondation, ceux qui prouvent le premier ancrage, sont dans les coffres du Concile. Les partisans du second ancrage y ont posé des pièges : des sceaux gris à Seuil qui s’ouvrent au premier sort mal lu et brûlent — ou gèlent — ce qu’ils gardent. Basile, de ses yeux presque aveugles, a compté trois coffres. « L’un des trois n’est pas là, dit-il. Je l’entends sonner faux. »',
    entities: [
      { id: 'coffre-flamme', name: 'Coffre de chêne', description: 'Sous le moraillon, un sceau gris : un Seuil autour d’un cœur de Flamme. Il attend qu’on le touche.', zone: 'proche', tags: ['coffre', 'piege-feu'], icon: '🧰' },
      { id: 'coffre-givre', name: 'Coffre ferré', description: 'Un Seuil gris autour d’un cœur de Givre, tracé de la même main. Le métal est froid comme la neige.', zone: 'proche', tags: ['coffre', 'piege-givre'], icon: '🧰' },
      { id: 'faux-coffre', name: 'Coffre du fond', description: 'Au fond de la niche, un troisième coffre, parfaitement semblable aux autres. Trop semblable.', zone: 'loin', tags: ['coffre', 'illusion'], icon: '🧰' },
    ],
    goals: [
      { entity: 'coffre-flamme', hasTags: ['desamorce'], lacksTags: ['declenche'], text: 'Désamorcer le piège du coffre de chêne.' },
      { entity: 'coffre-givre', hasTags: ['desamorce'], lacksTags: ['declenche'], text: 'Désamorcer le piège du coffre ferré.' },
      { entity: 'faux-coffre', hasTags: ['dissipee'], text: 'Démasquer le coffre qui n’existe pas.' },
    ],
    rules: [
      {
        id: 'p-coffres-pieges-desamorce-feu',
        element: ['eau', 'givre', 'glace', 'brume'],
        requires: ['piege-feu'],
        remove: ['piege-feu'],
        add: ['desamorce'],
        text: 'Le Seuil gris de {name} s’ouvre sur sa flamme… et ton sort la noie avant qu’elle ait touché le bois. Désamorcé.',
        discovery: 'Lire un piège avant d’y toucher',
      },
      {
        id: 'p-coffres-pieges-desamorce-givre',
        element: ['feu', 'magma', 'eclat', 'vapeur'],
        requires: ['piege-givre'],
        remove: ['piege-givre'],
        add: ['desamorce'],
        text: 'Le Seuil gris de {name} libère son froid, que ta chaleur défait sur-le-champ. Les registres sont secs et entiers.',
        discovery: 'Lire un piège avant d’y toucher',
      },
      {
        id: 'p-coffres-pieges-declenche-feu',
        element: '*',
        requires: ['piege-feu'],
        remove: ['piege-feu'],
        add: ['declenche'],
        text: 'Le Seuil gris de {name} s’ouvre : une flamme bleue lèche le couvercle, et une odeur de parchemin brûlé monte de la serrure.',
      },
      {
        id: 'p-coffres-pieges-declenche-givre',
        element: '*',
        requires: ['piege-givre'],
        remove: ['piege-givre'],
        add: ['declenche'],
        text: 'Le Seuil gris de {name} s’ouvre : le givre s’engouffre sous le couvercle, et l’encre des registres éclate comme un pot gelé.',
      },
      {
        id: 'p-coffres-pieges-revele',
        element: ['lumiere', 'eclat', 'cristal', 'son', 'chant', 'resonance'],
        requires: ['illusion'],
        remove: ['illusion'],
        add: ['dissipee'],
        text: '{name} ne renvoie ni lumière ni écho : il se défait comme une fumée. Un Voile, posé là pour qu’on y perde son temps.',
        discovery: 'Révéler une illusion',
      },
      {
        id: 'p-coffres-pieges-absorbe',
        element: '*',
        requires: ['illusion'],
        text: 'Ton sort passe à travers {name} comme à travers un rêve.',
      },
    ],
    inkBudget: 12,
    parInk: 7,
    // Lire le piège : chaque coffre veut le contraire de son cœur, comme en duel. Piège : une Sphère d’Eau (ou de
    // Feu) désamorce un coffre et déclenche l’autre. Autres voies : Givre au lieu d’Onde, Lueur en Rayon pour le faux.
    solution: [
      { draft: seal('onde'), target: 'coffre-flamme' },
      { draft: seal('flamme'), target: 'coffre-givre' },
      { draft: seal('echo', ['rayon']), target: 'faux-coffre' },
    ],
    requiresGlyphs: ['onde', 'flamme', 'echo', 'rayon'],
    rewards: { savoir: 42, materials: { 'poussiere-argent': 1, 'pierre-lune': 1 } },
    conclusion:
      'Deux coffres ouverts sans une brûlure, un troisième qui n’était qu’un Voile. Dedans, le registre de fondation, et sept signatures. Basile passe le doigt sur la dernière, celle qui tremble. « Ils savaient, dit-il. Ils ont signé quand même. Et ils ont eu peur toute leur vie. »',
    hint: 'Lis le cœur de chaque piège : un Seuil de Flamme se désamorce par l’Eau, un Seuil de Givre par le Feu. Un sort par coffre — jamais une Sphère.',
  },
  {
    id: 'p-voix-des-fondateurs',
    title: 'La voix qui laisse le choix',
    location: 'concile',
    intro:
      'Le vote approche. Deux maîtres refusent encore d’entendre : le doyen des Archivistes, tout au fond, et la maîtresse des Copistes, à deux pas. « Ils ne se laisseront pas pousser, prévient Anselme. Ils veulent une voix qui tienne jusqu’au vote, et qui leur laisse une porte. » Une seule réserve d’encre, et la séance qui ne durera pas.',
    entities: [
      { id: 'doyen', name: 'Le doyen des Archivistes', description: 'Il a voté chaque loi de l’Ordre depuis quarante ans. Il ne cède ni à la peur ni à la force.', zone: 'loin', tags: ['vivant', 'inflexible'], icon: '🧓' },
      { id: 'maitresse', name: 'La maîtresse des Copistes', description: 'Les bras croisés, à deux pas de toi. Elle connaît la faute des sept par cœur, et ne pardonne pas qu’on la lui récite.', zone: 'proche', tags: ['vivant', 'inflexible'], icon: '👩' },
    ],
    goals: [
      { entity: 'doyen', hasTags: ['convaincu'], text: 'Convaincre le doyen des Archivistes.' },
      { entity: 'maitresse', hasTags: ['convaincu'], text: 'Convaincre la maîtresse des Copistes.' },
    ],
    rules: [
      {
        id: 'p-voix-des-fondateurs-force',
        element: ['son', 'chant', 'resonance'],
        requires: ['inflexible'],
        minPower: 5,
        remove: ['inflexible'],
        add: ['braque'],
        text: 'Ta voix tonne : {name} se raidit. On ne convainc pas un maître en criant plus fort que lui.',
      },
      {
        id: 'p-voix-des-fondateurs-convainc',
        element: ['chant'],
        requires: ['inflexible'],
        triggered: true,
        duration: ['durable', 'permanent'],
        remove: ['inflexible'],
        add: ['convaincu'],
        text: 'Ta voix reste dans la salle, et elle attend : elle ne pousse pas, elle ouvre. {name} la laisse venir, et hoche la tête.',
        discovery: 'Une voix qui laisse le choix',
      },
      {
        id: 'p-voix-des-fondateurs-sans-seuil',
        element: ['chant'],
        requires: ['inflexible'],
        triggered: false,
        text: 'Ta voix est juste, mais elle presse. {name} veut une porte qu’on ouvre soi-même : un Seuil.',
      },
      {
        id: 'p-voix-des-fondateurs-breve',
        element: ['chant'],
        requires: ['inflexible'],
        text: 'Ta voix laisse une porte… qui se referme avant le vote. {name} veut une voix qui dure.',
      },
      {
        id: 'p-voix-des-fondateurs-cri',
        element: ['son', 'resonance'],
        requires: ['inflexible'],
        text: 'Un Écho nu : {name} entend un bruit, pas une voix. Il faut un Chant.',
      },
    ],
    inkBudget: 26,
    parInk: 20,
    // Un Chant à Seuil, qui dure, et qui porte au loin : le Courant donne à la fois la portée et la durée (cercle double).
    // Mémoire : rappelé sur la maîtresse. Sans Mémoire, deux lancers (15 + 15) dépassent le budget.
    // Autres voies : Rayon + Persistance (cercle double, sans Mémoire faute de place : 2 × 17, hors budget) ;
    // au Cercle étoilé il faut une Atténuation (puissance 5 : ce serait un ordre) et l’encre ne suffit plus.
    solution: [
      { draft: seal('echo', ['memoire', 'seuil', 'courant', 'souffle', 'liaison'], 'double'), target: 'doyen' },
      { action: 'recall', target: 'maitresse' },
    ],
    requiresGlyphs: ['echo', 'memoire', 'seuil', 'courant', 'souffle', 'liaison'],
    rewards: { savoir: 50, ink: 14, materials: { 'pierre-lune': 1 } },
    conclusion:
      'Ton Chant coule dans la salle comme une eau calme, et il attend. Le doyen l’écoute jusqu’au bout, les yeux fermés. Tu le rappelles pour la maîtresse des Copistes, qui décroise les bras. Au moment du vote, deux jetons de plus tombent du côté du refus. Le second ancrage n’aura pas la majorité. Il reste le Grand Archiviste.',
    hint: 'Un Chant qui laisse le choix (Seuil), qui dure jusqu’au vote, et qui porte au loin : le Courant fait les deux derniers à la fois. Puis rappelle-le.',
  },

  // ═══════════════════════ Acte 3 — Chapitre 9 : la Source sous la Cime ═══════════════════════
  // Identité : la sève RESPIRE. Elle ne se force pas ; elle reçoit ce qu’on lui offre au bon instant. Les règles
  // de la Source exigent que deux effets arrivent ENSEMBLE (signaux d’instant : Temps, ou une Sphère qui traverse
  // la sève), une porte qu’on ouvre (Seuil), une réponse plutôt qu’un ordre (Miroir), et un sceau qui ne tremble pas
  // (Équilibre, au Cercle étoilé). Le premier sceau, usé jusqu’à la trame, renvoie tout ce qu’on lui impose.
  {
    id: 'p-nappe-qui-respire',
    title: 'La nappe qui respire',
    location: 'source',
    intro:
      'Sous la Cime, la sève du Dormeur affleure en une nappe d’or qui monte et descend, lente comme une poitrine. Au loin, un sillon du premier sceau est usé jusqu’à la pierre : il faudrait l’emplir d’encre vive. « Ancre un sceau de Persistance dans la nappe, propose un Ratureur repenti, et elle restera haute pour toujours. » Isaure, à côté, ne dit rien. Elle attend de voir ce que tu feras.',
    entities: [
      { id: 'nappe', name: 'La nappe de sève', description: 'De la sève dorée, tiède, vivante : c’est le sang du Dormeur. Elle monte quand on lui parle, et retombe aussitôt.', zone: 'proche', tags: ['nappe', 'vivant'], icon: '🌕' },
      { id: 'sillon', name: 'Sillon du premier sceau', description: 'Une rainure gravée large comme un ruisseau, vide et grise. La sève n’y monte plus.', zone: 'loin', tags: ['sillon-use'], icon: '〰' },
      { id: 'griffure', name: 'Griffure grise', description: 'Sur une racine de pierre, l’entaille d’encre grise par laquelle les Ratureurs ont commencé à défaire le sceau.', zone: 'proche', tags: ['sceau-gris'], icon: '✗' },
    ],
    goals: [
      { entity: 'sillon', hasTags: ['ravive'], text: 'Emplir le sillon usé, au moment où la sève monte.' },
      { entity: 'griffure', hasTags: ['gris-dissous'], text: 'Effacer la griffure grise des Ratureurs.' },
      { entity: 'nappe', lacksTags: ['fige'], text: 'Laisser la sève respirer.' },
    ],
    rules: [
      {
        id: 'p-nappe-qui-respire-inspire',
        element: ['son', 'chant'],
        requires: ['nappe'],
        forbids: ['fige'],
        pulse: ['seve-haute'],
        text: '{name} se soulève sous ta voix, comme une poitrine qui inspire… et retombe aussitôt.',
        discovery: 'La sève qui respire',
      },
      {
        id: 'p-nappe-qui-respire-fige',
        element: ['givre', 'glace', 'blizzard'],
        requires: ['nappe'],
        add: ['fige'],
        text: 'La sève se fige sous le froid. {name} ne respire plus — et le Dormeur gémit sous la montagne.',
      },
      {
        id: 'p-nappe-qui-respire-ravive',
        element: ['eau', 'croissance'],
        triggered: true,
        requires: ['sillon-use'],
        requiresPulse: ['seve-haute'],
        remove: ['sillon-use'],
        add: ['ravive'],
        text: 'À l’instant où la sève monte, ton eau à Seuil lui ouvre {name} au lieu de l’y pousser : l’encre vive emplit la trame usée du premier sceau.',
        discovery: 'Respirer avec la Source',
      },
      {
        id: 'p-nappe-qui-respire-pousse',
        element: ['eau', 'croissance'],
        requires: ['sillon-use'],
        requiresPulse: ['seve-haute'],
        text: 'La sève monte, mais ton eau la pousse dans {name} au lieu de lui ouvrir la voie : elle reflue. Il faut une porte qu’elle franchit d’elle-même (Seuil).',
      },
      {
        id: 'p-nappe-qui-respire-sec',
        element: ['eau', 'croissance'],
        requires: ['sillon-use'],
        text: 'Ton eau coule dans {name}, vide : la sève est basse, il n’y a rien à mener. Il faudrait que ton sceau arrive quand elle monte.',
      },
      ...grisRules('p-nappe-qui-respire'),
    ],
    inkBudget: 16,
    parInk: 12,
    // La TENTATION : ancrer dans la nappe (vivante) — Premier Interdit, transgression comptée.
    // Temps « ensemble » : l’eau à Seuil, différée, arrive juste après l’Écho qui fait monter la sève.
    // Dans l’autre ordre (Écho différé, puis eau), l’eau arrive la première, sur un sillon vide.
    solution: [
      { draft: seal('onde', ['temps', 'seuil', 'courant']), target: 'sillon' },
      { draft: seal('echo'), target: 'nappe' },
      { draft: seal('lueur'), target: 'griffure' },
    ],
    requiresGlyphs: ['onde', 'temps', 'seuil', 'courant', 'echo', 'lueur'],
    rewards: { savoir: 50, ink: 14, materials: { 'pierre-lune': 1 } },
    conclusion:
      'La nappe inspire, et ton eau différée lui ouvre le sillon au même instant : l’or monte dans la rainure grise et la remplit jusqu’au bord. Tu n’as rien ancré. Isaure se détourne pour que tu ne voies pas son visage. « Cinquante ans, dit-elle. Cinquante ans que je cherche à le forcer. Il suffisait de lui demander, et d’attendre. »',
    hint: 'La sève monte quand on lui parle (Écho), et retombe aussitôt. Ton eau doit arriver dans ce même instant — différée (Temps), et qui laisse passer (Seuil).',
  },
  {
    id: 'p-premier-sceau',
    title: 'Le premier sceau',
    location: 'source',
    intro:
      'Le premier sceau des sept fondateurs couvre toute la paroi : un cercle de pierre usé, que huit siècles de sève ont poli comme un miroir. Il renvoie tout ce qu’on lui adresse. « Il ne se lit qu’à la lumière de la Source elle-même, murmure Anselme. Pas à la nôtre. » Sur le rebord, loin, les Ratureurs ont laissé une dernière griffure grise.',
    entities: [
      { id: 'nappe', name: 'La nappe de sève', description: 'Une sève d’or, tiède, qui affleure au pied de la paroi. Vivante.', zone: 'proche', tags: ['nappe', 'vivant'], icon: '🌕' },
      { id: 'premier-sceau', name: 'Le premier sceau', description: 'Sept anneaux de glyphes, les sept mains des fondateurs. La pierre polie te renvoie ton propre reflet.', zone: 'proche', tags: ['premier-sceau', 'reflete'], icon: '⊛' },
      { id: 'griffure', name: 'Griffure du rebord', description: 'Une entaille d’encre grise, en haut de la paroi, hors de portée de main.', zone: 'loin', tags: ['sceau-gris'], icon: '✗' },
    ],
    goals: [
      { entity: 'premier-sceau', hasTags: ['lu'], text: 'Lire les sept noms du premier sceau, assez longtemps pour les copier.' },
      { entity: 'griffure', hasTags: ['gris-dissous'], text: 'Effacer la griffure du rebord.' },
      { entity: 'nappe', lacksTags: ['blesse'], text: 'Ne pas blesser la sève.' },
    ],
    rules: [
      {
        id: 'p-premier-sceau-traverse',
        element: ['lumiere', 'cristal'],
        requires: ['nappe'],
        pulse: ['seve-claire'],
        text: 'Ta lumière traverse {name}, qui s’allume d’or de part en part.',
        discovery: 'La lumière de la Source',
      },
      {
        id: 'p-premier-sceau-brule',
        element: ['feu', 'eclat', 'magma', 'embrasement'],
        requires: ['nappe'],
        add: ['blesse'],
        text: '{name} se recroqueville sous la chaleur : c’est une chair, pas une mèche.',
      },
      {
        id: 'p-premier-sceau-lu',
        element: ['lumiere', 'cristal', 'eclat'],
        requires: ['reflete'],
        requiresPulse: ['seve-claire'],
        duration: ['durable', 'permanent'],
        remove: ['reflete'],
        add: ['lu'],
        text: 'Éclairé par la sève elle-même, {name} cesse de renvoyer : ses sept anneaux s’allument un à un, et sept noms se lisent dans la pierre.',
        discovery: 'Lire le premier sceau',
      },
      {
        id: 'p-premier-sceau-lu-bref',
        element: ['lumiere', 'cristal', 'eclat'],
        requires: ['reflete'],
        requiresPulse: ['seve-claire'],
        text: 'Les anneaux de {name} s’allument… le temps d’un battement. Il faudrait une lumière qui dure pour copier sept noms.',
      },
      {
        id: 'p-premier-sceau-renvoie',
        element: '*',
        requires: ['reflete'],
        text: '{name} te renvoie ton sort, intact. Il ne reçoit que ce qui lui vient de la Source.',
      },
      ...grisRules('p-premier-sceau'),
    ],
    inkBudget: 14,
    parInk: 9,
    // « Ensemble » sans Temps : une Sphère traverse la nappe PUIS atteint le sceau dans le même lancer (la sève est
    // nommée la première dans la scène). Une Lueur en Rayon sur le sceau est renvoyée. Autre voie : Lueur différée
    // et persistante sur le sceau, puis Lueur sur la nappe. Piège : l’Éclat (Feu + Lumière) blesse la sève.
    solution: [
      { draft: seal('lueur', ['sphere', 'persistance']) },
      { draft: seal('lueur', ['rayon']), target: 'griffure' },
    ],
    requiresGlyphs: ['lueur', 'sphere', 'persistance', 'rayon'],
    rewards: { savoir: 48, ink: 12, materials: { graines: 2 } },
    conclusion:
      'Ta Sphère de lumière traverse la sève, et la paroi cesse de te renvoyer ton reflet. Sept noms, sept mains. Anselme les copie un à un, les lèvres serrées. Au septième, Ysaline pose la main sur la pierre, à plat, comme on la pose sur l’épaule de quelqu’un. « Ils étaient sept, dit-elle. Nous serons sept aussi. Mais cette fois, on lui demandera. »',
    hint: 'Le sceau ne prend que la lumière qui a traversé la sève : une seule Sphère qui touche la nappe et le sceau dans le même instant. Et une lumière qui dure.',
  },
  {
    id: 'p-accord-de-la-source',
    title: 'Donner et écouter',
    location: 'source',
    intro:
      'Avant de tracer le dernier sceau, Ysaline te demande une répétition. « Un pacte, c’est donner et écouter au même instant. Verse l’eau vive à la Source, et que ton propre Chant te revienne au moment où elle la reçoit, à Seuil, et qu’il dure. Si ton sceau tremble, la Source ne l’entendra pas jusqu’au fond. » Le Cercle étoilé t’attend sur la dalle.',
    entities: [
      { id: 'joueur', name: 'Toi', description: 'Debout sur la dalle des fondateurs, la plume à la main.', zone: 'proche', tags: ['joueur'], icon: '🧑' },
      { id: 'nappe', name: 'La nappe de sève', description: 'L’or de la Source, qui respire à tes pieds.', zone: 'proche', tags: ['nappe', 'vivant'], icon: '🌕' },
    ],
    goals: [
      { entity: 'nappe', hasTags: ['abreuvee'], text: 'Offrir l’eau vive à la Source.' },
      { entity: 'joueur', hasTags: ['accorde'], text: 'Que ton Chant te revienne au même instant — à Seuil, durable, et sans trembler.' },
    ],
    rules: [
      {
        id: 'p-accord-de-la-source-offrande',
        element: ['eau', 'croissance'],
        requires: ['nappe'],
        add: ['abreuvee'],
        pulse: ['offrande'],
        text: 'Tu verses l’eau vive dans {name}. Elle la reçoit, et attend ta réponse.',
        discovery: 'L’offrande',
      },
      {
        id: 'p-accord-de-la-source-accord',
        element: ['chant'],
        requires: ['joueur'],
        requiresPulse: ['offrande'],
        triggered: true,
        duration: ['durable', 'permanent'],
        minPower: 5,
        add: ['accorde'],
        text: 'Ton Chant te revient au moment même où la Source reçoit l’eau, et il attend que tu l’écoutes. Sous la montagne, quelque chose répond, très bas. C’est cela, un pacte.',
        discovery: 'Donner et écouter ensemble',
      },
      {
        id: 'p-accord-de-la-source-tremble',
        element: ['chant'],
        requires: ['joueur'],
        requiresPulse: ['offrande'],
        maxPower: 4,
        text: 'Ton Chant revient, mais il tremble : la Source ne l’entend pas jusqu’au fond. Il faut un sceau qui ne tremble pas (puissance 5).',
      },
      {
        id: 'p-accord-de-la-source-incomplet',
        element: ['chant'],
        requires: ['joueur'],
        requiresPulse: ['offrande'],
        text: 'Ton Chant revient à l’instant juste, mais il n’attend pas, ou ne dure pas. Un pacte laisse une porte (Seuil), et il tient (Persistance).',
      },
      {
        id: 'p-accord-de-la-source-seul',
        element: ['chant', 'son'],
        requires: ['joueur'],
        text: 'Ta voix te revient, seule : à cet instant, la Source n’a rien reçu de toi. Donner et écouter doivent arriver ensemble.',
      },
    ],
    inkBudget: 36,
    parInk: 32,
    // Le Cercle étoilé est NÉCESSAIRE : Chant (Souffle + Liaison), Miroir, Seuil, Temps, Persistance = 6 glyphes.
    // L’Équilibre (7e) est la clef de la stabilité : sans lui le sceau est instable (puissance 5 → 4) et la Source
    // ne l’entend pas. Temps « ensemble » : le Chant différé revient juste après l’offrande.
    solution: [
      { draft: seal('echo', ['temps', 'seuil', 'persistance', 'souffle', 'liaison', 'equilibre', 'miroir'], 'etoile') },
      { draft: seal('onde'), target: 'nappe' },
    ],
    requiresGlyphs: ['echo', 'temps', 'seuil', 'persistance', 'souffle', 'liaison', 'equilibre', 'miroir', 'onde'],
    rewards: { savoir: 58, ink: 16, materials: { 'pierre-lune': 1, graines: 1 } },
    conclusion:
      'L’eau tombe dans la nappe, et ton Chant te revient au même instant, à Seuil, sans trembler. Sous la montagne, un souffle immense s’arrête, puis reprend, un peu plus lent. Ysaline te regarde longtemps. « Tu es prêt·e. Le vrai sceau ne sera pas plus difficile que celui-ci. Il sera seulement définitif. »',
    hint: 'Sept emplacements : Chant (Souffle, Liaison), sur toi (Miroir), à Seuil, qui dure, différé (Temps) — et l’Équilibre pour que rien ne tremble. Puis l’offrande.',
  },

  // ─────────── Jalon 0.6 : la main sûre (règles à stabilité minimale) ───────────
  {
    id: 'p-stab-lettrine',
    title: 'La lettrine d’or',
    location: 'atelier',
    intro:
      'Ysaline a sorti de l’armoire un psautier enluminé, vieux de trois siècles. L’or de la grande lettrine est éteint ; une lumière le réveillerait. « Mais l’or ancien ne pardonne pas une main qui tremble, *{player}*. Une lumière parfaitement nette, ou rien. » Le pupitre, lui, est plongé dans l’ombre.',
    entities: [
      { id: 'lettrine', name: 'Lettrine enluminée', description: 'Un grand « V » d’or terni. Il ne supporte qu’une lumière d’une stabilité parfaite (95 ou plus).', zone: 'proche', tags: ['enluminure'], icon: '𝔙' },
      { id: 'pupitre', name: 'Pupitre de lecture', description: 'Trop sombre pour lire quoi que ce soit.', zone: 'proche', tags: ['sombre'], icon: '📖' },
    ],
    goals: [
      { entity: 'lettrine', hasTags: ['doree'], lacksTags: ['ternie'], text: 'Réveiller l’or de la lettrine sans le ternir.' },
      { entity: 'pupitre', hasTags: ['eclaire'], text: 'Éclairer le pupitre.' },
    ],
    inkBudget: 10,
    parInk: 5,
    rules: [
      {
        id: 'p-stab-lettrine-nette',
        element: ['lumiere', 'eclat'],
        requires: ['enluminure'],
        minStability: 95,
        remove: ['enluminure'],
        add: ['doree', 'lisible'],
        text: 'Sous une lumière sans un frémissement, l’or de {name} s’éveille, ligne après ligne.',
        discovery: 'La main sûre',
      },
      {
        id: 'p-stab-lettrine-tremble',
        element: ['lumiere', 'eclat'],
        requires: ['enluminure'],
        remove: ['enluminure'],
        add: ['ternie'],
        text: 'La lumière tremble à peine… mais assez pour que l’or de {name} se ternisse. Il fallait un sceau plus stable (95).',
      },
    ],
    solution: [
      { draft: seal('lueur', ['attenuation']), target: 'lettrine' },
      { draft: seal('lueur'), target: 'pupitre' },
    ],
    requiresGlyphs: ['lueur', 'attenuation'],
    rewards: { savoir: 25, ink: 4 },
    conclusion:
      'L’or a repris vie, et pas une écaille n’a sauté. Ysaline referme le psautier avec une infinie douceur : « La puissance, tout le monde en veut. La netteté, presque personne. C’est pourtant elle qui ouvre les livres anciens. »',
    hint: 'Une Sphère de Lueur toucherait aussi la lettrine, avec une stabilité trop faible. Pour la lettrine, cherche un sceau à 95 de stabilité ou plus : l’Atténuation stabilise.',
  },
  {
    id: 'p-stab-meule-fendue',
    title: 'La meule de silex',
    location: 'moulin',
    intro:
      'La meule dormante du moulin est fendue d’un bord à l’autre. Mère Galoche ne veut pas d’un bricolage : « Un Rempart de pierre, solide — quatre de puissance au moins — et tracé sans trembler, sinon le silex éclate. » L’auge de la roue, elle, est à sec.',
    entities: [
      { id: 'meule', name: 'Meule fendue', description: 'Une meule de silex fendue. Elle exige une pierre en Rempart de puissance 4, d’une stabilité d’au moins 90.', zone: 'proche', tags: ['fendue'], icon: '◍' },
      { id: 'auge', name: 'Auge de la roue', description: 'Une auge de bois, vide.', zone: 'loin', tags: ['vide-eau'], icon: '⊔' },
    ],
    goals: [
      { entity: 'meule', hasTags: ['reparee'], lacksTags: ['eclatee'], text: 'Réparer la meule sans la faire éclater.' },
      { entity: 'auge', hasTags: ['plein'], text: 'Remplir l’auge de la roue.' },
    ],
    inkBudget: 18,
    parInk: 11,
    rules: [
      {
        id: 'p-stab-meule-fendue-reparee',
        element: ['pierre'],
        form: ['rempart'],
        requires: ['fendue'],
        minPower: 4,
        minStability: 90,
        remove: ['fendue'],
        add: ['reparee'],
        text: 'La pierre coule dans la fente de {name} et la referme sans une bulle.',
        discovery: 'Réparer sans trembler',
      },
      {
        id: 'p-stab-meule-fendue-eclatee',
        element: ['pierre', 'magma', 'racine'],
        requires: ['fendue'],
        remove: ['fendue'],
        add: ['eclatee'],
        text: '{name} éclate sous un tracé trop faible ou trop tremblé. Il faudra recommencer.',
      },
    ],
    solution: [
      { draft: seal('roche', ['rempart'], 'double'), target: 'meule' },
      { draft: seal('onde', ['rayon']), target: 'auge' },
    ],
    requiresGlyphs: ['roche', 'rempart', 'onde', 'rayon'],
    rewards: { savoir: 30, materials: { 'noix-galle': 2 } },
    conclusion:
      'La meule tourne de nouveau, d’un bloc. Galoche passe le pouce sur la soudure et ne trouve rien. « Voilà du travail. Pas de l’esbroufe : du travail. »',
    hint: 'Le Cercle double ajoute 1 de puissance sans faire trembler le sceau. Roche et Rempart s’entendent bien.',
  },
  {
    id: 'p-stab-sceau-du-gardien',
    title: 'Le sceau du gardien',
    location: 'archives',
    intro:
      'Au fond des Archives, une porte porte un sceau de lumière ancien : il ne s’ouvre qu’à une Lueur lointaine, puissante (5) et d’une stabilité PARFAITE (100). Basile sourit dans le noir : « Les gardiens de l’Ordre n’ouvraient qu’aux mains sans défaut. Ou aux mains qui connaissent l’Équilibre. »',
    entities: [
      { id: 'porte', name: 'Porte au sceau de lumière', description: 'Elle n’accepte qu’une lumière de puissance 5 et de stabilité 100, venue de loin.', zone: 'loin', tags: ['sceau-gardien'], icon: '🚪' },
      { id: 'registres', name: 'Registres moisis', description: 'Fragiles : ne les touche pas d’un sort trop puissant.', zone: 'proche', tags: ['fragile'], icon: '📚' },
    ],
    goals: [
      { entity: 'porte', hasTags: ['ouverte'], text: 'Ouvrir la porte du gardien.' },
      { entity: 'registres', lacksTags: ['brise'], text: 'Épargner les registres.' },
    ],
    inkBudget: 18,
    parInk: 11,
    rules: [
      {
        id: 'p-stab-sceau-du-gardien-ouvre',
        element: ['lumiere', 'eclat'],
        requires: ['sceau-gardien'],
        minPower: 5,
        minStability: 100,
        remove: ['sceau-gardien'],
        add: ['ouverte'],
        text: 'La lumière parfaite épouse le vieux sceau de {name}, qui s’ouvre comme on reconnaît un ami.',
        discovery: 'Le sceau parfait',
      },
      {
        id: 'p-stab-sceau-du-gardien-refuse',
        element: '*',
        requires: ['sceau-gardien'],
        text: '{name} reste close : le sceau du gardien exige une Lueur de puissance 5 ET une stabilité de 100.',
      },
    ],
    solution: [{ draft: seal('lueur', ['amplification', 'rayon', 'equilibre'], 'double'), target: 'porte' }],
    requiresGlyphs: ['lueur', 'amplification', 'rayon', 'equilibre'],
    rewards: { savoir: 35, lore: [] },
    conclusion:
      'La porte s’ouvre sans un bruit. Derrière, des rayonnages intacts depuis la crue. Basile murmure : « Ce n’est pas la force qui ouvre. C’est la justesse. Retiens-le pour la Cime. »',
    hint: 'Il faut de la puissance (Amplification, Cercle double) SANS perdre un point de stabilité : l’Équilibre divise les pénalités, et la tête du sceau adoucit le glyphe le plus instable.',
  },
];

export const puzzleById = new Map(PUZZLES.map((p) => [p.id, p]));
