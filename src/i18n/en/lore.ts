import type { ContentOverlay } from '../content';
/** Codex en anglais (par id). Terminologie : voir l’en-tête de `./ui.ts`. */
export const LORE_EN: NonNullable<ContentOverlay['lore']> = {
  // ───────────── Initial entries ─────────────
  'lore-val-de-velin': {
    title: 'The Vale of Vélin',
    text: 'A long, gentle valley, carved by the Vélise between the mountains of the Summit and the marshes of the Archipelago. Rye is grown here, mills turn, and every morning a thick mist rises from the river and does not lift until noon. The people of the Vale are patient, a little stubborn, and convinced that everything that matters is written down. They are not wrong: here, magic is drawn in ink, and every village has its workshop of scribes, where one orders a lamp that never goes out, a roof that no longer leaks or a field kept safe from the frost.',
  },
  'lore-brumeval': {
    title: 'Brumeval',
    text: 'The slate-roofed village huddled against the Vélise, with its humpbacked bridge, its Thursday market hall and its paper mill that smells of hide glue. Brumeval lives off the river: off Mother Galoche’s mill, off the barges that once ran down to the confluence, and off the paper that has been made here for six generations. The village has one particularity that is its pride: a Source of Ink, one of the seven in the Vale. It was for her that the Order built the High Quill on the hill, and it is thanks to her that the seals of Brumeval are renowned all the way to the sea.',
  },
  'lore-plume-haute': {
    title: 'The High Quill Workshop',
    text: 'A tower-house of four storeys, crowned with a weathervane shaped like a reed pen. On the ground floor, the hall of writing desks and its round windows; on the first, the pigment store and the jars of ink lined up by shade; on the second, the apprentices’ rooms, where one sleeps beneath sheets hung up to dry; at the very top, Mistress Ysaline’s study, which nobody opens without knocking. Behind the tower, in a cobbled yard, stands the well-curb of the Source. A rule is carved above the door: “Here, we fail. Then we understand.”',
  },
  'lore-magie-dessinee': {
    title: 'Drawn magic',
    text: 'No one is born a scribe. The magic of the Vale is not a gift but a craft: a spell is a drawing, and a drawing can be learnt. Every seal is made of a circle that contains it, a core that carries its essence — fire, water, wind — and a ring of glyphs that says how that essence unfolds, where it goes, how long it lasts. A well-traced seal does exactly what it says, no more, no less. So does a badly traced one, which is often the problem. To understand a seal is to be able to predict its effect before the ink has even dried.',
  },
  'lore-ysaline': {
    title: 'Mistress Ysaline Corvel',
    text: 'Mistress of the High Quill for thirty years. At twenty-seven she was already an archivist of the Order, in the service of the greatest library of seals in the Vale — the one that sleeps today beneath Heron Pond. She came to Brumeval a few months after the Great Flood, alone, with a trunk of damp books, as a mere companion to the old master, and never left. People call her severe: that is not accurate. She lets her apprentices make as many mistakes as they please, save on one point. Anyone who brushes against an Interdict under her roof discovers that her voice, which never rises, can grow very cold indeed.',
  },
  'lore-trois-interdits': {
    title: 'The Three Interdicts',
    text: 'Every apprentice recites them before touching a reed pen. First Interdict: never anchor a seal in a living being. Second Interdict: never erase another’s seal without their consent. Third Interdict: never trace a seal you cannot read. They appear in no law of the kingdom; they are older than it. Scribes do not keep them for fear of punishment, but because each was written after a catastrophe nobody wishes to see again. The first protects bodies, the second protects the work of others, the third protects the world from our own certainties.',
  },
  'lore-source-encre': {
    title: 'The Source of Ink',
    text: 'Any ink can trace a drawing; only living ink can trace a seal. What makes it living is a drop of water from the Sources: mineral springs, black and lukewarm, that well up at the foot of the Summit and along the Vélise. Brumeval’s rises in the yard of the High Quill, beneath a worn stone well-curb. On calm nights you can hear it murmur — a sound of pages being turned, the old folk say. Every jar of ink in the workshop holds one drop of that water. Without it, glyphs would remain mere strokes on paper.',
  },
  'lore-ordre-scribes': {
    title: 'The Order of Scribes',
    text: 'Founded eight hundred and fifty-three years ago by the seven first scribes who discovered the Sources, the Order is neither an army nor a church: it is a brotherhood of workshops. It keeps the registers of recognised scribes, guards the Sources, preserves the ancient seals and sees that the Interdicts are respected. Its ranks — Novice, Apprentice, Companion, Scribe, Master of Ink — are earned by knowledge, never by birth. Its motto, engraved on every register, fits in three words: “Read before tracing.” Since the Great Flood, the Order has been poorer, quieter, and its archives are largely lost.',
  },

  // ───────────── Chapter 1 ─────────────
  'lore-anatomie-sceau': {
    title: 'Anatomy of a seal',
    text: 'The circle first: it must be closed, or the effect leaks out through the gap and scatters anywhere at all. In the centre, the core, which gives the element. Around it, the ring, read clockwise: forms speak of space (a line, a bubble, a wall), vectors speak of movement, modulators speak of strength and duration. Neighbouring glyphs talk to one another: some agree and firm up the seal, others quarrel and weaken it. A good scribe does not look for the most powerful seal, but for the truest — the one that does what was asked with as little ink as possible.',
  },
  'lore-langue-sceaux': {
    title: 'The language of seals',
    text: 'Every glyph has a common name and an inscribed name, inherited from the first scribes: Ignar for Flame, Ondelle for Wave, Venn for Breath, Strah for Ray, Magn for Amplification. They are not spoken to cast a spell — a seal is not heard, it is read — but to name things without ambiguity from one workshop to the next. Some names are ancient words: Strah means “stroke”, Venir means “the call”. Others have no known meaning left. The archivists believed the whole language slept in the Archives, on tablets the flood carried away.',
  },
  'lore-oriane': {
    title: 'Oriane Vasselot',
    text: 'The daughter of a notary from the lower town, Oriane arrived at the High Quill two years ago with a letter of recommendation, a brand-new compass and the firm intention of being the best. She often is. Her forms are so regular that Ysaline uses them as models, a fact Oriane never tires of mentioning. Behind the competition there is something else: as a child, she saw a badly read seal burn down a neighbour’s barn. Ever since, she checks everything twice — including other people’s work, especially when they have not asked her to.',
  },
  'lore-tibo': {
    title: 'Tibo',
    text: 'The youngest apprentice of the High Quill was not chosen: he imposed himself. At seven, he climbed the tower to watch the lessons through the window, then came back the next day, and the day after, until Ysaline gave him a writing desk “so that he would at least stop ruining the ivy”. An orphan raised by the whole of Tanners’ Row, he is mad about Sural, the glyph of Ascent, and dreams of a seal that would fly him all the way to the Summit. His questions are too direct. So are his hunches.',
  },
  'lore-fabrication-encre': {
    title: 'The making of ink',
    text: 'You crush the oak gall and leave it to steep three nights in rainwater until it gives up its tannin. You mix in soot scraped from above the lamps, which gives the black, then a little gum so the stroke holds. Last comes the gesture that sets a workshop apart from a writing case: a single drop of water from the Source, poured in last, in silence. The ink then changes its sheen and comes alive. Apprentices learn to recognise that sheen by eye, for dead ink traces seals that do not take — and one can lose a whole day looking for the mistake elsewhere.',
  },
  'lore-galoche': {
    title: 'Mother Galoche',
    text: 'Nobody remembers her first name, and she herself claims to have forgotten it. Mother Galoche has run the Vélise mill since her husband died and feeds half of Brumeval on credit. She is the High Quill’s best customer: a lamp for the loft, a breath to dry the flour, a flame for the oven when the wood is damp. She pays in bread, in news, and in disobliging remarks about the apprentices’ appearance. She knew Ysaline when she arrived, soaked and silent, and it was she who gave her lodging that first winter.',
  },
  'lore-lisiere': {
    title: 'The Willow Edge',
    text: 'West of Brumeval, the fields stop dead before a row of willows so old their trunks have hollowed out. Beyond begins the forest of Vel, where the Order has never had a workshop. The willows weep a golden resin from which amber ink is drawn, and the thickets shelter lumen seeds that glow at night. Attentive walkers notice, beneath the bark of certain trees, strokes that owe nothing to chance: very old seals, traced before the Interdicts, which the sap has grown over without erasing. On windy days, they sing.',
  },
  'lore-etang': {
    title: 'Heron Pond',
    text: 'South of the village, the Vélise lingers in a grey hollow where nothing seems to move but the herons. Apprentices come here to gather the feathers that will make their best reed pens. The pond did not exist fifty years ago: in its place stood the buildings of the Order’s Archives, on a mound at the water’s edge. In very clear weather, at noon, you can make out the line of a roof on the bottom and the bluish glint of a seal still shining. Fishermen never cast their nets here. They say that on certain evenings you can hear someone turning pages.',
  },
  'lore-sceau-gris': {
    title: 'The grey seal on the well-curb',
    text: 'A perfect circle, traced straight onto the stone of the well-curb, in an ink the colour of wet ash. Its ring bears glyphs that nobody at the workshop can read: some seem traced backwards, others are half scraped away, as if someone had written over an erased seal. It does not burn, does not glow. It drinks. Since it appeared, the Source has dropped a finger’s breadth each night. Ysaline has forbidden anyone to touch it — the Third Interdict applies to erasing too — and now spends her nights copying it, stroke by stroke, into a notebook she keeps on her person.',
  },
  'lore-interdit-lire': {
    title: 'The Third Interdict: read before tracing',
    text: '“Never trace a seal you cannot read.” It was the last of the Interdicts to be written, and it is the first to be taught. In the year 340, a workshop in the Archipelago copied, without understanding it, a seal found on a standing stone; it made the sea rise over three villages before anyone managed to erase it. Since then, the rule has been simple: a glyph whose meaning you do not know is not written, not even “just to see”. It holds for erasing too: undoing a seal you do not understand can release, all at once, everything it was holding back.',
  },
  'lore-rangs-ordre': {
    title: 'The ranks of the Order',
    text: 'The Novice learns to close a circle. The Apprentice learns to fill it. The Companion receives a silver compass and traces the Double circle, with five slots. The Scribe is entered in the register of the Order and may open a workshop of their own. Lastly, Masters of Ink learn the Starred circle, by the light of a single candle, and may train apprentices. No rank is passed by examination: you reach it when you have gathered enough knowledge, and the master merely notes what the whole workshop already knew.',
  },

  // ───────────── Chapter 2 ─────────────
  'lore-moulin': {
    title: 'The Vélise Mill',
    text: 'The largest mill in the Vale, with its paddle wheel taller than three men and its canvas sails for the days when the river runs low. It grinds the rye of six villages. Its axle bears an old Current seal, Fluo, traced a century ago by a scribe whom Galoche’s family paid in flour for twenty years. It was this seal that was found covered by a grey stroke, the wheel frozen mid-turn. Whoever did it knew the mill, knew where to strike, and took neither grain nor money.',
  },
  'lore-carriere': {
    title: 'Tharn Quarry',
    text: 'A white gash in the eastern hill, from which, for centuries, the stone of the Dyke and the bridges was cut. Its walls are veined with silver: the dust scraped from them gives silver ink, stronger and more capricious than common ink. The quarry takes its name from Tharn, the glyph of Rock, which the builders chiselled onto every block. Lately the rock has been singing at night, a low note that rattles the windowpanes as far as Brumeval. A stone does not sing of its own accord: someone has taught it.',
  },
  'lore-digue': {
    title: 'The Brumeval Dyke',
    text: 'In the spring of the year 619, at the end of the Long Winter, the snowmelt from the Summit swelled the Vélise until it threatened the whole Vale. Forty scribes from every workshop took turns through an entire night to trace, on blocks from Tharn Quarry, the greatest Rampart of Rock ever written. By morning, the Dyke held. It holds still, and its seals are tended by the High Quill every autumn. When the quarry began to sing, its blocks answered, and people understood that someone was looking for the Dyke’s weak point.',
  },
  'lore-hiver-long': {
    title: 'The Long Winter',
    text: 'From the year 611 to the year 618, winter never left the Vale. The harvests froze where they stood seven years running, and the Vélise stayed locked under ice until summer. It was then that the workshops codified Hiems, the glyph of Frost, not to freeze but to preserve: the Order’s granaries kept the grain intact while everything else rotted, and it is said that the Vale survived thanks to its scribes. It is also said, more quietly, that the Order charged dearly for that grain, and that some villages have never forgiven it. Both versions are true.',
  },
  'lore-encres-speciales': {
    title: 'Inks of character',
    text: 'Common ink is enough for almost everything; inks of character serve for the rest. Amber ink, made of melted willow resin, makes the stroke supple and forgives hesitation. Silver ink, laden with flakes from Tharn Quarry, gives the seal more strength but makes it skittish. Night ink, ground by moonlight with moonstone and lumen seeds, is reserved for scribes: it carries daring seals, on the very edge of rupture. The Erasers, for their part, have invented a fourth ink, grey ink, which the Order refuses to consider an ink at all.',
  },
  'lore-jessamine': {
    title: 'Jessamine Drouet',
    text: 'The herbalist of the Willow Edge treats fevers, sprains and sorrows, in that order of difficulty. She has never held a rank or a reed pen, and regards the Order with a wary politeness: her grandmother used to tell how the granaries of the Long Winter stayed shut to her village. And yet she reads the old seals of the forest better than anyone, because she has spent her life watching what they do to the trees that bear them. She was the first to say aloud what Ysaline feared: that the brambles of the Willow Edge were not natural.',
  },
  'lore-sceaux-anciens': {
    title: 'The bark seals',
    text: 'Before the Order, before neatly closed circles, people were already tracing seals into willow bark with sap and soot. They knew nothing of the Interdicts: their seals are anchored in living trees, and the trees have grown around them for centuries. Some still protect the forest of Vel; others have driven their tree mad, twisted, unable to die. Jessamine calls them “the old singers” and leaves them in peace. They are the proof that magic can be anchored in the living, and the best reason never to do it.',
  },
  'lore-interdit-effacer': {
    title: 'The Second Interdict: do not erase',
    text: '“Never erase another’s seal without their consent.” A seal is someone’s work, and often their promise: the lamp that watches over a cradle, the dyke that guards a village. To erase it is to break that promise in the place of the one who made it. The Interdict was written in the year 288, after the Quarrel of the Workshops, when two rival houses of the Summit spent a season undoing each other’s seals, until a bridge collapsed beneath a procession. The Erasers have made that transgression their name, their method and their ink.',
  },
  'lore-ratureurs': {
    title: 'The Erasers',
    text: 'The word had been going round the workshops since the Great Flood, in lowered voices: renegade scribes who erase other people’s seals to recover their ink. A washed ink, grey, which keeps the memory of what it once was and can be traced again without a drop from a Source. The Erasers anchor their seals in the living, erase without asking, trace glyphs the Order chose to forget. They call themselves liberators: in their view, the Interdicts protect nothing but the Order’s power over the Sources. For fifty years they were thought scattered. The grey seals of the Vale prove otherwise.',
  },

  // ───────────── Chapter 3 ─────────────
  'lore-phare': {
    title: 'The Old Lighthouse',
    text: 'A river lighthouse, squat, built at the confluence of the Vélise and the Morne to guide the barges through the mist. Its lantern bore a Glow seal, Lumen, renewed every year by the scribes of the neighbouring Archives. After the flood, nobody renewed it, and the lantern went out one autumn evening without anyone noticing, except Basile, who moved in. Since then, the barges no longer come down to the confluence. And yet from the top of the gallery, on a clear day, you can see the whole valley, as far as the snows of the Summit.',
  },
  'lore-basile': {
    title: 'Basile Fanal',
    text: 'Second archivist of the Order’s Archives, Basile was working beside Ysaline on the night of the Great Flood. He was the last to stay inside, to close the Threshold doors, and came out at dawn, his eyes burnt by a shard of ruptured seal. Today he sees shapes and lights, nothing more, and reads seals with his fingertips. He never wanted a workshop. He keeps the lighthouse, talks to the herons and waits, he says, “for someone to come back for the books”. He and Ysaline have not spoken a word to each other in fifty years.',
  },
  'lore-grande-crue': {
    title: 'The Great Flood',
    text: 'On the night of the 9th to the 10th of Brumaire in the year 803, the Vélise burst its banks with no rain to explain it. The water skirted the Dyke by an old dried-up channel and rushed into the hollow where the Order’s Archives stood. The scribes present had time to trace a Rampart around the register hall, then to flee. By morning there was nothing left but a pond. Officially, the flood was a natural disaster. Basile has always maintained that the diversion seal protecting the old channel had been erased that night. No one believed him. Ysaline said nothing.',
  },
  'lore-archives': {
    title: 'The Drowned Archives',
    text: 'Beneath Heron Pond, a bubble of air still holds, kept in place by the Rampart traced in haste fifty years ago. You go down by the copyists’ old staircase, between walls that weep. The upper rooms are lost; the register hall, however, is intact: shelves of tablets, bundles of original seals, the registers of every scribe since the year 1. Each door bears a Lim, the glyph of Threshold, which only the keepers know how to soothe. Someone has been here before you, recently: pages are missing, cut out clean, and a puddle of grey ink is drying on a writing desk.',
  },
  'lore-fondation': {
    title: 'The seven first scribes',
    text: 'The official account fits on one page: seven travellers went up the Vélise to the Summit, found the first Source there and understood that its water gave life to drawings. They founded the Order to share that knowledge and protect it. The original register, found in the register hall of the Archives, is longer. Several leaves have been cut out, but those that remain speak of “a pact made beneath the Summit”, of “a sleep that must not be disturbed”, and of a first seal whose description has been carefully struck out — in black ink, by the Order itself, long before the Erasers.',
  },
  'lore-interdit-ancrer': {
    title: 'The First Interdict: do not anchor',
    text: '“Never anchor a seal in a living being.” Hald, the glyph of Anchor, fixes a seal in whatever bears it, so that it lasts as long as its support. On a stone, that makes a dyke. On a lantern, a lighthouse. In a body, a prison: the seal grows with the flesh, twists with it, and can no longer be erased without wounding. In the year 212, at the end of what was called the Bleeding, the Order counted more than three hundred Marked — people in whom scribes had anchored strength, docility or youth. The First Interdict was written the next day, and it is the only one the Order has ever punished with banishment.',
  },
  'lore-plume-grise': {
    title: 'The Grey Quill',
    text: 'She signs her seals with a feather traced in three strokes, in the grey of washed ink. She knows the registers of the Order, the doors of the Archives, the flaws in the Dyke and the voice of Ysaline. She does not kill, damages only what she judges necessary, and speaks to apprentices as to equals. Her conviction is simple and terrible: the Order built the Interdicts to hide that it had been the first to break them, and the Sources are dying because of that lie. She does not ask to be believed. She asks that you go and see. Then she left for the Summit.',
  },
  'lore-cime': {
    title: 'The Windy Summit',
    text: 'The peak where the Vélise is born, above the last high pastures, beaten by winds that never drop. It was there that the seven first scribes found the first Source, and there that the Order held its council before coming down into the valley. Up there now there is nothing but a half-abandoned slate monastery, a few shepherds and a spring frozen all year round. The shepherds say that on nights of high wind you can hear the mountain breathe. Only Masters of Ink are permitted to climb it. The Grey Quill never asked permission.',
  },

  // ───────────── Act 2 — The Windy Summit ─────────────
  'lore-col': {
    title: 'The Pass of Echoes',
    text: 'A cleft between two cliffs of schist, so narrow that the sky shows as a ribbon. Every sound comes back seven times: the muleteers say the mountain is counting those who pass. For three centuries, a bronze bell as big as a boat guided the salt caravans through the blizzard, carried by an Echo seal the Order recharged every autumn. Along the path, stone waymarks answered one another from note to note. After the Great Flood, living ink stopped coming up. The bell fell silent in 807. Since then, people cross the Pass in silence, and count their steps.',
  },
  'lore-sentinelle': {
    title: 'The Grey Sentinel',
    text: 'Aubin Clergue rang the bell of the Pass for twenty years, as his father did before him. He smells of rope, tallow and wet snow, and wears at his neck a bone whistle once used to call lost mules. In the winter of 807, for want of living ink, the bell’s seal went out; the salt caravan, led by his sister, was lost three hundred paces from the bell tower. When a woman in grey offered him an ink without a Source, he accepted, and silenced his own bell so that the Order would learn what silence costs. Disarmed, he rang it once more.',
  },
  'lore-echo-silence': {
    title: 'Resonn and its reverse',
    text: 'Resonn, the Echo, is a core of sound: three nested arcs, like ripples round a thrown stone. It makes ring whatever can ring, sounds out hollows in a Sphere and, bound to Rock, gives a Resonance that undoes stone already cracked. The copyists maintain that a well-closed Echo still answers centuries later when its name is spoken nearby. Turned over by an Inversion, it becomes Silence: a mute alarm, footsteps that no longer make a sound on slate. The scriptoria trace one at every door. The Erasers of the Pass covered an entire bell with it.',
  },
  'lore-voile-comediens': {
    title: 'Velum and the players',
    text: 'Before it was a glyph of the Order, Velum was a secret of the stage. Travelling troupes traced it on the back of their painted cloths to conjure storms, pasteboard dragons, queens. In the year 516, the troupe of the Morne Folk came to a village besieged by a band of looters and, for one whole night, staged the burning of every barn. The looters fled; not a single beam had burnt. The Order admitted Velum the following year, grudgingly. A Veil touches nothing and breaks nothing: it deceives only what is looking. It is the gentlest magic for making someone step back.',
  },
  'lore-duels': {
    title: 'Seal duels',
    text: 'After the Quarrel of the Workshops and the collapsed bridge of the year 288, the copyists proposed a way of quarrelling that kills no one: the seal duel, or “the old way”. Two scribes face each other, each at their own table. One traces, the other reads, then answers: a counter-seal that undoes, a Rampart that parries, a Mirror that sends back. The duel ends when one of the two is disarmed — their pen dropped, their ink spent, their last circle undone. To wound is a fault that loses you the duel and your rank. At the end, the two salute by exchanging reed pens, to remember that each has read the other’s hand.',
  },
  'lore-monastere': {
    title: 'The Copyists’ Monastery',
    text: 'Clinging to the mountain like a swallow to a wall, the Monastery has forty cells and shelters only nine copyists now. Since the year 31 they have copied every register of the Order in duplicate, because water rises and fire takes, and a mountain does not burn. Since the Archives were drowned, their duplicates have become the only ones. The scriptorium smells of cold wax, oak gall and nettle soup. In the hall of duplicates, vaulted and icy, lie pages the Order had asked to be forgotten. The copyists never destroyed them: a copyist copies, a copyist does not choose.',
  },
  'lore-anselme': {
    title: 'Brother Anselme Verjus',
    text: 'Prior of the Copyists for forty years, Anselme recites whole registers by heart, down to the eleven goats of folio 212 of the tithes in kind. His sleeves are black to the elbows, his voice never rises above a scriptorium murmur, and he lets drops fallen on his page dry without wiping them, which no copyist ever does. In the year 802, a young apprentice came up by night to ask him what the founding register was hiding. He answered that a page had been struck out at the Archives and would never be read. He thought he was closing a door. She saw a path.',
  },
  'lore-memoire-copistes': {
    title: 'Mnem, the book that remembers',
    text: 'The copyists invented Mnem out of laziness, they say, and out of humility. A brother who copies the same seal a thousand times will always botch one; a seal that remembers itself does not get botched. Traced like an open book, the glyph of Memory keeps the effect it has just produced, and lets it be recalled once, without ink, elsewhere. But it also keeps, more faintly, the trace of what it has covered. That is how the copyists read beneath crossings-out. Memory lives in the past and refuses Time: they are said to quarrel like two old brothers in chapter.',
  },
  'lore-hora': {
    title: 'Hora and the struck-out page',
    text: 'Hora, Time, is the last glyph codified by the Order: a circle crossed by two hands, a clock with no hour. It defers a seal’s effect until the next cast. The page recording its discovery, long struck out, tells that in the year 702 the copyist Odon Bréchet climbed to the Summit to take down the first seal, and found at its core an unknown glyph. He copied it, named it, and wrote in the margin: “The first seal does not make him sleep. It defers the waking. Every Source pays for the hour.” The Order taught Hora and struck out the margin. No one was to know where it came from.',
  },
  'lore-registre-rature': {
    title: 'Beneath the crossing-out',
    text: 'The duplicate of the founding register, copied in the year 31, is the oldest book in the Monastery. One line in it is barred with black ink, as at the Archives. Recalled by a Memory seal, the old ink rises beneath the crossing-out, slowly, like a fish towards the surface: “We, seven, have anchored the first seal in the One who sleeps beneath the Summit, that his sleep may last and his sap flow towards the Vale. What we have done, let no one do again.” The crossing-out dates from the day after the Bleeding, in the year 212. The archivist who drew it signed at the foot of the page, with a hand that shook.',
  },
  'lore-sept-fondateurs': {
    title: 'The seven hands',
    text: 'The register recalled beneath the crossing-out at last gives their names: Aldric the ferryman, Bérangère the glassmaker, Corentin and Doucette, brother and sister, Ermeline the herbalist, Fulcran the bell-ringer, and Gisle, the youngest, who could read. Seven travellers fleeing a famine, who found beneath the Summit a golden water that beat like a heart, and beneath the water something alive, wounded or dying. They did not know what they were doing; they did it all the same, with seven hands, so that their children might eat. The Sleeper, who says almost nothing, still names them: “seven hands… holding… for a long time”.',
  },
  'lore-verite-ordre': {
    title: 'The founding fault',
    text: 'The Order of Scribes was born of an anchoring in the living. The first seal of the Summit holds back the Sleeper’s waking, and the Sources of the Vale are the sap that flows from him while he sleeps. Two centuries later, after the Bleeding, the Order wrote the First Interdict so that no one would do again what the founders had done — and struck out the line that proved it, so that no one could say: “they did it, so why not me?” Both acts date from the same day, from the same hand. One protected the world. The other protected the Order. They were confused for six centuries.',
  },
  'lore-cime-sommet': {
    title: 'The Summit, up close',
    text: 'Seen from below, the Summit is a peak. Seen from the ridge, it is a back: a long crest of blue ice, too regular, that rises ever so slightly and falls again every hour. The wind here does not come down from the sky; it rises from beneath, lukewarm and smelling of iron. At the centre of a frozen cirque beats the first Source, a thick golden water under the ice. Around it, carved into the rock across a hundred paces, the first seal: a Starred circle, Hald at every branch, Hora at the core. Its ink is eight hundred and fifty-three years old. It is crazing like old silver ink as it tarnishes.',
  },
  'lore-dormeur': {
    title: 'The Sleeper',
    text: 'You do not see him. You guess at him in the slope of a glacier, a warmth beneath the snow, a breath that crosses the mountain and lasts as long as it takes to count to a hundred. He is older than the Order, perhaps older than the Vale. He speaks only by taking up the words addressed to him, in another order, like an Echo that was thinking. The Sources are his sap; every seal traced in living ink for eight centuries has drunk a little of him. The first seal is wearing thin. Soon he will wake, or he will fade. He asks for neither chains nor deliverance: he asks to be asked.',
  },
  'lore-isaure': {
    title: 'Isaure Vellane',
    text: 'Born in Sorbiers-sur-Morne, she entered the Archives at eleven as Ysaline Corvel’s only apprentice. The register of the year 799 describes her in four words: “quick stroke; reads fast; asks why.” In 802, she learns from Anselme that a founding page has been struck out. On the night of the 9th of Brumaire 803, she erases the diversion seal of the old channel to draw the keepers away from the registers; she misreads a single line, and the water swallows what she wanted to read. Thought dead, she becomes the Grey Quill. At the Summit, disarmed by her mistress’s apprentice, she held out her pen by the handle.',
  },
  'lore-encres-vieillies': {
    title: 'Inks that age',
    text: 'On the scriptorium wall, every flask bears a date in chalk: the copyists know that an ink has an age. Amber ink ripens like a wine and, after four days, holds the circle better. Silver ink tarnishes after five: the silver dust grows heavy and the seal loses a little strength. Night ink, skittish fresh from the mortar, calms after three nights and becomes the most docile of all. “Never trace with an ink whose date you do not know,” says Anselme. The first seal of the Summit, for its part, was traced with an ink eight centuries old.',
  },

  // ───────────── Act 3 — The New Pact ─────────────
  'lore-isaure-apres-cime': {
    title: 'Isaure, after the Summit',
    text: 'She came down from the Summit without a pen, without bonds and without a promise, a few steps behind those who had disarmed her. The Vale had believed her dead for fifty years; Mother Galoche threw flowers into the Vélise for her in 803. In Brumeval they gave her the barn, a door that is not locked, and no one to guard her. Isaure Vellane speaks little, eats while reading as she did at eleven, and always presses a little too hard on the nib: her steel pen is worn down on one side only. She asks no one’s forgiveness. She answers, when asked a question.',
  },
  'lore-hameaux-gris': {
    title: 'The Grey Hamlets',
    text: 'Along the Morne, downstream of Brumeval, a dozen villages have stopped waiting for the Order’s ink: Sorbiers-sur-Morne, Cendrelles, the Gué-aux-Ânes. When their Source fell silent, they were promised flasks that never came. A woman in grey taught them to manage otherwise. You know them from afar by their smoke, thin and ash-coloured, and up close by their roofs: not a single rain seal left, all scraped off for ink. In the market halls, grey flasks stand in rows like savings. No one there is wicked. Everyone there is cold.',
  },
  'lore-encre-grise': {
    title: 'Grey ink, up close',
    text: 'The Erasers’ ink comes from no Source. It is made by erasing an existing seal with an Inversion, then gathering what is left: a washed ink, the colour of wet ash, which smells of cold metal and never quite keeps the sheen of living ink. It traces well. It even traces fast. But every grey flask is a leaking roof, a field with no frost seal, a waymark that no longer sings. In Sorbiers, the washerwoman Mahaut Brisset summed it up in a sentence: “It doesn’t need a Source. It only needs there to be something left to erase.”',
  },
  'lore-voix-du-val': {
    title: 'The voice of the Willow Edge',
    text: 'Jessamine Drouet has never signed a register of the Order, and that is precisely why the Vale listens to her. When the truth about the founding came down from the Summit, it was to her willow cabin that people brought it, not to a workshop. She knows the boatmen by their first names, the markets by their days and the old bark seals by their songs. She says a truth is like a seed: you do not choose where it falls, but you choose to sow it, or to hang it upside down to dry, and wait. She knows that both have a price.',
  },
  'lore-concile': {
    title: 'The Council of the Summit',
    text: 'In the first centuries, the masters of the seven Sources climbed every autumn to sit in the slate hall of the Summit, above the first seal. The last Council was held there in the year 212, the day after the Bleeding: it wrote the First Interdict and struck out the founders’ line. No one has been back since. In 853, the Grand Archivist reopens it beneath tarpaulins of oilcloth stretched by the people of the Pass, seven stone seats in a half-circle, and lamps nobody dares put out. The rule of the year 1, never struck out, recognises there the voice of any Master of Ink, whatever their age.',
  },
  'lore-second-ancrage': {
    title: 'The second anchoring',
    text: 'The Grand Archivist’s proposal fits in one sentence: trace, over the first seal, a second Starred circle, Hald at every branch, anchored and permanent. The Sources would rise again, the lamps of the Vale would burn as before, and the Sleeper’s waking would be pushed back a century. The arithmetic is sound, and that is what makes it terrible. For a second anchoring is exactly what the founders did, and what the First Interdict has forbidden since 212. Isaure said so to the Council without mincing words: repeating the fault so as not to have to confess it. At the vote, three masters said yes, three said no. The seventh abstained.',
  },
  'lore-archiviste': {
    title: 'Mathurin Lescure',
    text: 'The Grand Archivist of the Order is seventy years old, with a black robe he brushes every morning and a ring of keys that open nothing any more. In 803, at twenty, he held the door of the register hall while the water rose; Basile Fanal pulled him out by the collar when it reached his chin. Ever since, every autumn, he goes down to the Dyke at night and counts the blocks. He never wanted power. He wanted a century without hearing the water. Disarmed at the edge of the cirque, he held out to the High Quill’s apprentice a small key of verdigrised brass.',
  },
  'lore-sept-mains-tradition': {
    title: 'The seven-handed lifting',
    text: 'The register of procedures of the Archives, folio 9, describes a ritual nobody has ever used: the lifting of a seal by several hands. A seal traced by seven hands can only be undone by seven hands, each taking up one branch, stroke by stroke, in time with the others. An eighth hand, alone, traces the core of the new seal. The copyists drew a proverb from it: “The one you leave behind counts as much as those you take.” For choosing seven scribes among those you love always means leaving one at the edge, and that scribe too carries a part of the seal: the part of holding what remains below.',
  },
  'lore-source-sous-cime': {
    title: 'The Source beneath the Summit',
    text: 'Beneath the frozen cirque, a fissure slopes gently down to the true Source, of which the first is only the outcrop. The air there is lukewarm, damp, and smells of honey and iron. The walls are not of stone: they are smooth, warm, and they beat beneath your hand. At the very bottom, a golden water fills a basin so wide its far edge cannot be seen, and its light casts no shadow. Tibo, first of all, said what everyone was thinking: “It’s like putting your ear to the back of someone asleep.” Isaure had been down once. She had not dared go to the bottom.',
  },
  'lore-premier-sceau-de-pres': {
    title: 'The first seal, from below',
    text: 'Seen from the Source, the first seal is carved backwards into the vault, like a text read through the paper. Its seven branches sink into the flesh of the mountain; at each one, a Hald holds like a nail in a beam. At the core, Hora beats in time with the Source, and at last one understands what Odon Bréchet had noted in the margin: the seal does not make him sleep, it defers. The eight-century-old ink is crazing. Isaure’s grey strokes leave fresh scars across it. Seen from below, said the High Quill’s apprentice, it is not a seal of sleep: it is a hand laid over a mouth.',
  },
  'lore-pacte-consenti': {
    title: 'The consented pact',
    text: 'No register held this seal before 853. The founders had written an order; the consented pact writes a question. In a Starred circle, Resonn carries the request, Lim leaves a door the other may refuse to open, Sui makes the seal an answer rather than a command, Pesh keeps the balance between what is taken and what is given back, and Hora gives the waking time to be a waking, and not a flood. Neither Hald nor Revers: no anchoring, no tearing away. The seal is complete only if the other answers. It is the only seal in the Vale that can fail because it was told no.',
  },
  'lore-deuxieme-interdit-consentement': {
    title: 'The Second Interdict, reread',
    text: '“Never erase another’s seal.” Since the Quarrel of the Workshops in 288, the Second Interdict had been read as a rule of property: each scribe answers for their own seals, and nobody touches them. At the Source, Ysaline, Isaure and Anselme proposed another reading, older than the Order: you do not undo what holds someone without the consent of the one it holds. Basile had said it at the Archives without knowing: the only seal you may erase without asking anyone is your own. The first seal no longer belongs to the founders. It belongs, first of all, to the One who sleeps beneath it. It is he who must be asked.',
  },
};
