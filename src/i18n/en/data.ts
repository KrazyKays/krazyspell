import type { GlyphDef, LocationDef, MaterialDef, Character, ElementInfoLike } from './types';

/**
 * Surcouche anglaise des données du jeu, par identifiant. Rédigé par le siège Traduction.
 * Terminologie : voir l’en-tête de `./ui.ts` (seal, glyph, ink, core, form, vector, modulator, knowledge…).
 * Les noms de runes (`runeName`) et les noms propres (Brumeval, la Vélise, Ysaline…) ne sont pas traduits.
 */
export interface DataOverlay {
  glyphs?: Record<string, Partial<GlyphDef>>;
  locations?: Record<string, Partial<LocationDef>>;
  materials?: Record<string, Partial<MaterialDef>>;
  characters?: Record<string, Partial<Character>>;
  tools?: Record<string, Partial<{ name: string; description: string; effectText: string }>>;
  weathers?: Record<string, Partial<{ name: string; text: string }>>;
  ranks?: Record<number, string>;
  elements?: Record<string, Partial<ElementInfoLike>>;
  circles?: Record<string, Partial<{ name: string; summary: string }>>;
  inks?: Record<string, Partial<{ name: string; summary: string }>>;
  recipes?: Record<string, Partial<{ name: string; summary: string }>>;
}

export const DATA_EN: DataOverlay = {
  glyphs: {
    // ─────────── Cores ───────────
    flamme: {
      name: 'Flame',
      summary: 'Core of fire: heat, burning, melting. Volatile but powerful.',
      properties: [
        'Kindles what will burn and melts ice.',
        'Volatile: takes 5 stability from any seal that bears it.',
        'A Flame carried by a Ray burns only its target: ideal for distant wicks.',
      ],
      lore: 'The first glyph taught in almost every workshop, because its mistakes show at once.',
    },
    onde: {
      name: 'Wave',
      summary: 'Core of water: moistens, quenches, nourishes. Docile and stable.',
      properties: [
        'Wets things, puts out embers and waters plants.',
        'Soothing: adds 5 stability to the seal.',
        'Bound to Flame it gives Steam; bound to Frost, Ice.',
      ],
      lore: 'The marsh scribes write it with one ripple more, out of superstition.',
    },
    souffle: {
      name: 'Breath',
      summary: 'Core of wind: pushes, lifts, scatters.',
      properties: [
        'Scatters mist and steam; fans the flames.',
        'Paired with a vector, it moves objects whose weight does not exceed its power.',
        'Wind and stone thwart each other: a Breath at the core of a seal that bears Rock suffers a tension of 10.',
      ],
      lore: 'They say a badly closed Breath is still racing somewhere above the rooftops of Brumeval.',
    },
    roche: {
      name: 'Rock',
      summary: 'Core of stone: solidifies, fills, builds.',
      properties: [
        'Fills breaches and shores up what is cracking.',
        'With a Rampart, it raises a wall or throws a stone bridge.',
        'Heavy: it refuses Thrust and Ephemeral.',
      ],
      lore: 'The builders of the Dyke carved Tharn with a chisel, never in ink.',
    },
    lueur: {
      name: 'Glow',
      summary: 'Core of light: lights up, reveals, purifies.',
      properties: [
        'Lights up dark places and reveals what is hidden.',
        'As a Sphere, it lights the whole near zone at a stroke.',
        'Anchored and persistent, it makes a lantern that never goes out.',
      ],
      lore: 'The lighthouse keepers of the Archipelago wear Lumen tattooed… in ink on their lanterns, never on their skin.',
    },
    seve: {
      name: 'Sap',
      summary: 'Core of growing things: makes seeds sprout, grow and bind their roots.',
      properties: [
        'Makes seeds sprout and revives wilted plants.',
        'A powerful enough Sap (3+) turns a shoot into a vine able to bear a weight.',
        'Anchored in a living being, it would fall under the First Interdict: we make plants grow, never flesh.',
      ],
      lore: 'Virel is the oldest glyph known: it was found carved beneath the bark of a thousand-year-old oak.',
    },
    givre: {
      name: 'Frost',
      summary: 'Core of cold: freezes, stills, preserves.',
      properties: [
        'Freezes water into a passable surface and puts out flames.',
        'Inverted, Frost becomes Fire: opposites are the two faces of one glyph.',
        'Demanding: takes 5 stability and costs 3 ink.',
      ],
      lore: 'Hiems was codified during the Long Winter, when the workshops had to preserve the stores.',
    },
    echo: {
      name: 'Echo',
      summary: 'Core of sound: makes things ring, sounds out hollows, calls and draws attention away.',
      properties: [
        'Makes whatever can ring ring out; as a Sphere, it sounds out hollows and reveals hidden passages.',
        'Bound to Rock it gives Resonance (which undoes cracked stone); bound to Breath, Song (which soothes).',
        'Inverted, Echo becomes Silence: you muffle an alarm, you hush your own footsteps.',
      ],
      lore: 'The copyists of the Monastery say a well-closed Echo seal still answers centuries later, when its name is spoken.',
    },
    // ─────────── Forms ───────────
    rayon: {
      name: 'Ray',
      summary: 'Form: projects the effect in a straight line towards a target, even a distant one.',
      properties: [
        'Reaches a near or distant target, one at a time.',
        'Without a form, a seal only works by touch: the Ray is the first form to learn.',
        'Two forms in the same seal fight over the ink: the seal fails.',
      ],
      lore: 'Strah means “stroke”; it is also the first gesture you learn with the brush.',
    },
    sphere: {
      name: 'Sphere',
      summary: 'Form: spreads the effect all around the caster, over the whole near zone.',
      properties: [
        'Touches every near entity at once.',
        'The power is diluted: –1 power.',
        'Never reaches what is far: you must draw it closer first.',
      ],
      lore: 'Sphere seals were forbidden in libraries, for obvious reasons.',
    },
    rempart: {
      name: 'Rampart',
      summary: 'Form: gives the effect a surface — wall, bridge, barrier.',
      properties: [
        'Turns the element into a structure: a wall of stone, a bridge of ice, a living hedge.',
        'Fills or closes a passage (breach, chasm, door).',
        'Reassuring for the seal: +5 stability.',
      ],
      lore: 'The Dyke of Brumeval is a Rampart of Rock traced by forty scribes in a single night.',
    },
    courant: {
      name: 'Current',
      summary: 'Form: a steady, gentle flow that lasts instead of striking.',
      properties: [
        'The effect becomes at least lasting: it works over time.',
        'Less brutal: –1 power.',
        'Indispensable for turning a mill or watering a field.',
      ],
      lore: 'The millers of the Vale pay in flour the scribes who can trace Fluo.',
    },
    // ─────────── Vectors ───────────
    ascension: {
      name: 'Ascent',
      summary: 'Vector: gives an upward movement.',
      properties: [
        'Lifts an entity if the power equals or exceeds its weight.',
        'With Sap, it makes plants climb towards the sky.',
        'Opposes Attraction and Anchor.',
      ],
      lore: 'Sural is the children’s favourite glyph: it makes hats fly.',
    },
    elan: {
      name: 'Thrust',
      summary: 'Vector: drives the effect, and whatever it touches, far ahead.',
      properties: [
        'Pushes a near entity away into the distance if the power equals or exceeds its weight.',
        'Makes projectiles livelier.',
        'Irreconcilable with Anchor: you cannot push what you are fixing.',
      ],
      lore: 'Dars is carved on the prows of the Archipelago’s boats.',
    },
    attraction: {
      name: 'Attraction',
      summary: 'Vector: brings the effect — and its target — back towards the caster.',
      properties: [
        'Draws a distant entity closer if the power equals or exceeds its weight.',
        'Brings what was out of reach within range of touch or Sphere seals.',
        'The opposite of Thrust: together, the two cancel out.',
      ],
      lore: 'Venir is the only glyph named with a verb; the ancients called it “the call”.',
    },
    spirale: {
      name: 'Spiral',
      summary: 'Vector: sets the effect whirling, and it gains in strength (+1).',
      properties: [
        'The whirlwind tears away what is fixed and scatters what is light.',
        'A Breath in a Spiral becomes a Storm if bound to Wave.',
        'Hard to close: –10 stability.',
      ],
      lore: 'Volte is reputed to be the glyph that has opened the most windows in the workshops.',
    },
    // ─────────── Modulators ───────────
    amplification: {
      name: 'Amplification',
      summary: 'Modulator: +2 power, at the price of 15 stability.',
      properties: [
        'Adds 2 power to the effect.',
        'Each extra Amplification costs a further 10 stability.',
        'With Attenuation, it cancels out and leaves a scar in the seal.',
      ],
      lore: 'The masters say: “Magn reveals a seal’s flaws as the sun reveals a stained-glass window’s.”',
    },
    attenuation: {
      name: 'Attenuation',
      summary: 'Modulator: –1 power, +10 stability. Prudence comes at a modest price.',
      properties: [
        'Lowers the power by 1 and steadies the seal by 10.',
        'Lets you stay under a ceiling of power (fragile objects).',
        'Contradicts Amplification.',
      ],
      lore: 'Lenn is the glyph of manuscript restorers.',
    },
    persistance: {
      name: 'Persistence',
      summary: 'Modulator: makes the effect last.',
      properties: [
        'The duration goes from “brief” to “lasting”.',
        'With Anchor, the effect becomes permanent.',
        'Incompatible with Ephemeral.',
      ],
      lore: 'Dur is shaped like an hourglass: time is held in it, not stopped.',
    },
    ephemere: {
      name: 'Ephemeral',
      summary: 'Modulator: the effect is instant, clean, with no trail.',
      properties: [
        'The duration becomes “instant”: nothing remains after the effect.',
        'A brief seal is easier to close: +5 stability.',
        'Useful when the effect must spoil nothing around it.',
      ],
      lore: 'Fil is the brush’s lightning: you trace it in a single gesture, without going back over it.',
    },
    inversion: {
      name: 'Inversion',
      summary: 'Modulator: turns the element of the central core into its opposite.',
      properties: [
        'Fire ↔ Frost, Light ↔ Shadow; Water becomes Drought, Sap Blight, Wind Calm, Stone Crumbling.',
        'Inversion acts on the central core before any fusion.',
        'Unstable: –15 stability. Balance tempers it.',
      ],
      lore: 'Revers was long kept secret: people feared it would be used to undo other scribes’ seals.',
    },
    liaison: {
      name: 'Bond',
      summary: 'Modulator: allows a second core in the ring and fuses the two elements.',
      properties: [
        'Without a Bond, a second core tears the seal apart.',
        'Known fusions: Fire+Water = Steam, Water+Frost = Ice, Water+Stone = Mud, Sap+Water = Growth… (see the Notebook).',
        'Two cores with no known fusion produce a dissonance (–35).',
      ],
      lore: 'Nœud is the companions’ art: you must have mastered two cores before you dare to wed them.',
    },
    ancrage: {
      name: 'Anchor',
      summary: 'Modulator: fixes the effect in an object, which then carries it.',
      properties: [
        'The effect attaches itself to its target: it becomes an enchantment.',
        'With Persistence, the enchantment is permanent.',
        'FORBIDDEN on a living being: a seal anchored in flesh turns against its author.',
      ],
      lore: 'Hald lies at the heart of the First Interdict. The Erasers use it without scruple.',
    },
    seuil: {
      name: 'Threshold',
      summary: 'Modulator: the effect waits for its target to be crossed or touched before it triggers.',
      properties: [
        'Turns the spell into a trap or a lock: it triggers on contact.',
        'With Anchor, it protects an object against intruders.',
        'Needs a fixed target: incompatible with the Ray.',
      ],
      lore: 'The doors of the Order’s archives all bear a Lim, which only the keepers know how to soothe.',
    },
    miroir: {
      name: 'Mirror',
      summary: 'Modulator: the spell takes the caster as its target.',
      properties: [
        'The effect applies to you, and to you alone.',
        'Shadow in a Mirror: you become hard to see. Glow in a Mirror: you light your own way.',
        'The Mirror is not a stroke on the skin: it reflects the seal, which keeps it lawful.',
      ],
      lore: 'Sui was invented precisely to get round the Interdict without betraying it.',
    },
    equilibre: {
      name: 'Balance',
      summary: 'Modulator: +15 stability, and halves every conflict penalty.',
      properties: [
        'Adds 15 stability.',
        'All the seal’s conflicts and tensions now cost only half.',
        'Does nothing by itself: it is the keystone of ambitious seals.',
      ],
      lore: 'Pesh depicts a pair of scales; companions trace it last, the way you close a door.',
    },
    voile: {
      name: 'Veil',
      summary: 'Modulator: the effect becomes an illusion. It touches nothing… but it deceives whatever is watching.',
      properties: [
        'A veiled effect does not transform matter: it acts only on what can be deceived (lookouts, beasts, credulous spirits).',
        'An illusion never breaks anything: it is the gentlest magic for keeping things away without harm.',
        'Echo dispels illusions: the two glyphs thwart each other.',
      ],
      lore: 'Velum was long the preserve of travelling players; the Order only admitted it after a troupe saved a village by feigning a fire.',
    },
    memoire: {
      name: 'Memory',
      summary: 'Modulator: the seal remembers its effect, which can be recalled once without ink.',
      properties: [
        'After the cast, the effect is held in memory: “Recall” replays it once, free of charge, on a new target.',
        'In a duel, a remembered counter-seal can be replayed the next round without spending ink.',
        'Memory refuses Ephemeral (nothing to hold on to) and Time (it lives in the past, Time in the future).',
      ],
      lore: 'Mnem is shaped like an open book: the copyists invented it so as never again to copy the same seal a thousand times.',
    },
    temps: {
      name: 'Time',
      summary: 'Modulator: the effect is delayed; it happens on the next cast.',
      properties: [
        'The effect waits: it comes about just after your next cast (or when you let time pass).',
        'Two effects can thus happen together: the one you delayed and the one you cast.',
        'In a duel, a delayed counter stays on guard and dispels the opponent’s seal the following round.',
      ],
      lore: 'Hora is the last glyph codified by the Order. The record of its discovery is one of the Monastery’s struck-out pages.',
    },
  },

  elements: {
    feu: { name: 'Fire', description: 'Heat and burning.' },
    eau: { name: 'Water', description: 'Moisture, soothing, nourishment for plants.' },
    vent: { name: 'Wind', description: 'Movement, scattering, breath.' },
    pierre: { name: 'Stone', description: 'Solidity, mass, building.' },
    lumiere: { name: 'Light', description: 'Clarity, revelation.' },
    seve: { name: 'Sap', description: 'Plant growth.' },
    givre: { name: 'Frost', description: 'Cold, freezing, preservation.' },
    ombre: { name: 'Shadow', description: 'Darkness, concealment. The inverse of Light.' },
    secheresse: { name: 'Drought', description: 'Drying out. The inverse of Water.' },
    fletrissure: { name: 'Blight', description: 'Plant decay. The inverse of Sap.' },
    calme: { name: 'Calm', description: 'Stillness of the air. The inverse of Wind.' },
    effritement: { name: 'Crumbling', description: 'Stone turns back into sand. The inverse of Stone.' },
    vapeur: { name: 'Steam', description: 'Fire + Water: damp heat, a scalding cloud.' },
    glace: { name: 'Ice', description: 'Water + Frost: cold, solid matter.' },
    magma: { name: 'Magma', description: 'Fire + Stone: molten rock.' },
    boue: { name: 'Mud', description: 'Water + Stone: soft, sticky ground.' },
    cristal: { name: 'Crystal', description: 'Stone + Light: matter that holds and returns the light.' },
    croissance: { name: 'Growth', description: 'Sap + Water: plant vigour tenfold.' },
    embrasement: { name: 'Blaze', description: 'Fire + Wind: a flame that spreads.' },
    brume: { name: 'Mist', description: 'Water + Wind: a damp veil that hides.' },
    blizzard: { name: 'Blizzard', description: 'Wind + Frost: an icy storm.' },
    eclat: { name: 'Radiance', description: 'Fire + Light: a burning light that purifies.' },
    tempete: { name: 'Storm', description: 'Wind + Water under a Spiral: driving rain and whirlwind.' },
    racine: { name: 'Root', description: 'Sap + Stone: roots that split or hold the rock.' },
    son: { name: 'Sound', description: 'Vibration, echo, call. Makes things ring, sounds out hollows, draws attention away.' },
    silence: { name: 'Silence', description: 'The absence of sound. The inverse of Echo: muffles alarms and footsteps.' },
    resonance: { name: 'Resonance', description: 'Sound + Stone: the rock vibrates until it comes apart where it is cracked.' },
    chant: { name: 'Song', description: 'Sound + Wind: a voice carried far, which soothes and calls.' },
  },

  locations: {
    atelier: {
      name: 'The High Quill Workshop',
      description: 'A tower-house with round windows, full of writing desks, the smell of paper and jars of ink. Here you learn, you experiment, you rest.',
    },
    brumeval: {
      name: 'Brumeval',
      description: 'The village of slate roofs, huddled against the Vélise. Market on Thursdays, mist every morning.',
    },
    lisiere: {
      name: 'The Willow Edge',
      description: 'Where the fields give way to the forest. The willows weep a golden resin there; sometimes you can hear very old seals singing.',
    },
    etang: {
      name: 'Heron Pond',
      description: 'Still, grey water where the herons fish without a sound. The old folk say a library sleeps at the bottom.',
    },
    moulin: {
      name: 'The Vélise Mill',
      description: 'A great waterwheel and canvas sails: the mill grinds the grain of the whole vale — when it turns.',
    },
    carriere: {
      name: 'Tharn Quarry',
      description: 'A white gash in the hillside. The rock there is veined with silver and, of late, it sings at night.',
    },
    phare: {
      name: 'The Old Lighthouse',
      description: 'A river lighthouse at the confluence, which once guided the barges. Its lantern has been cold for years.',
    },
    archives: {
      name: 'The Drowned Archives',
      description: 'A library of the Order, flooded in the great flood fifty years ago. Its protective seals still hold the water at bay… almost.',
    },
    col: {
      name: 'The Pass of Echoes',
      description: 'A way cut between two cliffs where every sound comes back seven times. The Erasers have set lookouts and seals of silence there.',
    },
    monastere: {
      name: 'The Copyists’ Monastery',
      description: 'Clinging to the mountain, the monastery keeps copies of every register of the Order — and a few pages the Order would rather have lost.',
    },
    cime: {
      name: 'The Windy Summit',
      description: 'The peak where the Vélise is born, beaten by winds that still carry the echo of the first seals.',
    },
    hameaux: {
      name: 'The Grey Hamlets',
      description: 'Three shepherds’ hamlets that chose the Erasers’ grey ink: an ink with no Source, which owes nothing to anyone — and fades a little each day.',
    },
    concile: {
      name: 'The Council of the Summit',
      description: 'The great hall carved into the mountain where the Order has met for the first time in a century. They debate the flood there, and a mistake one might be tempted to make again.',
    },
    source: {
      name: 'The Source beneath the Summit',
      description: 'Under the mountain, the Sleeper’s sap rises in a pool of living ink that breathes. The first seal is carved there, immense, worn down to the weave.',
    },
  },

  materials: {
    'noix-galle': { name: 'Oak gall', description: 'A tannin-rich growth on oaks: the base of every ink.' },
    suie: { name: 'Fine soot', description: 'Scraped from above the workshop lamps. Gives the deepest black.' },
    resine: { name: 'Willow resin', description: 'Soft amber from the willows of the Edge. Binds and steadies.' },
    graines: { name: 'Lumen seeds', description: 'Small golden seeds that glow faintly at night.' },
    'plume-heron': { name: 'Heron feather', description: 'The finest reed pens are cut from it.' },
    'poussiere-argent': { name: 'Silver dust', description: 'Flakes drawn from the veins of Tharn quarry.' },
    'pierre-lune': { name: 'Moonstone', description: 'A milky stone that keeps the brightness of the nights. Rare.' },
  },

  characters: {
    ysaline: {
      name: 'Mistress Ysaline Corvel',
      title: 'Mistress of the High Quill',
      description:
        'Seventy-seven winters, fingers stained indigo to the second knuckle and a voice that never rises. A former archivist of the Order of Scribes, she left the Archives after the Great Flood and does not speak of it. She teaches slowly, corrects without humiliating, and finds only one thing hard to forgive: playing with the Interdicts.',
    },
    oriane: {
      title: 'Senior apprentice',
      description:
        'Two years at the workshop, her compass always in her pocket and a stroke so clean it annoys everyone. A specialist in forms, she counts other people’s mistakes out loud — and makes sure, without ever admitting it, that nobody gets burnt.',
    },
    tibo: {
      title: 'The youngest apprentice',
      description:
        'Ten years old, grazed knees and a collection of “borrowed” hats that he makes fly with Sural. He asks the questions the grown-ups no longer dare to ask, preferably at the worst moment, and is usually right to ask them.',
    },
    galoche: {
      name: 'Mother Galoche',
      title: 'Miller of the Vale',
      description:
        'Broad-shouldered, floured up to the eyebrows, she runs the Vélise mill and half the village’s conversations. She pays poorly in compliments and very well in bread. If something is wrong in Brumeval, she is the first to know.',
    },
    jessamine: {
      title: 'Herbalist of the Willow Edge',
      description:
        'She lives in a willow cabin where a hundred bunches hang drying upside down. She was never a scribe, but she knows the old seals of the forest better than the Order does: those traced in bark before there were any rules.',
    },
    basile: {
      title: 'Keeper of the Old Lighthouse',
      description:
        'A former scribe of the Order, he was an archivist alongside Ysaline the night the water came in. Half blind ever since, he reads seals with his fingertips, keeps a dark lighthouse and Archives that no one visits any more. He laughs often, and never at what is funny.',
    },
    'plume-grise': {
      name: 'The Grey Quill',
      title: 'Eraser',
      description:
        'A figure in a rain cloak, face hidden under a hood, a dull steel quill in hand. All anyone knows of her is her ink — grey, washed out, made of erased seals — and her conviction: that magic must be freed from the Interdicts, whatever the cost.',
    },
    anselme: {
      name: 'Brother Anselme Verjus',
      title: 'Prior of the Copyists',
      description:
        'A thin old man with sleeves blackened to the elbows, who recites whole registers from memory and never raises his voice above a scriptorium murmur. He keeps the copies of every register of the Order at the Copyists’ Monastery. He teaches with infinite patience — and sometimes looks at his pupils the way one looks at a debt.',
    },
    sentinelle: {
      name: 'The Grey Sentinel',
      title: 'Eraser of the Pass of Echoes',
      description:
        'A blacksmith’s build under a slate-coloured cloak, hands calloused by rope and a bone whistle at his neck. A former bell-ringer of the Pass, he holds the way for the Erasers with stone lookouts and seals of silence. He speaks little, listens to everything, and has never forgiven the Order for silencing his bell.',
    },
    dormeur: {
      name: 'The Sleeper',
      title: 'What sleeps beneath the Summit',
      description:
        'You do not see him: you sense him, in the too-even slope of a glacier, in a warmth under the snow, in a breath that passes through the mountain every hour. The Sources of the Vale are his sap. He almost never speaks, and when he does, it is in echoes: he takes up your own words and gives them another meaning.',
    },
    archiviste: {
      title: 'Grand Archivist of the Order',
      description:
        'Seventy years old, a black robe brushed every morning, horn-rimmed spectacles and a ring of keys that have opened nothing since the Archives went under water. As a young archivist, he held the door of the registers on the night of the Great Flood, until the water reached his chin. He has never stopped hearing it rise. He is not a cruel man: he is a man who counts the years the way one counts sandbags.',
    },
    narrateur: {
      name: 'Narrator',
      title: 'Voice of the tale',
      description: 'The voice that tells the story, between the lines of dialogue.',
    },
    joueur: {
      name: 'You',
      title: 'Apprentice of the High Quill',
      description:
        'The child of a Brumeval papermaker, you grew up between the vats of pulp and the sheets hung out to dry. You know paper; what is written on it is yours still to learn.',
    },
  },

  tools: {
    'bocal-resine': {
      name: 'Resin jar',
      description: 'A big stoneware jar where the ink rests under a film of resin: it no longer goes stale.',
      effectText: 'Common ink recipes produce 4 more units.',
    },
    'calame-heron': {
      name: 'Heron reed pen',
      description: 'Cut from a heron’s flight feather, it traces forms in a single gesture, without going back.',
      effectText: 'Form glyphs cost 1 ink less (minimum 1).',
    },
    'loupe-lumen': {
      name: 'Lumen-seed lens',
      description: 'A lens set with glowing seeds. What you look at through it seems to want to be understood.',
      effectText: 'The experiment notebook gives a hint for every reaction not yet known.',
    },
    'compas-argent': {
      name: 'Silver compass',
      description: 'Its two points never tremble, even on a very large circle.',
      effectText: '+5 stability to seals traced on a circle of 5 slots or more.',
    },
    'pierre-a-encre': {
      name: 'Moon inkstone',
      description: 'The Source ink is ground on it every evening: it keeps a little more of it.',
      effectText: '+3 units of ink at each rest.',
    },
    'diapason-cristal': {
      name: 'Crystal tuning fork',
      description: 'It hums when a seal is true. It falls silent at the slightest conflict.',
      effectText: '+5 stability to seals with no conflict or contradiction at all.',
    },
  },

  weathers: {
    brume: { name: 'Vale mist', text: 'The mist clings to the windows: the ink stays damp and Wave lets itself be traced without resistance.' },
    soleil: { name: 'Bright sunshine', text: 'The ink dries fast and clean: Glow and Flame take without a smudge.' },
    pluie: { name: 'Light rain', text: 'The rain swells the willows and the streams: Wave and Sap are in a generous mood.' },
    vent: { name: 'Wind from upstream', text: 'The wind comes down from the Summit and sets the shutters banging: Breath almost traces itself.' },
    gel: { name: 'Hoar frost', text: 'The frost draws glyphs on the panes: Frost is in its element.' },
    orage: { name: 'Dry storm', text: 'The air crackles: Flame and Breath seals close of their own accord.' },
    doux: { name: 'Mild weather', text: 'A warm, still day: the Sap rises, the Rock settles.' },
  },

  ranks: {
    0: 'Novice',
    1: 'Apprentice',
    2: 'Companion',
    3: 'Scribe',
    4: 'Master of Ink',
  },

  circles: {
    simple: { name: 'Simple circle', summary: 'A closed stroke, three slots. The basis of every seal.' },
    double: { name: 'Double circle', summary: 'Two concentric circles: five slots, +1 power, ink ×1.5.' },
    etoile: { name: 'Starred circle', summary: 'A circle with an inscribed star: seven slots, +2 power, ink ×2.' },
  },

  inks: {
    commune: { name: 'Common ink', summary: 'Oak gall and soot. Draws on your ink reserve.' },
    argentee: { name: 'Silver ink', summary: 'Silver dust in suspension: +1 power, –5 stability. Uses up a flask.' },
    ambree: { name: 'Amber ink', summary: 'Melted resin: +15 stability. Uses up a flask.' },
    nocturne: { name: 'Night ink', summary: 'Moonstone pigment: +2 power, –15 stability. Uses up a flask.' },
  },

  recipes: {
    'r-commune': { name: 'Common ink', summary: 'Grind the oak gall, mix it with the soot, leave it to rest. Makes 12 units of ink.' },
    'r-commune-fine': { name: 'Fine common ink', summary: 'Filtered through the heron reed pen: twice the reserve for barely more effort.' },
    'r-ambree': { name: 'Amber ink', summary: 'Melted resin makes the stroke supple and sure: +15 stability per seal.' },
    'r-argentee': { name: 'Silver ink', summary: 'Flakes of silver in suspension: +1 power, –5 stability.' },
    'r-nocturne': { name: 'Night ink', summary: 'Ground by moonlight: +2 power, –15 stability. For daring seals.' },
  },
};
