import type { LoreEntry } from '../core/types';

/**
 * Codex de l'acte 1. Les entrées `initial` sont visibles dès le prologue ;
 * les autres sont débloquées par les récompenses `lore: [...]` des quêtes,
 * leçons et rangs (moment suggéré indiqué en commentaire).
 * Chronologie : les années sont comptées « de l'Ordre » (an 1 = fondation).
 * L'année en cours est 853.
 */
export const LORE: LoreEntry[] = [
  // ───────────── Entrées initiales ─────────────
  {
    id: 'lore-val-de-velin',
    title: 'Le Val de Vélin',
    category: 'monde',
    initial: true,
    text: 'Une vallée longue et douce, creusée par la Vélise entre les montagnes de la Cime et les marais de l’Archipel. On y cultive le seigle, on y fait tourner des moulins et, chaque matin, une brume épaisse monte de la rivière pour ne se dissiper qu’à midi. Les gens du Val sont patients, un peu têtus, et persuadés que tout ce qui compte s’écrit. Ils n’ont pas tort : ici, la magie se dessine à l’encre, et l’on trouve dans chaque village un atelier de scribes à qui l’on commande une lampe qui ne s’éteint pas, un toit qui ne fuit plus ou un champ protégé du gel.',
  },
  {
    id: 'lore-brumeval',
    title: 'Brumeval',
    category: 'lieux',
    initial: true,
    text: 'Le village aux toits d’ardoise serré contre la Vélise, avec son pont en dos d’âne, sa halle du jeudi et sa papeterie qui sent la colle de peau. Brumeval vit de la rivière : du moulin de Mère Galoche, des barges qui descendaient autrefois vers le confluent, et du papier qu’on fabrique ici depuis six générations. Le village a une particularité qui fait sa fierté : une Source d’Encre, l’une des sept que compte le Val. C’est pour elle que l’Ordre a bâti la Plume Haute sur la colline, et c’est grâce à elle que les sceaux de Brumeval sont réputés jusqu’à la mer.',
  },
  {
    id: 'lore-plume-haute',
    title: 'L’atelier de la Plume Haute',
    category: 'lieux',
    initial: true,
    text: 'Une maison-tour de quatre étages, coiffée d’une girouette en forme de calame. Au rez-de-chaussée, la salle des pupitres et ses fenêtres rondes ; au premier, la réserve de pigments et les bocaux d’encre alignés par teinte ; au deuxième, les chambres des apprentis, où l’on dort sous les feuilles mises à sécher ; tout en haut, le cabinet de Maîtresse Ysaline, que personne n’ouvre sans frapper. Derrière la tour, dans une cour pavée, se trouve la margelle de la Source. Une règle est gravée au-dessus de la porte : « Ici, on rate. Puis on comprend. »',
  },
  {
    id: 'lore-magie-dessinee',
    title: 'La magie dessinée',
    category: 'magie',
    initial: true,
    text: 'Personne ne naît scribe. La magie du Val n’est pas un don mais un artisanat : un sort est un dessin, et un dessin s’apprend. Tout sceau se compose d’un cercle qui le contient, d’un cœur qui en porte l’essence — le feu, l’eau, le vent — et d’un anneau de glyphes qui dit comment cette essence se déploie, où elle va, combien de temps elle dure. Un sceau bien tracé fait exactement ce qu’il dit, ni plus ni moins. Un sceau mal tracé aussi, ce qui est souvent le problème. Comprendre un sceau, c’est pouvoir prédire son effet avant même que l’encre ait séché.',
  },
  {
    id: 'lore-ysaline',
    title: 'Maîtresse Ysaline Corvel',
    category: 'personnages',
    initial: true,
    text: 'Maîtresse de la Plume Haute depuis trente ans. À vingt-sept ans, elle était déjà archiviste de l’Ordre, au service de la plus grande bibliothèque de sceaux du Val — celle qui dort aujourd’hui sous l’Étang aux Hérons. Elle est arrivée à Brumeval quelques mois après la Grande Crue, seule, avec une malle de livres humides, comme simple compagnonne de l’ancien maître, et n’est jamais repartie. On la dit sévère : c’est inexact. Elle laisse ses apprentis se tromper autant qu’ils le veulent, sauf sur un point. Quiconque frôle un Interdit sous son toit découvre que sa voix, qui ne monte jamais, sait devenir très froide.',
  },
  {
    id: 'lore-trois-interdits',
    title: 'Les Trois Interdits',
    category: 'interdits',
    initial: true,
    text: 'Tout apprenti les récite avant de toucher un calame. Premier Interdit : ne jamais ancrer un sceau dans un être vivant. Deuxième Interdit : ne jamais effacer le sceau d’autrui sans son consentement. Troisième Interdit : ne jamais tracer un sceau qu’on ne sait pas lire. Ils ne figurent dans aucune loi du royaume ; ils sont plus anciens que lui. Les scribes ne les respectent pas par peur d’une sanction, mais parce que chacun d’eux a été écrit après une catastrophe que personne ne souhaite revoir. Le premier protège les corps, le deuxième protège le travail des autres, le troisième protège le monde de nos propres certitudes.',
  },
  {
    id: 'lore-source-encre',
    title: 'La Source d’Encre',
    category: 'magie',
    initial: true,
    text: 'N’importe quelle encre peut tracer un dessin ; seule l’encre vive peut tracer un sceau. Ce qui la rend vive, c’est une goutte d’eau des Sources : des résurgences minérales, noires et tièdes, qui sourdent au pied de la Cime et le long de la Vélise. Celle de Brumeval jaillit dans la cour de la Plume Haute, sous une margelle de pierre usée. Les nuits calmes, on l’entend murmurer — un bruit de pages qu’on tourne, disent les anciens. Chaque bocal d’encre de l’atelier contient une goutte de cette eau. Sans elle, les glyphes resteraient de simples traits sur du papier.',
  },
  {
    id: 'lore-ordre-scribes',
    title: 'L’Ordre des Scribes',
    category: 'histoire',
    initial: true,
    text: 'Fondé il y a huit cent cinquante-trois ans par les sept premiers scribes qui découvrirent les Sources, l’Ordre n’est ni une armée ni une église : c’est une confrérie d’ateliers. Il tient les registres des scribes reconnus, garde les Sources, conserve les sceaux anciens et veille au respect des Interdits. Ses rangs — novice, apprenti·e, compagnon·ne, scribe, maître·sse d’encre — se gagnent par le savoir, jamais par la naissance. Sa devise, gravée sur chaque registre, tient en quatre mots : « Lire avant de tracer. » Depuis la Grande Crue, l’Ordre est plus pauvre, plus discret, et ses archives sont en grande partie perdues.',
  },

  // ───────────── Chapitre 1 ─────────────
  {
    // Débloquée : fin de q1-bienvenue (premier cercle fermé).
    id: 'lore-anatomie-sceau',
    title: 'Anatomie d’un sceau',
    category: 'magie',
    text: 'Le cercle d’abord : il doit être fermé, sinon l’effet fuit par la brèche et se disperse n’importe où. Au centre, le cœur, qui donne l’élément. Autour, l’anneau, lu dans le sens des aiguilles d’une horloge : les formes disent l’espace (un trait, une bulle, un mur), les vecteurs disent le mouvement, les modulateurs disent la force et la durée. Les glyphes voisins se parlent : certains s’accordent et raffermissent le sceau, d’autres se querellent et le fragilisent. Un bon scribe ne cherche pas le sceau le plus puissant, mais le plus juste — celui qui fait la chose demandée avec le moins d’encre possible.',
  },
  {
    // Débloquée : fin de q1-bienvenue.
    id: 'lore-langue-sceaux',
    title: 'La langue des sceaux',
    category: 'magie',
    text: 'Chaque glyphe a un nom usuel et un nom inscrit, hérité des premiers scribes : Ignar pour la Flamme, Ondelle pour l’Onde, Venn pour le Souffle, Strah pour le Rayon, Magn pour l’Amplification. On ne les prononce pas pour lancer un sort — un sceau ne s’entend pas, il se lit — mais pour les nommer sans ambiguïté d’un atelier à l’autre. Certains noms sont des mots anciens : Strah veut dire « trait », Venir signifie « l’appel ». D’autres n’ont plus de sens connu. Les archivistes pensaient que la langue entière dormait aux Archives, sur des tablettes que la crue a emportées.',
  },
  {
    // Débloquée : fin de q1-bienvenue (présentations à l’atelier).
    id: 'lore-oriane',
    title: 'Oriane Vasselot',
    category: 'personnages',
    text: 'Fille d’un notaire de la ville basse, Oriane est arrivée à la Plume Haute il y a deux ans avec une lettre de recommandation, un compas neuf et la ferme intention d’être la meilleure. Elle l’est souvent. Ses formes sont si régulières qu’Ysaline s’en sert de modèles, ce dont Oriane ne se lasse pas de rappeler l’existence. Derrière la compétition, il y a autre chose : elle a vu, enfant, un sceau mal lu brûler la grange d’un voisin. Depuis, elle vérifie tout deux fois — y compris le travail des autres, surtout quand ils ne le lui demandent pas.',
  },
  {
    // Débloquée : fin de q1-bienvenue.
    id: 'lore-tibo',
    title: 'Tibo',
    category: 'personnages',
    text: 'Le plus jeune apprenti de la Plume Haute n’a pas été choisi : il s’est imposé. À sept ans, il a escaladé la tour pour regarder les cours par la fenêtre, puis il est revenu le lendemain, et le surlendemain, jusqu’à ce qu’Ysaline lui donne un pupitre « pour qu’il cesse au moins d’abîmer le lierre ». Orphelin élevé par toute la rue des Tanneurs, il est passionné par Sural, le glyphe d’Ascension, et rêve d’un sceau qui le ferait voler jusqu’à la Cime. Ses questions sont trop directes. Ses intuitions aussi.',
  },
  {
    // Débloquée : fin de q1-premieres-commandes (première encre fabriquée).
    id: 'lore-fabrication-encre',
    title: 'La fabrication de l’encre',
    category: 'magie',
    text: 'On concasse la noix de galle, on la laisse tremper trois nuits dans l’eau de pluie jusqu’à ce qu’elle rende son tanin. On y mêle la suie raclée au-dessus des lampes, qui donne le noir, puis un peu de gomme pour que le trait tienne. Enfin vient le geste qui distingue l’atelier de l’écritoire : une seule goutte d’eau de la Source, versée en dernier, en silence. L’encre change alors de reflet et devient vive. Les apprentis apprennent à reconnaître ce reflet à l’œil, car une encre morte trace des sceaux qui ne prennent pas — et l’on peut perdre une journée à chercher l’erreur ailleurs.',
  },
  {
    // Débloquée : fin de q1-premieres-commandes.
    id: 'lore-galoche',
    title: 'Mère Galoche',
    category: 'personnages',
    text: 'Personne ne se souvient de son prénom, et elle-même prétend l’avoir oublié. Mère Galoche tient le moulin de la Vélise depuis la mort de son mari et nourrit la moitié de Brumeval à crédit. C’est la meilleure cliente de la Plume Haute : une lampe pour le grenier, un souffle pour sécher la farine, une flamme pour le four quand le bois est humide. Elle paie en pain, en nouvelles et en remarques désobligeantes sur l’allure des apprentis. Elle a connu Ysaline à son arrivée, trempée et muette, et c’est elle qui l’a logée le premier hiver.',
  },
  {
    // Débloquée : fin de q1-premieres-commandes (ouverture des nouveaux lieux).
    id: 'lore-lisiere',
    title: 'La Lisière des Saules',
    category: 'lieux',
    text: 'À l’ouest de Brumeval, les champs s’arrêtent net devant une rangée de saules si vieux que leurs troncs se sont creusés. Au-delà commence la forêt de Vel, où l’Ordre n’a jamais eu d’atelier. Les saules pleurent une résine dorée dont on tire l’encre ambrée, et les fourrés abritent des graines de lumen qui luisent la nuit. Les promeneurs attentifs remarquent, sous l’écorce de certains arbres, des traits qui ne doivent rien au hasard : des sceaux très anciens, tracés avant les Interdits, que la sève a recouverts sans les effacer. Les jours de vent, ils chantent.',
  },
  {
    // Débloquée : fin de q1-premieres-commandes.
    id: 'lore-etang',
    title: 'L’Étang aux Hérons',
    category: 'lieux',
    text: 'Au sud du village, la Vélise s’attarde dans une cuvette grise où rien ne semble bouger, sauf les hérons. Les apprentis y viennent ramasser les plumes qui feront leurs meilleurs calames. L’étang n’existait pas il y a cinquante ans : à sa place s’élevaient les bâtiments des Archives de l’Ordre, sur une butte au bord de l’eau. Par temps très clair, à midi, on distingue au fond la ligne d’un toit et le reflet bleuté d’un sceau qui luit encore. Les pêcheurs n’y jettent jamais leurs filets. Ils disent qu’on y entend, certains soirs, quelqu’un tourner des pages.',
  },
  {
    // Débloquée : fin de q1-la-source (sceau gris sur la margelle).
    id: 'lore-sceau-gris',
    title: 'Le sceau gris de la margelle',
    category: 'histoire',
    text: 'Un cercle parfait, tracé à même la pierre de la margelle, d’une encre couleur de cendre mouillée. Son anneau porte des glyphes que personne à l’atelier ne sait lire : certains semblent tracés à l’envers, d’autres sont à demi grattés, comme si on avait écrit par-dessus un sceau effacé. Il ne brûle pas, ne luit pas. Il boit. Depuis qu’il est là, la Source baisse d’un doigt par nuit. Ysaline a interdit qu’on y touche — le Troisième Interdit s’applique aussi à l’effacement — et passe désormais ses nuits à le recopier, trait pour trait, dans un carnet qu’elle garde sur elle.',
  },
  {
    // Débloquée : fin de q1-la-source.
    id: 'lore-interdit-lire',
    title: 'Le Troisième Interdit : lire avant de tracer',
    category: 'interdits',
    text: '« Ne jamais tracer un sceau qu’on ne sait pas lire. » C’est le dernier des Interdits à avoir été écrit, et le premier qu’on enseigne. En l’an 340, un atelier de l’Archipel copia sans le comprendre un sceau trouvé sur une stèle ; il fit monter la mer dans trois villages avant qu’on parvienne à l’effacer. Depuis, la règle est simple : un glyphe dont on ignore le sens ne s’écrit pas, pas même « pour voir ». Elle vaut aussi pour l’effacement : défaire un sceau qu’on ne comprend pas peut libérer d’un coup tout ce qu’il retenait.',
  },
  {
    // Débloquée : passage au rang 1.
    id: 'lore-rangs-ordre',
    title: 'Les rangs de l’Ordre',
    category: 'monde',
    text: 'Le novice apprend à fermer un cercle. L’apprenti·e apprend à le remplir. Le compagnon ou la compagnonne reçoit un compas d’argent et trace le Cercle double, à cinq emplacements. Le ou la scribe est inscrit·e au registre de l’Ordre et peut ouvrir son propre atelier. Enfin, les maîtres et maîtresses d’encre apprennent le Cercle étoilé, à la lueur d’une seule bougie, et peuvent former des apprentis. On ne passe pas un rang par examen : on l’atteint quand on a accumulé assez de savoir, et le maître se contente de constater ce que tout l’atelier savait déjà.',
  },

  // ───────────── Chapitre 2 ─────────────
  {
    // Débloquée : fin de q2-la-roue-arretee.
    id: 'lore-moulin',
    title: 'Le Moulin de la Vélise',
    category: 'lieux',
    text: 'Le plus grand moulin du Val, avec sa roue à aubes plus haute que trois hommes et ses ailes de toile pour les jours où la rivière est basse. Il moud le seigle de six villages. Son axe porte un vieux sceau de Courant, Fluo, tracé il y a un siècle par un scribe que la famille de Galoche a payé en farine pendant vingt ans. C’est ce sceau qu’on a retrouvé recouvert d’un trait gris, la roue figée net au milieu d’un tour. Celui qui l’a fait connaissait le moulin, savait où frapper, et n’a pris ni grain ni argent.',
  },
  {
    // Débloquée : fin de q2-pierre-qui-chante.
    id: 'lore-carriere',
    title: 'La Carrière de Tharn',
    category: 'lieux',
    text: 'Une entaille blanche dans la colline de l’est, d’où l’on a tiré pendant des siècles la pierre de la Digue et des ponts. Ses parois sont veinées d’argent : la poussière qu’on y gratte donne l’encre argentée, plus puissante et plus capricieuse que l’encre commune. Le nom de la carrière vient de Tharn, le glyphe de la Roche, que les bâtisseurs gravaient au burin sur chaque bloc. Depuis peu, la roche y chante la nuit, d’une note grave qui fait trembler les vitres jusqu’à Brumeval. Une pierre ne chante pas d’elle-même : quelqu’un lui a appris.',
  },
  {
    // Débloquée : fin de q2-pierre-qui-chante.
    id: 'lore-digue',
    title: 'La Digue de Brumeval',
    category: 'histoire',
    text: 'Au printemps de l’an 619, à la fin de l’Hiver Long, la fonte des neiges de la Cime gonfla la Vélise au point de menacer tout le Val. Quarante scribes venus de chaque atelier se relayèrent une nuit entière pour tracer, sur des blocs de la Carrière de Tharn, le plus grand Rempart de Roche jamais écrit. Au matin, la Digue tenait. Elle tient toujours, et ses sceaux sont entretenus par la Plume Haute chaque automne. Quand la carrière s’est mise à chanter, ses blocs ont répondu, et l’on a compris que quelqu’un cherchait le point faible de la Digue.',
  },
  {
    // Débloquée : passage au rang 2 (ou fin de q2-la-roue-arretee).
    id: 'lore-hiver-long',
    title: 'L’Hiver Long',
    category: 'histoire',
    text: 'De l’an 611 à l’an 618, l’hiver ne quitta pas le Val. Les récoltes gelèrent sur pied sept années de suite et la Vélise resta prise sous la glace jusqu’en été. C’est alors que les ateliers codifièrent Hiems, le glyphe du Givre, non pour geler mais pour conserver : les greniers de l’Ordre gardèrent le grain intact pendant que le reste pourrissait, et l’on dit que le Val survécut grâce à ses scribes. On dit aussi, plus bas, que l’Ordre fit payer ce grain très cher, et que certains villages ne l’ont jamais pardonné. Les deux versions sont vraies.',
  },
  {
    // Débloquée : passage au rang 1 ou première encre spéciale fabriquée.
    id: 'lore-encres-speciales',
    title: 'Les encres de caractère',
    category: 'magie',
    text: 'L’encre commune suffit à presque tout ; les encres de caractère servent au reste. L’ambrée, faite de résine de saule fondue, rend le trait souple et pardonne les hésitations. L’argentée, chargée de paillettes de la Carrière de Tharn, donne au sceau plus de force mais le rend nerveux. La nocturne, broyée au clair de lune avec de la pierre de lune et des graines de lumen, est réservée aux scribes : elle porte des sceaux audacieux, au bord de la rupture. Les Ratureurs, eux, ont inventé une quatrième encre, la grise, que l’Ordre refuse de considérer comme une encre.',
  },
  {
    // Débloquée : fin de q2-ronces (ou à la rencontre de Jessamine, q1-premieres-commandes).
    id: 'lore-jessamine',
    title: 'Jessamine Drouet',
    category: 'personnages',
    text: 'L’herboriste de la Lisière soigne les fièvres, les entorses et les chagrins, dans cet ordre de difficulté. Elle n’a jamais porté de rang ni tenu de calame, et regarde l’Ordre avec une politesse prudente : sa grand-mère racontait comment les greniers de l’Hiver Long étaient restés fermés à son village. Pourtant elle lit les vieux sceaux de la forêt mieux que quiconque, parce qu’elle a passé sa vie à observer ce qu’ils font aux arbres qui les portent. C’est la première à avoir dit tout haut ce qu’Ysaline redoutait : que les ronces de la Lisière n’étaient pas naturelles.',
  },
  {
    // Débloquée : fin de q2-ronces.
    id: 'lore-sceaux-anciens',
    title: 'Les sceaux d’écorce',
    category: 'magie',
    text: 'Avant l’Ordre, avant les cercles bien fermés, des gens traçaient déjà des sceaux dans l’écorce des saules avec de la sève et de la suie. Ils ne connaissaient pas les Interdits : leurs sceaux sont ancrés dans les arbres vivants, et ceux-ci ont grandi autour d’eux pendant des siècles. Certains protègent encore la forêt de Vel ; d’autres ont rendu leur arbre fou, tordu, incapable de mourir. Jessamine les appelle « les vieux chanteurs » et les laisse en paix. Ils sont la preuve que l’on peut ancrer la magie dans le vivant, et la meilleure raison de ne jamais le faire.',
  },
  {
    // Débloquée : fin de q2-ronces.
    id: 'lore-interdit-effacer',
    title: 'Le Deuxième Interdit : ne pas effacer',
    category: 'interdits',
    text: '« Ne jamais effacer le sceau d’autrui sans son consentement. » Un sceau est le travail de quelqu’un, et souvent sa promesse : la lampe qui veille sur un berceau, la digue qui garde un village. L’effacer, c’est rompre cette promesse à la place de celui qui l’a faite. L’Interdit fut écrit en l’an 288, après la Querelle des Ateliers, quand deux maisons rivales de la Cime passèrent une saison à défaire les sceaux l’une de l’autre, jusqu’à ce qu’un pont s’effondre sous une procession. Les Ratureurs ont fait de cette transgression leur nom, leur méthode et leur encre.',
  },
  {
    // Débloquée : fin de q2-ronces (drapeau ratureurs-nommes).
    id: 'lore-ratureurs',
    title: 'Les Ratureurs',
    category: 'histoire',
    text: 'Le mot circulait dans les ateliers depuis la Grande Crue, à voix basse : des scribes renégats qui effacent les sceaux des autres pour en récupérer l’encre. Une encre lavée, grise, qui garde la mémoire de ce qu’elle a été et peut être retracée sans goutte de Source. Les Ratureurs ancrent leurs sceaux dans le vivant, effacent sans demander, tracent des glyphes que l’Ordre a choisi d’oublier. Ils se disent libérateurs : selon eux, les Interdits ne protègent que le pouvoir de l’Ordre sur les Sources. Pendant cinquante ans, on les a crus dispersés. Les sceaux gris du Val prouvent le contraire.',
  },

  // ───────────── Chapitre 3 ─────────────
  {
    // Débloquée : fin de q3-le-phare-eteint.
    id: 'lore-phare',
    title: 'Le Vieux Phare',
    category: 'lieux',
    text: 'Un phare de rivière, trapu, bâti au confluent de la Vélise et de la Morne pour guider les barges dans la brume. Sa lanterne portait un sceau de Lueur, Lumen, renouvelé chaque année par les scribes des Archives voisines. Après la crue, plus personne ne l’a renouvelé, et la lanterne s’est éteinte un soir d’automne sans que personne ne s’en aperçoive, sauf Basile, qui s’y est installé. Depuis, les barges ne descendent plus jusqu’au confluent. Du haut de la galerie, par temps clair, on voit pourtant toute la vallée, jusqu’aux neiges de la Cime.',
  },
  {
    // Débloquée : fin de q3-le-phare-eteint.
    id: 'lore-basile',
    title: 'Basile Fanal',
    category: 'personnages',
    text: 'Archiviste en second des Archives de l’Ordre, Basile travaillait aux côtés d’Ysaline la nuit de la Grande Crue. Il est resté le dernier à l’intérieur, pour fermer les portes de Seuil, et en est ressorti à l’aube, les yeux brûlés par un éclat de sceau rompu. Il voit aujourd’hui des formes et des lumières, rien de plus, et lit les sceaux du bout des doigts. Il n’a jamais voulu d’atelier. Il garde le phare, parle aux hérons et attend, dit-il, « que quelqu’un revienne chercher les livres ». Lui et Ysaline ne se sont pas adressé la parole depuis cinquante ans.',
  },
  {
    // Débloquée : fin de q3-le-phare-eteint.
    id: 'lore-grande-crue',
    title: 'La Grande Crue',
    category: 'histoire',
    text: 'Dans la nuit du 9 au 10 brumaire de l’an 803, la Vélise sortit de son lit sans qu’aucune pluie l’explique. L’eau contourna la Digue par un vieux bras asséché et s’engouffra dans la cuvette où se dressaient les Archives de l’Ordre. Les scribes présents eurent le temps de tracer un Rempart autour de la salle des registres, puis de fuir. Au matin, il n’y avait plus qu’un étang. Officiellement, la crue fut une catastrophe naturelle. Basile a toujours soutenu que le sceau de dérivation qui protégeait le vieux bras avait été effacé ce soir-là. Personne ne l’a cru. Ysaline n’a rien dit.',
  },
  {
    // Débloquée : fin de q3-sous-les-eaux (drapeau archives-ouvertes).
    id: 'lore-archives',
    title: 'Les Archives englouties',
    category: 'lieux',
    text: 'Sous l’Étang aux Hérons, une bulle d’air tient encore, retenue par le Rempart tracé dans l’urgence il y a cinquante ans. On y descend par l’ancien escalier des copistes, entre des murs qui suintent. Les salles hautes sont perdues ; la salle des registres, elle, est intacte : des rayonnages de tablettes, des liasses de sceaux originaux, les registres de tous les scribes depuis l’an 1. Chaque porte porte un Lim, le glyphe du Seuil, que seuls les gardiens savent apaiser. Quelqu’un est venu ici avant toi, récemment : des pages manquent, découpées net, et une flaque d’encre grise sèche sur un pupitre.',
  },
  {
    // Débloquée : fin de q3-sous-les-eaux.
    id: 'lore-fondation',
    title: 'Les sept premiers scribes',
    category: 'histoire',
    text: 'Le récit officiel tient en une page : sept voyageurs remontèrent la Vélise jusqu’à la Cime, y trouvèrent la première Source et comprirent que son eau donnait vie aux dessins. Ils fondèrent l’Ordre pour partager ce savoir et le protéger. Le registre original, retrouvé dans la salle des registres des Archives, est plus long. Plusieurs feuillets ont été découpés, mais ceux qui restent parlent d’un « pacte passé sous la Cime », d’un « sommeil qu’il ne faut pas troubler » et d’un premier sceau dont la description a été soigneusement raturée — à l’encre noire, par l’Ordre lui-même, bien avant les Ratureurs.',
  },
  {
    // Débloquée : drapeau premier-interdit, ou leçon l-interdits.
    id: 'lore-interdit-ancrer',
    title: 'Le Premier Interdit : ne pas ancrer',
    category: 'interdits',
    text: '« Ne jamais ancrer un sceau dans un être vivant. » Hald, le glyphe d’Ancrage, fixe un sceau dans ce qui le porte, pour qu’il dure autant que son support. Sur une pierre, c’est une digue. Sur une lanterne, c’est un phare. Dans un corps, c’est une prison : le sceau grandit avec la chair, se tord avec elle et ne peut plus être effacé sans blesser. En l’an 212, au terme de ce qu’on appela la Saignée, l’Ordre recensa plus de trois cents Marqués — des gens dans lesquels des scribes avaient ancré force, docilité ou jeunesse. Le Premier Interdit fut écrit le lendemain, et il est le seul que l’Ordre ait jamais puni de bannissement.',
  },
  {
    // Débloquée : fin de q3-la-plume-grise (drapeau plume-grise-rencontree).
    id: 'lore-plume-grise',
    title: 'La Plume Grise',
    category: 'personnages',
    text: 'Elle signe ses sceaux d’une plume tracée en trois traits, au gris de l’encre lavée. Elle connaît les registres de l’Ordre, les portes des Archives, les failles de la Digue et la voix d’Ysaline. Elle ne tue pas, n’abîme que ce qu’elle juge nécessaire et parle aux apprentis comme à des égaux. Sa conviction est simple et terrible : l’Ordre a bâti les Interdits pour cacher qu’il les avait lui-même violés le premier, et les Sources se meurent à cause de ce mensonge. Elle ne demande pas qu’on la croie. Elle demande qu’on aille voir. Puis elle est partie vers la Cime.',
  },
  {
    // Débloquée : fin de q3-la-plume-grise (drapeau fin-acte-1).
    id: 'lore-cime',
    title: 'La Cime des Vents',
    category: 'lieux',
    text: 'Le sommet où naît la Vélise, au-dessus des derniers alpages, battu par des vents qui ne retombent jamais. C’est là que les sept premiers scribes trouvèrent la première Source, et là que l’Ordre tenait son concile avant de descendre dans la vallée. Il n’y a plus là-haut qu’un monastère d’ardoise à moitié abandonné, quelques bergers et une source gelée en permanence. Les bergers disent que, les nuits de grand vent, on entend la montagne respirer. Seuls les maîtres et maîtresses d’encre ont le droit d’y monter. La Plume Grise, elle, n’a jamais demandé la permission.',
  },
];

export const loreById = new Map(LORE.map((l) => [l.id, l]));
