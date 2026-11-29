import type { ContentOverlay } from '../content';

/**
 * Contenu en anglais : quêtes, énigmes, duels, commissions.
 * Rédigé par le siège Traduction (terminologie : voir l’en-tête de `ui.ts`, noms : `data.ts`).
 * Les `opponent`/`client` qui sont des ids de personnage ne sont pas traduits ici : leur nom
 * vient de la surcouche des personnages.
 */
export const QUESTS_EN: NonNullable<ContentOverlay['quests']> = {
  // ─────────── Act 1 ───────────
  'q1-bienvenue': {
    title: 'Welcome to the High Quill',
    description:
      'Mistress Ysaline welcomes you to the workshop. Before anything else, learn to close a circle and trace a first core in it — then keep your first spell in your grimoire.',
    epilogue:
      'Your first seal holds, and now it has a page in your grimoire. “A spell you don’t write down is a spell you’ll get wrong next time,” says Ysaline, closing the book.',
    objectives: ['Follow the lesson “The first stroke”.', 'Cast a Flame at the drawing table.', 'Save a spell in your grimoire.'],
  },
  'q1-premieres-commandes': {
    title: 'The first commissions',
    description:
      'Brumeval needs small hands of ink: lighting, drying, watering. Mother Galoche has spread the word that the High Quill is taking commissions.',
    epilogue:
      'They talk about you at the wash-house. Mother Galoche sends you further afield: to the Willow Edge, where Jessamine gathers her simples, and to Heron Pond, where the best feathers for reed pens are found.',
    objectives: [
      'Learn the Ray (“The closed circle”).',
      'Light the lamps of the workshop.',
      'Learn Wave and Breath.',
      'Relight Firmin’s oven.',
      'Fulfil 2 commissions for the villagers.',
    ],
  },
  'q1-la-source': {
    title: 'The Source falls silent',
    description:
      'The Ink Source in the courtyard sinks lower day by day. Ysaline wants to understand why, and she needs an apprentice who knows how to modulate a spell.',
    epilogue:
      'Beneath the grime, a grey seal. Someone is drinking the Source. Ysaline copies the circle into her black notebook, and for the first time her hands tremble.',
    objectives: [
      'Learn Amplification (“Modulating”).',
      'Drown the hayloft fire at the Morvans’.',
      'Wake the Source with an amplified Wave (power 4).',
      'Wash the rim of the Source.',
      'Become an Apprentice (40 knowledge).',
    ],
  },
  'q2-la-roue-arretee': {
    title: 'The stopped wheel',
    description: 'The Vélise mill no longer turns: six villages are waiting for their flour. Mother Galoche swears it is not the drought.',
    epilogue:
      'The wheel turns again. The grey stroke had been laid right on top of the old Current seal on the axle: someone knew the mill. Galoche opens her doors to you, and her cellar.',
    objectives: ['Learn Rock and Glow.', 'Learn Ascent and Thrust (“Movement”).', 'Return the water to the millrace and restart the wheel.'],
  },
  'q2-pierre-qui-chante': {
    title: 'The singing stone',
    description: 'The mill’s new millstone, cut at Tharn, sings at night and splits the stone. Oriane is sure the trouble comes from the quarry.',
    epilogue:
      'The millstone falls silent, and the road to Tharn opens. Up there, under your Glow, a small three-stroke signature shines beneath the grey circle: a quill.',
    objectives: ['Know Rock and Glow.', 'Learn Sap and Persistence.', 'Learn Sphere and Attenuation.', 'Silence the singing millstone.'],
  },
  'q2-ronces': {
    title: 'The brambles of the Willow Edge',
    description:
      'Grey brambles overrun the Willow Edge in a single night. Jessamine has never seen their like: they grow around a willow engraved with a seal.',
    epilogue:
      'Jessamine has named them: the Erasers. And all their grey seals lead down towards Heron Pond, where an old archivist lives whom Ysaline has not seen for fifty years.',
    objectives: [
      'Know Sap.',
      'Know Attenuation.',
      'Clear the herbalists’ path.',
      'Calm the growth of the engraved willow with an attenuated Sap (power 1).',
      'Become a Companion (120 knowledge).',
    ],
  },
  'q3-le-phare-eteint': {
    title: 'The dark lighthouse',
    description:
      'Basile Fanal, keeper of the Old Lighthouse, has had no light for twelve years. To reach him, you must cross the channel at the confluence — and prepare a glow that lasts.',
    epilogue: 'Your Glow takes in the lantern. Basile “sees” it. And Ysaline, at last, climbs the stairs to speak to him about the flood.',
    objectives: [
      'Learn Frost and Ephemeral.',
      'Learn the Double circle (Rampart, Current).',
      'Learn Mirror and Attraction.',
      'Cross the channel and bring back Basile’s boat.',
      'Trace a persistent Glow for the lighthouse lantern.',
    ],
  },
  'q3-sous-les-eaux': {
    title: 'Beneath the waters',
    description:
      'The lighthouse beam opens the hatch of the Drowned Archives. But first the mechanism must be set going again, then the whole pond held back behind a wall of ink.',
    epilogue: 'The register room. Pages cut out, a line struck through by the Order itself, and a name scratched out just below Ysaline’s.',
    objectives: [
      'Climb up to the Old Lighthouse.',
      'Learn Bond and Balance.',
      'Set the lighthouse mechanism going again.',
      'Know the Rampart.',
      'Hold back the pond and open the high door.',
    ],
  },
  'q3-la-plume-grise': {
    title: 'The Grey Quill',
    description:
      'The Erasers have found what they were looking for in the Archives. You must follow them through the drowned halls, learn what Ysaline never wanted to teach, and get back to the High Quill before them.',
    epilogue:
      'The Grey Quill has given back the Source — for a year, perhaps two — and has fled towards the Summit. Ysaline knows her name. She will tell you. End of Act I.',
    objectives: [
      'Become a Scribe (240 knowledge).',
      'Learn Inversion and Spiral (“The Reversal”).',
      'Get past the grey lookout unseen.',
      'Learn Anchor and Threshold (“The Interdicts”).',
      'Save the hall of seals.',
    ],
  },
  'qs-encre-de-galle': {
    title: 'Oak-gall ink',
    description:
      'Every spell beyond a sketch uses up ink. Ysaline teaches you to fill your own reserve: oak galls from Brumeval, soot from the workshop.',
    epilogue:
      'Your first ink is a little too pale, but it traces. “Ink is half the spell,” says Ysaline. “The other half is the patience not to waste it.”',
    objectives: ['Gather oak galls in Brumeval.', 'Prepare common ink.'],
  },
  'qs-carnet-de-tibo': {
    title: 'The experiment notebook',
    description:
      'Tibo writes down everything spells do when they touch things. He lends you a notebook: “Every reaction you discover, you draw it. That’s how you become learned.”',
    epilogue: 'Five full pages. Tibo adds whiskers to every drawing of a flame, “to remember the cat”.',
    objectives: ['Discover 5 reactions (experiment notebook).'],
  },
  'qs-commandes-du-val': {
    title: 'The commissions of the Vale',
    description: 'Word of mouth is working: the whole Vale wants its ink commission. Make yourself useful, day after day.',
    epilogue: '“Six commissions and not one complaint,” Galoche marvels. “Even the blacksmith is happy, and he’s never happy.”',
    objectives: ['Fulfil 6 commissions in total.'],
  },
  'qs-saule-de-jessamine': {
    title: 'Jessamine’s willow',
    description:
      'Jessamine’s ladder has rotted, and her resin grows at the very top of the old willow. She asks you to grow her a way up.',
    epilogue: 'Jessamine entrusts you with a jar of resin: “For an amber ink. It trembles less than you do.”',
    objectives: ['Join Jessamine at the Willow Edge.', 'Learn Sap.', 'Learn Ascent.', 'Make a vine climb up to the fork of the willow.'],
  },
  'qs-filet-du-passeur': {
    title: 'The ferryman’s net',
    description:
      'Gaspard, the ferryman of the Pond, is Mother Galoche’s nephew. He has lost his net in the reeds and dares not tell his aunt.',
    epilogue: 'Gaspard swears you free crossings “until the end of time, or of the boat”.',
    objectives: ['Go to Heron Pond.', 'Learn Glow.', 'Learn Ascent.', 'Pull the net out of the reeds.'],
  },
  'qs-encre-fine': {
    title: 'Fine inks',
    description:
      'Oriane judges your ink “honest, but coarse”. She teaches you to filter it through the heron reed pen, and to bind resin for an amber ink.',
    epilogue: 'Oriane sniffs your flask of amber. “Acceptable.” Coming from her, that is a medal.',
    objectives: ['Be an Apprentice.', 'Prepare fine common ink.', 'Prepare amber ink.'],
  },
  'qs-belle-ouvrage': {
    title: 'Fine workmanship',
    description:
      'Oriane’s challenge: three seals of flawless stability (95 or more) and at least 3 power, then the best of them in the grimoire.',
    epilogue:
      '“Rock holds everything up, eh?” Oriane smiles at you for the first time. “Harmonies are crutches. Good scribes know when to lean on them.”',
    objectives: ['Cast 3 seals with stability ≥ 95 and power ≥ 3.', 'Save your finest seal.'],
  },
  'qs-voliere-de-tibo': {
    title: 'The paper aviary',
    description:
      'Tibo wants to see all his paper birds fly at once, with a single seal. He has put Ysaline’s phial right next to them. Of course.',
    epilogue: 'Tibo hangs the birds above your bed. “That way, you’ll dream of Ascent.”',
    objectives: ['Learn Ascent.', 'Learn Sphere.', 'Make the aviary fly without breaking anything.'],
  },
  'qs-glaciere': {
    title: 'The mill’s ice-house',
    description:
      'On market day, fish and cheeses go off in the mill cellar. Galoche has heard that Frost is taught to companions.',
    epilogue: 'Galoche gives you an entire wheel of cheese. You have no idea how to carry it home.',
    objectives: ['Learn Frost.', 'Preserve the provisions without putting out the oven.'],
  },
  'qs-grain-de-la-vallee': {
    title: 'The grain of the valley',
    description:
      'The wheel turns again, but its axle is rusting and the sails no longer turn. It needs a spell that lasts: a Current, and Steam for the rust.',
    epilogue: 'The mill is running at full tilt. For the first time this season, Brumeval sells flour to the villages across the river.',
    objectives: ['Learn Current.', 'Learn Bond.', 'Set the wheel and the sails moving again.'],
  },
  'qs-veine-d-argent': {
    title: 'The silver vein',
    description: 'Oriane wants silver ink for her form seals. The vein at Tharn is cut off by the rockfall from the last “song”.',
    epilogue:
      'Oriane traces a Rampart in silver ink and watches it shine for a long time. “Thank you.” You had never heard her say those words.',
    objectives: ['Go to Tharn Quarry.', 'Learn the Rampart.', 'Reopen the way to the vein.', 'Prepare silver ink.'],
  },
  'qs-pieux-gris': {
    title: 'The silence of Tharn',
    description:
      'Stakes of grey ink remain driven into the rock face at Tharn. As long as they are there, the hill may start singing again. It will take a whirlwind to tear them out.',
    epilogue: 'Tharn falls silent for good. The quarrymen come back, one by one, and greet you by raising their hats.',
    objectives: ['Learn Spiral.', 'Tear out the grey stakes.'],
  },
  'qs-feu-eternel': {
    title: 'The glow that never fades',
    description: 'Basile would like a lighthouse that never goes out. That calls for Anchor — and for knowing exactly where it may be traced.',
    epilogue: 'The lighthouse shines for ever. Basile no longer climbs the stairs every evening; he sits at the bottom and listens to the light.',
    objectives: ['Learn Anchor (“The Interdicts”).', 'Light an everlasting glow at the lighthouse.'],
  },
  // ─────────── Act 2 ───────────
  'q4-depart': {
    title: 'The road to the Summit',
    description:
      'Ysaline sets out for the Summit, with Tibo and you. On the muleteers’ road, the old waymarks answer one another by Echo, and a well-traced Veil is worth more than brute force. You must learn both before reaching the Pass.',
    epilogue:
      'The waymark answered, then the next one too, then nothing: high above, someone has gagged the mountain. “Someone is holding the Pass,” says Ysaline.',
    objectives: [
      'Learn Echo and Veil (“What answers, what deceives”).',
      'Make a muleteers’ waymark answer: cast an Echo.',
      'Trace a first illusion: a veiled seal.',
    ],
  },
  'q4-guetteurs': {
    title: 'The lookouts of the Pass',
    description:
      'The Erasers have posted lookouts at the entrance to the Pass of Echoes, and their alarm seals repeat every footstep seven times. Get through without hurting anyone: that is Ysaline’s only instruction.',
    epilogue:
      'The two lookouts have scarpered, unharmed and vexed. At the top of the pass, under a blackened wooden awning, a man as broad as a door waits beside a gagged bell.',
    objectives: ['Reach the Pass of Echoes.', 'Get past the lookouts without hurting them.', 'Clear the split rockfall.'],
  },
  'q4-le-col': {
    title: 'The Sentinel of the Pass',
    description:
      'The Grey Sentinel lets no one through: “You’ll have to take my quill from me, the old way.” A seal duel, where you disarm without ever wounding. You must learn to read an opponent’s seal before it strikes.',
    epilogue: 'The Sentinel’s quill falls into the snow. Aubin Clergue cuts the ropes of his bell himself, and the note of the Pass carries all the way down to the Monastery.',
    objectives: ['Learn the old way (“The seal duel”).', 'Disarm the Grey Sentinel.'],
  },
  'q5-copistes': {
    title: 'Mnem and Hora',
    description:
      'Brother Anselme welcomes the High Quill to the Monastery. To read what the pages have forgotten, he teaches two copyists’ glyphs: Memory, which remembers, and Time, which waits.',
    epilogue:
      'Your memorised seal relit two lamps for the price of one; your delayed seal arrived at dessert. “Memory lives in the past, and Time in the future,” says Anselme. “Never put them in the same circle.”',
    objectives: [
      'Climb up to the Copyists’ Monastery.',
      'Learn Memory and Time (“Mnem and Hora”).',
      'Cast a seal that remembers itself (Memory).',
      'Cast a delayed seal (Time).',
    ],
  },
  'q5-registre': {
    title: 'What the page remembers',
    description:
      'The copy of the founding register sleeps in the room of copies, struck through in black ink and, of late, covered in grey ink. Someone at the Monastery is helping the Erasers. You must open the sealed cabinets and read the page.',
    epilogue:
      '“We, seven, anchored the first seal in the One who sleeps beneath the Summit.” The struck-through line is read aloud. In the room of copies, nobody dares look at it any more.',
    objectives: ['Open the sealed cabinets without waking Brother Gaspard.', 'Read the founding register.'],
  },
  'q5-pages-raturees': {
    title: 'The struck-through pages',
    description:
      'A hooded copyist has stolen the page for the year 702, the one that tells of the discovery of Hora. He traces veiled seals: you see only the Veil, and must read the drawing beneath to answer it.',
    epilogue:
      'The grey copyist drops his quill on the flagstones: it is Brother Gilles, the youngest at the Monastery. The page for the year 702 is read aloud. The first seal is a delayed seal.',
    objectives: ['Disarm the grey copyist.'],
  },
  'q6-ascension': {
    title: 'The ascent',
    description:
      'The last refuge is behind you. What remains is the Summit: the founders’ sluice, closed by the Erasers, the harp of the winds reduced to silence, and the guardian who has watched over the cirque for centuries.',
    epilogue: 'The guardian steps aside before you, and the Summit is revealed: not a peak, but a back of ice that barely rises, every hour.',
    objectives: [
      'Reach the Windy Summit.',
      'Reopen the twin sluice gates of the Source.',
      'Make the harp of the winds sing again.',
      'Win passage from the guardian of the Summit.',
    ],
  },
  'q6-le-dormeur': {
    title: 'The one who sleeps',
    description:
      'Beneath the first Source, the Sleeper is bleeding his sap through a wound the Erasers have reopened. It would be so simple to anchor a seal of stone in his flesh. That is exactly what the seven founders did.',
    epilogue: 'The Sleeper breathes more slowly. “… someone … must choose …” Behind you, a grey figure steps out onto the ice.',
    objectives: ['Close the Sleeper’s wound without anchoring anything in him.', 'Become a Master of Ink (1600 knowledge).'],
  },
  'q6-plume-grise': {
    title: 'The old way',
    description:
      'Isaure Vellane, the Grey Quill, wants to erase the first seal with a single Reversal and free the Sleeper — unleashing eight centuries of sap upon the Vale. Ysaline asks only one thing: “Disarm her. Let her be on her feet to hear what I have to say to her.”',
    epilogue:
      'Isaure pulls her quill from the snow and holds it out to you, handle first. A year remains, perhaps two, before the first seal gives way. Something other than an Interdict will have to be written. End of Act II.',
    objectives: ['Disarm the Grey Quill, without hurting her.'],
  },
  'qs-revanche-d-oriane': {
    title: 'Oriane’s revenge',
    description:
      'Oriane has never got over your Scribe ceremony. “Every time you come back down, we fight. The old way.” In the courtyard of the High Quill, two wooden reed pens are waiting for you.',
    epilogue:
      '“Once. You got me once.” Oriane picks up her reed pen, laughing. “Next time, I trace first.” The duel stays open: she waits for you every time you come back down.',
    objectives: ['Learn the old way (“The seal duel”).', 'Disarm Oriane in the workshop courtyard.'],
  },
  'qs-harde-du-col': {
    title: 'The beasts of the Pass',
    description:
      'Tibo wants to see the jackdaws of the old refuge and the herd of ibex, “without disturbing them, promise”. It will take an Echo that sounds out without shouting, and an illusion that lures without harming.',
    epilogue: 'Tibo has drawn forty-seven jackdaws and one ibex in his notebook. The ibex looks furious. “It’s a good likeness,” he insists.',
    objectives: ['Find the refuge carved into the rock face.', 'Get past the great ibex without harming it.'],
  },
  'qs-encres-qui-vieillissent': {
    title: 'Inks that age',
    description:
      'On the scriptorium wall, every flask bears a date in chalk. “An ink has an age, like us,” says Anselme. “Night ink settles in three days, amber ripens in four. Silver, for its part, tarnishes.” Prepare a night ink, let it rest, and trace with it a seal both powerful and sure.',
    epilogue:
      'Anselme dates your flask in chalk, in tiny handwriting. “In fifty years, someone will wonder who prepared it. They will find your name in the register.”',
    objectives: ['Prepare night ink.', 'Cast a seal with power ≥ 5 and stability ≥ 85 (a settled night ink helps).'],
  },
  'qs-cloches-du-monastere': {
    title: 'The night offices',
    description:
      'Since the Erasers began prowling, nothing at the Monastery runs as it should: the water clock for the offices is frozen, and someone is reading the register of arrivals in secret. Anselme needs a discreet and patient hand.',
    epilogue:
      'The offices ring on time again. Brother Gaspard claims never to have noticed a thing, which, by general agreement, is the plain truth.',
    objectives: ['Read the register of arrivals without being recognised.', 'Set the offices’ water clock going again.'],
  },
  'qs-chant-du-col': {
    title: 'The song of the Pass',
    description:
      'Aubin Clergue would like the bell of the Pass to find its old voice again, the one that guided caravans through the blizzard: a pure, sure Song, then a Resonance that carries all the way to the Monastery. “An apprentice’s seal trembles. A bell-ringer’s seal, never.”',
    epilogue:
      'The bell of the Pass rings at noon, every day, with a note the old muleteers recognise. Aubin says it has never been so true. Perhaps he is lying a little.',
    objectives: ['Cast a Song with stability ≥ 85.', 'Cast a Resonance with power ≥ 4.', 'Have fulfilled 12 commissions (the Pass places them too).'],
  },
  'qs-chiens-gris': {
    title: 'The Grey Quill’s dogs',
    description:
      'Aubin has recognised the sheepdogs on the ridge: those of the woman in grey, left there for days. “They’re not Erasers. They’re animals that are cold.”',
    epilogue: 'The two dogs follow Aubin to the refuge, tails held high. On their collars, the same initial. You already know whose it is.',
    objectives: ['Calm the two grey dogs.'],
  },
  // ─────────── Act 3 ───────────
  'q7-retour': {
    title: 'Coming down with Isaure',
    description:
      'Isaure Vellane comes down from the Summit with you, her quill given back or kept, her grey hood pulled down. The Vale does not yet know what you know. In the Grey Hamlets, on the western slope, shepherds have chosen the Erasers’ ink. “Show them first,” says Ysaline, “that you ask instead of taking.”',
    epilogue:
      'Isaure watches your Echo wait for an answer. “Where I come from, we’d have called that a weakness.” She does not say what she calls it now. On the map, to the west, three grey hamlets are waiting.',
    objectives: [
      'Come down to Brumeval with Isaure.',
      'Show Isaure a seal that asks instead of taking: an Echo on a Threshold, without Anchor.',
    ],
  },
  'q7-hameaux-gris': {
    title: 'The Grey Hamlets',
    description:
      'Isaure knows the Hamlets: it was she who taught them the grey ink, an ink without a Source that owes nothing to anyone — and that fades. “They won’t take your word for it. Mend what my ink can no longer hold, without erasing it. And the shepherd in the square will want to measure himself against you.”',
    epilogue:
      'The grey shepherd gathers the three hamlets in the square. He does not give up his ink. But he wants to hear what comes next, and he wants the whole Vale to hear it too.',
    objectives: [
      'Reach the Grey Hamlets.',
      'Save the sheepfold wall, without letting it fall.',
      'Free the yew of the Hamlets, without anchoring anything in it.',
      'Disarm the shepherd of the grey ink.',
    ],
  },
  'q7-la-voix-de-jessamine': {
    title: 'Jessamine’s voice',
    description:
      'Jessamine has read the registers you brought back, and she has made up her mind: the truth about the Sleeper will not stay with the masters. She will carry it herself, from hamlet to hamlet, all the way to the Willow Edge. The night-lights of the Hamlets must hold so that people can gather in the evening, and there must be a voice that flows from one village to the next.',
    epilogue:
      'Jessamine’s voice has run all the way to the Summit. Up there, for the first time in a century, the Order convenes the Council. There will be talk of the flood — and of a fault one might be tempted to commit again.',
    objectives: [
      'Prepare the relief for the grey night-lights, without erasing their ink.',
      'Find Jessamine at the Willow Edge.',
      'Carry her voice from village to village: a Song as a Current.',
    ],
  },
  'q8-concile': {
    title: 'The Council of the Summit',
    description:
      'In the great hall carved into the mountain, the masters of the Order hesitate. The Grand Archivist proposes to trace a second anchoring: a century won from the flood, at the price of the same fault. He has painted the flood to frighten them, and his supporters have trapped the registers that prove the first. Anselme asks you to reveal, and to disarm the traps.',
    epilogue:
      'The founding registers pass from hand to hand. Seven signatures, and a fear that has lasted eight centuries. The vote draws near, and the Grand Archivist has not yet had his last word.',
    objectives: [
      'Reach the Council of the Summit.',
      'Reveal the painted flood, and convince the eldest master without deceiving her.',
      'Open the trapped chests of the founding registers.',
    ],
  },
  'q8-le-grand-archiviste': {
    title: 'The Grand Archivist',
    description:
      'There are not enough voices to refuse the second anchoring, and the Grand Archivist will not bow to the vote. “He is not a monster,” says Ysaline. “He is a man who is afraid of water. Convince those who hesitate, then disarm him — and let him be on his feet to hear what we propose instead.”',
    epilogue:
      'The silver quill lies on the Council table. The second anchoring will not be traced. But something else will be needed: seven hands, as the first time, to undo the first seal — and trace another.',
    objectives: ['Convince the last two masters, with a voice that leaves them the choice.', 'Disarm the Grand Archivist, without hurting him.'],
  },
  'q8-sept-mains': {
    title: 'The seven hands',
    description:
      'Seven founders traced the first seal; it will take seven hands to undo it without tearing the Sleeper apart. Eight people are ready to go down with you beneath the Summit. You must choose seven. The one you leave behind counts as much as the others.',
    epilogue:
      'Seven hands, and one that stays above, keeping the door. Beneath the Council, a staircase no one has descended in eight centuries opens onto a golden glow that breathes.',
    objectives: ['Choose the seven hands who will go down to the Source.'],
  },
  'q9-la-source': {
    title: 'The Source beneath the Summit',
    description:
      'Beneath the mountain, the Sleeper’s sap wells up in a golden pool that rises and falls. The first seal is engraved there, worn down to the weft. Isaure, who spent fifty years wanting to force it, asks you only to read it — and to learn to give and to listen at the same moment.',
    epilogue:
      'The first seal is read, the groove filled, and your repetition has received an answer, very low, beneath the mountain. The seven hands take their places around the circle. All that remains is to trace.',
    objectives: [
      'Go down to the Source beneath the Summit.',
      'Revive the worn groove, to the rhythm of the sap.',
      'Read the seven names of the first seal.',
      'Give and listen at the same moment.',
    ],
  },
  'q9-le-pacte': {
    title: 'The New Pact',
    description:
      'The last seal of the game, on the Starred circle, on the founders’ flagstone. What you trace will decide what the Vale owes the Sleeper: a pact asked of him, a second anchoring, or erasure. “No one will choose for you,” says Ysaline. “Not even me.”',
    epilogue:
      'The final seal is traced. Beneath the Summit, something that had slept for eight centuries has heard a question, for the first time. End of Act III.',
    objectives: ['Compose a pact with Ysaline, Isaure and Anselme (“The New Pact”).', 'Trace the final seal at the Source.'],
  },
  'qs-encre-grise': {
    title: 'The ink without a Source',
    description:
      'Mother Galoche has bought a pot of grey ink from a pedlar from the Hamlets, “just to see”. It is already fading on her flour ledger. “If that’s the future, I want a lamp that takes over when this grey has died. And a good amber, for the accounts that have to last.”',
    epilogue:
      'The relief lamp sleeps beneath Mother Galoche’s ledger. “Grey owes nothing to anybody,” she grumbles. “Me, I owe everything to everybody. That’s sturdier.”',
    objectives: ['Prepare amber ink for the mill’s ledgers.', 'A relief night-light: a Light on a Threshold, lasting.'],
  },
  'qs-sonneur-des-hameaux': {
    title: 'The bell-ringer of the Hamlets',
    description:
      'Aubin has recognised the grey shepherd: a former bell-ringer of the Pass, who left for the Hamlets when the Order silenced the bells. “Lambs are born at night, over there, and the wolves are listening. What’s needed is a silence that falls while people sleep, and a song that covers the whole sheepfold without trembling.”',
    epilogue:
      'The grey shepherd and Aubin spent the night in the sheepfold, listening to your Silence fall at the appointed hour. By morning, they were talking about bells. Nobody saw a wolf.',
    objectives: ['A delayed Silence, which will fall at nightfall.', 'A Song as a Sphere, with stability ≥ 80.'],
  },
  'qs-ecole-d-oriane': {
    title: 'Oriane’s school',
    description:
      'At the Council, Oriane saw masters tremble before an illusion. “If I ever have apprentices, I’ll show them two things: a seal that never trembles, and an illusion you wear upon yourself, so they know how to recognise one.” She wants your drawings for her first lesson book.',
    epilogue:
      'Oriane copies your two seals onto the first page of a new exercise book, and writes above them, in her finest hand: “Read before you trace.” Then, smaller: “And don’t think yourself better than the others.”',
    objectives: ['A Song with stability ≥ 90.', 'An illusion worn upon yourself (Veil + Mirror).'],
  },
  'qs-registres-de-basile': {
    title: 'The recovered registers',
    description:
      'Basile wants to copy the founding registers before someone makes them disappear a second time. His eyes can now see only plain daylight. “A glow as a Ray that you can recall from one lectern to the other, and an Echo on a Threshold, to warn me if anyone comes in.”',
    epilogue:
      'Basile copies for seven nights straight. Your Echo on a Threshold rang only once: it was the Grand Archivist, come alone to reread the seven signatures.',
    objectives: ['A memorised Light as a Ray.', 'An Echo on a Threshold, which will only ring when an intruder enters.'],
  },
  'qs-dernier-carnet-de-tibo': {
    title: 'Tibo’s last notebook',
    description:
      'Tibo has filled six notebooks since you arrived at the workshop. The seventh he wants to begin at the Source. “I want to draw the seal you say to yourself, the one that waits for an answer. Will you trace it for me? I won’t tell anyone. Except everyone.”',
    epilogue:
      'On the first page of the seventh notebook, Tibo has drawn your seal, with seven hands around it. He has added an eighth, a tiny one, in a corner. “That’s me, just in case.”',
    objectives: ['An Echo that returns upon yourself (Mirror), and that waits: on a Threshold.'],
  },
  'qs-main-sure': {
    title: 'The steady hand',
    description:
      'Basile has a theory: the oldest seals of the Order do not demand strength, but accuracy. He offers you three trials in which a stroke that trembles, even slightly, spoils everything.',
    epilogue:
      'Basile feels your last seal with his fingertips, the way one reads a page in relief. “Not a single smudge. You trace now the way the quill was held before the flood.”',
    objectives: ['Wake the golden initial at the workshop.', 'Mend the flint millstone at the mill.', 'Open the guardian’s seal, in the Archives.'],
  },
};

export const PUZZLES_EN: NonNullable<ContentOverlay['puzzles']> = {
  // ─────────── Act 1 ───────────
  'p-premieres-lueurs': {
    title: 'The first lights',
    intro:
      'Evening falls over the High Quill. Ysaline entrusts you with the lighting: the candle on the writing desk, and the great lamp hanging beneath the roof beams, which no one can reach without a ladder. “And not a single spark on my parchments.”',
    conclusion:
      'Two flames, two seals. Ysaline nods: “Touch for what is under your hand, the Ray for what is far away. You have just understood half of magic: knowing where your spell is going.”',
    hint: 'A seal without a form acts only on touch. For the lamp, add a Ray to the ring.',
    entities: {
      bougie: { name: 'Writing-desk candle', description: 'A tallow candle, within arm’s reach.' },
      lampe: { name: 'Roof-beam lamp', description: 'An oil lamp hanging high above, out of reach of a touch seal.' },
      parchemins: { name: 'Pile of parchments', description: 'Ysaline’s copies, dry as tinder.' },
    },
    goals: ['Light the writing-desk candle.', 'Light the roof-beam lamp.', 'Do not burn the parchments.'],
  },
  'p-fagots-trempes': {
    title: 'The soaked faggots',
    intro:
      'The oven of Firmin the baker is cold: the night mist has soaked his faggots, and the bakehouse lane is so drowned in fog that customers can no longer find the door.',
    conclusion:
      'The oven roars, the lane breathes again. Firmin hands you a loaf still burning hot: “Dry first, light afterwards. Same as with dough: everything in its proper order.”',
    hint: 'A weak flame hisses on wet wood. Dry it first (wind dries), or strike harder.',
    entities: {
      fagots: { name: 'Oven faggots', description: 'Good dry oak… yesterday. This morning, it is dripping.' },
      ruelle: { name: 'Bakehouse lane', description: 'A milky mist hangs at the end of the lane.' },
    },
    goals: ['Light the oven faggots.', 'Clear the mist from the lane.'],
  },
  'p-feu-de-fenil': {
    title: 'The hayloft fire',
    intro:
      'An overturned lantern! The Morvans’ hayloft is ablaze at the far end of the yard, and the cart of straw, right in front of you, is already glowing with embers. Every second counts — and so does every drop of ink.',
    conclusion:
      'The smoke turns white, then dies down. The Morvans weep with relief. Tibo, who has come running, can hardly believe it: “You AMPLIFIED the Wave? Are we allowed?” — “We are obliged,” replies Ysaline behind him.',
    hint: 'A plain Wave has only 2 power: a fire calls for 3. Amplification adds +2.',
    entities: {
      fenil: { name: 'Burning hayloft', description: 'A real inferno. A trickle of water will not be enough.' },
      charrette: { name: 'Cart of straw', description: 'Embers are smouldering in the straw. One breath too many, and it will go up in flames.' },
    },
    goals: ['Drown the hayloft fire.', 'Put out the embers in the cart.'],
    rules: { 'p-feu-de-fenil-braises-noyees': 'The embers in {name} sizzle and die under the water.' },
  },
  'p-margelle': {
    title: 'The rim of the Source',
    intro:
      'At night, in the courtyard of the High Quill, the Ink Source no longer murmurs. The watch brazier has gone out, the mint in the basin is thirsty, and a grey grime covers the rim. “Clean it,” says Ysaline. “I want to see what is hidden underneath.”',
    conclusion:
      'Beneath the washed-off grime appears a seal you have never seen: traced in grey ink, with no core, like an erasure. Ysaline turns pale. “It is not the drought that is drying up the Source. Someone is erasing it.”',
    hint: 'Wave washes what is dirty and waters what is thirsty. The brazier is far away: you need a Ray.',
    entities: {
      margelle: { name: 'Rim of the Source', description: 'The stone is covered with a grey film, greasy to the touch.' },
      brasero: { name: 'Watch brazier', description: 'At the far end of the courtyard. A few embers remain under the ash, and enough to burn a while longer.' },
      menthe: { name: 'Basin mint', description: 'The level of the Source has dropped: the mint droops, parched.' },
    },
    goals: ['Wash the rim.', 'Revive the watch brazier.', 'Water the mint.'],
  },
  'p-saule-grimpant': {
    title: 'Jessamine’s willow',
    intro:
      'Jessamine gathers resin at the very top of the old willow — but the ladder has rotted. “Grow me a way up, little scribe. And the willow is thirsty too.”',
    conclusion:
      'The vine winds its way up to the fork, and the willow, watered, begins to gleam with resin. Jessamine laughs: “Water, then life, then thrust. Plants read seals in order too.”',
    hint: 'A seed only sprouts once it is wet. Then the shoot must climb with a power of at least 3.',
    entities: {
      graines: { name: 'Moon-ivy seeds', description: 'A handful of dry seeds at the foot of the willow.' },
      saule: { name: 'Old willow', description: 'Its long branches hang dull, far above you.' },
      nid: { name: 'Tits’ nest', description: 'Fledglings are cheeping in a fork of the willow.' },
    },
    goals: ['Make a vine climb, strong enough to haul yourself up.', 'Revive the old willow.'],
  },
  'p-filet-du-heron': {
    title: 'The ferryman’s net',
    intro:
      'Gaspard the ferryman has dropped his mud-laden net on the reeds, and night is falling over his hut. A grey heron watches you without blinking.',
    conclusion:
      'The net rises, dripping, and the hut lights up with a golden glow. Gaspard gives you two heron feathers: “For your reed pens. They say they trace straighter.”',
    hint: 'Wind lifts only what weighs less than its power. The net weighs 4.',
    entities: {
      filet: { name: 'Net full of mud', description: 'Heavy as a sack of grain (weight 4).' },
      cabane: { name: 'Ferryman’s hut', description: 'A hut on stilts, already drowned in shadow.' },
      heron: { name: 'Grey heron', description: 'It fishes, unperturbed.' },
    },
    goals: ['Lift the net out of the reeds.', 'Light up the hut.'],
  },
  'p-bief-detourne': {
    title: 'The stopped wheel',
    intro:
      'On the edge of Brumeval, the millrace that carries water to the mill has run dry: a tree trunk blocks the channel, the dyke has been gutted. At the end, the great wheel is motionless, and on its axle, over the old Current seal, someone has traced a stroke of grey ink.',
    conclusion:
      'The water rushes into the millrace once more and the wheel starts turning. The grey stroke came undone in the light — but you had time to see its shape: a circle deliberately left open. An erasure.',
    hint: 'Grey ink drinks every spell… except light. Start with that. Then, a Thrust strong enough for a wheel of weight 3.',
    entities: {
      tronc: { name: 'Trunk across the millrace', description: 'A willow trunk, waterlogged but floating (weight 2).' },
      digue: { name: 'Millrace dyke', description: 'A clean breach, too clean to be the work of the current.' },
      roue: { name: 'Mill wheel', description: 'In the distance, the water wheel. A grey seal covers the old seal on its axle (weight 3).' },
    },
    goals: ['Clear the trunk from the channel.', 'Plug the dyke.', 'Erase the grey stroke from the axle and restart the wheel.'],
    rules: {
      'p-bief-detourne-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-bief-detourne-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
      'p-bief-detourne-elan-roue': 'The Thrust pushes the paddles of {name}: a quarter turn, then a whole turn. The water of the millrace takes over.',
      'p-bief-detourne-elan-roue-faible': '{name} rocks and falls back: the wheel weighs 3, and your Thrust lacks the power.',
    },
  },
  'p-meule-chantante': {
    title: 'The singing millstone',
    intro:
      'The new millstone, cut at Tharn, sings at night — a shrill sound that splits stone. The mill wall is cracking, and so is the main beam. On the millstone gleams a grey seal.',
    conclusion:
      'The millstone falls silent. Mother Galoche lays her hand on the stone, then on your shoulder. “That seal came from the quarry. If someone is tracing grey over there, the whole hill is sick.”',
    hint: 'A Sphere touches everything that is near. But as long as the grey seal holds, the millstone drinks the stone: the order matters.',
    entities: {
      meule: { name: 'Tharn millstone', description: 'Hairline-cracked, vibrating, marked with a grey seal.' },
      mur: { name: 'Wall of the millstone room', description: 'A crack runs from floor to ceiling.' },
      poutre: { name: 'Main beam', description: 'An oak beam resting on split stone corbels, high above.' },
    },
    goals: ['Silence the grey seal on the millstone and shore it up.', 'Shore up the wall.', 'Shore up the supports of the beam.'],
    rules: {
      'p-meule-chantante-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-meule-chantante-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-oiseaux-de-papier': {
    title: 'The paper aviary',
    intro:
      'Tibo has folded two paper birds and wants to see them fly “at the same time, with a single seal”. Between them, on the table, stands Ysaline’s favourite phial of ink.',
    conclusion:
      'The two birds wheel beneath the roof beams. Tibo claps, then freezes: “If you had amplified… the phial…” Ysaline, in the doorway: “Caution is a glyph too. You don’t trace it, you think it.”',
    hint: 'The Sphere lowers the power by 1: just enough for paper birds, and gentle enough for glass.',
    entities: {
      'oiseau-1': { name: 'Blue bird', description: 'Thin paper, weight 1.' },
      'oiseau-2': { name: 'Red bird', description: 'Thin paper, weight 1.' },
      fiole: { name: 'Ysaline’s ink phial', description: 'Blown glass, thin as a bubble.' },
    },
    goals: ['Make the blue bird fly.', 'Make the red bird fly.', 'Do not break the phial.'],
    rules: {
      'p-oiseaux-de-papier-fiole': 'The Sphere wraps around {name} too, which cracks and bursts. A Sphere spares nothing that is near…',
      'p-oiseaux-de-papier-fiole-tient': '{name} chimes softly inside the Sphere, but holds: the effect was gentle enough.',
    },
  },
  'p-ronces-grises': {
    title: 'The grey brambles',
    intro:
      'The herbalists’ path has vanished beneath brambles glistening with a grey sap. They bar the way up to an engraved waymark on which someone has traced a grey seal. Right beside it, the willow hedge that Jessamine has tended for twenty years.',
    conclusion:
      'Beneath the erased seal, the waymark reveals a word engraved by the scribes of old, and, scrawled over it, another: “ERASURE”. Jessamine spits on the ground. “The Erasers. I thought they were only a tale to frighten apprentices.”',
    hint: 'The brambles are soaked with sap: dry them (wind, or a very powerful flame) before burning them. And aim true.',
    entities: {
      ronces: { name: 'Grey brambles', description: 'Gorged with a damp grey sap. They would burn, once dry.' },
      haie: { name: 'Willow hedge', description: 'Dry and healthy. Jessamine holds it as dear as her own eyes.' },
      borne: { name: 'Herbalists’ waymark', description: 'An old engraved waymark, barred by a grey seal.' },
    },
    goals: ['Clear the brambles from the path.', 'Spare the willow hedge.', 'Erase the grey seal from the waymark.'],
    rules: {
      'p-ronces-grises-sechees': 'The heat makes the grey sap of {name} hiss, and it dries without catching fire.',
      'p-ronces-grises-fument': '{name} smokes and splutters: too damp to burn. Dry them first.',
      'p-ronces-grises-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-ronces-grises-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-glaciere': {
    title: 'The mill’s ice-house',
    intro:
      'Market day: Gaspard’s fish and Mother Galoche’s cheeses are waiting in the mill cellar, and the heat is rising. The bread oven, for its part, must stay lit.',
    conclusion:
      'The lasting frost keeps the cellar cool, and the oven roars once more. Galoche counts on her fingers: “A sphere and a flame, that’s less ink than two frosts? My word, you’re thriftier than my late husband.”',
    hint: 'A brief cold preserves nothing: you need Persistence. And a Sphere touches the oven too…',
    entities: {
      poissons: { name: 'Basket of fish', description: 'They will not last the day without cold.' },
      fromages: { name: 'Wheels of cheese', description: 'They are already sweating.' },
      four: { name: 'Bread oven', description: 'Lit since dawn, right next to them.' },
    },
    goals: ['Preserve the fish.', 'Preserve the cheeses.', 'The oven must be lit at the end.'],
  },
  'p-roue-a-aubes': {
    title: 'The water wheel',
    intro:
      'The water has come back into the millrace, but the great wheel still does not turn: its axle is seized with rust. And the canvas sails hang limp, for want of a steady wind.',
    conclusion:
      'The wheel turns, the sails turn, and the mill starts grinding again with a sound of happy thunder. For the first time in weeks, there will be flour for the whole Vale.',
    hint: 'A Current turns whatever turns… if nothing holds it back. Rust gives way only to Steam (Wave + Flame bound together).',
    entities: {
      roue: { name: 'Water wheel', description: 'Its iron axle groans, seized with rust.' },
      ailes: { name: 'Mill sails', description: 'Four canvas sails, motionless, high above.' },
    },
    goals: ['Make the water wheel turn.', 'Make the sails turn.'],
    rules: { 'p-roue-a-aubes-grippee': 'The Current pushes {name}, which creaks… but the seized axle holds it back. It must be freed first.' },
  },
  'p-eboulis-de-tharn': {
    title: 'The Tharn rockfall',
    intro:
      'The way to the silver vein is cut off: a boulder lies across it, a fissure has been opened by the hill’s last “song”, and beyond, a gallery black as ink.',
    conclusion:
      'In the lit gallery, the silver vein glitters… and, on the ground, lie wooden stakes covered in grey ink. Oriane grits her teeth: “They drive these into the rock to make it sing. To split it.”',
    hint: 'Thrust only pushes away what weighs less than its power. A Rampart of stone makes a bridge.',
    entities: {
      rocher: { name: 'Fallen boulder', description: 'It moves if pushed hard (weight 4).' },
      faille: { name: 'Fissure', description: 'Three paces of empty air between you and the gallery.' },
      galerie: { name: 'Silver gallery', description: 'A dark mouth in the rock face.' },
    },
    goals: ['Push the boulder off the path.', 'Throw a bridge across the fissure.', 'Light up the gallery.'],
  },
  'p-gue-du-confluent': {
    title: 'The ford at the confluence',
    intro:
      'To reach the Old Lighthouse, you must cross the channel at the confluence. Basile’s boat is drifting in the middle of the pond, and the bank is strewn with willow seeds.',
    conclusion:
      'Basile retrieves his boat with a groping hand and laughs as he hears you describe your crossing. “Three scribes, three bridges, my master used to say. Come. The lighthouse hasn’t shone for twelve years, and I need eyes.”',
    hint: 'There are at least three ways to cross water: freeze it, span it, or grow a path across it. For the boat: a vector that draws closer, carried by a Ray.',
    entities: {
      gue: { name: 'Confluence channel', description: 'Deep, fast water at the bottom of a hollowed bank. Willow seeds carpet the shore.' },
      barque: { name: 'Basile’s boat', description: 'It drifts far off, its mooring broken (weight 2).' },
    },
    goals: ['Make the channel crossable.', 'Bring back Basile’s boat.'],
  },
  'p-mecanisme-du-phare': {
    title: 'The lighthouse mechanism',
    intro:
      'The lighthouse stairs wind upwards in total darkness. At the top, the gears that once turned the lantern are welded with rust, and the lantern itself is cold. “The hatch of the Archives opens with the beam,” murmurs Basile.',
    conclusion:
      'The lantern swings round, its beam sweeps the pond… and where it touches the water, a stone hatch opens on the bottom, ringed with bubbles. Basile weeps without a sound. “The Archives. They are still breathing.”',
    hint: 'The Mirror turns a spell back towards you. Rust gives way to Steam. The lantern is far away.',
    entities: {
      joueur: { name: 'You', description: 'You cannot see your own hands.' },
      rouages: { name: 'Lantern gears', description: 'Bronze cogwheels, seized with verdigris.' },
      lanterne: { name: 'Lighthouse lantern', description: 'A great oil lantern, at the very top of the cage.' },
    },
    goals: ['Carry your own light to climb up.', 'Free the gears.', 'Relight the lantern.'],
  },
  'p-mur-d-eau': {
    title: 'The wall of water',
    intro:
      'The lighthouse beam has opened the hatch at the bottom of the pond: a shaft of stairs plunges beneath the water, kept dry by old, tired seals. Through the mouth of the shaft, the pond is beginning to pour in. Further down, the high door of the Archives bears grey strokes.',
    conclusion:
      'Your Rampart holds. Behind it, the pond presses with all its weight and streams down a wall you wrote yourself. The high door, washed of its grey, grows calm under Basile’s fingers.',
    hint: 'A Rampart of stone bars a passage. Silt freezes just like water. Grey ink fears nothing but light.',
    entities: {
      bouche: { name: 'Mouth of the shaft', description: 'The water of the pond cascades into it. It would take a wall to hold it back.' },
      marches: { name: 'Silt-drowned steps', description: 'A sticky grey mud covers the staircase.' },
      porte: { name: 'High door of the Archives', description: 'A Threshold door. Someone has tried to force it with grey ink.' },
    },
    goals: ['Raise a wall to hold back the pond.', 'Make the staircase passable.', 'Erase the grey ink from the high door.'],
    rules: {
      'p-mur-d-eau-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-mur-d-eau-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
      'p-mur-d-eau-boue-gelee': 'The silt of {name} hardens in the frost: you can set foot on it without slipping.',
      'p-mur-d-eau-boue-vent': 'A powerful wind crusts over the silt of {name}: it holds underfoot.',
    },
  },
  'p-pieux-gris': {
    title: 'The grey stakes',
    intro:
      'Two stakes of grey ink are driven into the rock of Tharn: one at your feet, the other high up the rock face they have split. As long as they stay planted, the hill sings.',
    conclusion:
      'The second stake tears loose with a last cry of stone, then silence. A real silence, for the first time in months. Oriane examines your double seal: “You left a gap between the Spiral and the Ray on purpose? … Not bad.”',
    hint: 'Two conflicting glyphs only get in each other’s way if they are neighbours. The double circle has room to keep them apart.',
    entities: {
      'pieu-bas': { name: 'Grey stake (at your feet)', description: 'Driven in up to the hilt.' },
      'pieu-haut': { name: 'Grey stake (rock face)', description: 'Planted high, out of arm’s reach.' },
      paroi: { name: 'Split rock face', description: 'The rock opens in a star around the stake.' },
    },
    goals: ['Tear out the lower stake.', 'Tear out the stake in the rock face.', 'Shore up the rock face.'],
  },
  'p-feu-eternel': {
    title: 'The glow that never fades',
    intro:
      'Basile would like the lighthouse never to go out again — no oil, no keeper. “An anchored seal, permanent. In the glass of the lantern, not in a living being, mind.” He also shows you an old pedestal where a crystal lens once stood.',
    conclusion:
      'The lantern lights up with a white, unmoving light, which the crystal gathers and sends far out over the Vélise. Basile holds out his hand towards the warmth he cannot see. “That is what Anchor is, when you trace it in stone and glass: a promise.”',
    hint: 'Persistence and Anchor together give a permanent effect. The lantern is far away, and the simple ring has only three places. Crystal is born of Rock bound to Glow, and only grows if it lasts.',
    entities: {
      lanterne: { name: 'Summit lantern', description: 'A thick glass lantern, at the top of the cage.' },
      socle: { name: 'Lens pedestal', description: 'An empty stone pedestal, at hand height.' },
    },
    goals: ['Light an everlasting glow in the lantern.', 'Grow a crystal lens on the pedestal.'],
  },
  'p-guetteur-gris': {
    title: 'The grey lookout',
    intro:
      'In the gallery of the Archives, a figure of grey ink stands guard beneath a watch lamp: a lookout, traced by the Grey Quill. To get past, you must not be seen.',
    conclusion:
      'You slip past within a breath of the lookout, melted into the dark. It does not turn its head. On the wall at the end of the corridor, a sentence traced in grey ink: “You turn the light against itself. You see? The Interdicts are nothing but a lack of imagination.”',
    hint: 'Inversion changes Light into Shadow; the Mirror turns it back towards you. For the lamp: water, from a distance.',
    entities: {
      joueur: { name: 'You', description: 'Your silhouette stands out sharply in the light of the lamp.' },
      guetteur: { name: 'Lookout of grey ink', description: 'A faceless shadow, turned towards the corridor.' },
      lampe: { name: 'Watch lamp', description: 'It lights the whole corridor.' },
    },
    goals: ['Hide yourself.', 'Put out the watch lamp.'],
    rules: { 'p-guetteur-gris-manteau-brume': 'You wrap yourself in a cloak of mist: your silhouette dissolves into the corridor.' },
  },
  'p-salle-des-sceaux': {
    title: 'The hall of seals',
    intro:
      'The hall of seals is half drowned. The basin is overflowing onto the shelves, a captive heron is mired in grey ink, and the guard lantern, which protected the hall from the waters, is dead. Someone came through here just before you, and left a note on the writing desk: “Show me what your caution is worth.”',
    conclusion:
      'The basin falls quiet, the heron flies off through the hatch, the guard lantern shines with a light that will never end. Beneath the note on the desk, a second line appears, as though it had been written while watching you: “You anchored the light in the glass and not in the bird. I would have chosen the bird: it would have flown for ever.” Beside it, a grey quill. She is waiting for you at the High Quill.',
    hint: 'Radiance (Flame bound to Glow) purifies without anchoring anything. An everlasting glow calls for Persistence and Anchor — in an object.',
    entities: {
      bassin: { name: 'Overflowing basin', description: 'The water is rising towards the oldest shelves.' },
      heron: { name: 'Captive heron', description: 'Mired in a grey ink anchored in its feathers. It is a living being.' },
      garde: { name: 'Guard lantern', description: 'It held the water at bay for as long as it shone.' },
    },
    goals: ['Remove the water from the basin.', 'Free the heron from the grey ink.', 'Relight the guard lantern for ever.'],
  },
  // ─────────── Act 2 ───────────
  'p-guetteurs-du-col': {
    title: 'The lookouts of the Pass',
    intro:
      'The entrance to the Pass of Echoes. Two Eraser lookouts hold the way, one on the ledge, the other at the bottom of the gorge: two local lads, each with a grey quill at his belt. Near you, an alarm bell hangs from a post, ready to warn the Sentinel at the slightest sound. Ysaline lays her hand on your arm: “Nobody gets hurt. Nobody.”',
    conclusion:
      'A pebble that rings where there is no one, a fire that never burnt, a bell that could not say a word. The two lookouts run off down the pass, unharmed and vexed. “There,” says Ysaline. “That is how you win.”',
    hint: 'An Echo cast far away draws a glance aside; a Veil shows what does not exist; an Echo turned over (Inversion) becomes Silence.',
    entities: {
      'guetteur-haut': { name: 'Lookout on the ledge', description: 'A muffled-up boy, his eyes glued to the path. He jumps at every rolling pebble.' },
      'guetteur-bas': { name: 'Lookout in the gorge', description: 'Older, leaning against the rock face, a lantern at his feet. He knows the mountain, and he fears it.' },
      cloche: { name: 'Alarm bell', description: 'A small bronze bell on a post. If it rings, the whole pass will hear it seven times.' },
    },
    goals: [
      'Draw the lookout on the ledge away, without hurting him.',
      'Move the lookout in the gorge aside, without hurting him.',
      'Silence the alarm bell before it rings.',
    ],
    rules: {
      'p-guetteurs-du-col-avalanche': 'A false avalanche rumbles above {name}, who scarpers without waiting to see more. Not a single flake has fallen.',
      'p-guetteurs-du-col-brume': 'A thick mist drowns {name}, who can no longer see the tips of his boots.',
      'p-guetteurs-du-col-blesse': 'Your spell strikes {name} for real. He cries out. That is not what you wanted — and it is not what you were taught.',
      'p-guetteurs-du-col-alerte': '{name} rings! The echo rolls from wall to wall, seven times. Up above, someone now knows you are here.',
    },
  },
  'p-eboulis-du-col': {
    title: 'The split rockfall',
    intro:
      'Higher up, a rockfall blocks the path: a heap of cracked rock, fallen from the ledge. Just above, the overhang it broke away from is split too — and Tibo is sitting under it. Beyond, the torrent has carved a ravine the mules will never cross.',
    conclusion:
      'The rockfall sings a low note, louder and louder, then opens along its cracks like a loaf being broken. The overhang has not moved. Nor has Tibo, which is quite a feat. “Resonance,” notes Ysaline: “stone comes apart where it was already wounded. Nowhere else.”',
    hint: 'Sound and Stone bound together give Resonance: it brings down what is cracked. Aim; do not bathe the whole area.',
    entities: {
      eboulis: { name: 'Split rockfall', description: 'Blocks cracked all over. They vibrate when the wind blows.' },
      surplomb: { name: 'Ledge overhang', description: 'A split roof of stone. Tibo has set down his bag there, and himself with it.' },
      ravin: { name: 'Torrent ravine', description: 'Three metres of empty air and white water, far below.' },
    },
    goals: ['Clear the rockfall.', 'Do not bring down the overhang (nor Tibo).', 'Cross the ravine.'],
  },
  'p-paroi-creuse': {
    title: 'The wall of a thousand echoes',
    intro:
      'The Sentinel has walled up the old muleteers’ refuge with a seal of Silence. Ysaline swears there is another way in, carved into the rock face itself, but the rock seems solid. On the ledge, a colony of jackdaws sleeps, heads tucked under their wings.',
    conclusion:
      'Your Echo as a Sphere comes back too soon on one side: behind a slab of rock, there is empty space, and a muleteers’ gallery. At its end, the seal of Silence on the door gives way under a strong, straight Echo. The jackdaws have not moved a feather.',
    hint: 'A Sphere also bathes what you cannot see: a gentle Echo is enough to sound out a hollow. Keep the power for the door.',
    entities: {
      paroi: { name: 'Wall of the pass', description: 'Rock, nothing but rock. Unless…' },
      porte: { name: 'Refuge door', description: 'A larch door, sealed with a grey seal of Silence. It takes a powerful sound to break it.' },
      choucas: { name: 'Colony of jackdaws', description: 'Some fifty black birds. If they take flight, the whole pass will know.' },
    },
    goals: ['Find the passage carved into the rock face.', 'Break the seal of silence on the refuge.', 'Do not make the jackdaws take flight.'],
    rules: { 'p-paroi-creuse-envol': '{name} takes flight all at once in a racket of cries: seven times, the pass repeats the news of your passing.' },
  },
  'p-bouquetin-du-col': {
    title: 'The great ibex',
    intro:
      'On the ledge leading down to the torrent, an old ibex bars the way, horns lowered, hooves planted. He is protecting his herd, somewhere below. The torrent, for its part, roars too loudly to be forded.',
    conclusion:
      'A goat of light leaps onto the ledge, and the old ibex follows it, grumbling, to the bottom of the valley. The torrent sets into a bridge of ice. “A lure costs the one deceived nothing,” says Ysaline, “except a little pride.”',
    hint: 'An animal can be lured by an illusion (Veil), or soothed by a Song. Frost freezes running water.',
    entities: {
      bouquetin: { name: 'Great ibex', description: 'A hundred kilos of muscle and bad temper. He will not back down before an apprentice.' },
      torrent: { name: 'Torrent of the pass', description: 'Icy, rushing water, one leap wide… one leap too many.' },
    },
    goals: ['Move the ibex aside without harming him.', 'Cross the torrent.'],
    rules: { 'p-bouquetin-du-col-blesse': 'The spell strikes {name}, who bleats in pain and charges all the harder.' },
  },
  'p-armoires-scellees': {
    title: 'The sealed cabinets',
    intro:
      'The Monastery library. Two cabinets of copies — one at the far end of the nave, the other in the choir — have been closed with grey seals of Silence. Brother Gaspard, who was keeping watch, has fallen asleep at his desk, right beside them. “He is ninety years old,” breathes Anselme. “Let him sleep. And go easy on the ink: it is winter.”',
    conclusion:
      'The first seal of Silence breaks at the far end of the nave. You recall your Echo, without a drop of ink, and the second cabinet opens in its turn. Gaspard is still snoring. “A copyist never traces twice what he can recall,” murmurs Anselme, delighted.',
    hint: 'A seal that bears Memory can be recalled once, for free, onto another target.',
    entities: {
      'armoire-nef': { name: 'Nave cabinet', description: 'At the far end of the room, behind six rows of lecterns. A seal of Silence closes its doors.' },
      'armoire-choeur': { name: 'Choir cabinet', description: 'The same seal of Silence, traced by the same hand, within arm’s reach.' },
      gaspard: { name: 'Brother Gaspard, asleep', description: 'He snores softly, his quill still in his hand.' },
    },
    goals: ['Open the nave cabinet.', 'Open the choir cabinet.', 'Let Brother Gaspard sleep.'],
    rules: {
      'p-armoires-scellees-reveil': '{name} wakes with a start and knocks over his inkwell. He looks at you, then at the inkwell, then at you again.',
    },
  },
  'p-scriptorium-de-nuit': {
    title: 'The scriptorium, by night',
    intro:
      'The Erasers have an accomplice at the Monastery. To consult the register of arrivals without arousing suspicion, Anselme suggests you pass for one of his own: a copyist among others, by the light of a single lamp. The scriptorium bell tinkles at every visitor.',
    conclusion:
      'An illusory grey habit on your shoulders, you cross the scriptorium without a single head looking up. The little bell stays mute. In the register, under the date ten days ago, a line in handwriting you are beginning to know: “A traveller. Did not give her name. Asked for the founding register.”',
    hint: 'Veil and Mirror: an illusion upon yourself. Echo and Inversion: Silence. And Glow makes legible what is too faint.',
    entities: {
      joueur: { name: 'You', description: 'Your travelling cape stands out among the grey habits.' },
      clochette: { name: 'Scriptorium bell', description: 'Hanging above the door, at the end of the room. It is linked to an alarm seal.' },
      registre: { name: 'Register of arrivals', description: 'On a lectern, far from the lamp. The last lines are too faint to read in the dark.' },
    },
    goals: ['Pass for a copyist.', 'Silence the bell without making it ring.', 'Read the last entries in the register.'],
    rules: { 'p-scriptorium-de-nuit-alerte': '{name} tinkles in the silence of the scriptorium. Nine heads look up.' },
  },
  'p-clepsydre': {
    title: 'The frozen water clock',
    intro:
      'At the heart of the Monastery, a water clock keeps time for the offices: a water wheel that lets fall one drop at every moment. Tonight, the water has frozen in its buckets, and the clockmaker’s lamp has gone out. “Time,” says Anselme, “is first of all knowing how to wait. Trace the thaw now; it will do its work while you breathe.”',
    conclusion:
      'You trace the thaw, you set down your quill, you count to seven. The ice melts. The Current drives the wheel, and the first drop falls into the copper basin with the sound of a clock. “Hora hurries nothing,” says Anselme. “Hora waits with you.”',
    hint: 'A delayed seal (Time) acts after the next cast, or when you let time pass. The order of effects matters.',
    entities: {
      clepsydre: { name: 'Water clock of the offices', description: 'A wheel of copper buckets, locked in ice.' },
      lampe: { name: 'Clockmaker’s lamp', description: 'A glass lamp hanging beneath the vault.' },
    },
    goals: ['Set the water clock going again.', 'Relight the clockmaker’s lamp.'],
    rules: { 'p-clepsydre-glisse': 'The Current slides over the ice of {name} without moving it. It would need to have thawed first.' },
  },
  'p-registre-de-fondation': {
    title: 'The founding register',
    intro:
      'The room of copies. On the far lectern, the founding register: a page covered in fresh grey ink, over a line already struck through in black. In front of the lectern, a hooded copyist stands guard. He believes everything he is shown — that is precisely why he was put there.',
    conclusion:
      'A prior’s silhouette, made of light, appears at the end of the room and beckons to the copyist, who withdraws with a bow. Your Glow dissolves the grey ink; recalled, it brings the engraving back up. Anselme reads over your shoulder, and says nothing for a long while.',
    hint: 'The same strong light is needed twice. A seal that remembers itself costs only once.',
    entities: {
      page: { name: 'Page of the register', description: 'A thick grey ink, and beneath it an engraving so faint that it will take a plain, strong light to read it.' },
      copiste: { name: 'Hooded copyist', description: 'He guards the lectern. He will not let you approach… unless he sees something that dissuades him.' },
    },
    goals: ['Dissolve the grey ink, then read the page.', 'Deceive the copyist on guard.'],
    rules: {
      'p-registre-de-fondation-gris': 'Under the light, the grey ink on {name} pales and fades away like breath on glass. The engraving beneath is still illegible.',
      'p-registre-de-fondation-gris-faible': 'The grey ink on {name}, thick and fresh, drinks your spell. It would take a light of at least 3.',
      'p-registre-de-fondation-lire': 'Under the raking light, the engraving on {name} can be read at last: seven names, and a line the Order wanted to forget.',
      'p-registre-de-fondation-pale': 'The engraving on {name} remains too faint: it needs a light of at least 3.',
    },
  },
  'p-vannes-de-la-cime': {
    title: 'The twin sluice gates',
    intro:
      'Beneath the Summit, the Vélise is born in a twin sluice cut by the founders: an upstream gate holds back the Source, a downstream gate opens the race towards the Vale. The Erasers have shut everything. “Neither gate holds on its own,” Ysaline reads on the rim. “The ancients opened them with a single gesture.” Higher up, the shepherds’ prayer wheel is motionless.',
    conclusion:
      'The lever tips, and at that very instant your delayed Current lifts the upstream gate. The golden water runs into the race without a ripple. Up above, the prayer wheel resumes its round, and its old Echo seals whisper in the wind.',
    hint: 'Two successive casts never happen “together”. A delayed seal (Time) arrives just after the next cast, in the same instant.',
    entities: {
      ecluse: { name: 'Twin sluice', description: 'Two gates of stone and bronze. The downstream lever goes over with one sharp push; the upstream gate opens under a steady current of water.' },
      moulin: { name: 'Prayer wheel', description: 'Its canvas sails bear faded Echo seals.' },
    },
    goals: ['Open both gates together and return the Source to the Vélise.', 'Set the prayer wheel moving again.'],
    rules: {
      'p-vannes-de-la-cime-ensemble-courant': 'At the very moment the downstream lever tips, the upstream gate rises: the golden water of the Source runs into the open race.',
      'p-vannes-de-la-cime-ensemble-elan': 'The downstream lever tips at the instant the upstream gate rises: the golden water of the Source runs into the open race.',
      'p-vannes-de-la-cime-courant-seul': 'The upstream gate lifts… and falls straight back: against a closed downstream race, the water pushes it shut.',
      'p-vannes-de-la-cime-elan-seul': 'The downstream lever tips, then swings back: without water from upstream to hold it, the counterweight closes it again.',
    },
  },
  'p-harpe-des-vents': {
    title: 'The harp of the winds',
    intro:
      'On the ridge, two great crystals set in the ice once sang to guide pilgrims. They have fallen silent. Between them, a mountain eagle is brooding on a ledge, its eye furious: at the slightest loud noise, it will take flight and abandon its nest to the cold.',
    conclusion:
      'Your Song settles the eagle on its eggs, eyes half closed. Then your Echo as a Sphere sets both crystals vibrating at once: the harp of the winds sings again, a pure fifth that flows down the mountain. Somewhere beneath the ice, something sighs.',
    hint: 'A strong enough Sphere of Echo (3) tunes both crystals at once — but it touches the eagle too. Soothe it first, or send it away.',
    entities: {
      'cristal-est': { name: 'Eastern crystal', description: 'A needle of quartz as tall as a man, at your feet.' },
      'cristal-ouest': { name: 'Western crystal', description: 'Its twin, three paces away.' },
      aigle: { name: 'Mountain eagle', description: 'It is brooding two eggs. It stares at you without blinking.' },
    },
    goals: ['Tune the Eastern crystal.', 'Tune the Western crystal.', 'Do not drive the eagle from its nest.'],
    rules: { 'p-harpe-des-vents-envol': '{name} tears itself from its nest with a cry. The eggs are left alone in the wind.' },
  },
  'p-chiens-gris': {
    title: 'The Grey Quill’s dogs',
    intro:
      'Two big sheepdogs, their coats matted with grey ink, guard the path to the cirque: one at your feet, the other on the ridge. They growl, but they are trembling: someone left them there days ago. Both of them need soothing — and your ink is limited.',
    conclusion:
      'Your Song rises to the ridge, and the big dog lies down. You recall it for the other, which comes and lays its head on your boots. Beneath the grey ink, their collars bear the same initial, carefully engraved: I.',
    hint: 'The same Song, twice, and not enough ink for two seals: Memory.',
    entities: {
      'chien-sentier': { name: 'Dog on the path', description: 'It bares its teeth, tail between its legs.' },
      'chien-crete': { name: 'Dog on the ridge', description: 'Further off, on the ridge. It barks as soon as you take a step.' },
    },
    goals: ['Soothe the dog on the path.', 'Soothe the dog on the ridge.'],
    rules: {
      'p-chiens-gris-blesse': 'The spell strikes {name}, which howls. It will not calm down again any time soon.',
      'p-chiens-gris-rancune': '{name} is hurt: it will listen to no song now.',
    },
  },
  'p-coeur-du-dormeur': {
    title: 'The Sleeper’s flank',
    intro:
      'At the far end of the cirque, the ice opens onto an immense grey, lukewarm skin that rises slowly. The Sleeper. A wound has reopened there, where the Erasers scraped at the first seal: the golden sap escapes from it and is lost in the snow. A stone basin of the founders waits, empty, beside it. A single anchored seal of stone would close the wound for ever.',
    conclusion:
      'The wound closes beneath your Sap like new bark, and your Song lulls the Sleeper until his breathing grows slow again. In the basin, the golden water finds its bed once more. You anchored nothing. Ysaline looks at you, and for the first time since you set out, she smiles. “The seven could have done as you did.”',
    hint: 'What lives is healed, not sealed: a Sap that lasts (Persistence). And a Song soothes.',
    entities: {
      flanc: { name: 'The Sleeper’s flank', description: 'A living skin, as vast as a field. The wound is bleeding sap.' },
      vasque: { name: 'The founders’ basin', description: 'A granite basin, empty. It must be filled for the Source to find its bed again.' },
    },
    goals: ['Close the Sleeper’s wound — without ever anchoring him.', 'Soothe his troubled sleep.', 'Fill the founders’ basin.'],
    rules: {
      'p-coeur-du-dormeur-pierre': 'The stone slides off the warm skin of {name} and falls into the snow. Only an Anchor would hold it. And that is precisely what is forbidden.',
      'p-coeur-du-dormeur-soin': 'The Sap runs along the wound of {name}, which slowly closes, like bark. Without anchoring anything.',
      'p-coeur-du-dormeur-soin-bref': 'The wound of {name} closes… then opens again. It needs a healing that lasts.',
      'p-coeur-du-dormeur-chant': 'Your Song sinks down into the ice. {name} lets out a long sigh, and his breathing slows.',
    },
  },
  // ─────────── Act 3 ───────────
  'p-mur-de-la-bergerie': {
    title: 'The sheepfold wall',
    intro:
      'In the first of the Grey Hamlets, the sheepfold wall is held up by nothing but a seal of grey ink traced across its cracks. The ink grows paler by the day. “If you erase it,” says the old shepherd, “the wall falls on your feet. If you do nothing, it will fall on my animals.” Behind him, the ewes are restless: they can feel the stone moving.',
    conclusion:
      'The wall holds by your stone, and the grey ink fades away like breath on glass. The ewes lie down to your Song. The old shepherd runs his hand over the stones for a long time. “That’s the first time a scribe from the valley has replaced something instead of erasing it.”',
    hint: 'What the grey holds falls when the grey is erased. Make the wall hold by your hand first — a Stone that lasts — then erase.',
    entities: {
      mur: { name: 'Sheepfold wall', description: 'Dry-stone, split from top to bottom. A grey seal, already pale, holds the stones together like a piece of string.' },
      brebis: { name: 'The shepherd’s ewes', description: 'A score of animals pressed against the hurdle, bleating at every creak of the wall.' },
    },
    goals: ['Shore up the wall, then dissolve the grey seal — without letting the wall fall.', 'Calm the ewes.'],
    rules: {
      'p-mur-de-la-bergerie-relais': 'Your stone slips beneath the grey ink and takes over: {name} is held by your seal now. The grey no longer holds anything.',
      'p-mur-de-la-bergerie-relais-bref': 'Your stone tightens {name} for the space of a breath, then the grey drinks it. A relief must last longer than what it replaces.',
      'p-mur-de-la-bergerie-effondre': 'The grey fades under your light… and {name}, which it alone was holding up, collapses in a cloud of dust. Erasing is not mending.',
      'p-mur-de-la-bergerie-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-mur-de-la-bergerie-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-if-des-hameaux': {
    title: 'The yew of the Hamlets',
    intro:
      'In the second hamlet, the footbridge over the torrent is moored to a six-hundred-year-old yew. The shepherds traced a grey seal on it to hold the cable, and the ink is drinking the tree’s sap: its needles are turning russet. “Trace us a real seal in the yew,” pleads the shepherdess, “an anchored seal, one that holds for ever.” Three paces away, an old granite waymark of the founders waits at the foot of the footbridge.',
    conclusion:
      'The cable passes from bark to granite in a single slide, and your Sap runs through the yew like an early spring. The shepherdess looks at the waymark, then at the tree. “We thought you had to anchor in what lives for it to hold.” You anchored only the stone. That is all the Interdict asks.',
    hint: 'Never anchor in the yew. Anchor in the waymark — and undo the grey at the same instant: a delayed seal (Time) arrives just after the next cast.',
    entities: {
      if: { name: 'The yew of the Hamlets', description: 'A hollow trunk, immense, alive. The grey seal coils around the footbridge cable and bites into the bark.' },
      borne: { name: 'The founders’ waymark', description: 'A granite block set there eight centuries ago. The cable could pass to it — if something held it there.' },
    },
    goals: ['Free the yew from the grey seal without losing the footbridge.', 'Moor the footbridge to the stone waymark.', 'Give the yew back its sap.'],
    rules: {
      'p-if-des-hameaux-relais': 'Your seal anchors itself in the granite — in stone, this time — and {name} takes up the weight of the cable. For an instant, the yew and the waymark hold the footbridge together.',
      'p-if-des-hameaux-relais-non-ancre': 'The stone settles on {name}, but nothing binds it to the cable. Here, and here alone, you would need to anchor.',
      'p-if-des-hameaux-ensemble': 'At the very moment the waymark takes the weight, your light undoes the grey seal: the cable slides from bark to granite without a jolt. {name} is free.',
      'p-if-des-hameaux-tombe': 'The grey fades and {name} breathes… but the footbridge, which nothing else was holding at that instant, is swept off into the torrent.',
      'p-if-des-hameaux-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-if-des-hameaux-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-veilleuses-grises': {
    title: 'The grey night-lights',
    intro:
      'In the third hamlet, three night-lights light the paths after dark: at the well, at the chapel, at the start of the pass. The shepherds lit them with grey ink, and they are fading. “Don’t erase them,” says the eldest. “It’s our ink. But when it dies, something will have to light up.” You have little ink left, and three night-lights.',
    conclusion:
      'Three grey night-lights still burn over the hamlet, and beneath each one sleeps a glow of yours, which will wait. The eldest nods, just once. “You leave us our ink, and you leave us time. That’s more than the Order ever did.” She hands you a pot of grey ink, so that you know what it is.',
    hint: 'A light that acts only when it must: Threshold. That lasts: Persistence. And two night-lights far away for a single ink: Memory.',
    entities: {
      'veilleuse-puits': { name: 'Well night-light', description: 'An iron lantern above the well’s rim, within arm’s reach. The grey flame flickers.' },
      'veilleuse-chapelle': { name: 'Chapel night-light', description: 'On the pediment of the chapel, on the other side of the square.' },
      'veilleuse-col': { name: 'Pass night-light', description: 'At the very end of the path, where the shepherds set off before dawn.' },
    },
    goals: [
      'Prepare the relief for the well night-light, without erasing their ink.',
      'Prepare the relief for the chapel night-light.',
      'Prepare the relief for the pass night-light.',
    ],
    rules: {
      'p-veilleuses-grises-veille': 'Your glow settles beneath the grey flame of {name} without touching it, on a Threshold: it will only light on the evening the grey ink dies.',
      'p-veilleuses-grises-veille-breve': 'Your glow on a Threshold waits beneath {name}… and goes out before the night it will be needed. A relief must last.',
      'p-veilleuses-grises-efface': 'Your light dissolves the grey ink of {name} and shines in its place. The eldest looks away: you have lit a lamp, and put something out.',
      'p-veilleuses-grises-absorbe': 'The grey ink of {name} drinks your spell without a quiver.',
    },
  },
  'p-crue-peinte': {
    title: 'The painted flood',
    intro:
      'In the centre of the great hall, a grey wave as tall as three men seems to be breaking over a model of the Vale: the flood, as the Grand Archivist has painted it for the Council. The masters draw back. The eldest of the Scribes, in the back row, hesitates to vote for the second anchoring. “Answer her with a finer illusion,” whispers Oriane. Ysaline shakes her head.',
    conclusion:
      'The painted flood comes apart, and the hall at last sees the model of the Vale: intact. Your voice rises to the back row, and the eldest lays down her token. The Grand Archivist says nothing. He looks at his hands, the ones that traced the wave, as if he did not recognise them.',
    hint: 'An illusion comes apart in the light. An eldest master is neither deceived nor commanded: a Song (Echo + Breath, Bond) as a Ray, without Amplification.',
    entities: {
      vision: { name: 'The painted flood', description: 'A motionless wave that wets nothing. Its edges tremble like a badly stretched Veil.' },
      doyenne: { name: 'The eldest of the Scribes', description: 'Eighty years old, her hand resting on the voting token. She is afraid, and ashamed of being afraid.' },
    },
    goals: ['Reveal that the painted flood is nothing but a Veil.', 'Convince the eldest — with a voice, not an order.', 'Do not deceive her.'],
    rules: {
      'p-crue-peinte-revele': 'Under a plain, strong light, {name} comes apart from the edge, like a canvas being taken down: it was only a Veil.',
      'p-crue-peinte-sonde': 'Your Echo passes through {name} and does not come back: there is nothing behind it. The wave dissolves amid a murmur from the hall.',
      'p-crue-peinte-absorbe': 'Your spell passes through {name} without disturbing it. An illusion is revealed by light, or by ear.',
      'p-crue-peinte-force': 'Too strong: your voice thunders through the hall like an order. {name} folds her arms and will listen to you no more.',
      'p-crue-peinte-trompee': '{name} has seen your illusion. She no longer listens to anything you say.',
      'p-crue-peinte-convainc': 'Your voice carries to the back row without ever forcing. {name} looks up, and lays her token on the side of refusal.',
      'p-crue-peinte-cri': 'A bare Echo: a noise, not a reason. It needs a voice that carries, a Song.',
    },
  },
  'p-coffres-pieges': {
    title: 'The chests of the Council',
    intro:
      'The founding registers, those that prove the first anchoring, are in the chests of the Council. The supporters of the second anchoring have set traps there: grey seals on a Threshold that open at the first misread spell and burn — or freeze — what they guard. Basile, with his almost blind eyes, has counted three chests. “One of the three isn’t there,” he says. “I can hear it ring false.”',
    conclusion:
      'Two chests opened without a single burn, and a third that was only a Veil. Inside, the founding register, and seven signatures. Basile runs his finger over the last one, the one that trembles. “They knew,” he says. “They signed all the same. And they were afraid their whole lives.”',
    hint: 'Read the core of each trap: a Threshold of Flame is disarmed by Water, a Threshold of Frost by Fire. One spell per chest — never a Sphere.',
    entities: {
      'coffre-flamme': { name: 'Oak chest', description: 'Under the hasp, a grey seal: a Threshold around a core of Flame. It is waiting to be touched.' },
      'coffre-givre': { name: 'Iron-bound chest', description: 'A grey Threshold around a core of Frost, traced by the same hand. The metal is as cold as snow.' },
      'faux-coffre': { name: 'Chest at the back', description: 'At the back of the alcove, a third chest, exactly like the others. Too alike.' },
    },
    goals: ['Disarm the trap on the oak chest.', 'Disarm the trap on the iron-bound chest.', 'Unmask the chest that does not exist.'],
    rules: {
      'p-coffres-pieges-desamorce-feu': 'The grey Threshold of {name} opens onto its flame… and your spell drowns it before it has touched the wood. Disarmed.',
      'p-coffres-pieges-desamorce-givre': 'The grey Threshold of {name} releases its cold, which your heat undoes on the spot. The registers are dry and whole.',
      'p-coffres-pieges-declenche-feu': 'The grey Threshold of {name} opens: a blue flame licks the lid, and a smell of burnt parchment rises from the lock.',
      'p-coffres-pieges-declenche-givre': 'The grey Threshold of {name} opens: frost rushes under the lid, and the ink of the registers bursts like a frozen pot.',
      'p-coffres-pieges-revele': '{name} returns neither light nor echo: it comes apart like smoke. A Veil, set there to waste your time.',
      'p-coffres-pieges-absorbe': 'Your spell passes through {name} as though through a dream.',
    },
  },
  'p-voix-des-fondateurs': {
    title: 'The voice that leaves the choice',
    intro:
      'The vote draws near. Two masters still refuse to listen: the eldest of the Archivists, at the very back, and the mistress of the Copyists, two paces away. “They won’t let themselves be pushed,” warns Anselme. “They want a voice that holds until the vote, and that leaves them a door.” A single reserve of ink, and a session that will not last.',
    conclusion:
      'Your Song flows through the hall like calm water, and it waits. The eldest Archivist listens to it to the end, eyes closed. You recall it for the mistress of the Copyists, who unfolds her arms. At the vote, two more tokens fall on the side of refusal. The second anchoring will not have its majority. There remains the Grand Archivist.',
    hint: 'A Song that leaves the choice (Threshold), that lasts until the vote, and that carries far: the Current does both of the last two at once. Then recall it.',
    entities: {
      doyen: { name: 'The eldest of the Archivists', description: 'He has voted on every law of the Order for forty years. He yields neither to fear nor to force.' },
      maitresse: { name: 'The mistress of the Copyists', description: 'Arms folded, two paces from you. She knows the fault of the seven by heart, and does not forgive anyone who recites it to her.' },
    },
    goals: ['Convince the eldest of the Archivists.', 'Convince the mistress of the Copyists.'],
    rules: {
      'p-voix-des-fondateurs-force': 'Your voice thunders: {name} stiffens. You do not convince a master by shouting louder than they do.',
      'p-voix-des-fondateurs-convainc': 'Your voice stays in the hall, and it waits: it does not push, it opens. {name} lets it come, and nods.',
      'p-voix-des-fondateurs-sans-seuil': 'Your voice is true, but it presses. {name} wants a door one opens oneself: a Threshold.',
      'p-voix-des-fondateurs-breve': 'Your voice leaves a door… which closes before the vote. {name} wants a voice that lasts.',
      'p-voix-des-fondateurs-cri': 'A bare Echo: {name} hears a noise, not a voice. It needs a Song.',
    },
  },
  'p-nappe-qui-respire': {
    title: 'The pool that breathes',
    intro:
      'Beneath the Summit, the Sleeper’s sap wells up in a golden pool that rises and falls, slow as a breast. Further off, a groove of the first seal is worn down to the stone: it needs filling with living ink. “Anchor a seal of Persistence in the pool,” suggests a repentant Eraser, “and it will stay high for ever.” Isaure, beside you, says nothing. She is waiting to see what you will do.',
    conclusion:
      'The pool breathes in, and your delayed water opens the groove to it at that same instant: the gold rises into the grey channel and fills it to the brim. You anchored nothing. Isaure turns away so that you will not see her face. “Fifty years,” she says. “Fifty years I’ve been trying to force it. All it took was to ask, and to wait.”',
    hint: 'The sap rises when spoken to (Echo), and falls straight back. Your water must arrive in that same instant — delayed (Time), and letting it through (Threshold).',
    entities: {
      nappe: { name: 'The pool of sap', description: 'Golden sap, warm, alive: it is the Sleeper’s blood. It rises when spoken to, and falls straight back.' },
      sillon: { name: 'Groove of the first seal', description: 'An engraved channel as wide as a stream, empty and grey. The sap no longer rises into it.' },
      griffure: { name: 'Grey scratch', description: 'On a root of stone, the gash of grey ink with which the Erasers began to undo the seal.' },
    },
    goals: ['Fill the worn groove, at the moment the sap rises.', 'Erase the Erasers’ grey scratch.', 'Let the sap breathe.'],
    rules: {
      'p-nappe-qui-respire-inspire': '{name} rises at your voice, like a breast breathing in… and falls straight back.',
      'p-nappe-qui-respire-fige': 'The sap sets in the cold. {name} no longer breathes — and the Sleeper groans beneath the mountain.',
      'p-nappe-qui-respire-ravive': 'At the instant the sap rises, your water on a Threshold opens {name} to it instead of pushing it in: the living ink fills the worn weft of the first seal.',
      'p-nappe-qui-respire-pousse': 'The sap rises, but your water pushes it into {name} instead of opening the way: it flows back. It needs a door it passes through of its own accord (Threshold).',
      'p-nappe-qui-respire-sec': 'Your water runs into {name}, empty: the sap is low, there is nothing to guide. Your seal would need to arrive as it rises.',
      'p-nappe-qui-respire-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-nappe-qui-respire-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-premier-sceau': {
    title: 'The first seal',
    intro:
      'The first seal of the seven founders covers the whole wall: a worn circle of stone, polished like a mirror by eight centuries of sap. It returns everything addressed to it. “It can only be read by the light of the Source itself,” murmurs Anselme. “Not by ours.” On the ledge, far off, the Erasers have left one last grey scratch.',
    conclusion:
      'Your Sphere of light passes through the sap, and the wall stops returning your reflection. Seven names, seven hands. Anselme copies them one by one, lips pressed tight. At the seventh, Ysaline lays her hand flat on the stone, as one lays it on someone’s shoulder. “There were seven of them,” she says. “There will be seven of us too. But this time, we will ask him.”',
    hint: 'The seal accepts only light that has passed through the sap: a single Sphere that touches the pool and the seal in the same instant. And a light that lasts.',
    entities: {
      nappe: { name: 'The pool of sap', description: 'A golden sap, warm, welling up at the foot of the wall. Alive.' },
      'premier-sceau': { name: 'The first seal', description: 'Seven rings of glyphs, the seven hands of the founders. The polished stone returns your own reflection.' },
      griffure: { name: 'Scratch on the ledge', description: 'A gash of grey ink, at the top of the wall, out of arm’s reach.' },
    },
    goals: ['Read the seven names of the first seal, long enough to copy them.', 'Erase the scratch on the ledge.', 'Do not hurt the sap.'],
    rules: {
      'p-premier-sceau-traverse': 'Your light passes through {name}, which lights up with gold from end to end.',
      'p-premier-sceau-brule': '{name} shrinks back from the heat: it is flesh, not a wick.',
      'p-premier-sceau-lu': 'Lit by the sap itself, {name} stops reflecting: its seven rings light up one by one, and seven names can be read in the stone.',
      'p-premier-sceau-lu-bref': 'The rings of {name} light up… for the space of a heartbeat. It would take a light that lasts to copy seven names.',
      'p-premier-sceau-renvoie': '{name} returns your spell to you, intact. It receives only what comes to it from the Source.',
      'p-premier-sceau-gris-lumiere': 'Under the light, the grey ink on {name} pales, cracks and fades away like breath on glass.',
      'p-premier-sceau-gris-absorbe': 'The grey seal traced on {name} drinks your spell without a quiver. It needs exposing to light first.',
    },
  },
  'p-accord-de-la-source': {
    title: 'Giving and listening',
    intro:
      'Before tracing the last seal, Ysaline asks you for a rehearsal. “A pact is giving and listening at the same instant. Pour living water into the Source, and let your own Song come back to you at the moment it receives it, on a Threshold, and let it last. If your seal trembles, the Source will not hear it all the way down.” The Starred circle awaits you on the flagstone.',
    conclusion:
      'The water falls into the pool, and your Song comes back to you at the same instant, on a Threshold, without trembling. Beneath the mountain, an immense breath stops, then resumes, a little slower. Ysaline looks at you for a long time. “You are ready. The real seal will be no harder than this one. It will only be final.”',
    hint: 'Seven slots: Song (Breath, Bond), upon yourself (Mirror), on a Threshold, lasting, delayed (Time) — and Balance so that nothing trembles. Then the offering.',
    entities: {
      joueur: { name: 'You', description: 'Standing on the founders’ flagstone, quill in hand.' },
      nappe: { name: 'The pool of sap', description: 'The gold of the Source, breathing at your feet.' },
    },
    goals: ['Offer the living water to the Source.', 'Let your Song come back to you at the same instant — on a Threshold, lasting, and without trembling.'],
    rules: {
      'p-accord-de-la-source-offrande': 'You pour the living water into {name}. It receives it, and waits for your answer.',
      'p-accord-de-la-source-accord': 'Your Song comes back to you at the very moment the Source receives the water, and it waits for you to listen. Beneath the mountain, something answers, very low. That is what a pact is.',
      'p-accord-de-la-source-tremble': 'Your Song comes back, but it trembles: the Source does not hear it all the way down. It needs a seal that does not tremble (power 5).',
      'p-accord-de-la-source-incomplet': 'Your Song comes back at the right instant, but it does not wait, or does not last. A pact leaves a door (Threshold), and it holds (Persistence).',
      'p-accord-de-la-source-seul': 'Your voice comes back to you, alone: at that instant, the Source has received nothing from you. Giving and listening must arrive together.',
    },
  },
  // ─────────── Challenges of the steady hand ───────────
  'p-stab-lettrine': {
    title: 'The golden initial',
    intro:
      'Ysaline has taken an illuminated psalter, three centuries old, out of the cabinet. The gold of the great initial has gone dull; a light would wake it. “But old gold does not forgive a trembling hand, *{player}*. A perfectly clean light, or nothing.” The writing desk, meanwhile, is plunged in shadow.',
    conclusion:
      'The gold has come back to life, and not a single flake has come away. Ysaline closes the psalter with infinite gentleness: “Power, everybody wants. Clarity, almost nobody. Yet it is clarity that opens old books.”',
    hint: 'A Sphere of Glow would touch the initial too, with too little stability. For the initial, aim for a seal of 95 stability or more: Attenuation steadies.',
    entities: {
      lettrine: { name: 'Illuminated initial', description: 'A great “V” of tarnished gold. It will bear only a light of perfect stability (95 or more).' },
      pupitre: { name: 'Reading desk', description: 'Too dark to read anything at all.' },
    },
    goals: ['Wake the gold of the initial without tarnishing it.', 'Light up the reading desk.'],
    rules: {
      'p-stab-lettrine-nette': 'Under a light without a single quiver, the gold of {name} awakens, line after line.',
      'p-stab-lettrine-tremble': 'The light barely trembles… but enough for the gold of {name} to tarnish. It needed a steadier seal (95).',
    },
  },
  'p-stab-meule-fendue': {
    title: 'The flint millstone',
    intro:
      'The mill’s bedstone is split from one edge to the other. Mother Galoche wants no botched job: “A Rampart of stone, solid — four power at least — and traced without trembling, or the flint will shatter.” The trough of the wheel, meanwhile, is bone dry.',
    conclusion:
      'The millstone turns again, all of a piece. Galoche runs her thumb over the join and finds nothing. “Now that’s work. Not show: work.”',
    hint: 'The Double circle adds 1 power without making the seal tremble. Rock and Rampart get on well together.',
    entities: {
      meule: { name: 'Split millstone', description: 'A split flint millstone. It demands a stone as a Rampart of power 4, with a stability of at least 90.' },
      auge: { name: 'Wheel trough', description: 'A wooden trough, empty.' },
    },
    goals: ['Mend the millstone without shattering it.', 'Fill the wheel trough.'],
    rules: {
      'p-stab-meule-fendue-reparee': 'The stone flows into the crack of {name} and closes it without a single bubble.',
      'p-stab-meule-fendue-eclatee': '{name} shatters under a stroke too weak or too shaky. You will have to start again.',
    },
  },
  'p-stab-sceau-du-gardien': {
    title: 'The guardian’s seal',
    intro:
      'At the back of the Archives, a door bears an ancient seal of light: it opens only to a distant Glow, powerful (5) and of PERFECT stability (100). Basile smiles in the dark: “The guardians of the Order opened only to flawless hands. Or to hands that know Balance.”',
    conclusion:
      'The door opens without a sound. Behind it, shelves untouched since the flood. Basile murmurs: “It isn’t strength that opens. It’s accuracy. Remember that for the Summit.”',
    hint: 'You need power (Amplification, Double circle) WITHOUT losing a single point of stability: Balance divides the penalties, and the head of the seal softens the most unstable glyph.',
    entities: {
      porte: { name: 'Door with the seal of light', description: 'It accepts only a light of power 5 and stability 100, coming from afar.' },
      registres: { name: 'Mouldy registers', description: 'Fragile: do not touch them with too powerful a spell.' },
    },
    goals: ['Open the guardian’s door.', 'Spare the registers.'],
    rules: {
      'p-stab-sceau-du-gardien-ouvre': 'The perfect light fits the old seal of {name}, which opens the way one recognises a friend.',
      'p-stab-sceau-du-gardien-refuse': '{name} stays shut: the guardian’s seal demands a Glow of power 5 AND a stability of 100.',
    },
  },
};

export const DUELS_EN: NonNullable<ContentOverlay['duels']> = {
  'd-oriane': {
    title: 'Two reed pens in the courtyard',
    intro:
      'Oriane chalks a circle on the cobbles of the courtyard and hands you a wooden reed pen. “Workshop rules: I trace, you read, you answer. A good counter pushes me back a step; at the third, I put down my quill. If you let my seals through, you’re the one who wears out. And I’ll read aloud, this time. Next time, I won’t.”',
    outro:
      'Your third counter undoes her seal in a puff of steam, and Oriane lays her reed pen on the cobbles. “Disarmed. Fine.” She gets up, dusting off her robe. “You read before you traced. That’s all there is to know — and it’s what nobody does.” She hands you back the chalk: next time, you draw the circle.',
    defeat:
      '“Concentration at zero.” Oriane helps you up without mocking you — almost. “You answered my Flame with a Flame. Water puts out Fire, Stone stops Wind. Read again before you trace, and start over.”',
    lines: [
      '“A Flame, at touch range, power 3. I’m telling you this time: after this, you’ll have to see it on your own.”',
      '“A Wave as a Ray. What stops water, again?”',
      '“Wind. It weighs nothing… but it gets in everywhere.”',
      '“Rock. My favourite core. Good luck undoing it.”',
    ],
  },
  'd-sentinelle': {
    title: 'The Sentinel of the Pass',
    intro:
      'The man rises from the well’s edge and the gagged bell quivers behind him. From his sleeve he draws a blackened steel quill, and the snow falls silent under his boots. “I trace by ear, little scribe. The bell, the silence, the stone that sings. If you can’t hear them, you won’t get through. And if you take my quill from me… then the Pass is yours.”',
    outro:
      'Your last Silence undoes his Resonance before it has touched the stone, and the steel quill drops into the snow. The Sentinel stares at his empty hands for a long while, then laughs, a laugh that rolls seven times round the pass. “Disarmed. Cleanly. Nobody hurt. That’s more than I’d have done for you.”',
    defeat:
      'His last seal strikes you like a bell-stroke in the chest: you drop to one knee in the snow, without a scratch, but your head full of droning. The Sentinel does not come closer. “Silence kills Sound. Sound kills Silence. Listen before you trace. Come back whenever you like: I’m not going anywhere.”',
    lines: [
      '“The bell first. An Echo, straight at you.”',
      '“Listen… Silence can be traced too. Mine smothers everything it touches.”',
      '“The stone of the Pass answers my voice. It will shake you to the bone.”',
      '“The song of the caravans. My sister used to hum it. That one you won’t silence so easily.”',
      '“And the wind of the Pass, which has thrown mules to the bottom of the ravine.”',
    ],
  },
  'd-copiste-gris': {
    title: 'The grey copyist',
    opponent: 'The grey copyist',
    intro:
      'In the darkened scriptorium, a hooded figure clutches a torn-out page. It raises a quill, and its seals are born beneath a Veil: you see only a fog of ink, and the drawing underneath. “You will not read this page. You won’t even read my seals.”',
    outro:
      'You read every drawing beneath the Veil, and your last counter undoes it with a single stroke. The copyist’s quill falls onto the flagstones, the page slips from their hands. Under the hood, a very young face, and red eyes. Nobody is hurt — except for having kept a secret far too long.',
    defeat:
      'One last veiled seal reaches you before you have understood it: you stay sitting on the flagstones, dazed but whole. The copyist does not flee; they look at you, almost sorry. “You read the Veil, not the seal. Look at the core of the drawing, and at what turns it over.”',
    lines: [
      '“Let night fall on what you think you see.”',
      '“Dry, like a page left forgotten in the sun.”',
      '“What grows withers. What is written fades.”',
      '“The cold of a cell, which lasts all night.”',
      '“A flame… unless it isn’t one.”',
    ],
  },
  'd-gardien-cime': {
    title: 'The guardian of the Summit',
    opponent: 'The guardian of the Summit',
    intro:
      'At the entrance to the cirque, a shape of snow and wind rises up: the guardian the founders left there, which never learnt how to stop. It traces slowly, very slowly. Its first seals do not fall at once: they wait, and come crashing down with the next. “… pass … who knows how to wait …”',
    outro:
      'Your delayed guard catches its last seal at the very moment it falls. The guardian goes still, then gently comes apart into powder snow, like an old man finally sitting down. The wind of the cirque lets you through.',
    defeat:
      'Two seals come crashing down together, and you had parried only one. The guardian does not strike harder: it waits for you to get up. “… wait … with …” Hora: a delayed counter-seal stays on guard for the next round.',
    lines: [
      '“… the mountain … has all the time in the world …”',
      '“… the wind … turns … no wall stops it …”',
      '“… the cold … will come …”',
      '“… the lightning of the peaks …”',
      '“… the Source … turns upon itself …”',
    ],
  },
  'd-plume-grise': {
    title: 'The Grey Quill',
    intro:
      'Isaure Vellane pushes back her grey woollen hood and raises a steel quill above the first seal. “You want to stop me? Then the old way, as she taught you. I won’t hurt you. You won’t hurt me either. But if you lower your quill, I erase the circle of the seven, and the Vale drinks eight centuries of sap in one go.”',
    outro:
      'Your last counter undoes her Reversal mid-stroke, and the steel quill spins through the air before planting itself in the snow, at the edge of the first seal. Isaure no longer moves. She has not a scratch on her. Her hands are trembling, for the first time in fifty years. “Disarmed,” she says. “Not beaten. Disarmed.”',
    defeat:
      'Your concentration evaporates like breath on glass, and you fall to your knees in the snow — whole, but without a single line left in your head. Isaure does not trace the last Reversal. She waits. “Get up. I don’t want to win against someone who can no longer read. Once more.”',
    lines: [
      '“Silence first. The silence of the Archives, when the water came in.”',
      '“A running fire. Like a rumour through the Vale.”',
      '“The shadow of what the Order erased.”',
      '“The weight of eight centuries. It will fall with the next one.”',
      '“The ice that has held him for so long.”',
      '“And the mountain that trembles, because he dreams.”',
    ],
  },
  'd-hameau': {
    title: 'The shepherd of the grey ink',
    opponent: 'The grey shepherd',
    intro:
      'In the square of the third hamlet, a shepherd with hands black with grey ink rises from the well’s edge. He carries no quill: he traces with his staff, in the dust, and his seals turn over everything they touch. “The Order took the Source from us. We learnt to do without. Take my staff from me, if you think there’s better to offer, and I’ll listen to you.”',
    outro:
      'Your last counter undoes his Silence before it has covered the square, and the staff slips from his fingers. The shepherd looks at it for a long moment, then sits back down on the well’s edge, without anger. “You erased nothing,” he says. “Not me, not my ink. Good. Then speak. The hamlet is listening.”',
    defeat:
      'Your concentration comes undone like a page being turned: you sit down in the dust, whole, your head empty. The shepherd holds out a water flask. “My seals turn everything over: what grows wilts, stone crumbles, water dries up. Read what has been turned over, and answer with what comes back.”',
    lines: [
      '“What grows wilts. It has been that way since the Source left us.”',
      '“The walls crumble. We hold them together with grey, for want of better.”',
      '“The wells dry up. Look: this one, straight at you.”',
      '“The wind drops, one day, and never comes back. This one will fall with the next.”',
      '“And silence, everywhere. Nobody climbs up to the Hamlets any more.”',
    ],
  },
  'd-grand-archiviste': {
    title: 'The second anchoring',
    intro:
      'The vote has failed. Mathurin Lescure, Grand Archivist of the Order, rises from the masters’ bench, opens his case, and draws from it a silver quill no one has seen used in a century. He does not tremble. He is afraid, but he does not tremble. “You think I wish the Sleeper harm? I want a century. One more century for the Vale. I will trace the second anchoring, with or without the Council — unless you take my quill from me.”',
    outro:
      'Your last counter undoes his Resonance at the very moment it falls, and the silver quill rolls across the flagstones of the Council. The Grand Archivist does not pick it up. He sits down, very slowly, like the old man he had never agreed to be. “A century,” he says. “All I wanted was a century.” Nobody is hurt. Ysaline lays her hand on his shoulder.',
    defeat:
      'Two seals fall together, one hidden beneath a Veil, and your concentration breaks. You stay on your knees on the flagstones, whole. The Grand Archivist does not trace the anchoring: he waits, quill raised, almost relieved. “Get up. Read what I am hiding, and keep a counter for what comes late.”',
    lines: [
      '“Here is what I propose: a stone, anchored, permanent. The second anchoring. Look at it closely.”',
      '“A winter that will come, whether you like it or not. It will fall with the next one.”',
      '“The shadow where the Order filed away the fault of the seven.”',
      '“The ice that will hold back the flood. A century of ice.”',
      '“And the mountain that trembles… later.”',
      '“The fire running through the Vale, if the first seal gives way. That is what I see, every night.”',
    ],
  },
};

export const COMMISSIONS_EN: NonNullable<ContentOverlay['commissions']> = {
  'c-four-de-firmin': {
    client: 'Firmin, baker',
    text: 'My oven went cold overnight. A Flame of at least {power} power, and I’ll keep you the first batch.',
  },
  'c-lanterne-du-clocher': {
    client: 'Fulbert, night watchman',
    text: 'The bell-tower lantern is too high for my ladder. I need a Flame carried by a Ray.',
  },
  'c-farine-humide': {
    text: 'My flour has taken the damp. A Breath to dry it — gently, mind: no more than 2 power, or I’ll have it up to the ceiling.',
  },
  'c-abreuvoir': {
    text: 'The animals’ trough is nearly empty, and the well is getting low. A Wave of at least {power}, please.',
  },
  'c-cheminee-de-tibo': {
    text: 'I’ve got to light the workshop fireplace again, but last time I… well, the cat. Will you show me a well-held Flame? Stability 80 at least.',
  },
  'c-brume-du-marche': {
    client: 'Lénaïg, washerwoman',
    text: 'You can’t see the stalls three paces away. Chase the mist off the square, from a distance: a Breath as a Ray of at least {power}.',
  },
  'c-feu-de-la-saint-jean': {
    client: 'The children of Brumeval',
    text: 'For the Midsummer bonfire, we want an ENORMOUS flame, power {power}! But Mistress Ysaline said: stability 75, no less.',
  },
  'c-defi-d-oriane': {
    text: 'Challenge: a seal of power {power} for 4 ink at most. Any element. I bet you can’t do it.',
  },
  'c-muret-de-l-enclos': {
    client: 'Mathurin, shepherd',
    text: 'My low wall falls down with every storm. A Rock that lasts, so I never have to see to it again.',
  },
  'c-semis-de-jessamine': {
    text: 'My moon-ivy seedlings are lazy this year. A Sap of at least {power}, to put some heart into them.',
  },
  'c-veilleuse-d-odile': {
    client: 'Granny Odile',
    text: 'My grandson is afraid of the dark. A soft Glow that lasts all night — no more than 2 power, so that he can sleep.',
  },
  'c-barque-au-large': {
    client: 'Gaspard, ferryman',
    text: 'My boat has run aground in the silt. Push it out with a Thrust of at least {power}.',
  },
  'c-malle-du-grenier': {
    text: 'The trunk of old seals is stuck up under the roof. A Breath with Ascent, power {power}, and we’ll open it together!',
  },
  'c-potager-de-clemence': {
    client: 'Clémence, market gardener',
    text: 'Watering row by row takes me all morning. Could you water everything at once? A Wave as a Sphere.',
  },
  'c-vitraux-de-la-chapelle': {
    client: 'Brother Anselme',
    text: 'I’m cleaning the stained glass: I need light all around me, but so gentle it won’t crack a single pane. A Glow as a Sphere, with a stability of 100.',
  },
  'c-etal-du-poissonnier': {
    client: 'Ernest, fishmonger',
    text: 'My fish don’t keep till the evening. A lasting Frost on the stall, and I’ll save you the finest trout.',
  },
  'c-ailes-du-moulin': {
    text: 'No wind today, and the loft full of grain. A Current of wind of at least {power} for the sails.',
  },
  'c-passerelle-de-glace': {
    client: 'Gaspard, ferryman',
    text: 'The flood swept away the fishermen’s footbridge. A Rampart of Frost or Ice, power 3 at least, and we’ll cross dry-shod.',
  },
  'c-forge-d-hector': {
    client: 'Hector, blacksmith',
    text: 'My vices are seized up with rust. They say Steam works wonders. Show me — and no trembling seal: stability 80.',
  },
  'c-clefs-de-basile': {
    text: 'I’ve dropped my keys in the water, at the foot of the lighthouse. I can’t see them, and neither can you. An Attraction as a Ray ought to bring them back.',
  },
  'c-escalier-du-phare': {
    text: 'Go down to the lighthouse cellar and fetch the oil. There’s no lamp: carry your own light, upon yourself.',
  },
  'c-pepiniere': {
    text: 'My willow cuttings have suffered from the grey seal. They need Growth: Sap and Wave bound together.',
  },
  'c-allumettes-d-oriane': {
    text: 'Precision exercise: an instant Flame — Ephemeral — that leaves no embers behind. Power {power}, stability 85.',
  },
  'c-cave-inondee': {
    text: 'The mill cellar is still flooded. A Drought of at least {power}, and I’ll feed you for a week.',
  },
  'c-balise-du-confluent': {
    text: 'A beacon for the confluence, one that shines with no keeper: an anchored, permanent Glow. In the stone of the beacon, naturally.',
  },
  'c-lampes-du-seuil': {
    client: 'Brother Anselme',
    text: 'I should like the chapel lamps to light themselves when someone pushes the door. A Glow on a Threshold.',
  },
  'c-tourbillon-des-carriers': {
    client: 'The quarrymen of Tharn',
    text: 'The silver dust sticks to the rock faces. A whirlwind to knock it loose: Breath and Spiral, power {power}.',
  },
  'c-bornes-des-muletiers': {
    client: 'The muleteers of the Pass',
    text: 'The waymarks on the mule track no longer answer one another. An Echo as a Ray, power {power}, to wake the next one.',
  },
  'c-pas-feutres': {
    text: 'I’m clearing the Erasers’ traps along the ledge, and the snow there is ready to slide at the first sound. Trace me a Silence upon myself, so my footsteps make no sound at all.',
  },
  'c-epouvantail-de-lumiere': {
    client: 'A shepherdess of the Pass',
    text: 'A fox is prowling round my fold. I don’t want to hurt it: an illusion, just an illusion, stable enough to last the night (stability 85).',
  },
  'c-berceuse-des-chevres': {
    text: 'The goats at the refuge can’t sleep because of the wind. A Song, power {power}, to lull them! (I’ll sing too. It won’t work, but I’ll sing.)',
  },
  'c-cloches-des-offices': {
    text: 'The bells for the offices must ring on time, even when the bell-ringer is asleep. A delayed Echo — Time — that will ring at the appointed moment.',
  },
  'c-copie-a-l-identique': {
    client: 'Brother Gaspard',
    text: 'My old eyes can’t keep up any more. I have two lecterns to light and only one ink lamp: a memorised Glow, which you will recall onto the other.',
  },
  'c-resonance-du-glacier': {
    client: 'The quarrymen of Tharn',
    text: 'We’re hauling slabs up to the Monastery, but a split block is blocking the glacier road. A Resonance of power {power}, to bring it down along its cracks.',
  },
  'c-silence-des-cellules': {
    text: 'The eldest brothers have not slept since the wind began whistling through the cells. A Silence as a Sphere, lasting all night (lasting).',
  },
  'c-feu-des-bergers': {
    client: 'The shepherds of the Summit',
    text: 'Our watch-fires go out at the first gust of wind. A delayed Flame that will catch once we have left, and that will last (lasting).',
  },
  'c-leurre-des-aigles': {
    text: 'The eagles of the peaks are attacking the shepherds’ dogs. An illusion cast far off (Ray), stable enough (80) to lure them elsewhere.',
  },
  'c-relais-de-la-bergere': {
    client: 'A shepherdess of the Hamlets',
    text: 'My grey-ink lamp grows a little paler every evening. Don’t erase it! But slip a night-light on a Threshold beneath it, one that lasts, and that will take over the day the grey dies.',
  },
  'c-murets-des-hameaux': {
    client: 'The grey shepherd',
    text: 'The walls of the fold are held up by nothing but the grey. A Rock that lasts, power {power}, to take over before I erase it.',
  },
  'c-agnelage': {
    text: 'The ewe lambs are afraid of the wind. A Song as a Sphere, for the whole sheepfold at once! (The grey shepherd says I sing out of tune. It’s true.)',
  },
  'c-plaidoirie': {
    text: 'I must speak before the Council, and my voice no longer carries. A Song as a Ray, right to the back row — but gentle: power 4 at most. No one is convinced by shouting.',
  },
  'c-voiles-du-concile': {
    text: 'The supporters of the anchoring are leaving Veils all over the corridors. A Light as a Sphere that lasts the whole session (lasting), so that no illusion holds around me.',
  },
  'c-greffier-du-concile': {
    client: 'The clerk of the Council',
    text: 'I have to read every motion aloud, at the back of the hall as well as the front row. A memorised Echo as a Ray: I’ll recall it for the second reading.',
  },
  'c-offrande-a-la-source': {
    text: 'Every morning, I pour a little water into the Source, at the hour when it rises. Trace me a Wave on a Threshold, delayed: let it arrive when the sap wants it, not when I do.',
  },
  'c-ecoute-de-la-source': {
    text: 'Before going down, each of the seven hands practises: an Echo that returns upon oneself (Mirror), with a stability of at least 90. We answer; we do not command.',
  },
};
