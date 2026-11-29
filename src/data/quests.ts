import type { QuestDef } from '../core/types';

/**
 * Quêtes des actes 1 et 2.
 *
 * Fil principal (main: true) : les 9 quêtes contractuelles de docs/COUNCIL.md.
 * Les lieux se débloquent à la FIN d'une quête : une quête n'envoie donc jamais
 * le joueur dans le lieu qu'elle débloque (ses énigmes sont ailleurs).
 * Les drapeaux de chapitre (`chapitre-2`, `chapitre-3`, `archives-ouvertes`…) sont
 * posés par les scènes de fin de quête (src/data/story.ts).
 *
 * Garde-fou de progression : chaque objectif ne demande qu'un glyphe, un lieu ou
 * un rang déjà atteignable à ce stade (vérifié par tests/unit/content.test.ts).
 */
export const QUESTS: QuestDef[] = [
  // ═══════════════════════ Chapitre 1 — Le Premier Trait ═══════════════════════
  {
    id: 'q1-bienvenue',
    title: 'Bienvenue à la Plume Haute',
    chapter: 1,
    giver: 'ysaline',
    description:
      'Maîtresse Ysaline t’accueille à l’atelier. Avant toute chose, apprendre à fermer un cercle et à y tracer un premier cœur — puis garder ton premier sort dans ton grimoire.',
    requires: [],
    requiresFlags: ['intro-vue'],
    objectives: [
      { type: 'lesson', lesson: 'l-premier-trait', text: 'Suivre la leçon « Le premier trait ».' },
      { type: 'cast', requirement: { element: 'feu' }, text: 'Lancer une Flamme à la table à dessin.' },
      { type: 'saveSpell', text: 'Sauvegarder un sort dans ton grimoire.' },
    ],
    rewards: {
      savoir: 20,
      ink: 6,
      lore: ['lore-anatomie-sceau', 'lore-langue-sceaux', 'lore-oriane', 'lore-tibo'],
    },
    epilogue:
      'Ton premier sceau tient, et il a désormais une page dans ton grimoire. « Un sort qu’on ne note pas est un sort qu’on refera mal », dit Ysaline en refermant le livre.',
    main: true,
  },
  {
    id: 'q1-premieres-commandes',
    title: 'Les premières commandes',
    chapter: 1,
    giver: 'galoche',
    description:
      'Brumeval a besoin de petites mains d’encre : allumer, sécher, abreuver. Mère Galoche a fait passer le mot que la Plume Haute prend des commandes.',
    requires: ['q1-bienvenue'],
    objectives: [
      { type: 'lesson', lesson: 'l-cercle-ferme', text: 'Apprendre le Rayon (« Le cercle fermé »).' },
      { type: 'puzzle', puzzle: 'p-premieres-lueurs', text: 'Allumer les lumières de l’atelier.' },
      { type: 'lesson', lesson: 'l-onde-souffle', text: 'Apprendre l’Onde et le Souffle.' },
      { type: 'puzzle', puzzle: 'p-fagots-trempes', text: 'Rallumer le four de Firmin.' },
      { type: 'commissions', count: 2, text: 'Honorer 2 commandes des villageois.' },
    ],
    rewards: {
      savoir: 30,
      ink: 8,
      locations: ['lisiere', 'etang'],
      lore: ['lore-fabrication-encre', 'lore-galoche', 'lore-lisiere', 'lore-etang'],
    },
    epilogue:
      'On parle de toi au lavoir. Mère Galoche t’envoie plus loin : la Lisière, où Jessamine cueille ses simples, et l’Étang aux Hérons, où l’on trouve les meilleures plumes à calame.',
    main: true,
  },
  {
    id: 'q1-la-source',
    title: 'La Source qui se tait',
    chapter: 1,
    giver: 'ysaline',
    description:
      'La Source d’Encre de la cour baisse de jour en jour. Ysaline veut comprendre pourquoi, et elle a besoin d’un·e apprenti·e qui sache moduler un sort.',
    requires: ['q1-premieres-commandes'],
    objectives: [
      { type: 'lesson', lesson: 'l-moduler', text: 'Apprendre l’Amplification (« Moduler »).' },
      { type: 'puzzle', puzzle: 'p-feu-de-fenil', text: 'Noyer le feu de fenil des Morvan.' },
      { type: 'cast', requirement: { element: 'eau', minPower: 4 }, text: 'Réveiller la Source d’une Onde amplifiée (puissance 4).' },
      { type: 'puzzle', puzzle: 'p-margelle', text: 'Laver la margelle de la Source.' },
      { type: 'rank', level: 1, text: 'Devenir Apprenti·e (40 de savoir).' },
    ],
    rewards: { savoir: 40, ink: 10, lore: ['lore-sceau-gris', 'lore-interdit-lire'] },
    epilogue:
      'Sous la crasse, un sceau gris. Quelqu’un boit la Source. Ysaline recopie le cercle dans son carnet noir, et ses mains tremblent pour la première fois.',
    main: true,
  },

  // ═══════════════════════ Chapitre 2 — Les Sceaux du Val ═══════════════════════
  {
    id: 'q2-la-roue-arretee',
    title: 'La roue arrêtée',
    chapter: 2,
    giver: 'galoche',
    description:
      'Le moulin de la Vélise ne tourne plus : six villages attendent leur farine. Mère Galoche jure que ce n’est pas la sécheresse.',
    requires: ['q1-la-source'],
    requiresFlags: ['chapitre-2'],
    objectives: [
      { type: 'lesson', lesson: 'l-terre-lumiere', text: 'Apprendre la Roche et la Lueur.' },
      { type: 'lesson', lesson: 'l-mouvement', text: 'Apprendre l’Ascension et l’Élan (« Le mouvement »).' },
      { type: 'puzzle', puzzle: 'p-bief-detourne', text: 'Rendre l’eau au bief et relancer la roue.' },
    ],
    rewards: { savoir: 35, ink: 10, locations: ['moulin'], lore: ['lore-moulin', 'lore-hiver-long'] },
    epilogue:
      'La roue repart. Le trait gris était posé pile sur le vieux sceau de Courant de l’axe : quelqu’un connaissait le moulin. Galoche t’ouvre ses portes, et sa cave.',
    main: true,
  },
  {
    id: 'q2-pierre-qui-chante',
    title: 'La pierre qui chante',
    chapter: 2,
    giver: 'oriane',
    description:
      'La nouvelle meule du moulin, taillée à Tharn, chante la nuit et fend la pierre. Oriane est sûre que le mal vient de la carrière.',
    requires: ['q2-la-roue-arretee'],
    objectives: [
      { type: 'lesson', lesson: 'l-terre-lumiere', text: 'Connaître la Roche et la Lueur.' },
      { type: 'lesson', lesson: 'l-seve', text: 'Apprendre la Sève et la Persistance.' },
      { type: 'lesson', lesson: 'l-sphere-prudence', text: 'Apprendre la Sphère et l’Atténuation.' },
      { type: 'puzzle', puzzle: 'p-meule-chantante', text: 'Faire taire la meule chantante.' },
    ],
    rewards: { savoir: 35, ink: 8, locations: ['carriere'], lore: ['lore-carriere', 'lore-digue'] },
    epilogue:
      'La meule se tait, et la route de Tharn s’ouvre. Là-bas, sous ta Lueur, une petite signature en trois traits luit sous le cercle gris : une plume.',
    main: true,
  },
  {
    id: 'q2-ronces',
    title: 'Les ronces de la Lisière',
    chapter: 2,
    giver: 'jessamine',
    description:
      'Des ronces grises envahissent la Lisière en une nuit. Jessamine n’en a jamais vu de pareilles : elles poussent autour d’un saule gravé d’un sceau.',
    requires: ['q2-pierre-qui-chante'],
    objectives: [
      { type: 'lesson', lesson: 'l-seve', text: 'Connaître la Sève.' },
      { type: 'lesson', lesson: 'l-sphere-prudence', text: 'Connaître l’Atténuation.' },
      { type: 'puzzle', puzzle: 'p-ronces-grises', text: 'Dégager le sentier des herboristes.' },
      {
        type: 'cast',
        requirement: { element: 'seve', maxPower: 1 },
        text: 'Calmer la pousse du saule gravé d’une Sève atténuée (puissance 1).',
      },
      { type: 'rank', level: 2, text: 'Devenir Compagnon·ne (120 de savoir).' },
    ],
    rewards: {
      savoir: 40,
      materials: { resine: 2, graines: 2 },
      lore: ['lore-jessamine', 'lore-sceaux-anciens', 'lore-interdit-effacer', 'lore-ratureurs'],
    },
    epilogue:
      'Jessamine les a nommés : les Ratureurs. Et tous leurs sceaux gris descendent vers l’Étang aux Hérons, où vit un vieil archiviste qu’Ysaline n’a pas revu depuis cinquante ans.',
    main: true,
  },

  // ═══════════════════════ Chapitre 3 — Les Archives englouties ═══════════════════════
  {
    id: 'q3-le-phare-eteint',
    title: 'Le phare éteint',
    chapter: 3,
    giver: 'basile',
    description:
      'Basile Fanal, gardien du Vieux Phare, n’a plus de lumière depuis douze ans. Pour l’atteindre, il faut franchir le chenal du confluent — et préparer une lueur qui dure.',
    requires: ['q2-ronces'],
    requiresFlags: ['chapitre-3'],
    objectives: [
      { type: 'lesson', lesson: 'l-givre', text: 'Apprendre le Givre et l’Éphémère.' },
      { type: 'lesson', lesson: 'l-double-cercle', text: 'Apprendre le Cercle double (Rempart, Courant).' },
      { type: 'lesson', lesson: 'l-miroir-attraction', text: 'Apprendre le Miroir et l’Attraction.' },
      { type: 'puzzle', puzzle: 'p-gue-du-confluent', text: 'Franchir le chenal et ramener la barque de Basile.' },
      {
        type: 'cast',
        requirement: { element: 'lumiere', duration: ['durable', 'permanent'] },
        text: 'Tracer une Lueur persistante pour la lanterne du phare.',
      },
    ],
    rewards: { savoir: 40, ink: 10, locations: ['phare'], lore: ['lore-phare', 'lore-basile', 'lore-grande-crue'] },
    epilogue:
      'Ta Lueur prend dans la lanterne. Basile la « voit ». Et Ysaline, enfin, monte l’escalier pour lui parler de la crue.',
    main: true,
  },
  {
    id: 'q3-sous-les-eaux',
    title: 'Sous les eaux',
    chapter: 3,
    giver: 'basile',
    description:
      'Le faisceau du phare ouvre la trappe des Archives englouties. Mais il faudra d’abord remettre le mécanisme en marche, puis retenir l’étang tout entier derrière un mur d’encre.',
    requires: ['q3-le-phare-eteint'],
    objectives: [
      { type: 'visit', location: 'phare', text: 'Monter au Vieux Phare.' },
      { type: 'lesson', lesson: 'l-liaison', text: 'Apprendre la Liaison et l’Équilibre.' },
      { type: 'puzzle', puzzle: 'p-mecanisme-du-phare', text: 'Remettre le mécanisme du phare en marche.' },
      { type: 'lesson', lesson: 'l-double-cercle', text: 'Connaître le Rempart.' },
      { type: 'puzzle', puzzle: 'p-mur-d-eau', text: 'Retenir l’étang et ouvrir la porte haute.' },
    ],
    rewards: { savoir: 45, ink: 12, locations: ['archives'], lore: ['lore-archives', 'lore-fondation'] },
    epilogue:
      'La salle des registres. Des pages découpées, une ligne raturée par l’Ordre lui-même, et un nom gratté juste sous celui d’Ysaline.',
    main: true,
  },
  {
    id: 'q3-la-plume-grise',
    title: 'La Plume Grise',
    chapter: 3,
    giver: 'ysaline',
    description:
      'Les Ratureurs ont trouvé ce qu’ils cherchaient aux Archives. Il faut les suivre dans les salles noyées, apprendre ce qu’Ysaline n’a jamais voulu enseigner, et rentrer à la Plume Haute avant eux.',
    requires: ['q3-sous-les-eaux'],
    objectives: [
      { type: 'rank', level: 3, text: 'Devenir Scribe (240 de savoir).' },
      { type: 'lesson', lesson: 'l-revers', text: 'Apprendre l’Inversion et la Spirale (« Le revers »).' },
      { type: 'puzzle', puzzle: 'p-guetteur-gris', text: 'Passer le guetteur gris sans être vu·e.' },
      { type: 'lesson', lesson: 'l-interdits', text: 'Apprendre l’Ancrage et le Seuil (« Les Interdits »).' },
      { type: 'puzzle', puzzle: 'p-salle-des-sceaux', text: 'Sauver la salle des sceaux.' },
    ],
    rewards: { savoir: 50, ink: 15, lore: ['lore-plume-grise', 'lore-cime'] },
    epilogue:
      'La Plume Grise a rendu la Source — pour un an, peut-être deux — et s’est enfuie vers la Cime. Ysaline sait son nom. Elle te le dira. Fin de l’acte I.',
    main: true,
  },

  // ═══════════════════════ Quêtes secondaires ═══════════════════════
  {
    id: 'qs-encre-de-galle',
    title: 'L’encre de galle',
    chapter: 1,
    giver: 'ysaline',
    description:
      'Chaque sort hors esquisse consomme de l’encre. Ysaline t’apprend à remplir toi-même ta réserve : noix de galle de Brumeval, suie de l’atelier.',
    requires: ['q1-bienvenue'],
    objectives: [
      { type: 'visit', location: 'brumeval', text: 'Ramasser des noix de galle à Brumeval.' },
      { type: 'craft', recipe: 'r-commune', text: 'Préparer de l’encre commune.' },
    ],
    rewards: { savoir: 20, materials: { suie: 2, 'noix-galle': 2 } },
    epilogue:
      'Ta première encre est un peu trop claire, mais elle trace. « L’encre est la moitié du sort, dit Ysaline. L’autre moitié, c’est la patience de ne pas la gaspiller. »',
    main: false,
  },
  {
    id: 'qs-carnet-de-tibo',
    title: 'Le carnet d’expériences',
    chapter: 1,
    giver: 'tibo',
    description:
      'Tibo note tout ce que font les sorts quand ils touchent les choses. Il te prête un carnet : « Chaque réaction qu’on découvre, on la dessine. C’est comme ça qu’on devient savant. »',
    requires: ['q1-premieres-commandes'],
    objectives: [{ type: 'discover', count: 5, text: 'Découvrir 5 réactions (carnet d’expériences).' }],
    rewards: { savoir: 25, ink: 6 },
    epilogue:
      'Cinq pages pleines. Tibo y ajoute des moustaches à chaque dessin de flamme, « pour se souvenir du chat ».',
    main: false,
  },
  {
    id: 'qs-commandes-du-val',
    title: 'Les commandes du Val',
    chapter: 1,
    giver: 'galoche',
    description: 'Le bouche-à-oreille fonctionne : tout le Val veut sa commande d’encre. Rends-toi utile, jour après jour.',
    requires: ['q1-premieres-commandes'],
    objectives: [{ type: 'commissions', count: 6, text: 'Honorer 6 commandes au total.' }],
    rewards: { savoir: 30, ink: 12, materials: { 'noix-galle': 3, suie: 2 } },
    epilogue: '« Six commandes et pas une réclamation, s’étonne Galoche. Même le forgeron est content, et il n’est jamais content. »',
    main: false,
  },
  {
    id: 'qs-saule-de-jessamine',
    title: 'Le saule de Jessamine',
    chapter: 1,
    giver: 'jessamine',
    description:
      'L’échelle de Jessamine a pourri, et sa résine pousse tout en haut du vieux saule. Elle te demande de lui faire pousser un chemin.',
    requires: ['q1-la-source'],
    objectives: [
      { type: 'visit', location: 'lisiere', text: 'Rejoindre Jessamine à la Lisière.' },
      { type: 'lesson', lesson: 'l-seve', text: 'Apprendre la Sève.' },
      { type: 'lesson', lesson: 'l-mouvement', text: 'Apprendre l’Ascension.' },
      { type: 'puzzle', puzzle: 'p-saule-grimpant', text: 'Faire grimper une liane jusqu’à la fourche du saule.' },
    ],
    rewards: { savoir: 25, materials: { resine: 3, graines: 2 } },
    epilogue: 'Jessamine te confie un pot de résine : « Pour une encre ambrée. Elle tremble moins que toi. »',
    main: false,
  },
  {
    id: 'qs-filet-du-passeur',
    title: 'Le filet du passeur',
    chapter: 1,
    giver: 'galoche',
    description:
      'Gaspard, le passeur de l’Étang, est le neveu de Mère Galoche. Il a perdu son filet dans les roseaux et n’ose pas le dire à sa tante.',
    requires: ['q1-la-source'],
    objectives: [
      { type: 'visit', location: 'etang', text: 'Aller à l’Étang aux Hérons.' },
      { type: 'lesson', lesson: 'l-terre-lumiere', text: 'Apprendre la Lueur.' },
      { type: 'lesson', lesson: 'l-mouvement', text: 'Apprendre l’Ascension.' },
      { type: 'puzzle', puzzle: 'p-filet-du-heron', text: 'Sortir le filet des roseaux.' },
    ],
    rewards: { savoir: 25, materials: { 'plume-heron': 2 } },
    epilogue: 'Gaspard te jure une traversée gratuite « jusqu’à la fin des temps, ou de la barque ».',
    main: false,
  },
  {
    id: 'qs-encre-fine',
    title: 'Encres fines',
    chapter: 2,
    giver: 'oriane',
    description:
      'Oriane juge ton encre « honnête, mais grossière ». Elle t’apprend à la filtrer au calame de héron, et à lier la résine pour une encre ambrée.',
    requires: ['qs-filet-du-passeur'],
    objectives: [
      { type: 'rank', level: 1, text: 'Être Apprenti·e.' },
      { type: 'craft', recipe: 'r-commune-fine', text: 'Préparer de l’encre commune fine.' },
      { type: 'craft', recipe: 'r-ambree', text: 'Préparer de l’encre ambrée.' },
    ],
    rewards: { savoir: 25, ink: 6, lore: ['lore-rangs-ordre', 'lore-encres-speciales'] },
    epilogue: 'Oriane renifle ton flacon d’ambrée. « Acceptable. » Venant d’elle, c’est une médaille.',
    main: false,
  },
  {
    id: 'qs-belle-ouvrage',
    title: 'La belle ouvrage',
    chapter: 2,
    giver: 'oriane',
    description:
      'Défi d’Oriane : trois sceaux d’une stabilité irréprochable (95 ou plus) et d’au moins 3 de puissance, puis le meilleur dans le grimoire.',
    requires: ['q1-la-source'],
    objectives: [
      {
        type: 'cast',
        requirement: { minStability: 95, minPower: 3 },
        count: 3,
        text: 'Lancer 3 sceaux de stabilité ≥ 95 et de puissance ≥ 3.',
      },
      { type: 'saveSpell', text: 'Sauvegarder ton plus beau sceau.' },
    ],
    rewards: { savoir: 25, ink: 8 },
    epilogue:
      '« La Roche tient tout, hein ? » Oriane sourit pour la première fois devant toi. « Les harmonies sont des béquilles. Les bons scribes savent quand s’appuyer dessus. »',
    main: false,
  },
  {
    id: 'qs-voliere-de-tibo',
    title: 'La volière de papier',
    chapter: 2,
    giver: 'tibo',
    description: 'Tibo veut voir voler ses oiseaux de papier en même temps, d’un seul sceau. Il a mis la fiole d’Ysaline juste à côté. Évidemment.',
    requires: ['q1-la-source'],
    objectives: [
      { type: 'lesson', lesson: 'l-mouvement', text: 'Apprendre l’Ascension.' },
      { type: 'lesson', lesson: 'l-sphere-prudence', text: 'Apprendre la Sphère.' },
      { type: 'puzzle', puzzle: 'p-oiseaux-de-papier', text: 'Faire voler la volière sans rien casser.' },
    ],
    rewards: { savoir: 20, ink: 6 },
    epilogue: 'Tibo accroche les oiseaux au-dessus de ton lit. « Comme ça, tu rêveras d’Ascension. »',
    main: false,
  },
  {
    id: 'qs-glaciere',
    title: 'La glacière du moulin',
    chapter: 2,
    giver: 'galoche',
    description: 'Le jour du marché, poissons et fromages tournent dans la cave du moulin. Galoche a entendu dire qu’on enseignait le Givre aux compagnons.',
    requires: ['q2-pierre-qui-chante'],
    objectives: [
      { type: 'lesson', lesson: 'l-givre', text: 'Apprendre le Givre.' },
      { type: 'puzzle', puzzle: 'p-glaciere', text: 'Conserver les vivres sans éteindre le four.' },
    ],
    rewards: { savoir: 25, materials: { 'noix-galle': 3, suie: 2 } },
    epilogue: 'Galoche te donne une meule de fromage entière. Tu n’as aucune idée de comment la rapporter.',
    main: false,
  },
  {
    id: 'qs-grain-de-la-vallee',
    title: 'Le grain de la vallée',
    chapter: 3,
    giver: 'galoche',
    description:
      'La roue est repartie, mais son axe rouille et les ailes ne tournent plus. Il faut un sort qui dure : un Courant, et de la Vapeur pour la rouille.',
    requires: ['qs-glaciere'],
    objectives: [
      { type: 'lesson', lesson: 'l-double-cercle', text: 'Apprendre le Courant.' },
      { type: 'lesson', lesson: 'l-liaison', text: 'Apprendre la Liaison.' },
      { type: 'puzzle', puzzle: 'p-roue-a-aubes', text: 'Remettre roue et ailes en mouvement.' },
    ],
    rewards: { savoir: 30, ink: 12 },
    epilogue: 'Le moulin tourne à plein. Pour la première fois de la saison, Brumeval vend de la farine aux villages d’en face.',
    main: false,
  },
  {
    id: 'qs-veine-d-argent',
    title: 'La veine d’argent',
    chapter: 3,
    giver: 'oriane',
    description:
      'Oriane veut de l’encre argentée pour ses sceaux de forme. La veine de Tharn est coupée par l’éboulis du dernier « chant ».',
    requires: ['q2-pierre-qui-chante'],
    objectives: [
      { type: 'visit', location: 'carriere', text: 'Se rendre à la Carrière de Tharn.' },
      { type: 'lesson', lesson: 'l-double-cercle', text: 'Apprendre le Rempart.' },
      { type: 'puzzle', puzzle: 'p-eboulis-de-tharn', text: 'Rouvrir le chemin de la veine.' },
      { type: 'craft', recipe: 'r-argentee', text: 'Préparer de l’encre argentée.' },
    ],
    rewards: { savoir: 30, materials: { 'poussiere-argent': 2 } },
    epilogue: 'Oriane trace un Rempart à l’encre argentée et le regarde longtemps briller. « Merci. » Tu ne l’avais jamais entendue dire ce mot.',
    main: false,
  },
  {
    id: 'qs-pieux-gris',
    title: 'Le silence de Tharn',
    chapter: 3,
    giver: 'oriane',
    description:
      'Des pieux d’encre grise restent fichés dans la paroi de Tharn. Tant qu’ils y sont, la colline peut se remettre à chanter. Il faudra un tourbillon pour les arracher.',
    requires: ['qs-veine-d-argent', 'q3-sous-les-eaux'],
    objectives: [
      { type: 'lesson', lesson: 'l-revers', text: 'Apprendre la Spirale.' },
      { type: 'puzzle', puzzle: 'p-pieux-gris', text: 'Arracher les pieux gris.' },
    ],
    rewards: { savoir: 30, materials: { 'poussiere-argent': 2, 'pierre-lune': 1 } },
    epilogue: 'Tharn se tait pour de bon. Les carriers reviennent, un par un, et te saluent en soulevant leur chapeau.',
    main: false,
  },
  {
    id: 'qs-feu-eternel',
    title: 'La lueur qui ne faiblit plus',
    chapter: 3,
    giver: 'basile',
    description:
      'Basile voudrait un phare qui ne s’éteigne jamais. Cela demande l’Ancrage — et de savoir exactement où il est permis de le tracer.',
    requires: ['q3-sous-les-eaux'],
    objectives: [
      { type: 'lesson', lesson: 'l-interdits', text: 'Apprendre l’Ancrage (« Les Interdits »).' },
      { type: 'puzzle', puzzle: 'p-feu-eternel', text: 'Allumer une lueur éternelle au phare.' },
    ],
    rewards: { savoir: 32, ink: 12, lore: ['lore-interdit-ancrer'] },
    epilogue: 'Le phare brille pour toujours. Basile ne monte plus l’escalier chaque soir ; il s’assied en bas et écoute la lumière.',
    main: false,
  },
  // ═══════════════════════ Acte 2 — Chapitre 4 : Le Col des Échos ═══════════════════════
  {
    id: 'q4-depart',
    title: 'Le chemin de la Cime',
    chapter: 4,
    giver: 'ysaline',
    description:
      'Ysaline part pour la Cime, avec Tibo et toi. Sur la route des muletiers, les vieilles bornes se répondent par l’Écho, et un Voile bien tracé vaut mieux qu’un coup de force. Il faut apprendre les deux avant d’atteindre le Col.',
    requires: ['q3-la-plume-grise'],
    requiresFlags: ['chapitre-4'],
    objectives: [
      { type: 'lesson', lesson: 'l-echo-voile', text: 'Apprendre l’Écho et le Voile (« Ce qui répond, ce qui trompe »).' },
      { type: 'cast', requirement: { element: 'son' }, text: 'Faire répondre une borne des muletiers : lancer un Écho.' },
      { type: 'cast', requirement: { illusory: true }, text: 'Tracer une première illusion : un sceau voilé.' },
    ],
    rewards: { savoir: 45, ink: 12, locations: ['col'], lore: ['lore-col'] },
    epilogue:
      'La borne a répondu, la suivante aussi, puis plus rien : tout là-haut, quelqu’un a bâillonné la montagne. « Quelqu’un tient le Col », dit Ysaline.',
    main: true,
  },
  {
    id: 'q4-guetteurs',
    title: 'Les guetteurs du Col',
    chapter: 4,
    giver: 'ysaline',
    description:
      'Les Ratureurs ont posté des guetteurs à l’entrée du Col des Échos, et leurs sceaux d’alarme répètent chaque pas sept fois. Passer sans blesser personne : voilà toute la consigne d’Ysaline.',
    requires: ['q4-depart'],
    objectives: [
      { type: 'visit', location: 'col', text: 'Gagner le Col des Échos.' },
      { type: 'puzzle', puzzle: 'p-guetteurs-du-col', text: 'Passer les guetteurs sans les blesser.' },
      { type: 'puzzle', puzzle: 'p-eboulis-du-col', text: 'Dégager l’éboulis fendu.' },
    ],
    rewards: { savoir: 50, ink: 10, lore: ['lore-echo-silence', 'lore-voile-comediens'] },
    epilogue:
      'Les deux guetteurs ont détalé, entiers et vexés. Au sommet du col, sous un auvent de bois noirci, un homme large comme une porte attend à côté d’une cloche bâillonnée.',
    main: true,
  },
  {
    id: 'q4-le-col',
    title: 'La Sentinelle du Col',
    chapter: 4,
    giver: 'sentinelle',
    description:
      'La Sentinelle grise ne laisse passer personne : « Il faudra me prendre ma plume, à la vieille manière. » Un duel de sceaux, où l’on désarme sans jamais blesser. Il faut apprendre à lire un sceau adverse avant qu’il ne s’abatte.',
    requires: ['q4-guetteurs'],
    objectives: [
      { type: 'lesson', lesson: 'l-duel', text: 'Apprendre la vieille manière (« Le duel de sceaux »).' },
      { type: 'duel', duel: 'd-sentinelle', text: 'Désarmer la Sentinelle grise.' },
    ],
    rewards: { savoir: 60, ink: 14, locations: ['monastere'], lore: ['lore-duels', 'lore-sentinelle', 'lore-monastere'] },
    epilogue:
      'La plume de la Sentinelle tombe dans la neige. Aubin Clergue tranche lui-même les cordes de sa cloche, et la note du Col descend jusqu’au Monastère.',
    main: true,
  },

  // ═══════════════════════ Chapitre 5 : Le Monastère des Copistes ═══════════════════════
  {
    id: 'q5-copistes',
    title: 'Mnem et Hora',
    chapter: 5,
    giver: 'anselme',
    description:
      'Frère Anselme accueille la Plume Haute au Monastère. Pour lire ce que les pages ont oublié, il enseigne deux glyphes de copistes : la Mémoire, qui se rappelle, et le Temps, qui attend.',
    requires: ['q4-le-col'],
    requiresFlags: ['chapitre-5'],
    objectives: [
      { type: 'visit', location: 'monastere', text: 'Monter au Monastère des Copistes.' },
      { type: 'lesson', lesson: 'l-memoire-temps', text: 'Apprendre la Mémoire et le Temps (« Mnem et Hora »).' },
      { type: 'cast', requirement: { memorized: true }, text: 'Lancer un sceau qui se souvient de lui-même (Mémoire).' },
      { type: 'cast', requirement: { delayed: true }, text: 'Lancer un sceau différé (Temps).' },
    ],
    rewards: { savoir: 50, ink: 12, lore: ['lore-anselme', 'lore-memoire-copistes', 'lore-encres-vieillies'] },
    epilogue:
      'Ton sceau mémorisé a rallumé deux lampes pour le prix d’une ; ton sceau différé est arrivé au dessert. « La Mémoire vit au passé, et le Temps au futur, dit Anselme. Ne les mets jamais dans le même cercle. »',
    main: true,
  },
  {
    id: 'q5-registre',
    title: 'Ce dont la page se souvient',
    chapter: 5,
    giver: 'anselme',
    description:
      'Le double du registre de fondation dort dans la salle des doubles, raturé à l’encre noire et, depuis peu, couvert d’encre grise. Quelqu’un, au Monastère, aide les Ratureurs. Il faut ouvrir les armoires scellées et lire la page.',
    requires: ['q5-copistes'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-armoires-scellees', text: 'Ouvrir les armoires scellées sans réveiller Frère Gaspard.' },
      { type: 'puzzle', puzzle: 'p-registre-de-fondation', text: 'Lire le registre de fondation.' },
    ],
    rewards: { savoir: 55, ink: 12, lore: ['lore-registre-rature'] },
    epilogue:
      '« Nous, sept, avons ancré le premier sceau dans Celui qui dort sous la Cime. » La ligne raturée est lue, à voix haute. Personne, dans la salle des doubles, n’ose plus la regarder.',
    main: true,
  },
  {
    id: 'q5-pages-raturees',
    title: 'Les pages raturées',
    chapter: 5,
    giver: 'anselme',
    description:
      'Un copiste encapuchonné a volé la page de l’an 702, celle qui raconte la découverte d’Hora. Il trace des sceaux voilés : on n’en voit que le Voile, et il faut lire le dessin dessous pour y répondre.',
    requires: ['q5-registre'],
    objectives: [{ type: 'duel', duel: 'd-copiste-gris', text: 'Désarmer le copiste gris.' }],
    rewards: { savoir: 60, ink: 14, locations: ['cime'], lore: ['lore-hora'] },
    epilogue:
      'Le copiste gris lâche sa plume sur les dalles : c’est Frère Gilles, le plus jeune du Monastère. La page de l’an 702 est lue à voix haute. Le premier sceau est un sceau différé.',
    main: true,
  },

  // ═══════════════════════ Chapitre 6 : La Cime des Vents ═══════════════════════
  {
    id: 'q6-ascension',
    title: 'L’ascension',
    chapter: 6,
    giver: 'ysaline',
    description:
      'Le dernier refuge est derrière vous. Il reste la Cime : l’écluse des fondateurs fermée par les Ratureurs, la harpe des vents réduite au silence, et le gardien qui veille sur le cirque depuis des siècles.',
    requires: ['q5-pages-raturees'],
    requiresFlags: ['chapitre-6'],
    objectives: [
      { type: 'visit', location: 'cime', text: 'Atteindre la Cime des Vents.' },
      { type: 'puzzle', puzzle: 'p-vannes-de-la-cime', text: 'Rouvrir les vannes jumelles de la Source.' },
      { type: 'puzzle', puzzle: 'p-harpe-des-vents', text: 'Faire chanter de nouveau la harpe des vents.' },
      { type: 'duel', duel: 'd-gardien-cime', text: 'Obtenir le passage du gardien de la Cime.' },
    ],
    rewards: { savoir: 60, ink: 15, lore: ['lore-cime-sommet'] },
    epilogue:
      'Le gardien s’efface devant toi, et la Cime se découvre : non pas un sommet, mais un dos de glace qui se soulève à peine, toutes les heures.',
    main: true,
  },
  {
    id: 'q6-le-dormeur',
    title: 'Celui qui dort',
    chapter: 6,
    giver: 'ysaline',
    description:
      'Sous la première Source, le Dormeur saigne sa sève par une plaie que les Ratureurs ont rouverte. Il serait si simple d’ancrer un sceau de pierre dans sa chair. C’est exactement ce que les sept fondateurs ont fait.',
    requires: ['q6-ascension'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-coeur-du-dormeur', text: 'Refermer la plaie du Dormeur sans rien ancrer en lui.' },
      { type: 'rank', level: 4, text: 'Devenir Maître·sse d’encre (1600 de savoir).' },
    ],
    rewards: { savoir: 60, ink: 15, lore: ['lore-dormeur', 'lore-sept-fondateurs', 'lore-verite-ordre'] },
    epilogue:
      'Le Dormeur respire plus lentement. « … quelqu’un … doit choisir … » Derrière vous, une silhouette grise s’avance sur la glace.',
    main: true,
  },
  {
    id: 'q6-plume-grise',
    title: 'La vieille manière',
    chapter: 6,
    giver: 'ysaline',
    description:
      'Isaure Vellane, la Plume Grise, veut effacer le premier sceau d’un seul Revers et libérer le Dormeur — en lâchant huit siècles de sève sur le Val. Ysaline ne demande qu’une chose : « Désarme-la. Qu’elle soit debout pour entendre ce que j’ai à lui dire. »',
    requires: ['q6-le-dormeur'],
    objectives: [{ type: 'duel', duel: 'd-plume-grise', text: 'Désarmer la Plume Grise, sans la blesser.' }],
    rewards: { savoir: 70, ink: 20, lore: ['lore-isaure'] },
    epilogue:
      'Isaure arrache sa plume à la neige et te la tend par le manche. Il reste un an, peut-être deux, avant que le premier sceau cède. Il faudra écrire autre chose qu’un Interdit. Fin de l’acte II.',
    main: true,
  },

  // ═══════════════════════ Acte 2 — quêtes secondaires ═══════════════════════
  {
    id: 'qs-revanche-d-oriane',
    title: 'La revanche d’Oriane',
    chapter: 4,
    giver: 'oriane',
    description:
      'Oriane n’a jamais digéré ta cérémonie de Scribe. « Chaque fois que tu redescendras, on se battra. À la vieille manière. » Dans la cour de la Plume Haute, deux calames de bois t’attendent.',
    requires: ['q4-depart'],
    objectives: [
      { type: 'lesson', lesson: 'l-duel', text: 'Apprendre la vieille manière (« Le duel de sceaux »).' },
      { type: 'duel', duel: 'd-oriane', text: 'Désarmer Oriane dans la cour de l’atelier.' },
    ],
    rewards: { savoir: 40, ink: 10, materials: { 'poussiere-argent': 2 } },
    epilogue:
      '« Une fois. Tu m’as eue une fois. » Oriane ramasse son calame en riant. « La prochaine, je trace en premier. » Le duel reste ouvert : elle t’attend chaque fois que tu redescends.',
    main: false,
  },
  {
    id: 'qs-harde-du-col',
    title: 'Les bêtes du Col',
    chapter: 4,
    giver: 'tibo',
    description:
      'Tibo veut voir les choucas du vieux refuge et la harde de bouquetins, « sans les déranger, promis ». Il faudra un Écho qui sonde sans crier, et une illusion qui leurre sans blesser.',
    requires: ['q4-depart'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-paroi-creuse', text: 'Trouver le refuge creusé dans la paroi.' },
      { type: 'puzzle', puzzle: 'p-bouquetin-du-col', text: 'Passer le grand bouquetin sans lui faire de mal.' },
    ],
    rewards: { savoir: 45, materials: { resine: 2, 'poussiere-argent': 1 } },
    epilogue:
      'Tibo a dessiné quarante-sept choucas et un bouquetin dans son carnet. Le bouquetin a l’air furieux. « C’est ressemblant », assure-t-il.',
    main: false,
  },
  {
    id: 'qs-encres-qui-vieillissent',
    title: 'Les encres qui vieillissent',
    chapter: 5,
    giver: 'anselme',
    description:
      'Au mur du scriptorium, chaque flacon porte une date à la craie. « Une encre a un âge, comme nous, dit Anselme. La nocturne s’apaise en trois jours, l’ambrée mûrit en quatre. L’argentée, elle, se ternit. » Prépare une nocturne, laisse-la reposer, et trace avec elle un sceau à la fois puissant et sûr.',
    requires: ['q5-copistes'],
    objectives: [
      { type: 'craft', recipe: 'r-nocturne', text: 'Préparer de l’encre nocturne.' },
      {
        type: 'cast',
        requirement: { minPower: 5, minStability: 85 },
        text: 'Lancer un sceau de puissance ≥ 5 et de stabilité ≥ 85 (une nocturne apaisée y aide).',
      },
    ],
    rewards: { savoir: 45, materials: { 'pierre-lune': 1, graines: 2 } },
    epilogue:
      'Anselme date ton flacon à la craie, d’une écriture minuscule. « Dans cinquante ans, quelqu’un se demandera qui l’a préparé. Il trouvera ton nom au registre. »',
    main: false,
  },
  {
    id: 'qs-cloches-du-monastere',
    title: 'Les offices de la nuit',
    chapter: 5,
    giver: 'anselme',
    description:
      'Depuis que les Ratureurs rôdent, plus rien ne tourne rond au Monastère : la clepsydre des offices est gelée, et quelqu’un lit le registre des entrées en cachette. Anselme a besoin d’une main discrète et patiente.',
    requires: ['q5-copistes'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-scriptorium-de-nuit', text: 'Lire le registre des entrées sans être reconnu·e.' },
      { type: 'puzzle', puzzle: 'p-clepsydre', text: 'Remettre en marche la clepsydre des offices.' },
    ],
    rewards: { savoir: 45, ink: 12 },
    epilogue:
      'Les offices sonnent de nouveau à l’heure. Frère Gaspard prétend ne s’être jamais rendu compte de rien, ce qui, de l’avis général, est la stricte vérité.',
    main: false,
  },
  {
    id: 'qs-chant-du-col',
    title: 'Le chant du Col',
    chapter: 5,
    giver: 'sentinelle',
    description:
      'Aubin Clergue voudrait que la cloche du Col retrouve sa voix d’avant, celle qui guidait les caravanes dans la tourmente : un Chant pur et sûr, puis une Résonance qui porte jusqu’au Monastère. « Un sceau d’apprenti tremble. Un sceau de sonneur, jamais. »',
    requires: ['q4-le-col'],
    objectives: [
      { type: 'cast', requirement: { element: 'chant', minStability: 85 }, text: 'Lancer un Chant de stabilité ≥ 85.' },
      { type: 'cast', requirement: { element: 'resonance', minPower: 4 }, text: 'Lancer une Résonance de puissance ≥ 4.' },
      { type: 'commissions', count: 12, text: 'Avoir honoré 12 commandes (le Col en passe aussi).' },
    ],
    rewards: { savoir: 45, ink: 10, materials: { 'poussiere-argent': 2 } },
    epilogue:
      'La cloche du Col sonne à midi, chaque jour, d’une note que les vieux muletiers reconnaissent. Aubin dit qu’elle n’a jamais été aussi juste. Il ment peut-être un peu.',
    main: false,
  },
  {
    id: 'qs-chiens-gris',
    title: 'Les chiens de la Plume Grise',
    chapter: 6,
    giver: 'sentinelle',
    description:
      'Aubin a reconnu les chiens de berger de la crête : ceux de la femme en gris, laissés là depuis des jours. « Ce ne sont pas des Ratureurs. Ce sont des bêtes qui ont froid. »',
    requires: ['q6-ascension'],
    objectives: [{ type: 'puzzle', puzzle: 'p-chiens-gris', text: 'Apaiser les deux chiens gris.' }],
    rewards: { savoir: 45, materials: { resine: 2, graines: 1 } },
    epilogue:
      'Les deux chiens suivent Aubin jusqu’au refuge, la queue haute. Sur leurs colliers, une même initiale. Tu sais déjà à qui elle appartient.',
    main: false,
  },
  // ═══════════════════════ Acte 3 — Chapitre 7 : Le Val divisé ═══════════════════════
  {
    id: 'q7-retour',
    title: 'Redescendre avec Isaure',
    chapter: 7,
    giver: 'ysaline',
    description:
      'Isaure Vellane redescend de la Cime avec vous, sa plume rendue ou gardée, son capuchon gris rabattu. Le Val ne sait pas encore ce que vous savez. Aux Hameaux gris, sur le versant ouest, des bergers ont choisi l’encre des Ratureurs. « Montre-leur d’abord, dit Ysaline, que tu demandes au lieu de prendre. »',
    requires: ['q6-plume-grise'],
    requiresFlags: ['chapitre-7'],
    objectives: [
      { type: 'visit', location: 'brumeval', text: 'Redescendre à Brumeval avec Isaure.' },
      {
        type: 'cast',
        requirement: { element: 'son', triggered: true, anchored: false },
        text: 'Montrer à Isaure un sceau qui demande au lieu de prendre : un Écho à Seuil, sans Ancrage.',
      },
    ],
    rewards: { savoir: 55, ink: 14, locations: ['hameaux'], lore: ['lore-isaure-apres-cime', 'lore-hameaux-gris'] },
    epilogue:
      'Isaure regarde ton Écho attendre qu’on lui réponde. « Chez nous, on aurait appelé ça une faiblesse. » Elle ne dit pas comment on l’appelle maintenant. Sur la carte, à l’ouest, trois hameaux gris attendent.',
    main: true,
  },
  {
    id: 'q7-hameaux-gris',
    title: 'Les Hameaux gris',
    chapter: 7,
    giver: 'plume-grise',
    description:
      'Isaure connaît les Hameaux : c’est elle qui leur a appris l’encre grise, une encre sans Source qui ne doit rien à personne — et qui pâlit. « Ils ne te croiront pas sur parole. Répare ce que mon encre ne tient plus, sans l’effacer. Et le berger de la place voudra se mesurer à toi. »',
    requires: ['q7-retour'],
    objectives: [
      { type: 'visit', location: 'hameaux', text: 'Gagner les Hameaux gris.' },
      { type: 'puzzle', puzzle: 'p-mur-de-la-bergerie', text: 'Sauver le mur de la bergerie, sans qu’il tombe.' },
      { type: 'puzzle', puzzle: 'p-if-des-hameaux', text: 'Libérer l’if des Hameaux, sans rien ancrer en lui.' },
      { type: 'duel', duel: 'd-hameau', text: 'Désarmer le berger à l’encre grise.' },
    ],
    rewards: { savoir: 65, ink: 16, materials: { suie: 2, resine: 1 }, lore: ['lore-encre-grise'] },
    epilogue:
      'Le berger gris rassemble les trois hameaux sur la place. Il ne renonce pas à son encre. Mais il veut entendre la suite, et il veut que tout le Val l’entende aussi.',
    main: true,
  },
  {
    id: 'q7-la-voix-de-jessamine',
    title: 'La voix de Jessamine',
    chapter: 7,
    giver: 'jessamine',
    description:
      'Jessamine a lu les registres que tu as rapportés, et elle a décidé : la vérité sur le Dormeur ne restera pas aux maîtres. Elle la portera elle-même, de hameau en hameau, jusqu’à la Lisière. Il faut que les veilleuses des Hameaux tiennent pour qu’on puisse se réunir le soir, et une voix qui coule d’un village à l’autre.',
    requires: ['q7-hameaux-gris'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-veilleuses-grises', text: 'Préparer la relève des veilleuses grises, sans effacer leur encre.' },
      { type: 'visit', location: 'lisiere', text: 'Retrouver Jessamine à la Lisière des Saules.' },
      {
        type: 'cast',
        requirement: { element: 'chant', form: 'courant' },
        text: 'Porter sa voix de village en village : un Chant en Courant.',
      },
    ],
    rewards: { savoir: 60, ink: 14, locations: ['concile'], lore: ['lore-voix-du-val'] },
    epilogue:
      'La voix de Jessamine a couru jusqu’à la Cime. Là-haut, pour la première fois depuis un siècle, l’Ordre convoque le Concile. On y parlera de la crue — et d’une faute qu’on serait tenté de refaire.',
    main: true,
  },

  // ═══════════════════════ Acte 3 — Chapitre 8 : Le Concile ═══════════════════════
  {
    id: 'q8-concile',
    title: 'Le Concile de la Cime',
    chapter: 8,
    giver: 'anselme',
    description:
      'Dans la grande salle taillée dans la montagne, les maîtres de l’Ordre hésitent. Le Grand Archiviste propose de tracer un second ancrage : un siècle gagné sur la crue, au prix de la même faute. Il a peint la crue pour leur faire peur, et ses partisans ont piégé les registres qui prouvent la première. Anselme te demande de révéler, et de désamorcer.',
    requires: ['q7-la-voix-de-jessamine'],
    requiresFlags: ['chapitre-8'],
    objectives: [
      { type: 'visit', location: 'concile', text: 'Gagner le Concile de la Cime.' },
      { type: 'puzzle', puzzle: 'p-crue-peinte', text: 'Révéler la crue peinte, et convaincre la doyenne sans la tromper.' },
      { type: 'puzzle', puzzle: 'p-coffres-pieges', text: 'Ouvrir les coffres piégés des registres de fondation.' },
    ],
    rewards: { savoir: 65, ink: 16, materials: { 'poussiere-argent': 2 }, lore: ['lore-concile', 'lore-second-ancrage'] },
    epilogue:
      'Les registres de fondation passent de main en main. Sept signatures, et une peur qui dure depuis huit siècles. Le vote approche, et le Grand Archiviste n’a pas encore dit son dernier mot.',
    main: true,
  },
  {
    id: 'q8-le-grand-archiviste',
    title: 'Le Grand Archiviste',
    chapter: 8,
    giver: 'ysaline',
    description:
      'Il manque des voix pour refuser le second ancrage, et le Grand Archiviste ne se pliera pas au vote. « Ce n’est pas un monstre, dit Ysaline. C’est un homme qui a peur de l’eau. Convaincs ceux qui hésitent, puis désarme-le — et qu’il soit debout pour entendre ce qu’on proposera à la place. »',
    requires: ['q8-concile'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-voix-des-fondateurs', text: 'Convaincre les deux derniers maîtres, d’une voix qui laisse le choix.' },
      { type: 'duel', duel: 'd-grand-archiviste', text: 'Désarmer le Grand Archiviste, sans le blesser.' },
    ],
    rewards: { savoir: 75, ink: 18, materials: { 'pierre-lune': 1 }, lore: ['lore-archiviste', 'lore-sept-mains-tradition'] },
    epilogue:
      'La plume d’argent repose sur la table du Concile. Le second ancrage ne sera pas tracé. Mais il faudra autre chose : sept mains, comme la première fois, pour défaire le premier sceau — et en tracer un autre.',
    main: true,
  },
  {
    id: 'q8-sept-mains',
    title: 'Les sept mains',
    chapter: 8,
    giver: 'ysaline',
    description:
      'Sept fondateurs ont tracé le premier sceau ; il faudra sept mains pour le défaire sans déchirer le Dormeur. Huit personnes sont prêtes à descendre avec toi sous la Cime. Il faut en choisir sept. Celui ou celle que tu laisseras compte autant que les autres.',
    requires: ['q8-le-grand-archiviste'],
    objectives: [{ type: 'flag', flag: 'sept-mains', text: 'Choisir les sept mains qui descendront à la Source.' }],
    rewards: { savoir: 60, ink: 20, locations: ['source'], lore: [] },
    epilogue:
      'Sept mains, et une qui reste en haut, à garder la porte. Sous le Concile, un escalier que personne n’a descendu depuis huit siècles s’ouvre sur une lueur dorée qui respire.',
    main: true,
  },

  // ═══════════════════════ Acte 3 — Chapitre 9 : Le Nouveau Pacte ═══════════════════════
  {
    id: 'q9-la-source',
    title: 'La Source sous la Cime',
    chapter: 9,
    giver: 'plume-grise',
    description:
      'Sous la montagne, la sève du Dormeur affleure en une nappe d’or qui monte et descend. Le premier sceau y est gravé, usé jusqu’à la trame. Isaure, qui a passé cinquante ans à vouloir le forcer, te demande seulement de le lire — et d’apprendre à donner et à écouter au même instant.',
    requires: ['q8-sept-mains'],
    requiresFlags: ['chapitre-9'],
    objectives: [
      { type: 'visit', location: 'source', text: 'Descendre à la Source sous la Cime.' },
      { type: 'puzzle', puzzle: 'p-nappe-qui-respire', text: 'Raviver le sillon usé, au rythme de la sève.' },
      { type: 'puzzle', puzzle: 'p-premier-sceau', text: 'Lire les sept noms du premier sceau.' },
      { type: 'puzzle', puzzle: 'p-accord-de-la-source', text: 'Donner et écouter au même instant.' },
    ],
    rewards: { savoir: 70, ink: 24, materials: { 'pierre-lune': 2 }, lore: ['lore-source-sous-cime', 'lore-premier-sceau-de-pres'] },
    epilogue:
      'Le premier sceau est lu, le sillon rempli, et ta répétition a reçu une réponse, très bas, sous la montagne. Les sept mains se placent autour du cercle. Il ne reste qu’à tracer.',
    main: true,
  },
  {
    id: 'q9-le-pacte',
    title: 'Le Nouveau Pacte',
    chapter: 9,
    giver: 'ysaline',
    description:
      'Le dernier sceau du jeu, au Cercle étoilé, sur la dalle des fondateurs. Ce que tu traceras décidera de ce que le Val doit au Dormeur : un pacte qu’on lui demande, un second ancrage, ou l’effacement. « Personne ne choisira pour toi, dit Ysaline. Pas même moi. »',
    requires: ['q9-la-source'],
    objectives: [
      { type: 'lesson', lesson: 'l-pacte', text: 'Composer un pacte avec Ysaline, Isaure et Anselme (« Le Nouveau Pacte »).' },
      { type: 'flag', flag: 'sceau-final-trace', text: 'Tracer le sceau final à la Source.' },
    ],
    rewards: { savoir: 80, ink: 20, lore: ['lore-pacte-consenti', 'lore-deuxieme-interdit-consentement'] },
    epilogue:
      'Le sceau final est tracé. Sous la Cime, quelque chose qui dormait depuis huit siècles a entendu une question, pour la première fois. Fin de l’acte III.',
    main: true,
  },

  // ═══════════════════════ Acte 3 — quêtes secondaires ═══════════════════════
  {
    id: 'qs-encre-grise',
    title: 'L’encre sans Source',
    chapter: 7,
    giver: 'galoche',
    description:
      'Mère Galoche a acheté un pot d’encre grise à un colporteur des Hameaux, « pour voir ». Elle pâlit déjà sur son registre de farine. « Si c’est ça, l’avenir, je veux une lampe qui prenne le relais quand ce gris-là sera mort. Et une bonne ambrée, pour les comptes qui doivent durer. »',
    requires: ['q7-retour'],
    objectives: [
      { type: 'craft', recipe: 'r-ambree', text: 'Préparer de l’encre ambrée pour les registres du moulin.' },
      {
        type: 'cast',
        requirement: { element: 'lumiere', triggered: true, duration: ['durable', 'permanent'] },
        text: 'Une veilleuse de relève : une Lumière à Seuil, durable.',
      },
    ],
    rewards: { savoir: 55, ink: 12, materials: { 'noix-galle': 3, resine: 1 } },
    epilogue:
      'La lampe de relève dort sous le registre de Mère Galoche. « Le gris, ça ne doit rien à personne, grommelle-t-elle. Moi, je dois tout à tout le monde. C’est plus solide. »',
    main: false,
  },
  {
    id: 'qs-sonneur-des-hameaux',
    title: 'Le sonneur des Hameaux',
    chapter: 7,
    giver: 'sentinelle',
    description:
      'Aubin a reconnu le berger gris : un ancien sonneur du Col, parti aux Hameaux quand l’Ordre a fait taire les cloches. « Les agneaux naissent la nuit, là-bas, et les loups écoutent. Il faudrait un silence qui tombe quand on dort, et un chant qui couvre toute la bergerie sans trembler. »',
    requires: ['q7-hameaux-gris'],
    objectives: [
      { type: 'cast', requirement: { element: 'silence', delayed: true }, text: 'Un Silence différé, qui tombera à la nuit.' },
      { type: 'cast', requirement: { element: 'chant', form: 'sphere', minStability: 80 }, text: 'Un Chant en Sphère, de stabilité ≥ 80.' },
    ],
    rewards: { savoir: 55, ink: 10, materials: { 'poussiere-argent': 1, suie: 2 } },
    epilogue:
      'Le berger gris et Aubin ont passé la nuit dans la bergerie, à écouter ton Silence tomber à l’heure dite. Au matin, ils parlaient de cloches. Personne n’a vu un loup.',
    main: false,
  },
  {
    id: 'qs-ecole-d-oriane',
    title: 'L’école d’Oriane',
    chapter: 8,
    giver: 'oriane',
    description:
      'Au Concile, Oriane a vu des maîtres trembler devant une illusion. « Si un jour j’ai des apprentis, je leur montrerai deux choses : un sceau qui ne tremble jamais, et une illusion qu’on porte sur soi, pour qu’ils sachent la reconnaître. » Elle veut tes dessins pour son premier cahier de leçons.',
    requires: ['q8-concile'],
    objectives: [
      { type: 'cast', requirement: { element: 'chant', minStability: 90 }, text: 'Un Chant d’une stabilité ≥ 90.' },
      { type: 'cast', requirement: { self: true, illusory: true }, text: 'Une illusion portée sur soi (Voile + Miroir).' },
    ],
    rewards: { savoir: 55, ink: 12, materials: { 'plume-heron': 2 } },
    epilogue:
      'Oriane recopie tes deux sceaux sur la première page d’un cahier neuf, et écrit au-dessus, de sa plus belle main : « Lire avant de tracer. » Puis, plus petit : « Et ne pas se croire meilleure que les autres. »',
    main: false,
  },
  {
    id: 'qs-registres-de-basile',
    title: 'Les registres retrouvés',
    chapter: 8,
    giver: 'basile',
    description:
      'Basile veut copier les registres de fondation avant que quelqu’un ne les fasse disparaître une seconde fois. Ses yeux ne voient plus que la lumière franche. « Une lueur en Rayon que tu puisses rappeler d’un lutrin à l’autre, et un Écho à Seuil, pour m’avertir si quelqu’un entre. »',
    requires: ['q8-concile'],
    objectives: [
      { type: 'cast', requirement: { element: 'lumiere', memorized: true, form: 'rayon' }, text: 'Une Lumière en Rayon mémorisée.' },
      { type: 'cast', requirement: { element: 'son', triggered: true }, text: 'Un Écho à Seuil, qui ne sonnera qu’à l’entrée d’un intrus.' },
    ],
    rewards: { savoir: 55, ink: 12, materials: { 'pierre-lune': 1 } },
    epilogue:
      'Basile copie sept nuits durant. Ton Écho à Seuil n’a sonné qu’une fois : c’était le Grand Archiviste, venu relire, seul, les sept signatures.',
    main: false,
  },
  {
    id: 'qs-dernier-carnet-de-tibo',
    title: 'Le dernier carnet de Tibo',
    chapter: 9,
    giver: 'tibo',
    description:
      'Tibo a rempli six carnets depuis ton arrivée à l’atelier. Le septième, il veut le commencer à la Source. « Je veux dessiner le sceau qu’on se dit à soi-même, celui qui attend qu’on lui réponde. Tu me le traces ? Je ne le dirai à personne. Sauf à tout le monde. »',
    requires: ['q9-la-source'],
    objectives: [
      {
        type: 'cast',
        requirement: { element: 'son', self: true, triggered: true },
        text: 'Un Écho qui revient sur soi (Miroir), et qui attend : à Seuil.',
      },
    ],
    rewards: { savoir: 60, ink: 10, materials: { graines: 2, 'plume-heron': 1 } },
    epilogue:
      'Sur la première page du septième carnet, Tibo a dessiné ton sceau, et sept mains autour. Il en a ajouté une huitième, toute petite, dans un coin. « C’est moi, au cas où. »',
    main: false,
  },
  {
    id: 'qs-main-sure',
    title: 'La main sûre',
    chapter: 3,
    giver: 'basile',
    description:
      'Basile a une théorie : les plus vieux sceaux de l’Ordre ne réclament pas de la force, mais de la justesse. Il te propose trois épreuves où un tracé qui tremble, même un peu, gâche tout.',
    requires: ['q3-sous-les-eaux'],
    objectives: [
      { type: 'puzzle', puzzle: 'p-stab-lettrine', text: 'Réveiller la lettrine d’or à l’atelier.' },
      { type: 'puzzle', puzzle: 'p-stab-meule-fendue', text: 'Réparer la meule de silex du moulin.' },
      { type: 'puzzle', puzzle: 'p-stab-sceau-du-gardien', text: 'Ouvrir le sceau du gardien, aux Archives.' },
    ],
    rewards: { savoir: 40, ink: 10 },
    epilogue:
      'Basile tâte ton dernier sceau du bout des doigts, comme on lit une page en relief. « Pas une bavure. Tu traces maintenant comme on tenait la plume avant la crue. »',
    main: false,
  },
];

export const questById = new Map(QUESTS.map((q) => [q.id, q]));
