import type { DuelDef, SealDraft } from '../core/types';

/**
 * Duels de sceaux de l’acte 2 (voir src/core/duel.ts et docs/GAME_DESIGN.md, § Acte 2).
 *
 * On ne blesse personne : on DÉSARME. Chaque sceau adverse est un dessin valide (stable
 * ou instable) que le joueur doit lire, puis contrer (table COUNTERS), renvoyer (Miroir),
 * parer (Rempart) ou leurrer (Voile, une fois). tests/unit/duels.test.ts prouve, pour
 * chaque duel, qu’un joueur qui contre à chaque passe l’emporte, et qu’un joueur qui
 * laisse tout passer perd.
 *
 * Progression :
 *  - d-oriane : amical, lectures visibles, éléments de l’acte 1 ;
 *  - d-sentinelle : le son et le silence (Écho, Résonance, Chant) ;
 *  - d-copiste-gris : lectures voilées (`hidden`) — il faut lire le dessin ;
 *  - d-gardien-cime : sceaux différés (Temps) qui arrivent avec le suivant, et Spirale (qu’aucun Rempart n’arrête) ;
 *  - d-plume-grise : le final, varié, Résolution 5.
 *
 * Acte 3 :
 *  - d-hameau : l’encre grise des Hameaux, qui RETOURNE tout (cinq Inversions), dont un Calme différé et un
 *    Silence en Sphère voilé ;
 *  - d-grand-archiviste : le second ancrage en personne. Résolution 6, six sceaux, six éléments, trois lectures
 *    voilées, deux sceaux différés — dont une Résonance voilée ET différée, qui arrive avec le suivant.
 */

/** Sceau à l’encre commune ; l’anneau est complété de vides jusqu’à la capacité du cercle. */
function seal(core: string, ring: string[] = [], circle: 'simple' | 'double' | 'etoile' = 'simple', ink = 'commune'): SealDraft {
  const slots = circle === 'etoile' ? 7 : circle === 'double' ? 5 : 3;
  const padded: (string | null)[] = [...ring];
  while (padded.length < slots) padded.push(null);
  return { circle, core, ring: padded, ink };
}

export const DUELS: DuelDef[] = [
  {
    id: 'd-oriane',
    title: 'Deux calames dans la cour',
    opponent: 'oriane',
    location: 'atelier',
    friendly: true,
    intro:
      'Oriane trace un cercle à la craie sur les pavés de la cour et te tend un calame de bois. « Règles de l’atelier : je trace, tu lis, tu réponds. Un bon contre me fait reculer d’un pas ; au troisième, je pose ma plume. Si tu laisses passer mes sceaux, c’est toi qui t’épuises. Et je lis à voix haute, cette fois. La prochaine, non. »',
    outro:
      'Ton troisième contre défait son sceau dans un souffle de vapeur, et Oriane pose son calame sur les pavés. « Désarmée. Bon. » Elle se relève en époussetant sa robe. « Tu as lu avant de tracer. C’est tout ce qu’il y a à savoir — et c’est ce que personne ne fait. » Elle te rend la craie : à toi de tracer le cercle, la prochaine fois.',
    defeat:
      '« Concentration à zéro. » Oriane t’aide à te relever, sans se moquer — presque. « Tu as répondu à ma Flamme par une Flamme. L’Eau éteint le Feu, la Pierre arrête le Vent. Relis avant de tracer, et recommence. »',
    resolution: 3,
    concentration: 10,
    seals: [
      { draft: seal('flamme'), line: '« Une Flamme, au contact, puissance 3. Je te le dis : ensuite, tu devras le voir tout·e seul·e. »' },
      { draft: seal('onde', ['rayon']), line: '« Une Onde en Rayon. Qu’est-ce qui arrête l’eau, déjà ? »' },
      { draft: seal('souffle', ['rayon']), line: '« Du vent. Il ne pèse rien… mais il passe partout. »' },
      { draft: seal('roche'), line: '« La Roche. Mon cœur préféré. Bonne chance pour la défaire. »' },
    ],
    requiresGlyphs: ['echo', 'voile'],
    rewards: { savoir: 30, ink: 8 },
  },
  {
    id: 'd-sentinelle',
    title: 'La Sentinelle du Col',
    opponent: 'sentinelle',
    location: 'col',
    intro:
      'L’homme se lève de la margelle et la cloche bâillonnée frémit derrière lui. Il sort de sa manche une plume d’acier noircie, et la neige se tait sous ses bottes. « Je trace au son, petit·e scribe. La cloche, le silence, la pierre qui chante. Si tu ne sais pas les entendre, tu ne passeras pas. Et si tu me prends ma plume… alors le Col est à toi. »',
    outro:
      'Ton dernier Silence défait sa Résonance avant qu’elle ait touché la pierre, et la plume d’acier tombe dans la neige. La Sentinelle regarde longtemps ses mains vides, puis rit, d’un rire qui roule sept fois dans le col. « Désarmé. Proprement. Personne n’a rien. C’est plus que je n’aurais fait pour toi. »',
    defeat:
      'Son dernier sceau t’atteint comme un coup de cloche dans la poitrine : tu poses un genou dans la neige, sans une égratignure, mais la tête pleine de bourdon. La Sentinelle ne s’approche pas. « Le Silence tue le Son. Le Son tue le Silence. Écoute avant de tracer. Reviens quand tu veux : je ne bouge pas d’ici. »',
    resolution: 4,
    concentration: 12,
    seals: [
      { draft: seal('echo', ['rayon']), line: '« La cloche d’abord. Un Écho, droit sur toi. »' },
      { draft: seal('echo', ['inversion']), line: '« Écoute… Le silence aussi se trace. Le mien étouffe tout ce qu’il touche. »' },
      { draft: seal('echo', ['roche', 'liaison']), line: '« La pierre du Col répond à ma voix. Elle t’ébranlera jusqu’aux os. »' },
      { draft: seal('echo', ['souffle', 'liaison']), line: '« Le chant des caravanes. Ma sœur le fredonnait. Celui-là, tu ne le feras pas taire si facilement. »' },
      { draft: seal('souffle', ['amplification', 'elan']), line: '« Et le vent du Col, qui a jeté des mules au fond du ravin. »' },
    ],
    requiresGlyphs: ['echo', 'voile'],
    rewards: { savoir: 45, ink: 12, materials: { 'poussiere-argent': 2 } },
  },
  {
    id: 'd-copiste-gris',
    title: 'Le copiste gris',
    opponent: 'Le copiste gris',
    location: 'monastere',
    intro:
      'Dans le scriptorium éteint, une silhouette encapuchonnée serre contre elle une page arrachée. Elle lève une plume, et ses sceaux naissent sous un Voile : tu ne vois qu’un brouillard d’encre, et le dessin dessous. « Tu ne liras pas cette page. Tu ne liras même pas mes sceaux. »',
    outro:
      'Tu as lu chaque dessin sous son Voile, et ton dernier contre le défait d’un trait. La plume du copiste tombe sur les dalles, la page glisse de ses mains. Sous le capuchon, un visage très jeune, et des yeux rouges. Personne n’a rien, sinon d’avoir trop longtemps gardé un secret.',
    defeat:
      'Un dernier sceau voilé t’atteint avant que tu l’aies compris : tu restes assis·e sur les dalles, étourdi·e mais entier·e. Le copiste ne s’enfuit pas ; il te regarde, presque désolé. « Tu as lu le Voile, pas le sceau. Regarde le cœur du dessin, et ce qui le retourne. »',
    resolution: 4,
    concentration: 12,
    seals: [
      { draft: seal('lueur', ['inversion', 'rayon']), line: '« Que la nuit tombe sur ce que tu crois voir. »', hidden: true },
      { draft: seal('onde', ['inversion']), line: '« Sèche, comme une page qu’on a oubliée au soleil. »', hidden: true },
      { draft: seal('seve', ['inversion']), line: '« Ce qui pousse se flétrit. Ce qui est écrit s’efface. »', hidden: true },
      { draft: seal('givre', ['persistance']), line: '« Un froid de cellule, qui dure toute la nuit. »' },
      { draft: seal('flamme', ['voile']), line: '« Une flamme… à moins que ce n’en soit pas une. »', hidden: true },
    ],
    requiresGlyphs: ['echo', 'voile', 'memoire', 'temps'],
    rewards: { savoir: 45, ink: 12, materials: { 'pierre-lune': 1 } },
  },
  {
    id: 'd-gardien-cime',
    title: 'Le gardien de la Cime',
    opponent: 'Le gardien de la Cime',
    location: 'cime',
    intro:
      'À l’entrée du cirque, une forme de neige et de vent se lève : le gardien que les fondateurs ont laissé là, et qui n’a jamais su s’arrêter. Il trace lentement, très lentement. Ses premiers sceaux ne tombent pas tout de suite : ils attendent, et s’abattent avec le suivant. « … passe … qui sait attendre … »',
    outro:
      'Ta garde différée cueille son dernier sceau au moment exact où il tombe. Le gardien s’immobilise, puis se défait doucement en neige poudreuse, comme un vieil homme qui s’assied enfin. Le vent du cirque te laisse passer.',
    defeat:
      'Deux sceaux s’abattent ensemble, et tu n’en avais paré qu’un. Le gardien ne frappe pas plus fort : il attend que tu te relèves. « … attendre … avec … » Hora : un contre-sceau différé reste en garde pour la passe suivante.',
    resolution: 4,
    concentration: 13,
    seals: [
      { draft: seal('roche', ['temps']), line: '« … la montagne … a tout son temps … »' },
      { draft: seal('souffle', ['spirale', 'amplification']), line: '« … le vent … tourne … aucun mur ne l’arrête … »' },
      { draft: seal('givre', ['temps']), line: '« … le froid … viendra … »' },
      { draft: seal('flamme', ['rayon', 'amplification']), line: '« … la foudre des sommets … »' },
      { draft: seal('onde', ['spirale', 'courant']), line: '« … la Source … tourne sur elle-même … »' },
    ],
    requiresGlyphs: ['echo', 'voile', 'memoire', 'temps'],
    rewards: { savoir: 45, ink: 14, materials: { 'pierre-lune': 1, resine: 1 } },
  },
  {
    id: 'd-plume-grise',
    title: 'La Plume Grise',
    opponent: 'plume-grise',
    location: 'cime',
    intro:
      'Isaure Vellane rabat son capuchon de laine grise et lève une plume d’acier au-dessus du premier sceau. « Tu veux m’arrêter ? Alors à la vieille manière, comme elle te l’a appris. Je ne te ferai pas de mal. Toi non plus. Mais si tu baisses ta plume, j’efface le cercle des sept, et le Val boira huit siècles de sève d’un coup. »',
    outro:
      'Ton dernier contre défait son Revers à mi-trait, et la plume d’acier tourne dans l’air avant de se planter dans la neige, au bord du premier sceau. Isaure ne bouge plus. Elle n’a pas une égratignure. Ses mains tremblent, pour la première fois depuis cinquante ans. « Désarmée, dit-elle. Pas vaincue. Désarmée. »',
    defeat:
      'Ta concentration se dissipe comme une buée, et tu tombes à genoux dans la neige — entier·e, mais sans plus une ligne en tête. Isaure ne trace pas le dernier Revers. Elle attend. « Relève-toi. Je ne veux pas gagner contre quelqu’un qui ne sait plus lire. Encore une fois. »',
    resolution: 5,
    concentration: 14,
    seals: [
      { draft: seal('echo', ['inversion', 'rayon']), line: '« Le silence d’abord. Celui des Archives, quand l’eau est entrée. »', hidden: true },
      { draft: seal('flamme', ['liaison', 'souffle']), line: '« Un feu qui court. Comme une rumeur dans le Val. »' },
      { draft: seal('lueur', ['inversion']), line: '« L’ombre de ce que l’Ordre a raturé. »', hidden: true },
      { draft: seal('roche', ['temps', 'persistance']), line: '« Le poids de huit siècles. Il tombera avec le suivant. »' },
      { draft: seal('onde', ['liaison', 'givre']), line: '« La glace qui l’enferme depuis si longtemps. »' },
      { draft: seal('echo', ['roche', 'liaison']), line: '« Et la montagne qui tremble, parce qu’il rêve. »', hidden: true },
    ],
    requiresGlyphs: ['echo', 'voile', 'memoire', 'temps'],
    rewards: { savoir: 60, ink: 20, materials: { 'pierre-lune': 2 } },
  },
  // ═══════════════════════ Acte 3 ═══════════════════════
  {
    id: 'd-hameau',
    title: 'Le berger à l’encre grise',
    opponent: 'Le berger gris',
    location: 'hameaux',
    intro:
      'Sur la place du troisième hameau, un berger aux mains noires d’encre grise se lève de la margelle. Il ne porte pas de plume : il trace au bâton, dans la poussière, et ses sceaux retournent tout ce qu’ils touchent. « L’Ordre nous a pris la Source. On a appris à faire sans. Prends-moi mon bâton, si tu crois qu’il y a mieux à offrir, et je t’écouterai. »',
    outro:
      'Ton dernier contre défait son Silence avant qu’il ait recouvert la place, et le bâton glisse de ses doigts. Le berger le regarde un long moment, puis il se rassoit sur la margelle, sans colère. « Tu n’as rien effacé, dit-il. Ni moi, ni mon encre. Bon. Alors parle. On t’écoute, au hameau. »',
    defeat:
      'Ta concentration se défait comme une page qu’on retourne : tu t’assieds dans la poussière, entier·e, la tête vide. Le berger te tend une gourde. « Mes sceaux retournent tout : ce qui pousse se fane, la pierre s’effrite, l’eau sèche. Lis ce qui est retourné, et réponds par ce qui revient. »',
    resolution: 5,
    concentration: 12,
    seals: [
      { draft: seal('seve', ['inversion']), line: '« Ce qui pousse se fane. C’est ainsi depuis que la Source nous a quittés. »' },
      { draft: seal('roche', ['inversion']), line: '« Les murs s’effritent. On les tient au gris, faute de mieux. »' },
      { draft: seal('onde', ['inversion', 'rayon']), line: '« Les puits sèchent. Regarde : celui-là, droit sur toi. »' },
      { draft: seal('souffle', ['inversion', 'temps']), line: '« Le vent tombe, un jour, et ne revient pas. Celui-ci tombera avec le suivant. »' },
      { draft: seal('echo', ['inversion', 'sphere']), line: '« Et le silence, partout. Personne ne monte plus aux Hameaux. »', hidden: true },
    ],
    requiresGlyphs: ['echo', 'voile', 'memoire', 'temps'],
    rewards: { savoir: 50, ink: 14, materials: { suie: 2, 'noix-galle': 1 } },
  },
  {
    id: 'd-grand-archiviste',
    title: 'Le second ancrage',
    opponent: 'archiviste',
    location: 'concile',
    intro:
      'Le vote a échoué. Mathurin Lescure, Grand Archiviste de l’Ordre, se lève du banc des maîtres, ouvre son étui, et en tire une plume d’argent que personne n’a vue servir depuis un siècle. Il ne tremble pas. Il a peur, mais il ne tremble pas. « Tu crois que je veux le mal du Dormeur ? Je veux un siècle. Un seul siècle de plus pour le Val. Je tracerai le second ancrage, avec ou sans le Concile — à moins que tu me prennes ma plume. »',
    outro:
      'Ton dernier contre défait sa Résonance au moment exact où elle tombe, et la plume d’argent roule sur les dalles du Concile. Le Grand Archiviste ne la ramasse pas. Il s’assied, très lentement, comme un vieil homme qu’il n’avait jamais accepté d’être. « Un siècle, dit-il. Je voulais seulement un siècle. » Personne n’a rien. Ysaline lui pose la main sur l’épaule.',
    defeat:
      'Deux sceaux tombent ensemble, l’un caché sous un Voile, et ta concentration se rompt. Tu restes à genoux sur les dalles, entier·e. Le Grand Archiviste ne trace pas l’ancrage : il attend, la plume levée, presque soulagé. « Relève-toi. Lis ce que je cache, et garde un contre pour ce qui vient en retard. »',
    resolution: 6,
    concentration: 14,
    seals: [
      { draft: seal('roche', ['ancrage', 'persistance', 'equilibre'], 'double'), line: '« Voilà ce que je propose : une pierre, ancrée, permanente. Le second ancrage. Regarde-le bien. »' },
      { draft: seal('givre', ['temps', 'persistance']), line: '« Un hiver qui viendra, que tu le veuilles ou non. Il tombera avec le suivant. »' },
      { draft: seal('lueur', ['inversion', 'rayon']), line: '« L’ombre où l’Ordre a rangé la faute des sept. »', hidden: true },
      { draft: seal('onde', ['givre', 'liaison'], 'double'), line: '« La glace qui tiendra la crue. Un siècle de glace. »', hidden: true },
      { draft: seal('echo', ['roche', 'liaison', 'temps'], 'double'), line: '« Et la montagne qui tremble… plus tard. »', hidden: true },
      { draft: seal('flamme', ['souffle', 'liaison', 'rayon'], 'double'), line: '« Le feu qui court dans le Val, si le premier sceau cède. C’est cela que je vois, chaque nuit. »' },
    ],
    requiresGlyphs: ['echo', 'voile', 'memoire', 'temps'],
    rewards: { savoir: 60, ink: 20, materials: { 'pierre-lune': 2, 'poussiere-argent': 1 } },
  },
];

export const duelById = new Map(DUELS.map((d) => [d.id, d]));
