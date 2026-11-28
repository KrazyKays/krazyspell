import type { QuestDef } from '../core/types';

/**
 * Quêtes de l'acte 1.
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
];

export const questById = new Map(QUESTS.map((q) => [q.id, q]));
