import type { EndingFragment } from '../core/types';

/**
 * Épilogue composé de l’acte 3 (voir docs/COUNCIL.md, « Épilogue composé », et docs/LORE.md).
 *
 * Tous les fragments dont la condition est remplie sont joués, dans l’ordre de ce tableau,
 * après le drapeau `fin-acte-3`. Chaque « tableau » forme un groupe dont les variantes
 * sont mutuellement exclusives (drapeaux de choix complémentaires, `handsInclude` /
 * `handsExclude`, `notFlags`) : un seul fragment par groupe est joué, quelle que soit la
 * combinaison (voir tests/unit/endings.test.ts).
 *
 *  1. Ouverture, selon la nature du sceau final : `pacte-consenti` | `second-ancrage` | `effacement`.
 *  2. Isaure et Ysaline : réconciliation (plume rendue + Isaure parmi les mains, hors second ancrage),
 *     plume gardée, second ancrage, Isaure laissée hors des mains.
 *  3. Ysaline hors des mains (facultatif).
 *  4. La Plume Haute : Oriane maîtresse | Ysaline reste (Oriane parmi les mains) | Ysaline reste
 *     (Oriane laissée en bas, gardienne de la Source).
 *  5. Tibo : à la Cime (parmi les mains) | à la Plume Haute.
 *  6. Le Val et Jessamine : vérité répandue | réservée.
 *  7. L’Ordre, Anselme et le Grand Archiviste : voix au Concile | silence.
 *  8. Basile : une main | la lanterne.
 *  9. Aubin : une main | la cloche.
 * 10. Les Interdits (hors second ancrage, qui les traite dans l’ouverture) : jamais frôlés | frôlés.
 * 11. Clôture, toujours jouée.
 */
export const ENDING_FRAGMENTS: EndingFragment[] = [
  // ───────────── 1. Ouverture : la voie du sceau final ─────────────
  {
    id: 'ouverture-pacte',
    when: { flags: ['pacte-consenti'] },
    title: 'Un réveil, pas une crue',
    lines: [
      { speaker: 'narrateur', text: 'Le réveil a pris une saison entière. Tout l’hiver, la Cime a bougé comme bouge quelqu’un qui s’étire sous une couverture trop lourde : une épaule, puis l’autre, sans hâte. Pas une avalanche. Pas une crue. Au printemps, la montagne avait un peu changé de forme, et personne dans le Val n’aurait su dire quand.' },
      { speaker: 'dormeur', text: '… demandé … on m’a demandé … oui … pas tout … pas toujours …' },
      { speaker: 'narrateur', text: 'Les Sources coulent encore, moins fort, et autrement. Celle de Brumeval murmure de nouveau, à mi-voix. On n’y puise plus sans tracer d’abord un petit Écho sur la margelle ; la plupart du temps, l’eau monte. Certains matins, elle ne monte pas. Alors on attend le lendemain, et on trace avec ce qu’on a.' },
      { speaker: 'ysaline', text: 'Il a dit oui, {player}. Pas à tout. C’est la meilleure réponse qu’on pouvait espérer : celle de quelqu’un qui est réveillé.' },
    ],
  },
  {
    id: 'ouverture-ancrage',
    when: { flags: ['second-ancrage'] },
    title: 'Cent ans',
    lines: [
      { speaker: 'narrateur', text: 'Le second ancrage a pris du premier coup. Sept Hald neufs ont mordu la montagne à côté des anciens, et la Cime s’est rendormie dans un long soupir qui a fait trembler les vitres jusqu’à Brumeval. Au printemps, les Sources du Val sont remontées, dorées, plus hautes qu’elles ne l’avaient été depuis cinquante ans.' },
      { speaker: 'dormeur', text: '… encore … sans demander … encore …' },
      { speaker: 'narrateur', text: 'Puis plus rien. Le Dormeur ne répond plus à l’Écho. Les lampes du Val brûlent comme avant, les moulins tournent, les apprentis tracent sans compter. Personne n’a vu de crue. Personne n’en verra pendant cent ans.' },
      { speaker: 'narrateur', text: 'Tu sais ce que tu as écrit. Tu as ancré un sceau dans un être vivant, comme les sept avant toi, pour que d’autres mangent. Ton nom est au registre, à côté du sien, et cette fois, personne ne raturera la ligne. Tu y as veillé toi-même.' },
      { speaker: 'ysaline', text: 'Tu as acheté un siècle, {player}. Ne laisse personne oublier avec quelle monnaie. C’est tout ce qui te sépare désormais des fondateurs : eux ont caché ce qu’ils avaient fait.' },
    ],
  },
  {
    id: 'ouverture-effacement',
    when: { flags: ['effacement'] },
    title: 'La sève libre',
    lines: [
      { speaker: 'narrateur', text: 'Le Revers a retourné le premier sceau branche après branche, à sept mains, et c’est la seule raison pour laquelle il reste un Val. La sève n’est pas descendue en une nuit : elle a mis trois jours. Une crue dorée, épaisse, qui sentait le fer et le miel, et qui a couvert les prés bas jusqu’à la Digue.' },
      { speaker: 'narrateur', text: 'La Digue a tenu. La roue du moulin, non. Personne n’est mort, ce qui tient du miracle ou du travail de sept mains, et Mère Galoche dit que c’est la même chose.' },
      { speaker: 'dormeur', text: '… libre … seul … libre …' },
      { speaker: 'narrateur', text: 'Il s’est levé. La Cime s’est fendue sur toute sa longueur, puis le souffle de la montagne s’est éloigné, plus profond, plus loin, vers des montagnes qui n’ont pas de nom. Dans l’année, les sept Sources du Val se sont tues, l’une après l’autre.' },
      { speaker: 'narrateur', text: 'Il n’y a plus d’encre vive. Chaque sceau qu’on trace, désormais, est un sceau qu’on a effacé ailleurs. Les ateliers apprennent l’économie comme on apprend une langue : lentement, avec des fautes. Le Dormeur ne doit plus rien à personne. Le Val, lui, doit tout recommencer.' },
    ],
  },

  // ───────────── 2. Isaure et Ysaline ─────────────
  {
    id: 'isaure-reconciliee',
    when: { flags: ['plume-rendue'], handsInclude: ['plume-grise'], notFlags: ['second-ancrage'] },
    title: 'Deux plumes au pupitre du fond',
    lines: [
      { speaker: 'narrateur', text: 'Isaure Vellane a tenu une branche du premier sceau avec la plume que tu lui avais rendue. Quand le trait s’est soulevé sous ses doigts, elle n’a pas pleuré. Ysaline, si.' },
      { speaker: 'plume-grise', text: 'Tu m’avais demandé de ne pas recommencer. Je n’ai pas recommencé. J’ai fini, ce n’est pas pareil.' },
      { speaker: 'ysaline', text: 'Tu as toujours eu le dernier mot, Isaure. Garde-le. Je te dois cinquante ans de silence ; je compte les payer en conversations.' },
      { speaker: 'narrateur', text: 'Depuis, le jeudi, deux vieilles femmes occupent le pupitre du fond de la Plume Haute. Elles se disputent sur la taille des becs, sur la date des encres, sur tout. Les apprentis passent devant sur la pointe des pieds. Personne ne se souvient d’avoir entendu Ysaline rire aussi fort.' },
    ],
  },
  {
    id: 'isaure-sans-plume',
    when: { flags: ['plume-gardee'], handsInclude: ['plume-grise'], notFlags: ['second-ancrage'] },
    title: 'Un calame de roseau',
    lines: [
      { speaker: 'narrateur', text: 'Isaure a tenu sa branche du premier sceau avec un calame de roseau taillé la veille, mal équilibré, qui crachait. Elle n’a pas fait une seule bavure. Sa plume d’acier est restée dans le tiroir de ton pupitre, et elle ne l’a jamais réclamée.' },
      { speaker: 'plume-grise', text: 'Tu as bien fait de la garder, {player}. Elle avait trop appris à effacer. Celle-ci ne sait encore rien faire. Je vais lui apprendre autre chose.' },
      { speaker: 'narrateur', text: 'Elle est redescendue à Sorbiers-sur-Morne retracer, un par un, les sceaux des toits qu’elle avait appris à gratter. Ysaline lui écrit chaque semaine. Isaure répond une fois sur trois, en trois lignes. C’est déjà plus qu’en cinquante ans.' },
      { speaker: 'ysaline', text: 'Elle ne m’a pas pardonné. Elle ne s’est pas pardonné non plus. Mais elle répond. Chez nous, ça s’appelle un début.' },
    ],
  },
  {
    id: 'isaure-ancrage',
    when: { flags: ['second-ancrage'], handsInclude: ['plume-grise'] },
    title: 'La main qui a tenu',
    lines: [
      { speaker: 'narrateur', text: 'Isaure a tenu sa branche jusqu’au bout. Elle aurait pu lâcher, quand elle a vu ce que tu traçais. Elle ne l’a pas fait : un trait qu’on abandonne en plein sceau, c’est une crue. Elle le savait mieux que personne.' },
      { speaker: 'plume-grise', text: 'J’ai tenu, {player}. Parce que tu me l’avais demandé, et que je ne voulais plus noyer personne. Ne me demande pas de dire que c’était juste.' },
      { speaker: 'narrateur', text: 'Elle est partie le lendemain, vers la Morne, sans dire au revoir à Ysaline. Au printemps, une lettre est arrivée à la Plume Haute, sans signature, avec seulement une plume dessinée en trois traits. Ysaline l’a gardée sur son pupitre. Elle ne l’a pas encore ouverte.' },
    ],
  },
  {
    id: 'isaure-au-bord',
    when: { handsExclude: ['plume-grise'] },
    title: 'Au bord du cirque',
    lines: [
      { speaker: 'narrateur', text: 'Isaure n’était pas parmi les sept mains. Elle a regardé depuis le bord de la vasque, debout, les bras croisés dans son manteau de pluie, comme une ancienne élève qui assiste à l’examen d’une autre.' },
      { speaker: 'plume-grise', text: 'Tu as eu raison. Ma main a trop appris à arracher. Il fallait des mains qui sachent seulement tenir.' },
      { speaker: 'narrateur', text: 'Elle est redescendue seule vers Sorbiers-sur-Morne et y est restée. On dit qu’elle apprend aux enfants des Hameaux à lire les sceaux de leurs toits avant de les toucher, et qu’elle commence chaque leçon par la même phrase : « D’abord, demande pourquoi. »' },
      { speaker: 'ysaline', text: 'Elle ne reviendra pas à Brumeval, je crois. Mais elle enseigne. C’est la seule façon que nous ayons, elle et moi, de nous parler encore.' },
    ],
  },

  // ───────────── 3. Ysaline hors des mains ─────────────
  {
    id: 'ysaline-sans-calame',
    when: { handsExclude: ['ysaline'] },
    title: 'La maîtresse qui regardait',
    lines: [
      { speaker: 'narrateur', text: 'Pour la première fois en soixante ans, Ysaline Corvel a assisté au plus grand sceau de sa vie les mains vides. Tu l’avais laissée hors des sept. Elle ne te l’a jamais reproché.' },
      { speaker: 'ysaline', text: 'Toute ma vie, j’ai tenu le calame des autres. Ce soir-là, j’ai seulement regardé mon apprenti·e écrire sans moi. C’est la chose la plus difficile que j’aie faite. Et la plus juste.' },
      { speaker: 'narrateur', text: 'Elle a raconté la scène à Galoche, plus tard, dans la cuisine du moulin. Galoche dit qu’elle ne l’a jamais vue aussi fière, et qu’elle a mangé trois galettes sans s’en rendre compte.' },
    ],
  },

  // ───────────── 4. La Plume Haute ─────────────
  {
    id: 'oriane-maitresse',
    when: { flags: ['oriane-maitresse'] },
    title: 'La maîtresse au compas',
    lines: [
      { speaker: 'narrateur', text: 'Au printemps, Oriane Vasselot accroche elle-même la clef de fer au-dessus de la porte de la Plume Haute, à côté de la règle gravée. Elle a quatorze ans. C’est la plus jeune maîtresse d’atelier de l’histoire du Val, et elle le sait, et elle fait semblant de ne pas le savoir.' },
      { speaker: 'oriane', text: 'Les bocaux sont rangés par date, maintenant. Pas par teinte : par date. Une encre a un âge. Et on apprend à tracer avec ce qu’on a, pas avec ce qu’on avait.' },
      { speaker: 'narrateur', text: 'Ysaline s’est installée dans la petite chambre au-dessus du moulin, chez Galoche. Elle monte à la tour deux fois par semaine, frappe à la porte du cabinet, et attend qu’on lui dise d’entrer. Oriane la fait toujours attendre trois secondes. Pas une de plus.' },
      { speaker: 'oriane', text: 'Ma première apprentie arrive à la Saint-Martin. Elle a neuf ans et elle demande pourquoi à tout. Je crois que je vais compter ses essais, {player}. Tous.' },
    ],
  },
  {
    id: 'ysaline-reste',
    when: { flags: ['ysaline-reste'], handsInclude: ['oriane'] },
    title: 'Une tour où l’on parle',
    lines: [
      { speaker: 'narrateur', text: 'Ysaline Corvel est restée maîtresse de la Plume Haute, la clef de fer au cou, bien en vue. Le premier soir, elle a réuni tout le village dans la salle des pupitres et elle a tout raconté, depuis la berge de 803. Ça a pris la nuit.' },
      { speaker: 'ysaline', text: 'Trente ans que cette tour se tait. Elle va apprendre à parler. Moi aussi.' },
      { speaker: 'narrateur', text: 'Oriane, qui avait tenu une branche du premier sceau sans trembler, est montée passer l’hiver suivant au Monastère, auprès de Frère Anselme, pour apprendre à relire ce qu’on n’ose pas lire. Elle écrit chaque semaine. Ses lettres sont fermées d’un cachet parfaitement centré.' },
      { speaker: 'oriane', text: '« La clef reste sur la pierre jusqu’à ce que je sois prête. Je serai prête dans deux ans. Peut-être trois. Ne lève pas la pointe. — O. »' },
    ],
  },
  {
    id: 'oriane-gardienne',
    when: { flags: ['ysaline-reste'], handsExclude: ['oriane'] },
    title: 'La nuit de la margelle',
    lines: [
      { speaker: 'narrateur', text: 'Laissée hors des sept mains, Oriane est redescendue la veille du sceau final, à marche forcée, pour garder la Source de Brumeval. La nuit du sceau final, elle était seule dans la cour, assise sur la margelle, une lampe à ses pieds.' },
      { speaker: 'oriane', text: 'J’ai senti l’eau s’arrêter. Puis changer. J’ai noté l’heure, la hauteur, la couleur. Quelqu’un devait le noter en bas. Vous étiez tous là-haut à écrire l’histoire ; moi, j’ai écrit ce qu’elle faisait au Val.' },
      { speaker: 'narrateur', text: 'Ysaline est restée maîtresse de la Plume Haute, comme tu le lui avais demandé. Mais sur le tableau des apprentis, sous son propre nom, elle a écrit à la craie : « Oriane Vasselot, maîtresse en second ». Elle ne l’a jamais effacé.' },
      { speaker: 'ysaline', text: 'Celle qui reste en bas tient l’atelier pendant que les autres tiennent la montagne. Ça ne s’écrit pas dans les chroniques, Oriane. Ça s’écrit au tableau.' },
    ],
  },

  // ───────────── 5. Tibo ─────────────
  {
    id: 'tibo-cime',
    when: { handsInclude: ['tibo'] },
    title: 'Le carnet de Tibo',
    lines: [
      { speaker: 'narrateur', text: 'Tibo a tenu sa branche du premier sceau à deux mains, la langue entre les dents, comme on tient la bride d’un cheval trop grand. Il avait dix ans. Il n’a pas lâché.' },
      { speaker: 'tibo', text: 'J’ai demandé à rester. Au dernier refuge, que les gens du Col ont remis en état ; Aubin monte me voir chaque semaine, et Frère Anselme chaque mois. Quelqu’un doit écouter la montagne, maintenant qu’on sait qu’elle parle. Et je suis le premier à qui elle a répondu. Ça compte.' },
      { speaker: 'narrateur', text: 'Il tient un carnet. Chaque matin, il monte au bord du cirque, met ses mains en porte-voix et pose une question. Il note ce que la montagne répond, et les jours où elle ne répond rien. Personne d’autre n’a le droit de lire le carnet. Pas même Anselme, qui en meurt d’envie.' },
      { speaker: 'tibo', text: 'Je volerai jusqu’en bas avec Sural pour la Saint-Martin, {player}. Garde-moi un chapeau. Un vrai. Pas un prêt.' },
    ],
  },
  {
    id: 'tibo-plume-haute',
    when: { handsExclude: ['tibo'] },
    title: 'Sural et les chapeaux',
    lines: [
      { speaker: 'narrateur', text: 'Tibo n’était pas parmi les sept mains. Il a boudé trois jours entiers, ce qui est son record. Le quatrième, il est venu s’asseoir au bout de ton lit avec une lanterne et l’air de quelqu’un qui a une question importante.' },
      { speaker: 'tibo', text: 'Tu m’as laissé parce que j’ai dix ans ? Ou parce qu’il fallait quelqu’un qui puisse raconter, après, sans avoir eu les mains dedans ?' },
      { speaker: 'narrateur', text: 'Tu lui as répondu. Il a réfléchi longtemps, puis il a hoché la tête, très sérieusement. Depuis, il est redescendu à la Plume Haute, il fait voler les chapeaux du village avec Sural, et il raconte la nuit du sceau final à qui veut l’entendre. Il est le seul à le raconter sans se donner le beau rôle.' },
      { speaker: 'tibo', text: 'Celui qu’on laisse compte autant. C’est la Maîtresse qui l’a dit. Moi, je compte. Je compte même très bien.' },
    ],
  },

  // ───────────── 6. Le Val et Jessamine ─────────────
  {
    id: 'val-verite-repandue',
    when: { flags: ['verite-repandue'] },
    title: 'La voix du Val',
    lines: [
      { speaker: 'narrateur', text: 'Le Val sait. Il sait d’où vient l’encre, et ce qu’on a tracé là-haut en son nom. Il l’a appris de la bouche de Jessamine Drouet, sur les barges et les marchés, bien avant que les maîtres redescendent, et il n’a pas attendu leur permission pour en penser quelque chose.' },
      { speaker: 'jessamine', text: 'On a eu peur, c’est vrai. Deux hameaux de plus sont passés au gris. Puis les gens ont compris ce que mange l’encre grise, et ils ont arrêté de gratter leurs toits. Personne ne leur a ordonné. Ils savaient, c’est tout.' },
      { speaker: 'narrateur', text: 'À la halle de Brumeval, le jeudi, on discute désormais des Sources comme on discute des récoltes : à voix haute, en se disputant. Mahaut Brisset, la lavandière de Sorbiers, siège avec Jessamine au nouveau conseil des villages, que l’Ordre consulte avant de tracer quoi que ce soit au-dessus d’un puits.' },
      { speaker: 'jessamine', text: 'Tu m’as laissée semer, {player}. Ça pousse de travers, comme tout ce qui pousse. Mais ça pousse chez tout le monde.' },
    ],
  },
  {
    id: 'val-verite-reservee',
    when: { flags: ['verite-reservee'] },
    title: 'Ce que le Val ne sait pas',
    lines: [
      { speaker: 'narrateur', text: 'Jessamine Drouet a dit la vérité devant le Concile, comme promis, debout, sans chaise. Puis elle a tenu parole aussi sur le reste : quand les maîtres ont voulu la garder entre eux, elle est redescendue, et elle l’a dite à la Lisière. Pas plus loin. Pas encore.' },
      { speaker: 'jessamine', text: 'Les gens de Brumeval allument leurs lampes sans savoir. Les Hameaux gris savent, eux, et ils gardent leur encre grise, parce que personne ne leur a donné de raison de la rendre. Le silence fait toujours deux Vals, {player}. Un qui sait, un qui paie.' },
      { speaker: 'narrateur', text: 'Elle a recopié tout ce qu’elle a entendu là-haut dans un cahier de toile, d’une écriture d’herboriste, entre deux recettes de tisane. Le cahier est rangé dans la cabane de saule, la tête en bas, entre les bouquets.' },
      { speaker: 'jessamine', text: 'Le jour où le Val voudra savoir, il saura où chercher. Ce jour-là viendra. Les vérités qu’on met à sécher finissent toujours par tomber.' },
    ],
  },

  // ───────────── 7. L’Ordre, Anselme, le Grand Archiviste ─────────────
  {
    id: 'ordre-voix',
    when: { flags: ['voix-au-concile'] },
    title: 'Le registre rouvert',
    lines: [
      { speaker: 'narrateur', text: 'Le Concile a inscrit ta parole au registre, mot pour mot, de la main de Frère Anselme. Ce qu’on a fait ensuite y est inscrit aussi, à la suite, de la même encre. Un registre ne juge pas : il se souvient.' },
      { speaker: 'anselme', text: 'J’ai gratté la rature de l’an 212. De mes propres mains, au grattoir, sous la lampe. La ligne des fondateurs est lisible dans tous les doubles du Monastère, désormais. Il m’a fallu cinquante et un ans pour faire ce geste. Il m’a pris dix minutes.' },
      { speaker: 'narrateur', text: 'Mathurin Lescure a déposé sa robe de Grand Archiviste au printemps. Il a demandé une seule charge : la garde de la Digue. On le voit les nuits de crue, une lanterne à la main, compter les blocs. Il dit qu’il dort mieux depuis qu’il a le droit d’avoir peur à voix haute.' },
      { speaker: 'archiviste', text: 'Tu as parlé quand il fallait, {player}. À ton âge, je tenais une porte. J’aurais dû parler, moi aussi. Ça n’aurait pas arrêté l’eau. Ça aurait arrêté le reste.' },
    ],
  },
  {
    id: 'ordre-silence',
    when: { flags: ['silence-au-concile'] },
    title: 'Les maîtres ont parlé',
    lines: [
      { speaker: 'narrateur', text: 'Au Concile, ce sont les maîtres qui ont parlé, et l’Ordre s’est réformé comme il fait toujours : lentement, par le haut, à coups de procédures. Mais il s’est réformé. Les sept ateliers se réunissent désormais chaque automne sur la Cime, sous les bâches des gens du Col.' },
      { speaker: 'anselme', text: 'La rature de l’an 212 a été levée par un vote, à quatre voix contre trois. Un vote, pour avoir le droit de lire sa propre histoire. J’ai trouvé ça ridicule, puis très beau. C’est souvent la même chose, avec l’Ordre.' },
      { speaker: 'narrateur', text: 'Mathurin Lescure est resté Grand Archiviste une année encore, le temps de faire inventorier ce qui restait sous l’étang. Puis il s’est retiré au Monastère, où il range les doubles. Il dit que rien n’est légendaire aux Archives, que tout est seulement mal rangé, et il range.' },
      { speaker: 'archiviste', text: 'Tu as écouté, {player}, quand tout le monde voulait parler. Ce n’est pas une vertu de Concile. C’est une vertu d’archiviste. Je l’ai noté.' },
    ],
  },

  // ───────────── 8. Basile ─────────────
  {
    id: 'basile-main',
    when: { handsInclude: ['basile'] },
    title: 'Les doigts de Basile',
    lines: [
      { speaker: 'narrateur', text: 'Basile Fanal a tenu sa branche sans la voir, du bout des doigts, comme il lit tout depuis la crue. Il a senti le premier trait se soulever avant tout le monde, et il a dit seulement : « Là. Doucement. Là. »' },
      { speaker: 'basile', text: 'Cinquante ans que personne ne me croyait. Et le jour où ça a compté, c’est mes mains qu’on a voulues, pas mes yeux. Je ne me plains pas.' },
      { speaker: 'narrateur', text: 'Il est redescendu au Vieux Phare. Les bateliers y amènent désormais leurs apprentis, pour qu’il leur apprenne à lire un sceau les yeux fermés. Il dit que c’est la seule façon d’être sûr qu’on le lit, et pas qu’on le devine.' },
    ],
  },
  {
    id: 'basile-phare',
    when: { handsExclude: ['basile'] },
    title: 'La lanterne allumée',
    lines: [
      { speaker: 'narrateur', text: 'Basile Fanal n’était pas parmi les sept. Il est redescendu au Vieux Phare la veille, sur le dos d’un batelier, en maugréant que ses yeux ne serviraient à rien là-haut de toute façon.' },
      { speaker: 'basile', text: 'La nuit du sceau, j’ai allumé la lanterne. Toute la nuit. Pour que ceux d’en haut, en redescendant, voient qu’il restait quelqu’un en bas pour les attendre. Je sais ce que c’est, d’attendre qu’on revienne.' },
      { speaker: 'narrateur', text: 'Depuis, la lanterne du phare brûle chaque nuit. Ysaline descend parfois le confluent en barque pour la voir de près. Ils ne parlent pas de la crue. Ils parlent du temps qu’il fait, ce qui, entre eux, est une forme de tendresse.' },
    ],
  },

  // ───────────── 9. Aubin ─────────────
  {
    id: 'aubin-main',
    when: { handsInclude: ['sentinelle'] },
    title: 'Les mains de corde',
    lines: [
      { speaker: 'narrateur', text: 'Aubin Clergue a tenu sa branche avec des mains de sonneur, larges, calleuses, habituées à retenir une cloche grande comme une barque. Quand le trait s’est soulevé, il a murmuré un prénom de femme. Celui de sa sœur.' },
      { speaker: 'sentinelle', text: 'Je l’ai fait pour elle, scribe. Pour que plus personne, en bas, ne décide qui a droit à l’encre et qui se perd dans la neige.' },
      { speaker: 'narrateur', text: 'Il est retourné au Col des Échos. Ses anciens guetteurs y sont devenus sonneurs. La cloche sonne à chaque caravane, et le Col reçoit désormais sa part d’encre avant le Val, quelle que soit cette encre. C’est écrit au registre, de la main d’Anselme.' },
    ],
  },
  {
    id: 'aubin-cloche',
    when: { handsExclude: ['sentinelle'] },
    title: 'Sept fois',
    lines: [
      { speaker: 'narrateur', text: 'Aubin Clergue n’était pas parmi les sept. Il a dit que c’était aussi bien : quelqu’un devait tenir le Col. La nuit du sceau, il est resté sous l’auvent, la main sur le battant.' },
      { speaker: 'sentinelle', text: 'Quand la montagne a répondu, j’ai sonné. Une fois, puis sept, puis cent. Pour que le Val entende que c’était fini, avant même que vous redescendiez. Ma sœur aurait aimé ça. Elle disait que les bonnes nouvelles devraient toujours arriver avant les messagers.' },
      { speaker: 'narrateur', text: 'On a entendu la cloche du Col jusqu’à Brumeval, cette nuit-là. Mère Galoche jure qu’elle a fait trembler les miches dans le four.' },
    ],
  },

  // ───────────── 10. Les Interdits ─────────────
  {
    id: 'interdits-intacts',
    when: { maxTransgressions: 0, notFlags: ['second-ancrage'] },
    title: 'Trois choses qu’on ne rate pas',
    lines: [
      { speaker: 'narrateur', text: 'Pas une fois, de ta première goutte d’encre à ton dernier sceau, tu n’as approché ton calame d’un être vivant pour l’y ancrer. Pas même pour voir si ça marchait.' },
      { speaker: 'ysaline', text: 'J’ai écrit une ligne au registre de la Plume Haute, à côté de ton nom. Elle ne dit pas que tu étais doué·e. Beaucoup le sont. Elle dit : « N’a jamais frôlé le Premier Interdit. » En quatre siècles, c’est la troisième fois que cette ligne est écrite.' },
      { speaker: 'narrateur', text: 'Ce n’est pas une médaille. C’est une ligne d’encre, dans un registre que personne ne lit. Mais c’est la seule que tu aies vraiment voulu y voir.' },
    ],
  },
  {
    id: 'interdits-froles',
    when: { minTransgressions: 1, notFlags: ['second-ancrage'] },
    title: 'La feuille pliée en quatre',
    lines: [
      { speaker: 'narrateur', text: 'Tu l’as frôlé, le Premier Interdit. Au moins une fois, ta main a commencé un sceau qui devait se fixer dans un vivant, et au moins une fois, elle s’est arrêtée.' },
      { speaker: 'ysaline', text: 'Tu as eu raison de t’arrêter, et tort de commencer. Je te l’ai dit ce soir-là. Je te le redis aujourd’hui, parce que c’est le jour où ça compte : c’est parce que tu sais l’effet que ça fait de commencer que tu as su écrire autre chose, là-haut.' },
      { speaker: 'narrateur', text: 'Au registre, à côté de ton nom, il n’y a rien d’écrit sur les Interdits. Mais dans un tiroir de ton pupitre, tu gardes une feuille de ta mère, pliée en quatre, sur laquelle tu n’as jamais rien tracé. Pour te souvenir.' },
    ],
  },

  // ───────────── 11. Clôture (toujours jouée) ─────────────
  {
    id: 'cloture-transmission',
    when: {},
    title: 'Ce qu’on transmet',
    lines: [
      { speaker: 'narrateur', text: 'Aucune fin ne restaure le monde d’avant. Les Sources ne couleront plus jamais comme au temps où personne ne savait d’où elles venaient. Mais toutes les fins le transmettent : ce qu’on sait désormais, ce qu’on a fait, et la manière dont on l’a dit.' },
      { speaker: 'ysaline', text: 'Ici, on rate, puis on comprend. Il y a trois choses qu’on ne rate pas, parce qu’on ne peut pas les réparer. Et il y en a une quatrième, que tu nous as apprise, {player} : on ne prend pas sans demander. Même quand on a soif. Surtout quand on a soif.' },
      { speaker: 'narrateur', text: 'Un matin, à la Plume Haute, une enfant de papetier frappe à la porte avec un baluchon et une lettre qui sent la colle de peau. Elle demande si c’est ici qu’on apprend à écrire les sceaux. Quelqu’un te tend la craie.' },
      { speaker: 'joueur', text: 'Entre. Laisse tes chaussures près du poêle. Demain, tu traceras ton premier trait. Il sera mauvais. Celui d’après le sera un peu moins. Et le jour où tu ne comprendras pas pourquoi on fait les choses ainsi, demande. Quelqu’un ici te répondra.' },
      { speaker: 'narrateur', text: 'Tu inscris son nom à la craie sur le tableau des apprentis, sous le tien. La craie crisse. Ça a l’air de rien. Tu sais déjà qu’elle s’en souviendra. Fin.' },
    ],
  },
];
