import type { LoreEntry } from '../core/types';

/**
 * Codex des actes 1 à 3. Les entrées `initial` sont visibles dès le prologue ;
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

  // ───────────── Acte 2 — La Cime des Vents ─────────────
  {
    // Débloquée : fin de q4-depart (lieu col).
    id: 'lore-col',
    title: 'Le Col des Échos',
    category: 'lieux',
    text: 'Une entaille entre deux falaises de schiste, si étroite qu’on y voit le ciel comme un ruban. Chaque bruit y revient sept fois : les muletiers disent que la montagne compte ceux qui passent. Pendant trois siècles, une cloche de bronze grande comme une barque y a guidé les caravanes de sel dans la tourmente, portée par un sceau d’Écho que l’Ordre rechargeait chaque automne. Le long du chemin, des bornes de pierre se répondaient d’une note à l’autre. Après la Grande Crue, l’encre vive n’est plus montée. La cloche s’est tue en 807. Depuis, on passe le Col en silence, et l’on compte ses pas.',
  },
  {
    // Débloquée : fin de q4-le-col (duel d-sentinelle).
    id: 'lore-sentinelle',
    title: 'La Sentinelle grise',
    category: 'personnages',
    text: 'Aubin Clergue a sonné la cloche du Col pendant vingt ans, comme son père avant lui. Il sent la corde, le suif et la neige mouillée, et porte au cou un sifflet d’os qui servait à appeler les mules perdues. L’hiver 807, faute d’encre vive, le sceau de la cloche s’est éteint ; la caravane du sel, que menait sa sœur, s’est perdue à trois cents pas du clocher. Quand une femme en gris lui a offert une encre sans Source, il a accepté, et il a fait taire sa propre cloche pour que l’Ordre apprenne ce que coûte le silence. Désarmé, il l’a fait sonner de nouveau.',
  },
  {
    // Débloquée : leçon l-echo-voile, ou fin de q4-guetteurs.
    id: 'lore-echo-silence',
    title: 'Resonn et son revers',
    category: 'magie',
    text: 'Resonn, l’Écho, est un cœur de son : trois arcs emboîtés, comme des ondes autour d’une pierre jetée. Il fait sonner ce qui peut sonner, sonde les creux en Sphère et, lié à la Roche, donne une Résonance qui défait la pierre déjà fissurée. Les copistes affirment qu’un Écho bien fermé répond encore des siècles plus tard, quand on prononce son nom près de lui. Retourné par un Revers, il devient Silence : une alarme muette, des pas qui ne font plus de bruit sur l’ardoise. Les scriptoriums en tracent un à chaque porte. Les Ratureurs du Col, eux, en ont couvert une cloche entière.',
  },
  {
    // Débloquée : fin de q4-guetteurs.
    id: 'lore-voile-comediens',
    title: 'Velum et les comédiens',
    category: 'magie',
    text: 'Avant d’être un glyphe de l’Ordre, Velum était un secret de tréteaux. Les troupes ambulantes le traçaient au dos de leurs toiles peintes pour faire croire à des orages, à des dragons de carton, à des reines. En l’an 516, la troupe des Gens de Morne arriva dans un village assiégé par une bande de pillards et simula, une nuit entière, l’incendie de toutes les granges. Les pillards s’enfuirent ; pas une poutre n’avait brûlé. L’Ordre admit Velum l’année suivante, à contrecœur. Un Voile ne touche rien et ne brise rien : il ne trompe que ce qui regarde. C’est la magie la plus douce pour faire reculer.',
  },
  {
    // Débloquée : leçon l-duel, ou fin de q4-le-col.
    id: 'lore-duels',
    title: 'Les duels de sceaux',
    category: 'histoire',
    text: 'Après la Querelle des Ateliers et le pont effondré de l’an 288, les copistes proposèrent une manière de se disputer qui ne tue personne : le duel de sceaux, ou « vieille manière ». Deux scribes se font face, chacun à sa table. L’un trace, l’autre lit, puis répond : un contre-sceau qui défait, un Rempart qui pare, un Miroir qui renvoie. Le duel s’arrête quand l’un des deux est désarmé — sa plume tombée, son encre épuisée, son dernier cercle défait. Blesser est une faute qui fait perdre le duel et le rang. On salue à la fin en échangeant les calames, pour se rappeler qu’on a lu la main de l’autre.',
  },
  {
    // Débloquée : fin de q4-le-col (lieu monastere).
    id: 'lore-monastere',
    title: 'Le Monastère des Copistes',
    category: 'lieux',
    text: 'Accroché à la montagne comme une hirondelle à un mur, le Monastère compte quarante cellules et n’abrite plus que neuf copistes. Depuis l’an 31, ils recopient chaque registre de l’Ordre en double, parce que l’eau monte et que le feu prend, et qu’une montagne ne brûle pas. Depuis que les Archives ont été englouties, leurs doubles sont devenus les seuls. Le scriptorium sent la cire froide, la noix de galle et la soupe aux orties. Dans la salle des doubles, voûtée et glaciale, reposent des pages que l’Ordre avait demandé d’oublier. Les copistes ne les ont jamais détruites : un copiste recopie, il ne choisit pas.',
  },
  {
    // Débloquée : fin de q5-copistes.
    id: 'lore-anselme',
    title: 'Frère Anselme Verjus',
    category: 'personnages',
    text: 'Prieur des Copistes depuis quarante ans, Anselme récite de mémoire des registres entiers, jusqu’aux onze chèvres du folio 212 des dîmes en nature. Ses manches sont noires jusqu’aux coudes, sa voix ne dépasse jamais un murmure de scriptorium, et il laisse sécher les gouttes tombées sur sa page sans les essuyer, ce qu’aucun copiste ne fait. En l’an 802, une jeune apprentie est montée de nuit lui demander ce que cachait le registre de fondation. Il lui a répondu qu’une page était raturée aux Archives et qu’on ne la lirait jamais. Il croyait fermer une porte. Elle y a vu un chemin.',
  },
  {
    // Débloquée : fin de q5-copistes (leçon l-memoire-temps).
    id: 'lore-memoire-copistes',
    title: 'Mnem, le livre qui se souvient',
    category: 'magie',
    text: 'Les copistes ont inventé Mnem par paresse, disent-ils, et par humilité. Un frère qui recopie mille fois le même sceau finit toujours par en rater un ; un sceau qui se souvient de lui-même ne se rate pas. Tracé comme un livre ouvert, le glyphe de Mémoire garde l’effet qu’il vient de produire, et permet de le rappeler une fois, sans encre, ailleurs. Mais il garde aussi, plus faiblement, la trace de ce qu’il a recouvert. C’est ainsi que les copistes lisent sous les ratures. La Mémoire vit au passé et refuse le Temps : on dit qu’ils se disputent comme deux vieux frères au chapitre.',
  },
  {
    // Débloquée : fin de q5-pages-raturees.
    id: 'lore-hora',
    title: 'Hora et la page raturée',
    category: 'magie',
    text: 'Hora, le Temps, est le dernier glyphe codifié par l’Ordre : un cercle traversé de deux aiguilles, une horloge sans heure. Il diffère l’effet d’un sceau jusqu’au lancer suivant. La page de sa découverte, longtemps raturée, raconte qu’en l’an 702 le copiste Odon Bréchet monta à la Cime pour relever le premier sceau, et trouva en son cœur un glyphe inconnu. Il le recopia, le nomma, et nota dans la marge : « Le premier sceau ne fait pas dormir. Il diffère le réveil. Chaque Source en paie l’heure. » L’Ordre enseigna Hora et ratura la marge. Personne ne devait savoir d’où il venait.',
  },
  {
    // Débloquée : fin de q5-registre.
    id: 'lore-registre-rature',
    title: 'Sous la rature',
    category: 'histoire',
    text: 'Le double du registre de fondation, recopié en l’an 31, est le plus ancien livre du Monastère. Une ligne y est barrée d’encre noire, comme aux Archives. Rappelée par un sceau de Mémoire, l’encre ancienne remonte sous la rature, lentement, comme un poisson vers la surface : « Nous, sept, avons ancré le premier sceau dans Celui qui dort sous la Cime, pour que son sommeil dure et que sa sève coule vers le Val. Ce que nous avons fait, que nul ne le refasse. » La rature date du lendemain de la Saignée, en l’an 212. L’archiviste qui l’a tracée a signé au bas de la page, d’une main qui tremblait.',
  },
  {
    // Débloquée : fin de q6-le-dormeur.
    id: 'lore-sept-fondateurs',
    title: 'Les sept mains',
    category: 'histoire',
    text: 'Le registre rappelé sous la rature donne enfin leurs noms : Aldric le passeur, Bérangère la verrière, Corentin et Doucette, frère et sœur, Ermeline l’herboriste, Fulcran le sonneur et Gisle, la plus jeune, qui savait lire. Sept voyageurs fuyant une famine, qui trouvèrent sous la Cime une eau dorée qui battait comme un cœur, et sous l’eau, quelque chose de vivant, blessé ou mourant. Ils ne savaient pas ce qu’ils faisaient ; ils l’ont fait quand même, à sept mains, pour que leurs enfants mangent. Le Dormeur, qui ne dit presque rien, les nomme encore : « sept mains… qui tiennent… depuis longtemps ».',
  },
  {
    // Débloquée : fin de q6-le-dormeur.
    id: 'lore-verite-ordre',
    title: 'La faute fondatrice',
    category: 'interdits',
    text: 'L’Ordre des Scribes est né d’un ancrage dans le vivant. Le premier sceau de la Cime retient le réveil du Dormeur, et les Sources du Val sont la sève qui coule de lui pendant qu’il dort. Deux siècles plus tard, après la Saignée, l’Ordre écrivit le Premier Interdit pour que personne ne refasse ce que les fondateurs avaient fait — et ratura la ligne qui le prouvait, pour que personne ne puisse dire : « eux l’ont fait, pourquoi pas moi ? » Les deux gestes datent du même jour, de la même main. L’un protégeait le monde. L’autre protégeait l’Ordre. On les a confondus pendant six siècles.',
  },
  {
    // Débloquée : fin de q6-ascension (la Cime vue de près).
    id: 'lore-cime-sommet',
    title: 'La Cime, vue de près',
    category: 'lieux',
    text: 'Vue d’en bas, la Cime est un sommet. Vue de l’arête, c’est un dos : une longue crête de glace bleue, trop régulière, qui se soulève à peine et retombe toutes les heures. Le vent n’y descend pas du ciel, il monte de dessous, tiède et sentant le fer. Au centre d’un cirque gelé bat la première Source, une eau dorée et épaisse sous la glace. Autour d’elle, gravé dans la roche sur cent pas, le premier sceau : un Cercle étoilé, Hald à chaque branche, Hora au cœur. Son encre a huit cent cinquante-trois ans. Elle se craquelle comme une vieille argentée qui ternit.',
  },
  {
    // Débloquée : fin de q6-le-dormeur.
    id: 'lore-dormeur',
    title: 'Le Dormeur',
    category: 'monde',
    text: 'On ne le voit pas. On le devine à la pente d’un glacier, à une chaleur sous la neige, à une inspiration qui traverse la montagne et dure le temps de compter jusqu’à cent. Il est plus vieux que l’Ordre, peut-être plus vieux que le Val. Il ne parle qu’en reprenant les mots qu’on lui adresse, dans un autre ordre, comme un Écho qui réfléchirait. Les Sources sont sa sève ; chaque sceau tracé à l’encre vive depuis huit siècles a bu un peu de lui. Le premier sceau s’use. Bientôt, il s’éveillera ou il s’éteindra. Il ne demande ni chaînes ni délivrance : il demande qu’on lui demande.',
  },
  {
    // Débloquée : fin de q6-plume-grise (drapeau fin-acte-2).
    id: 'lore-isaure',
    title: 'Isaure Vellane',
    category: 'personnages',
    text: 'Née à Sorbiers-sur-Morne, entrée aux Archives à onze ans comme unique apprentie d’Ysaline Corvel. Le registre de l’an 799 la décrit en six mots : « trait vif ; lit vite ; demande pourquoi ». En 802, elle apprend d’Anselme qu’une page de fondation est raturée. La nuit du 9 brumaire 803, elle efface le sceau de dérivation du vieux bras pour éloigner les gardiens des registres ; elle a mal lu une seule ligne, et l’eau engloutit ce qu’elle voulait lire. Crue morte, elle devient la Plume Grise. À la Cime, désarmée par l’apprenti·e de sa maîtresse, elle a tendu sa plume par le manche.',
  },
  {
    // Débloquée : fin de q5-copistes, ou premier flacon vieilli de quatre jours.
    id: 'lore-encres-vieillies',
    title: 'Les encres qui vieillissent',
    category: 'magie',
    text: 'Au mur du scriptorium, chaque flacon porte une date à la craie : les copistes savent qu’une encre a un âge. L’ambrée mûrit comme un vin et, passé quatre jours, tient mieux le cercle. L’argentée ternit au bout de cinq : la poussière d’argent s’alourdit et le sceau perd un peu de force. La nocturne, nerveuse au sortir du mortier, s’apaise après trois nuits et devient la plus docile de toutes. « Ne trace jamais avec une encre dont tu ne connais pas la date », dit Anselme. Le premier sceau de la Cime, lui, a été tracé avec une encre de huit siècles.',
  },

  // ───────────── Acte 3 — Le Nouveau Pacte ─────────────
  {
    // Débloquée : fin de q7-retour (scène s-plume-d-isaure).
    id: 'lore-isaure-apres-cime',
    title: 'Isaure, après la Cime',
    category: 'personnages',
    text: 'Elle est redescendue de la Cime sans plume, sans liens et sans promesse, à quelques pas derrière ceux qui l’avaient désarmée. Le Val la croyait morte depuis cinquante ans ; Mère Galoche a jeté des fleurs dans la Vélise pour elle en 803. À Brumeval, on lui a donné la grange, une porte qu’on ne ferme pas à clef, et personne pour la garder. Isaure Vellane parle peu, mange en lisant comme à onze ans, et appuie toujours un peu trop sur le bec : sa plume d’acier est usée d’un seul côté. Elle ne demande pardon à personne. Elle répond, quand on lui pose une question.',
  },
  {
    // Débloquée : fin de q7-retour (le lieu `hameaux` s’ouvre).
    id: 'lore-hameaux-gris',
    title: 'Les Hameaux gris',
    category: 'lieux',
    text: 'Le long de la Morne, en aval de Brumeval, une dizaine de villages ont cessé d’attendre l’encre de l’Ordre : Sorbiers-sur-Morne, Cendrelles, le Gué-aux-Ânes. Quand leur Source s’est tue, on leur a promis des flacons qui ne sont jamais venus. Une femme en gris leur a appris à faire autrement. On les reconnaît de loin à leurs fumées, minces et couleur de cendre, et de près à leurs toits : plus un seul sceau de pluie, tous grattés pour en tirer de l’encre. Dans les halles, les flacons gris s’alignent comme des économies. Personne n’y est méchant. Tout le monde y a froid.',
  },
  {
    // Débloquée : fin de q7-hameaux-gris (duel d-hameau).
    id: 'lore-encre-grise',
    title: 'L’encre grise, vue de près',
    category: 'magie',
    text: 'L’encre des Ratureurs ne vient d’aucune Source. On l’obtient en effaçant un sceau existant au Revers, puis en recueillant ce qui en reste : une encre lavée, couleur de cendre mouillée, qui sent le métal froid et ne garde jamais tout à fait le reflet de l’encre vive. Elle trace bien. Elle trace même vite. Mais chaque flacon gris est un toit qui fuit, un champ sans sceau de gel, une borne qui ne chante plus. À Sorbiers, la lavandière Mahaut Brisset l’a résumé en une phrase : « Elle n’a pas besoin de Source. Elle a seulement besoin qu’il reste quelque chose à effacer. »',
  },
  {
    // Débloquée : fin de q7-la-voix-de-jessamine.
    id: 'lore-voix-du-val',
    title: 'La voix de la Lisière',
    category: 'personnages',
    text: 'Jessamine Drouet n’a jamais signé un registre de l’Ordre, et c’est précisément pour cela que le Val l’écoute. Quand la vérité sur la fondation est redescendue de la Cime, c’est à sa cabane de saule qu’on est venu la porter, pas à un atelier. Elle connaît les bateliers par leur prénom, les marchés par leur jour et les vieux sceaux d’écorce par leur chanson. Elle dit qu’une vérité est comme une graine : on ne choisit pas où elle tombe, mais on choisit de la semer, ou de la mettre à sécher la tête en bas, en attendant. Elle sait que les deux ont un prix.',
  },
  {
    // Débloquée : drapeau chapitre-8 (scène s-concile) ou fin de q8-concile.
    id: 'lore-concile',
    title: 'Le Concile de la Cime',
    category: 'histoire',
    text: 'Dans les premiers siècles, les maîtres des sept Sources montaient chaque automne siéger dans la salle d’ardoise de la Cime, au-dessus du premier sceau. Le dernier Concile s’y tint en l’an 212, au lendemain de la Saignée : il écrivit le Premier Interdit et ratura la ligne des fondateurs. Personne n’y est remonté depuis. En 853, le Grand Archiviste le rouvre sous des bâches de toile cirée tendues par les gens du Col, sept sièges de pierre en demi-cercle et des lampes qu’on n’ose pas éteindre. La règle de l’an 1, jamais raturée, y reconnaît la parole de tout maître ou maîtresse d’encre, quel que soit son âge.',
  },
  {
    // Débloquée : fin de q8-concile.
    id: 'lore-second-ancrage',
    title: 'Le second ancrage',
    category: 'interdits',
    text: 'La proposition du Grand Archiviste tient en une phrase : tracer, par-dessus le premier sceau, un second Cercle étoilé, Hald à chaque branche, ancré et permanent. Les Sources remonteraient, les lampes du Val brûleraient comme avant, et le réveil du Dormeur serait repoussé d’un siècle. Le calcul est juste, et c’est ce qui le rend terrible. Car un second ancrage, c’est exactement ce que les fondateurs ont fait, et ce que le Premier Interdit défend depuis 212. Isaure l’a dit au Concile sans détour : refaire la faute pour ne pas avoir à l’avouer. Lors du vote, trois maîtres ont dit oui, trois ont dit non. Le septième s’est abstenu.',
  },
  {
    // Débloquée : fin de q8-le-grand-archiviste (duel d-grand-archiviste).
    id: 'lore-archiviste',
    title: 'Mathurin Lescure',
    category: 'personnages',
    text: 'Le Grand Archiviste de l’Ordre a soixante-dix ans, une robe noire qu’il brosse chaque matin et un trousseau de clefs qui n’ouvrent plus rien. En 803, à vingt ans, il tenait la porte de la salle des registres pendant que l’eau montait ; Basile Fanal l’a tiré par le col quand elle lui arrivait au menton. Depuis, chaque automne, il descend voir la Digue la nuit et compte les blocs. Il n’a jamais voulu de pouvoir. Il a voulu un siècle sans entendre l’eau. Désarmé au bord du cirque, il a tendu à l’apprenti·e de la Plume Haute une petite clef de laiton verdi.',
  },
  {
    // Débloquée : fin de q8-le-grand-archiviste, ou drapeau sept-mains.
    id: 'lore-sept-mains-tradition',
    title: 'La levée à sept mains',
    category: 'magie',
    text: 'Le registre des procédures des Archives, folio 9, décrit un rituel que personne n’a jamais employé : la levée d’un sceau à plusieurs mains. Un sceau tracé à sept mains ne se défait qu’à sept mains, chacune reprenant une branche, trait par trait, au rythme des autres. Une huitième main, seule, trace le cœur du sceau neuf. Les copistes en ont tiré un proverbe : « Celui qu’on laisse compte autant que ceux qu’on prend. » Car choisir sept scribes parmi ceux qu’on aime, c’est toujours en laisser un sur le bord, et ce scribe-là porte, lui aussi, une part du sceau : celle de tenir ce qui reste en bas.',
  },
  {
    // Débloquée : fin de q9-la-source (le lieu `source`).
    id: 'lore-source-sous-cime',
    title: 'La Source sous la Cime',
    category: 'lieux',
    text: 'Sous le cirque gelé, une faille descend en pente douce vers la vraie Source, celle dont la première n’est que l’affleurement. L’air y est tiède, humide, et sent le miel et le fer. Les parois ne sont pas de pierre : elles sont lisses, chaudes, et elles battent sous la main. Tout au fond, une eau dorée emplit une vasque si grande qu’on n’en voit pas l’autre bord, et sa lumière ne fait pas d’ombre. Tibo, le premier, a dit ce que tout le monde pensait : « C’est comme poser l’oreille sur le dos de quelqu’un qui dort. » Isaure y était descendue une fois. Elle n’avait pas osé aller au fond.',
  },
  {
    // Débloquée : fin de q9-la-source.
    id: 'lore-premier-sceau-de-pres',
    title: 'Le premier sceau, par en dessous',
    category: 'histoire',
    text: 'Vu de la Source, le premier sceau est gravé à l’envers dans la voûte, comme un texte qu’on lirait au travers du papier. Ses sept branches s’enfoncent dans la chair de la montagne ; à chacune, un Hald tient comme un clou dans une poutre. Au cœur, Hora bat au même rythme que la Source, et l’on comprend enfin ce qu’Odon Bréchet avait noté en marge : le sceau ne fait pas dormir, il diffère. L’encre de huit siècles s’y craquelle. Les traits gris d’Isaure y font des cicatrices fraîches. Vu de dessous, a dit l’apprenti·e de la Plume Haute, ce n’est pas un sceau de sommeil : c’est une main posée sur une bouche.',
  },
  {
    // Débloquée : leçon l-pacte.
    id: 'lore-pacte-consenti',
    title: 'Le pacte consenti',
    category: 'magie',
    text: 'Aucun registre ne contenait ce sceau avant 853. Les fondateurs avaient écrit un ordre ; le pacte consenti écrit une question. Dans un Cercle étoilé, Resonn porte la demande, Lim ménage une porte que l’autre peut refuser d’ouvrir, Sui fait du sceau une réponse plutôt qu’un commandement, Pesh garde la balance entre ce qu’on prend et ce qu’on rend, et Hora laisse au réveil le temps d’être un réveil, et non une crue. Ni Hald, ni Revers : on n’ancre pas, on n’arrache pas. Le sceau n’est complet que si l’autre répond. C’est le seul sceau du Val qui puisse échouer parce qu’on lui a dit non.',
  },
  {
    // Débloquée : leçon l-pacte.
    id: 'lore-deuxieme-interdit-consentement',
    title: 'Le Deuxième Interdit, relu',
    category: 'interdits',
    text: '« Ne jamais effacer le sceau d’autrui. » Depuis la Querelle des Ateliers de 288, on lisait le Deuxième Interdit comme une règle de propriété : chaque scribe répond de ses sceaux, nul n’y touche. À la Source, Ysaline, Isaure et Anselme en ont proposé une autre lecture, plus vieille que l’Ordre : on ne défait pas ce qui tient quelqu’un sans le consentement de celui qu’il tient. Basile l’avait dit aux Archives sans le savoir : le seul sceau qu’on puisse effacer sans demander à personne, c’est le sien. Le premier sceau n’appartient plus aux fondateurs. Il appartient, d’abord, à Celui qui dort dessous. C’est à lui qu’on demande.',
  },
];

export const loreById = new Map(LORE.map((l) => [l.id, l]));
