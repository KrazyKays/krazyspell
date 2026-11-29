import type { ContentOverlay } from '../content';
/**
 * Leçons en anglais (par id ; étapes par position). Rédigé par le siège Traduction.
 * Terminology follows the header of ./ui.ts; glyph, element, place and character
 * names follow ./data.ts. Every number of the French text is kept as is.
 */
export const LESSONS_EN: NonNullable<ContentOverlay['lessons']> = {
  // ───────────────────────────── Rank 0 — Novice ─────────────────────────────
  'l-premier-trait': {
    title: 'The First Stroke',
    summary: 'What a seal is, how it is read, and your very first Flame.',
    steps: [
      {
        text: 'The High Quill workshop smells of soot and oak gall. On the great table lie an open inkwell, a fine-pointed brush and a sheet covered in failed circles — some open like horseshoes, others smeared until they went through the paper.',
      },
      {
        text: 'Those are mine, from my first week. I keep them to remind myself that nobody here is born a scribe. The magic of the Vale is not handed down: it is drawn, stroke after stroke. Sit down, and hold the brush the way you would hold a spoon, without gripping.',
      },
      {
        text: 'A seal is three things. First, a closed circle: it holds the living ink, as a bowl holds water. At the centre, a core glyph: it says what the spell is made of — fire, water, wind. Around it, along the inner edge of the circle, the ring: slots for the glyphs that say how the core acts. The simple circle has three.',
      },
      {
        text: 'And what if you forget to close the circle? Last time, mine had a little gap the size of a fingernail…',
      },
      {
        text: 'Then the ink leaks out through the gap, Tibo, and the spell with it: you repainted the ceiling, I remember. Learn the first rule of the workshop: a seal can be read. The same drawing always gives the same effect; there is neither luck nor mood in it. Before casting, you read your seal like a sentence. The drawing table helps you: it shows its reading, point by point.',
      },
      {
        text: 'Ignar, the Flame. A single closed stroke that starts from the rounded base, rises to a point, then comes back down with a fold to one side: it is the tongue of the fire, which dances instead of rising straight. Inside, a little wick links the base to the heart of the drop. The base is wide because fire feeds from below; the point is thin because it never keeps still. It is a core glyph: it goes at the centre. It gives 3 power, costs 2 ink and, being volatile, takes away 5 stability.',
      },
      {
        text: 'Trace the Flame in a single gesture, from the base to the point, without lifting the brush. Then add the inner wick. Start again until the drop closes neatly on itself.',
      },
      {
        text: 'Now, stability. It is the soundness of your seal, out of 100. The simple circle starts at 90; each glyph adds or takes away. At 70 or more, the seal is stable: it does exactly what it says. From 40 to 69, it is unstable: it works, but the ink trembles and it loses 1 power. Below 40, it fails: the ink ruptures as you cast.',
      },
      {
        question: 'A Flame alone at the centre of a simple circle, in common ink, the ring empty. What stability will the drawing table read?',
        choices: ['90', '85', '95', '70'],
        explanation: 'The simple circle starts at 90 and common ink adds nothing. The Flame is volatile: −5. 90 − 5 = 85, above 70: the seal is stable.',
      },
      {
        question: 'Oriane shows you a seal on which the table reads 52 stability. What will happen if it is cast?',
        choices: [
          'It works normally: anything above 50 is stable.',
          'It works, but unstable: the ink trembles and it loses 1 power.',
          'It fails: the ink ruptures.',
          'No one can know before casting it.',
        ],
        explanation: '52 lies between 40 and 69: that is the unstable zone. The spell still acts, but with 1 power less. And you can always know beforehand: a seal can be read, there is no chance involved.',
      },
      {
        question: 'Why does Mistress Ysaline insist on the rule “a seal can be read”?',
        choices: [
          'Because the Order of Scribes demands it in its examinations.',
          'Because the same drawing always produces the same effect: you can foresee it, and so understand your mistakes.',
          'Because the ink changes colour with every cast.',
        ],
        explanation: 'Reading a seal is deterministic. If a spell misfires, the reason is written in the drawing: an open circle, a badly chosen glyph, too many tensions. Reading before casting is foreseeing. Reading again after a failure is learning.',
      },
      {
        text: 'You set the brush at the centre of a well-closed circle and trace the Flame. The table reads: Fire, by touch, power 3, stability 85. You brush the candle’s wick with your finger and it lights, standing perfectly straight. Tibo applauds. Mistress Ysaline simply looks pleased, which is rarer.',
      },
    ],
  },
  'l-cercle-ferme': {
    title: 'The Closed Circle and the Ray',
    summary: 'Without a form, a seal acts by touch. The Ray carries the effect far off.',
    steps: [
      {
        text: 'Yesterday, your Flame lit the candle you were touching. Today, the candle is at the far end of the workbench. Try, if you please.',
      },
      {
        text: 'You trace your Flame and stretch your hand towards the distant candle. A little warmth tickles your palm, and that is all. The wick, over there, does not so much as flicker.',
      },
      {
        text: 'That is not a failure: your seal did exactly what it said. A core without a form acts by touch, where your hand is. For it to travel, you must give it a form, in the ring. The first one we learn is called Strah, the Ray.',
      },
      {
        text: 'Strah, the Ray. A long horizontal stroke, ending on the right in an arrowhead, and on the left in a short vertical bar: the heel. The heel is the footing — the point the stroke starts from, your hand. The arrow gives the direction, the stroke the distance: the effect runs in a straight line and strikes a single target, near or far. It is a form glyph: it goes in the ring. It costs 1 ink and takes away 5 stability, but it gets on well with the Flame.',
      },
      {
        text: 'Trace the heel first, then the long stroke, then the point, in one frank movement from left to right.',
      },
      {
        text: 'But the Flame takes away 5, the Ray takes away 5… that should make 80, shouldn’t it? The table says 85!',
      },
      {
        text: 'Well spotted, Tibo: you did the sum instead of taking it on trust. Some glyphs agree with each other: we say they are in harmony. The core sees the whole ring; when it agrees with a glyph, the seal gains 5. The Flame loves to be cast straight: Flame and Ray are in harmony. The table writes it in its reading — look at the line “Flame (core) ⟷ Ray”.',
      },
      {
        question: 'The candle is at the other end of the workbench. What does a Flame alone, with no form in the ring, do?',
        choices: [
          'It leaps to the nearest candle.',
          'Nothing over there: without a form, a seal acts by touch, where it is laid.',
          'The seal fails, because an empty ring is forbidden.',
        ],
        explanation: 'An empty ring is allowed: it is the “touch” form. The spell acts, but only on what you touch. To reach a distant target, you need a form that carries the effect, such as the Ray.',
      },
      {
        question: 'Flame at the centre, Ray in the north slot of the ring. The Flame costs 5, the Ray 5: why does the table read 87 and not 80?',
        choices: [
          'Common ink always adds 7.',
          'The Ray, at the head of the seal, pays only half its penalty (+2), and it is in harmony with the Flame (+5).',
          'The Ray costs nothing when it is alone.',
        ],
        explanation: '90 (circle) − 5 (Flame) − 5 (Ray) = 80. The north slot, marked on the table, is the head of the seal: you trace it first, with a fresh hand, and the glyph placed there pays only half its penalty, rounded down — the Ray gives back 2 (82). Then +5 for the harmony between the core and the Ray: 87. Common ink adds nothing.',
      },
      {
        question: 'To reach even further, Tibo suggests putting two Rays in the ring. What will the table read?',
        choices: [
          'A Ray twice as long.',
          'A more powerful Ray.',
          'A failure: a seal can have only one form, even repeated.',
        ],
        explanation: 'Two forms in the same ring fight over the ink: “rival forms”, and the seal fails whatever its stability. The Ray already reaches distant targets; a second adds nothing but the rupture.',
      },
      {
        text: 'Light the candle at the end of the workbench: Fire as a Ray, with at least 85 stability.',
        hint: 'The Flame at the centre, the Ray in the ring, and nothing else: their harmony makes up for the cost of the Ray.',
      },
      {
        text: 'Workshop thrift: relight the lamp you are holding with 2 ink at most.',
        hint: 'The lamp is already in your hand: no need for a form. Every glyph you add costs ink.',
      },
      {
        text: 'Remember this pair of challenges: the best seal is not the longest, it is the one that says just what is needed. A scribe who wastes ink ends up scraping the bottom of the Source.',
      },
    ],
  },
  'l-onde-souffle': {
    title: 'The Wave and the Breath',
    summary: 'Two new cores, and the rule of the centre: only one core per seal.',
    steps: [
      {
        text: 'This morning, the workshop courtyard is overrun with dead leaves and the geranium in the window is thirsty. Mistress Ysaline hands you an empty bucket and a broom, then takes them back at once with a smile.',
      },
      {
        text: 'Fire is only one core among others. Today, two more: the Wave, which wets, quenches and nourishes, and the Breath, which pushes, lifts and scatters. Each has its own character. Observe them before you trace them.',
      },
      {
        text: 'Ondelle, the Wave. Two wavy lines, one above the other: the first, long, makes three waves; the second, shorter, makes two. Water never goes alone: it follows the slope and answers itself. It is a docile core: it gives 2 power, costs 2 ink and adds 5 stability. It soothes the seal that carries it.',
      },
      {
        text: 'Trace the long wave from left to right, keeping the waves even, then the short one beneath it.',
      },
      {
        text: 'Venn, the Breath. At the top, a scroll that curls in on itself, like a gust turning the corner of a house; below, a stroke that runs off to the right, rippling. The wind whirls, then goes on its way. It is a neutral core: 2 power, 2 ink, no effect on stability.',
      },
      {
        text: 'Trace the scroll first, leaving the loop well open, then the stroke that runs away.',
      },
      {
        text: 'And if I put the Wave at the centre and the Flame in the ring, does that make hot water for the bath?',
      },
      {
        text: 'It makes a torn seal, Tibo. Only one core sits at the centre. A second core in the ring, without the knot that lets them be wed — you will learn it much later —, pulls the ink in two directions and the seal ruptures. Read the table: it writes it in red.',
      },
      {
        question: 'Wave at the centre, Flame in the ring, nothing else. What does the drawing table read?',
        choices: [
          'Steam: water and fire blend together.',
          'A failure: a second core without a Bond tears the seal.',
          'Water as a Ray, since the Flame serves as the form.',
          'Water of power 5: the powers add up.',
        ],
        explanation: 'A core in the ring is neither a form nor a modulator. Without a Bond, it is a structural error: the seal fails, even if its displayed stability is good. To wed two elements, you will need the Bond glyph.',
      },
      {
        question: 'Ray in the north in both cases: Wave + Ray reads 92 stability; Flame + Ray reads 87. Where does the gap come from?',
        choices: [
          'The Wave adds 5 and has no harmony with the Ray (90 + 5 − 5 + 2 = 92); the Flame takes away 5, and its harmony with the Ray makes up for the Ray’s cost (90 − 5 − 5 + 2 + 5 = 87).',
          'The Ray is cheaper with water.',
          'The Wave and the Ray are in harmony, the Flame and the Ray in conflict.',
        ],
        explanation: 'Always break it down: circle, core, glyphs, head of the seal (the Ray at the head gives back 2 in both seals), then relations. The gap of 5 comes from the character of the cores (Wave +5, Flame −5), not from the Ray. The Flame makes up part of it thanks to its harmony, but not all.',
      },
      {
        question: 'The geranium is on the windowsill, on the other side of the courtyard. Which seal waters it?',
        choices: ['Wave alone', 'Wave + Ray', 'Breath + Ray', 'Flame + Ray'],
        explanation: 'You need water (Wave) and a distant target (Ray). The Wave alone would act by touch; the Breath would scatter the soil in the pot instead of watering it.',
      },
      {
        text: 'Water the distant geranium: Water as a Ray, with at least 90 stability.',
        hint: 'The Wave at the centre is soothing: on its own it makes up for the cost of the Ray.',
      },
      {
        text: 'Sweep away the dead leaves at your feet: Wind, by touch, stability 90 or more, 2 ink at most.',
        hint: 'The leaves are at your feet: no form. The Breath alone is neutral for stability.',
      },
    ],
  },
  'l-moduler': {
    title: 'Modulating: Amplification',
    summary: 'A modulator changes the power. Neighbouring glyphs agree… or not.',
    steps: [
      {
        text: 'Mother Galoche’s bread oven refuses to heat. You have tried your Flame: it barely licks the bricks. Oriane, leaning against the door frame, is quite clearly waiting for you to ask for help.',
      },
      {
        text: 'Power 3 is a candle. For an oven, you need more. You have learnt cores and a form; you are missing the third family: modulators. They do not say what the spell is made of, nor where it goes, but how much, how long, or how.',
      },
      {
        text: 'Magn, the Amplification. A cross — one vertical stroke, one horizontal — barred at top and bottom by two shorter strokes. The cross gathers; the two bars press the effect as in a vice. It adds 2 power, costs 2 ink and takes away 15 stability: it is expensive. And each additional Amplification costs another 10 on top.',
      },
      {
        text: 'Trace the cross first, vertical then horizontal, then the two bars, nicely parallel.',
      },
      {
        text: 'In the ring, the glyphs touch. Two neighbours can agree — harmony, +8 — or clash — conflict, −15. In the simple circle, there are only three slots in a round: each touches the other two. The Amplification loves the Flame and the Ray. Do the sum before you trace, then check it against the table.',
      },
      {
        question: 'Flame at the centre; Amplification in the north, then Ray. The stability is 90, even though the Amplification alone costs 15. Why?',
        choices: [
          'Because the Amplification costs nothing with a Ray.',
          'Because the Amplification, at the head, pays only half its penalty (+7), and three harmonies make up the rest: Ray ⟷ Amplification as neighbours (+8), and the core agrees with each of them (+5, +5).',
          'Because high power strengthens the seal.',
        ],
        explanation: '90 − 5 (Flame) − 5 (Ray) − 15 (Amplification) = 65. The Amplification is at the head: half of 15, rounded down, comes back (+7, 72). Then +8 for the neighbours in harmony, +5 and +5 for the core: 90. With the Ray at the head, it would give back only 2: 85. The power (3 + 2 = 5) plays no part in the stability.',
      },
      {
        question: 'Tibo wants a scorching oven: Flame at the centre, two Amplifications in the ring. What does the table read?',
        choices: [
          'Stable, power 7.',
          'Unstable (62), power 6.',
          'Failure: two identical modulators are forbidden.',
          'Stable (72), power 7.',
        ],
        explanation: '90 − 5 − 15 − 15 = 55; the first Amplification, at the head, gives back 7 (62) — the second is not in the north and pays full price; the core agrees with each Amplification (+5, +5): 72; stacking costs another 10: 62. Between 40 and 69, the seal is unstable: 3 + 2 + 2 = 7, minus 1 for the trembling = 6. Two Amplifications are not in harmony with each other.',
      },
      {
        question: 'In the simple circle, do you need to think about the order of the three glyphs in the ring?',
        choices: [
          'Yes: only the right-hand glyph touches the left-hand one.',
          'No: the three slots all touch one another, the order makes no difference at all.',
          'For neighbours, no: the three slots all touch one another. But the north slot matters: its glyph pays only half its penalty.',
          'Yes: the first glyph traced counts double.',
        ],
        explanation: 'The ring is a circle: with three slots, each has the other two as neighbours, whatever the order. Only the head of the seal, in the north, changes the reading: place there the glyph that costs the most (the Amplification then costs only 8 instead of 15). For neighbours, order will matter once you have a circle with five slots.',
      },
      {
        text: 'Heat Mother Galoche’s oven through its cast-iron door: Fire as a Ray, power 5 or more, stability 80 or more.',
        hint: 'Flame, Ray and Amplification form a trio: each agrees with the other two.',
      },
      {
        text: 'Fill the trough in one go: Water of power 4 or more, stable, 4 ink at most.',
        hint: 'The Wave is stable enough to take an Amplification without help. No need for a form: the trough is within arm’s reach.',
      },
      {
        text: 'There are your first weeks. You know what a core, a form and a modulator are, and you know how to count. That is all the Order requires of a novice. What comes next will mostly ask you to choose.',
      },
    ],
  },

  // ───────────────────────────── Rank 1 — Apprentice ─────────────────────────────
  'l-terre-lumiere': {
    title: 'Earth and Light',
    summary: 'The Rock and the Glow. Choosing a core by its price, its power and its hold.',
    steps: [
      {
        text: 'A crack runs along the cellar wall, and the oil lamp has just given up the ghost. Mistress Ysaline comes down the stairs with a candle and two sheets of paper.',
      },
      {
        text: 'Two problems, two cores. The Rock fills and strengthens; the Glow lights and reveals. You are an apprentice now: I will no longer just tell you “trace this”. I will ask you why you chose this glyph rather than another.',
      },
      {
        text: 'Tharn, the Rock. A closed triangle, like a mountain; inside, a chevron that draws a second slope; beneath, a ground line that juts out on both sides. Everything rests; nothing floats. The Rock is heavy and frank: 3 power, +5 stability, but 3 ink. It refuses whatever jostles it.',
      },
      {
        text: 'Trace the triangle in three strokes that meet cleanly, then the inner chevron, then the ground in a single stroke.',
      },
      {
        text: 'Lumen, the Glow. A small circle at the centre, and rays leaving it: four straight ones, up, down, left, right, and two slanting. The small circle is the source; the rays are the brightness escaping from it. 2 power, 2 ink, neutral for stability. It agrees with the Flame and the Ray.',
      },
      {
        text: 'Trace the small circle and close it properly, then the rays, always from the centre outwards.',
      },
      {
        text: 'A little advice from your elder: always compare three figures. Power, stability, ink. The Rock gives as much power as the Flame, but it costs one drop more; in exchange it holds far better. No core is “the best”. There is the right core for a problem.',
      },
      {
        question: 'Rock at the centre; Ray in the north, then Amplification. What stability?',
        choices: ['85', '75', '90', '68'],
        explanation: '90 + 5 (Rock) − 5 (Ray) − 15 (Amplification) = 75. The Ray at the head gives back half its penalty: +2 (77). The Ray and the Amplification are neighbours and in harmony: +8, making 85. The Rock has no harmony with either the Ray or the Amplification: no core bonus. With the Amplification in the north (+7 instead of +2), you would read 90.',
      },
      {
        question: 'You need an effect of power 3 by touch, spending as little ink as possible. Which one?',
        choices: ['The Rock alone', 'The Flame alone', 'The Wave + Amplification', 'The Glow + Amplification'],
        explanation: 'The Flame alone: power 3 for 2 ink (stability 85). The Rock gives 3 as well but costs 3 ink; the other two rise to 4 power for 4 ink. Thrift means answering the request, not exceeding it.',
      },
      {
        question: 'Glow at the centre, Ray in the north. Why is the stability 92?',
        choices: [
          'The Glow adds 2.',
          'The Ray costs 5, but at the head it gives back 2, and the harmony between the Glow and the Ray gives back 5: 90 − 5 + 2 + 5.',
          'Light seals are always stable at 92.',
        ],
        explanation: 'The Glow is neutral (0). The Ray takes away 5; traced at the head, it pays only half, rounded down (+2); and the core agrees with it (+5). 90 − 5 + 2 + 5 = 92.',
      },
      {
        text: 'Fill the crack in the cellar with one clean blow: Stone of power 5 or more, with at least 80 stability.',
        hint: 'The Rock is stable enough (+5) to carry an Amplification with no other help.',
      },
      {
        text: 'Light the far end of the cellar from the stairs: Light as a Ray, power 4 or more, stability 80 or more, 5 ink at most.',
        hint: 'Glow, Ray and Amplification: count the harmonies, and add up the ink (2 + 1 + 2).',
      },
    ],
  },
  'l-seve': {
    title: 'What Grows and What Lasts',
    summary: 'Sap and Persistence: the duration of a spell, and why it is chosen.',
    steps: [
      {
        text: 'At the Willow Edge, Jessamine Drouet greets you with her hands full of earth. Around her cabin stand rows of seedling pots, and an old stump covered in moss where you can make out a half-erased glyph.',
      },
      {
        text: 'Ysaline told me you count quickly. Here, we count slowly: a plant does not hurry. I am going to teach you Virel, the Sap, the oldest glyph known. And its friend, the one that makes things last.',
      },
      {
        text: 'Virel, the Sap. A vertical stem rising from the ground, and three curved branches growing from it, to the left, to the right, then lower down a little shoot. The branches are never symmetrical: a plant seeks the light where it is. 2 power, 2 ink, neutral for stability. It likes neither fire nor cold.',
      },
      {
        text: 'Trace the stem from bottom to top, the way it grows, then each branch starting from the stem.',
      },
      {
        text: 'Your Sap makes a seed sprout… and the shoot droops straight away. That is normal: with nothing more, a spell is brief. It acts, then fades. For it to hold all day, you must tell it to last.',
      },
      {
        text: 'Dur, the Persistence. An hourglass: two opposed triangles joined at their points, in a single closed stroke, with a bar across the upper half — the sand held back. Time is not stopped in it; it is held back. It makes the effect lasting, costs 2 ink and takes away 5 stability. But it agrees with the Sap.',
      },
      {
        text: 'Trace the hourglass in a single gesture, crossing in the middle, then the bar of sand.',
      },
      {
        question: 'Without any duration modulator, how long does a seal’s effect last?',
        choices: ['Instant', 'Brief', 'Lasting', 'Permanent'],
        explanation: 'By default, a spell is brief: it acts, then fades. Persistence makes it lasting; other glyphs, later, will make it instant or permanent.',
      },
      {
        question: 'Sap at the centre, Persistence in the north of the ring. What stability?',
        choices: ['92', '85', '95', '80'],
        explanation: '90 (circle) + 0 (Sap) − 5 (Persistence) = 85; the Persistence is at the head: +2 (87); then +5 because the core agrees with the Persistence: 92. With a Flame instead, no harmony: 90 − 5 − 5 + 2 = 82.',
      },
      {
        question: 'Jessamine wants a creeper that can carry a bucket (it needs at least 3 power) and hold all day. Which seal should you choose?',
        choices: [
          'Sap + Persistence',
          'Sap + Amplification + Persistence',
          'Sap + Amplification + Amplification',
          'Flame + Persistence',
        ],
        explanation: 'Sap + Persistence lasts but has only 2 power. Two Amplifications make the seal unstable (57) and it stays brief. Sap + Amplification (in the north) + Persistence: power 4, lasting, stability 90 − 15 − 5 = 70, +7 for the Amplification at the head, +5 for Sap ⟷ Persistence: 82. Stable.',
      },
      {
        text: 'Make the bean shoot hold until evening: lasting Sap, stability 85 or more.',
        hint: 'Persistence agrees with the Sap: its cost is almost entirely given back.',
      },
      {
        text: 'Grow a sturdy creeper that will carry the well bucket: lasting Sap, power 4 or more, stable.',
        hint: 'You need both power and duration: a modulator for each. The three slots are enough.',
      },
      {
        text: 'Look at your creeper: it will hold until evening, no longer. A plant is something you help to grow; you do not freeze it for ever. And on a beast or a person, never Sap: Ysaline will tell you why, when the time comes.',
      },
    ],
  },
  'l-mouvement': {
    title: 'What Rises and What Flies',
    summary: 'The vectors Ascent and Thrust, power against weight, and tensions with the core.',
    steps: [
      {
        text: 'At last! Sural, the Ascent! I’ve been drawing it in my exercise books since winter. Can we make Mother Galoche’s hat fly?',
      },
      {
        text: 'We can lift crates into the loft, which is more useful and less dangerous for you. Vectors give the effect a movement, and whatever it touches. But they obey a simple rule: a thing only moves if the spell’s power equals or exceeds its weight.',
      },
      {
        text: 'Sural, the Ascent. A vertical stem, and two chevrons pointing upwards, one at the top, the other halfway up: two pushes in turn, as when you haul a rope hand over hand. It costs 1 ink, takes away 5 stability and adds no power. It agrees with the Breath.',
      },
      {
        text: 'Trace the stem from bottom to top, then the two chevrons, the top one first.',
      },
      {
        text: 'Dars, the Thrust. Two chevrons side by side pointing forwards, like the prow of a boat cutting through water. It drives whatever it touches far away. 1 ink, −5 stability. It agrees with the Breath, the Ray and the Amplification… but not with the Rock, too heavy to be pushed.',
      },
      {
        text: 'Trace the first chevron with a brisk gesture, then the second exactly parallel.',
      },
      {
        text: 'The core sees the whole ring, as I told you. When it agrees with a glyph, +5. When it refuses one, that is a tension: −10. Put a Thrust around a Rock and read the table: “Tension: Rock (core) ✕ Thrust”. The stone does not want to fly off.',
      },
      {
        question: 'A barrel weighs 3. Tibo traces Breath + Ascent (power 2). What happens?',
        choices: [
          'The barrel rises gently.',
          'Nothing: the power must equal or exceed the weight, and 2 is less than 3.',
          'The barrel rises halfway.',
          'The seal fails.',
        ],
        explanation: 'The seal is stable (92) and works, but the vector only carries off what it can bear. It needs at least 3 power: an Amplification would take the spell to 4.',
      },
      {
        question: 'Rock at the centre, Thrust in the north of the ring. What stability?',
        choices: ['82', '90', '95', '72'],
        explanation: '90 + 5 (Rock) − 5 (Thrust) = 90; the Thrust at the head gives back 2 (92); then the tension between the core and the Thrust: −10. That leaves 82. A tension with the core costs more than a harmony brings in.',
      },
      {
        question: 'A crate of weight 4 must be pushed to the far end of the barn. Which of these seals pushes it with the best stability?',
        choices: ['Breath + Thrust', 'Breath + Thrust + Amplification', 'Rock + Thrust + Amplification', 'Rock + Thrust'],
        explanation: 'Breath + Thrust has only 2 power, Rock + Thrust 3: too weak. The other two reach the weight. Thrust in the north in both cases (+2). Rock + Thrust + Amplification (power 5) suffers the Rock ✕ Thrust tension: 75. Breath + Thrust + Amplification (power 4) stacks the harmonies Thrust ⟷ Amplification and Breath ⟷ Thrust: 85.',
      },
      {
        text: 'Hoist the crate of flour (weight 4) into the loft: a spell with Ascent, power 4 or more, stable.',
        hint: 'The Breath agrees with the Ascent. To reach 4, you need a modulator.',
      },
      {
        text: 'Drive far away the cloud of smoke hanging over the oven: Wind as a Ray with Thrust, stability 90 or more.',
        hint: 'The Thrust agrees both with the Ray (neighbour) and with the Breath (core).',
      },
    ],
  },
  'l-sphere-prudence': {
    title: 'The Sphere and Prudence',
    summary: 'Acting on the whole near zone, and knowing how to hold back your strength with Attenuation.',
    steps: [
      {
        text: 'Ysaline has entrusted me with your lesson on forms. Don’t pull that face: forms are my speciality. The Ray strikes one target. But when you have to water twenty seedling pots, you are not going to trace twenty seals, are you?',
      },
      {
        text: 'Orbe, the Sphere. A large circle and, at its centre, a tiny circle: you. The effect spreads all around the caster and touches everything near, all at once. But it is diluted: −1 power. 2 ink, neutral for stability. It never reaches what is far away.',
      },
      {
        text: 'Trace the small circle first — always begin with yourself —, then the large one, nicely round, properly closed.',
      },
      {
        text: 'Second thing. Last year, I wanted to warm Jessamine’s greenhouse with an amplified Flame. The panes shattered. Sometimes the problem is not having enough strength, but having too much. That is where Lenn comes in.',
      },
      {
        text: 'Lenn, the Attenuation. Three horizontal strokes, shortening from top to bottom, like a sound dying away. It takes away 1 power and adds 10 stability, for a single drop of ink. It agrees with the Sphere. It contradicts the Amplification: the two together clash.',
      },
      {
        text: 'Trace the three strokes from top to bottom, each shorter than the one before, well centred.',
      },
      {
        question: 'Flame at the centre; Amplification in the north, then Attenuation. What does the table read?',
        choices: [
          'Stable (80), power 4.',
          'Unstable (67), power 2.',
          'Failure: two opposed modulators are forbidden.',
          'Stable (77), power 3.',
        ],
        explanation: '90 − 5 − 15 + 10 = 80; the Amplification at the head gives back 7 (87); the neighbours are in conflict: −15 (72); the core agrees with the Amplification: +5 (77); the contradiction costs 10: 67, unstable. Power: 3 + 2 − 1, minus 1 because they cancel each other out, = 3, minus 1 for instability = 2. Two glyphs that contradict each other make you pay for both.',
      },
      {
        question: 'What does a spell in a Sphere touch?',
        choices: [
          'All the nearby entities at once — never those that are far away.',
          'A single target, near or far.',
          'Only the caster.',
        ],
        explanation: 'The Sphere radiates around you: everything nearby is touched, in one go. To reach what is far, you need a Ray — or, later, to bring the target back towards you.',
      },
      {
        question: 'Wave at the centre, Sphere and Attenuation in the ring. What power?',
        choices: ['0', '1', '2', '3'],
        explanation: '2 (Wave) − 1 (Sphere) − 1 (Attenuation) = 0, but a spell that acts always has at least 1 power. You cannot go below that floor: it is the gentlest spell possible.',
      },
      {
        text: 'Warm the whole greenhouse without breaking a single pane: Fire in a Sphere, power 1 at most, stability 90 or more.',
        hint: 'The Sphere already takes 1 off the Flame. One more notch is still missing… and the Attenuation agrees with the Sphere.',
      },
      {
        text: 'Make all the seedlings in the greenhouse grow at once, and hold until evening: Sap in a Sphere, lasting, stability 90 or more.',
        hint: 'Put Jessamine’s lesson to use: Persistence agrees with the Sap… and also with the Sphere.',
      },
      {
        text: 'Not bad. Not a single pane broken. It took me three tries. Don’t tell Tibo.',
      },
    ],
  },

  // ───────────────────────────── Rank 2 — Companion ─────────────────────────────
  'l-givre': {
    title: 'Frost and the Instant',
    summary: 'A demanding core, and the Ephemeral: choosing the exact duration of an effect.',
    steps: [
      {
        text: 'Companion. The word means “one who shares bread”. You have earned your place at the table. Today, Hiems, the Frost: a core that saved the Vale during the Long Winter, when the stores had to be preserved. It is powerful, and it does not forgive near-enough.',
      },
      {
        text: 'Hiems, the Frost. A six-pointed star: a vertical stroke and two diagonals crossing at the centre. At the top and bottom points, little chevrons, like the crystals of a snowflake. Perfect symmetry is the mark of cold, which freezes everything. 3 power, but 3 ink and −5 stability. It agrees with the Wave, the Persistence and the Attenuation; it refuses the Flame and the Sap.',
      },
      {
        text: 'Trace the three great branches, passing each time through the exact centre, then the two little chevrons.',
      },
      {
        text: 'You know how to make an effect last. You must also know how to make it brief, clean, with no trail: a flame that lights a wick but leaves no ember in the straw. For that, Fil.',
      },
      {
        text: 'Fil, the Ephemeral. A zigzag of lightning, traced in a single gesture, without going back over it: it cannot be touched up, just as an instant cannot be caught again. It makes the effect instant: nothing remains afterwards. A brief seal is easier to close: +5 stability, for 1 ink. It agrees with the Ray; it contradicts the Persistence.',
      },
      {
        text: 'Trace the lightning in a single movement, from top to bottom, without lifting the brush. If it hesitates, start again.',
      },
      {
        question: 'Frost at the centre; Persistence in the north, then Ephemeral. What does the table read?',
        choices: [
          'Stable (77), lasting.',
          'Unstable (67), brief duration.',
          'Stable (90), instant.',
          'Failure.',
        ],
        explanation: '90 − 5 − 5 + 5 = 85; the Persistence at the head gives back 2 (87); the two neighbours are in conflict: −15 (72); the Frost agrees with the Persistence: +5 (77); the contradiction costs 10: 67. Unstable, and the duration falls back to “brief”: the two orders cancel each other out. Power 3 − 1 = 2.',
      },
      {
        question: 'Frost at the centre, Attenuation in the ring. What stability?',
        choices: ['95', '100', '90', '85'],
        explanation: '90 − 5 (Frost) + 10 (Attenuation) = 95, then +5 because the Frost agrees with the Attenuation: 100. The most demanding core becomes the safest when you give it what it loves.',
      },
      {
        question: 'A lamp wick hangs above a bale of straw, far away. You want to light it without risking the slightest ember. Which seal?',
        choices: ['Flame + Ray + Ephemeral', 'Flame + Ray + Persistence', 'Flame + Sphere + Ephemeral', 'Frost + Ray'],
        explanation: 'You need Fire (Flame), a single distant target (Ray) and an effect with no trail (Ephemeral). Persistence would make the fire last; the Sphere would touch the straw as well and does not reach far. As a bonus, Flame + Ray (in the north) + Ephemeral reads 100 stability.',
      },
      {
        text: 'Preserve the larder stores until tomorrow: Frost in a Sphere, lasting, stability 85 or more.',
        hint: 'Persistence agrees with the Frost (core) and with the Sphere (neighbour): two harmonies for the price of one.',
      },
      {
        text: 'Light the distant wick above the straw, with no ember: Fire as a Ray, instant, stability 95 or more.',
        hint: 'The Ray agrees with the Flame and with the Ephemeral. Count the harmonies.',
      },
    ],
  },
  'l-double-cercle': {
    title: 'The Double Circle',
    summary: 'Five slots, the order of the ring that matters at last, the Rampart and the Current.',
    steps: [
      {
        text: 'Before your eyes, Oriane traces two concentric circles, with a gesture so sure that the ink seems to have lain there for ever. Between the two strokes, five slots.',
      },
      {
        text: 'The double circle. Five slots instead of three, and +1 power offered by the second stroke. But the whole seal costs one and a half times as much ink, rounded up. And above all: with five places, each glyph has only two neighbours. The order of the ring matters. An empty slot breaks the contact between those on either side of it.',
      },
      {
        text: 'Murr, the Rampart. A closed line of battlements, like the top of a wall: regular teeth and gaps set on a base. It is a form: it gives the effect a surface — a wall, a bridge, a barrier. 2 ink, +5 stability: reassuring for the seal. It agrees with the Rock and the Frost; it refuses the Thrust and the Ray.',
      },
      {
        text: 'Trace the battlements in a single stroke, from left to right, keeping the teeth the same height, then close the base.',
      },
      {
        text: 'Fluo, the Current. Two parallel waves moving forward together, and an arrowhead at the end of the second: a flow that never stops. It is a gentle form: −1 power, but the effect becomes at least lasting, without Persistence. 2 ink. It agrees with the Wave and the Breath.',
      },
      {
        text: 'Trace the two waves keeping the same gap between them, then the point at the end of the second.',
      },
      {
        question: 'Double circle: Rock at the centre, Rampart and Amplification in the ring. How much ink?',
        choices: ['7', '10', '11', '14'],
        explanation: 'Rock 3 + Rampart 2 + Amplification 2 = 7; the double circle multiplies by 1.5: 10.5, rounded up: 11. The same seal in a simple circle would cost 7, but would have only 5 power instead of 6.',
      },
      {
        question: 'Double circle, Breath at the centre. Ring A: [Thrust, Amplification, Ray, empty, empty] → 88. Ring B: [Thrust, empty, Amplification, empty, Ray] → 80. Why?',
        choices: [
          'In A, Thrust ⟷ Amplification and Amplification ⟷ Ray are neighbours (+8, +8); in B, the empty slots separate them, and only Ray and Thrust touch, as the ring loops round (+8).',
          'The Amplification costs more in the middle of the ring.',
          'The double circle penalises empty slots.',
        ],
        explanation: 'Same glyphs, same core: only adjacency changes. The ring loops round (the 5th slot touches the 1st), and an empty slot breaks the contact. A gains two harmonies, B only one: a gap of 8 points. (The Thrust is at the head in both: it gives back 2 to each.)',
      },
      {
        question: 'Wave at the centre, Current in the ring, no Persistence. What duration?',
        choices: ['Instant', 'Brief', 'Lasting', 'Permanent'],
        explanation: 'The Current is a flow: it acts over time. A Current form makes the effect at least lasting, even without Persistence. That is what you need to turn a wheel.',
      },
      {
        text: 'Close the breach in the dyke with a solid wall: Stone as a Rampart, power 6 or more, stability 85 or more.',
        hint: 'In the simple circle, you top out at 5. The double circle offers +1 power.',
      },
      {
        text: 'Set the little paddle wheel of the wash-house turning again: Water as a Current, power 4 or more, stability 80 or more.',
        hint: 'The Current takes away 1 power. Amplification and the double circle make up the difference.',
      },
    ],
  },
  'l-liaison': {
    title: 'The Knot of Two Cores',
    summary: 'The Bond fuses two elements; Balance tempers conflicts.',
    steps: [
      {
        text: 'Remember? I wanted to put a Flame and a Wave together for the bath water. Mistress Ysaline said “later”. Is it later now?',
      },
      {
        text: 'It is now. The Knot is the companions’ art: you must have mastered two cores before daring to wed them. With the Bond, a second core is allowed in the ring. The two elements fuse into a third. But wedding has its cost: each fusion takes away 10 stability, and two cores that do not agree produce a terrible dissonance.',
      },
      {
        text: 'Nœud, the Bond. Two overlapping circles: each keeps its shape, but they share a common space. It is there, in the intersection, that the fused element is born. 2 ink, −10 stability, +1 power. The second core does not add up: it melts in. Without a second core, the knot holds nothing (−5).',
      },
      {
        text: 'Trace the left-hand circle, close it, then the right-hand one, crossing the first. Both must be properly closed.',
      },
      {
        text: 'The known fusions are recorded in the experiment notebook: Fire and Water give Steam, Water and Frost Ice, Water and Stone Mud, Sap and Water Growth, Fire and Stone Magma, Stone and Light Crystal, Fire and Wind Blaze, Water and Wind Mist, Wind and Frost Blizzard, Fire and Light Radiance, Sap and Stone Root. Any other marriage is a dissonance: −35.',
      },
      {
        text: 'Pesh, the Balance. A pair of scales: a vertical shaft set on a base, a horizontal beam, and two triangular pans hanging from its ends, perfectly equal. It does nothing by itself: it adds 15 stability and halves every conflict and tension penalty. 2 ink. Companions trace it last, the way you close a door.',
      },
      {
        text: 'Trace the shaft, then the beam, then the two pans exactly alike, then the base.',
      },
      {
        question: 'Wave at the centre; Flame in the north, then Bond. What does the table read?',
        choices: [
          'Steam, stable (72).',
          'Steam, unstable (62).',
          'Dissonance: failure.',
          'Fire, since the Flame is in the ring.',
        ],
        explanation: '90 + 5 (Wave) − 5 (Flame) − 10 (Bond) = 80; the Flame, even in the ring, benefits from the head of the seal: +2 (82); the core and the Flame are in tension: −10 (72); the fusion costs 10: 62. The Steam is properly formed, but the seal trembles: power 2 + 1 − 1 = 2.',
      },
      {
        question: 'Flame at the centre, Sap and Bond in the ring. What happens?',
        choices: [
          'Growth: the flame makes the sap grow.',
          'Dissonance: Fire and Sap have no known fusion (−35), the seal fails.',
          'Blaze.',
          'The seal stays Fire, stable.',
        ],
        explanation: '90 − 5 − 10 = 75; Flame ✕ Sap tension: −10 (65); no Fire + Sap fusion in the notebook: dissonance, −35. That leaves 30: failure. Before wedding two cores, check that a fusion exists.',
      },
      {
        question: 'What does the Balance halve?',
        choices: [
          'Every loss of stability in the seal.',
          'Only conflicts between neighbours and tensions with the core — not the glyphs’ own cost, nor that of the fusion.',
          'Only the cost of the fusion.',
          'The ink cost.',
        ],
        explanation: 'With the Balance, a conflict costs only 8 (instead of 15) and a tension 5 (instead of 10). But the Amplification still takes away its 15, the fusion its 10, and a dissonance its 35.',
      },
      {
        text: 'Freeze the puddle on the doorstep, so the children can slide on it: Ice, stable.',
        hint: 'The Wave and the Frost agree: their core harmony makes up for part of the knot.',
      },
      {
        text: 'Tibo’s bath, at last: Steam, with at least 85 stability.',
        hint: 'Wave and Flame are in tension. The Balance adds 15, halves the tension… and agrees with the Bond.',
      },
    ],
  },
  'l-miroir-attraction': {
    title: 'The Mirror and the Call',
    summary: 'Taking yourself as the target without betraying the Interdict, and bringing back to you what is far away.',
    steps: [
      {
        text: 'Night has fallen on the path to the pond. Your lantern has gone out, and a boat, cut loose by the wind, is drifting in the middle of the water. Mistress Ysaline walks beside you, without a light, as if she knew every stone.',
      },
      {
        text: 'You are wondering why we never trace a seal on ourselves. You do not etch living ink into flesh: that is the Interdict, and you will learn it in full. But you can send a seal back towards yourself, as a mirror sends back light. Sui was invented for exactly that.',
      },
      {
        text: 'Sui, the Mirror. A vertical axis, and on either side two arcs facing each other, like a reflection on each side of a pane. Nothing is traced on you: the seal is on the sheet, and its effect comes back to you. The effect applies to the caster, and to the caster alone. 1 ink, −5 stability. It agrees with the Glow; it refuses the Ray, the Sphere and the Thrust, which all want to go elsewhere.',
      },
      {
        text: 'Trace the axis first, then the two arcs as mirror images of each other, at the same distance from the axis.',
      },
      {
        text: 'Venir, the Attraction. Two arrows coming in from both edges and pointing at a vertical stroke at the centre: you. Everything converges. The only glyph whose name is a verb; the ancients called it “the call”. It brings the effect, and its target, back towards the caster, if the power equals or exceeds its weight. 1 ink, −5. It agrees with the Wave; it contradicts the Thrust and the Ascent.',
      },
      {
        text: 'Trace the central stroke, then each arrow, starting from the edge towards the centre.',
      },
      {
        question: 'Flame at the centre; Mirror in the north, then Ray. What does the table read?',
        choices: [
          'Stable (77): a flame that warms you from afar.',
          'Unstable (67): the Mirror and the Ray contradict each other — you do not cast far away what you send back to yourself.',
          'Failure: the Mirror is forbidden with the Flame.',
        ],
        explanation: '90 − 5 − 5 − 5 = 75; the Mirror at the head gives back 2 (77); Mirror ✕ Ray in conflict: −15 (62); Flame ⟷ Ray harmony: +5 (67). Unstable. A Mirror seal needs no form: it is already aimed at you.',
      },
      {
        question: 'Is tracing Glow + Mirror to light your own steps a betrayal of the First Interdict?',
        choices: [
          'Yes: any spell that touches the caster is forbidden.',
          'No: the seal stays on the sheet and its effect is sent back towards you; nothing is anchored in the flesh.',
          'Yes, except with the Glow.',
        ],
        explanation: 'The Interdict concerns anchoring a seal in a living being. The Mirror anchors nothing: it reflects. That is precisely why it is lawful.',
      },
      {
        question: 'The boat weighs 4. Wave at the centre; Attraction in the north, then Amplification: the table reads a power of 4. Does the boat come back?',
        choices: [
          'Yes: it is enough for the power to equal the weight.',
          'No: you must exceed the weight by at least 1.',
          'No: the Attraction only works with a Ray.',
        ],
        explanation: 'As with the Ascent, a power equal to the weight is enough. And the seal holds well: 90 + 5 − 5 − 15 = 75; the Attraction at the head gives back 2 (77); plus the Wave ⟷ Attraction harmony (+5) = 82. With the Amplification in the north (+7), you would read 87.',
      },
      {
        text: 'Light your own steps on the path: Light on yourself, power 3 or more, stability 85 or more.',
        hint: 'An Amplification would lower the stability too much. The double circle, on the other hand, offers +1 power at no cost in stability.',
      },
      {
        text: 'Bring the boat (weight 4) back to the jetty: an Attraction spell, power 4 or more, stability 75 or more, that does not target you.',
        hint: 'The Wave agrees with the Attraction and takes an Amplification well.',
      },
      {
        text: 'The boat touches the jetty. You have learnt to aim at yourself without marking yourself, and to call back what drifts away. These are two gestures of care. Remember that, the day someone shows you the same glyphs turned towards coercion.',
      },
    ],
  },

  // ───────────────────────────── Rank 3 — Scribe ─────────────────────────────
  'l-revers': {
    title: 'The Reverse and the Whirl',
    summary: 'Inversion turns the core over before any fusion; the Spiral sets things whirling.',
    steps: [
      {
        text: 'At the top of the Old Lighthouse, Basile Fanal receives you in a round room full of damp charts. His clouded eyes do not look at your sheet: he runs his fingertips over the dry ink, and reads.',
      },
      {
        text: 'Ysaline sends you to me for Revers. The Order kept it secret for a long time: they feared it would be used to undo other people’s seals. It undoes nothing. It turns over. Fire becomes cold, water becomes drought. And it acts before everything else, mark that well: before the fusion.',
      },
      {
        text: 'Revers, the Inversion. Two arcs facing each other, each ending in a point: one turns to the right at the top, the other to the left at the bottom. Together, they form a cycle — what leaves comes back from the other side. It turns over the element of the central core: Fire ↔ Frost, Light ↔ Shadow, Water → Drought, Sap → Blight, Wind → Calm, Stone → Crumbling. 2 ink, −15 stability. It contradicts the Bond and the Amplification; the Balance soothes it.',
      },
      {
        text: 'Trace the upper arc and its point, then the lower arc and its own, always turning in the same direction.',
      },
      {
        text: 'Order of reading, young one: first the Inversion turns over the core at the centre, and only then does the Bond wed that overturned core to the second one. An inverted Flame bonded to a Wave does not make Steam: it makes Ice. If the seal holds, that is…',
      },
      {
        text: 'Volte, the Spiral. A stroke that starts from the centre and coils outwards, ever wider, until it escapes. The whirlwind tears away what is fixed and scatters what is light. It is the only vector that adds strength: +1 power. But it is hard to close: 2 ink, −10 stability. It agrees with the Wave and the Breath; it refuses the Ray and the Glow.',
      },
      {
        text: 'Begin at the exact centre and let the spiral open out in a single, even movement. Do not close it.',
      },
      {
        question: 'Flame at the centre; Wave in the north, then Bond and Inversion. Which element is the ink trying to form, and does the seal hold?',
        choices: [
          'Steam, and the seal is stable.',
          'Ice — the Flame is first turned over into Frost —, but the seal fails (30).',
          'Drought.',
          'Steam, but the seal fails.',
        ],
        explanation: 'The Inversion acts before the fusion: Fire → Frost, then Frost + Water = Ice. But the stability collapses: 90 − 5 + 5 − 10 − 15 = 65 (the Wave at the head has no penalty to halve); Bond ✕ Inversion as neighbours: −15 (50); Flame ✕ Wave tension: −10 (40); fusion: −10 (30). Failure. In a simple circle, inversion and fusion cannot hold together.',
      },
      {
        question: 'Flame at the centre; Ray in the north, then Spiral. What does the table read?',
        choices: ['Stable (70)', 'Unstable (62)', 'Failure (35)', 'Stable (80)'],
        explanation: '90 − 5 − 5 − 10 = 70; Ray at the head: its penalty is halved (+2, 72); Ray ✕ Spiral in conflict: −15 (57); Flame ⟷ Ray: +5 (62). Unstable. A whirlwind does not run in a straight line.',
      },
      {
        question: 'Wave at the centre; Breath in the north, then Bond and Spiral. Which element?',
        choices: ['Mist', 'Storm', 'Blizzard', 'Dissonance'],
        explanation: 'Water + Wind usually give Mist, but under a Spiral the fusion becomes a Storm. And the seal holds: 90 + 5 − 10 − 10 = 75; Spiral ⟷ Breath as neighbours: +8; Wave ⟷ Spiral: +5; fusion −10: 78.',
      },
      {
        text: 'The lighthouse cellar is flooded: dry it out completely, with a single seal. Drought in a Sphere, stability 80 or more.',
        hint: 'Turn the water itself over: the Wave at the centre, inverted. Its stability (+5) and its harmony with the Sphere pay for the Revers.',
      },
      {
        text: 'Basile wants to hear a Storm before he dies, he says, laughing: Storm, stability 75 or more.',
        hint: 'Wed Water and Wind, and set the whole thing turning: the Spiral agrees with both.',
      },
    ],
  },
  'l-interdits': {
    title: 'The Three Interdicts',
    summary: 'The Anchor and the Threshold, and the three rules that no scribe transgresses.',
    steps: [
      {
        text: 'Mistress Ysaline has made the journey to the lighthouse. She sits down opposite Basile, and for the first time you see her hesitate before she speaks.',
      },
      {
        text: 'Today’s two glyphs are the ones the Erasers use. They are not evil in themselves: a scribe who cannot anchor can neither protect a door nor light a lantern that lasts. But they come with the Three Interdicts. I will tell them to you once, and you will repeat them all your life.',
      },
      {
        text: 'First: never anchor a seal in a living being. A beast, a tree one loves, a person: a seal anchored in the flesh turns against its maker. Second: never erase another’s seal without their consent. A seal is someone’s word. Third: never trace a seal you cannot read. The Vale has suffered enough from people who draw without understanding.',
      },
      {
        text: 'Hald, the Anchor. An anchor: a vertical shank, a crossbar near the top, and at the bottom a curved hook whose two points turn upwards. It fixes the effect in an object, which then carries it: the spell becomes an enchantment, lasting. With Persistence, permanent. 3 ink, −5 stability. It agrees with the Persistence and the Threshold; it refuses the Thrust, the Ascent and the Ephemeral.',
      },
      {
        text: 'Trace the shank, the bar, then the hook in a single gesture, and the two points. Slowly: Hald is not traced lightly.',
      },
      {
        text: 'Lim, the Threshold. A door: two jambs, a lintel, a ground line; in the middle, an arrow pointing down. The effect waits for its target to be crossed or touched before it triggers: a trap, or a lock. 2 ink, −10 stability. It agrees with the Anchor and the Persistence; it demands a fixed target, so it refuses the Ray and the Ephemeral.',
      },
      {
        text: 'Trace the jambs and the lintel in a single stroke, then the ground, then the arrow at the centre.',
      },
      {
        question: 'Tibo has cut his hand. He suggests anchoring a persistent Sap in the wound so that it closes. What do you answer?',
        choices: [
          'Good idea, if the seal is stable.',
          'No: that is the First Interdict — you never anchor a seal in a living being; it would turn against him.',
          'Yes, but with a Mirror to make it lawful.',
          'Yes, if Mistress Ysaline traces it herself.',
        ],
        explanation: 'Stability changes nothing about the Interdict, and no one is exempt from it. The Mirror reflects a spell back towards its caster; it does not make an Anchor in the flesh lawful. For a wound, you go and see Jessamine and her ointments.',
      },
      {
        question: 'On the mill door, an unknown seal, traced by another scribe, is blocking the latch. Mother Galoche asks you to scrape it off. What do you do?',
        choices: [
          'I erase it: it is her mill.',
          'I read it without touching it, and I look for whoever traced it: you do not erase another’s seal without their consent.',
          'I trace a more powerful seal over it.',
        ],
        explanation: 'The Second Interdict protects the word of other scribes, even when it is a nuisance. Reading the seal will teach you what it does and perhaps who traced it; then you ask, or refer it to the mistress of the workshop. Covering it over is just erasing by other means.',
      },
      {
        question: 'In a grimoire fished out of the Archives, a magnificent seal contains two glyphs you have never seen. What do you do?',
        choices: [
          'I trace it, to see what it does.',
          'I trace it in a simple circle, it is less risky.',
          'I do not trace it: you never trace a seal you cannot read. I study it first.',
        ],
        explanation: 'The Third Interdict. A seal can be read: if you cannot foresee its effect, you do not know what you are casting. Study it, ask Basile, learn it: only then may you trace it.',
      },
      {
        question: 'Frost at the centre; Anchor in the north, then Persistence, on the icehouse door. What duration, and what stability?',
        choices: ['Lasting, 82', 'Permanent, 90', 'Permanent, 75', 'Brief, 90'],
        explanation: 'Anchor + Persistence: the enchantment is permanent. Stability: 90 − 5 − 5 − 5 = 75; the Anchor at the head gives back 2 (77); Anchor ⟷ Persistence as neighbours: +8 (85); Frost ⟷ Persistence: +5 (90).',
      },
      {
        text: 'Enchant the village icehouse door so that it keeps the cold all year round: anchored Frost, permanent, stability 85 or more.',
        hint: 'A door is an object, not a living being: the Anchor is allowed there. It needs a companion to become permanent.',
      },
      {
        text: 'Protect the door of the Archives against the Erasers: an anchored seal, with a Threshold, permanent, stability 90 or more.',
        hint: 'Threshold, Anchor and Persistence agree with one another in pairs. Choose a core that costs no stability… or even brings some.',
      },
      {
        text: 'Here you are, a scribe. You know everything I knew at your age, and above all you know what you will never do. That, more than the glyphs, is what sets a scribe apart from an Eraser.',
      },
    ],
  },

  // ───────────────────────── Act 2 — The Windy Summit (rank 3) ─────────────────────────
  'l-echo-voile': {
    title: 'The Echo and the Veil',
    summary: 'Sound rings, sounds out and distracts; the Veil deceives without breaking anything.',
    steps: [
      {
        text: 'The bags stand ready at the foot of the stairs: tomorrow, you set off for the Pass of Echoes. Tonight, the rain drums on the workshop’s glass roof, and Mistress Ysaline unfolds on the table a letter sealed with green wax, covered in close, perfectly straight handwriting.',
      },
      {
        text: 'Brother Anselme, of the Copyists’ Monastery. He keeps the copies of every register of the Order, and he forgets nothing. He is sending us two glyphs “for the road”, he writes. At the pass, the Erasers post lookouts, and you do not get past a lookout by burning him. Listen to the first one before anything else: it is not seen, it is heard.',
      },
      {
        text: 'Resonn, the Echo. On the left, a small vertical stroke: the source, the hammer striking the bell. Then three arcs opening to the right, each larger than the one before: the sound wave widening as it travels. It is a core glyph, the element Sound: it makes ring what can ring, sounds out hollows (the echo comes back too soon behind an empty wall) and draws a lookout’s attention away. 2 ink, neutral stability, 2 power. It agrees with the Breath, the Rock, the Sphere, the Current; it refuses the Frost, which freezes vibrations, and the Veil.',
      },
      {
        text: 'Set down the source, then trace the three arcs from the smallest to the largest, without letting them touch: an echo that overlaps itself is no more than noise.',
      },
      {
        text: 'And what if we bond it to the Rock? Stone rings when you knock on it! And with the Breath, it must sing, mustn’t it? And if we invert it… what’s the opposite of noise?',
      },
      {
        question: 'At the pass, a cracked rock face blocks the path: it will give way only to a Resonance of at least power 3. Echo at the centre; Rock and Bond in the ring. What does the table read?',
        choices: [
          'Resonance, power 3, stable (80): the rock face will give way.',
          'Resonance, power 2: it will be 1 power short.',
          'Song, power 3: the Rock gives a Song.',
          'Dissonance: Sound and Stone do not wed.',
        ],
        explanation: 'Sound + Stone = Resonance. Power: 2 (Echo) + 1 (the Bond that holds a second core) = 3; the second core itself melts in without adding up. Stability: 90 + 5 (Rock) − 10 (Bond) = 85; Echo (core) ⟷ Rock: +5 (90); fusion: −10. 80, stable: the rock face collapses along its cracks. Song is Sound + Wind.',
      },
      {
        question: 'To cross the dormitory without waking anyone, Tibo traces: Echo at the centre, Inversion in the north, at the head of the seal. What does the table read?',
        choices: [
          'Silence, stable (82).',
          'Silence, stable (75).',
          'Sound, stable (82): the Inversion does not act on Sound.',
          'Shadow, unstable.',
        ],
        explanation: 'The Inversion turns Sound over into Silence, which muffles footsteps and alarms. Stability: 90 + 0 − 15 = 75; but the Inversion is at the head: traced first, with a sure hand, its penalty is halved, rounded down (+7). 82. Placed anywhere other than the north slot, it would give 75.',
      },
      {
        text: 'Velum, the Veil. At the top, a horizontal rail; three wavy folds hang from it to the bottom, like a theatre curtain. It is a modulator: the effect becomes an illusion. An illusion does not transform matter, breaks nothing, burns nothing: it acts only on what is watching and can be deceived — a lookout, a beast, a credulous spirit, or you yourself, taken for someone else. 2 ink, −10 stability. It agrees with the Glow, the Mirror, the Balance and the Attenuation; it refuses the Anchor, the Amplification, and the Echo, which dispels illusions.',
      },
      {
        text: 'Trace the rail in one stroke, then let the three folds fall one after another, rippling gently: a Veil that is too stiff deceives no one.',
      },
      {
        question: 'Flame at the centre; Veil in the north, then Ray. You cast this seal at the haystack, then at the grey lookout posted at the pass. What happens?',
        choices: [
          'The haystack burns, and the lookout too.',
          'The haystack does not stir — an illusion deceives nothing that does not watch; the lookout, though, thinks he sees fire and backs away, frightened.',
          'Nothing at all: a veiled seal never works.',
          'The haystack burns, but the lookout sees nothing.',
        ],
        explanation: 'A veiled effect triggers only illusion reactions. The hay does not “see”: nothing happens. The lookout, though, is fooled by a fire that does not exist: he moves away without a single burn. The seal holds well: 90 − 5 − 10 − 5 = 70; Veil at the head: +5 (75); Flame ⟷ Ray: +5. 80.',
      },
      {
        question: 'Tibo wants a false bell to distract a lookout: Echo at the centre, Veil in the north. What stability, and why does Ysaline frown?',
        choices: [
          '75: stable, but the Echo and the Veil thwart each other (−10) — the sound dispels the illusion it carries.',
          '85: the Veil at the head no longer costs anything.',
          '65: unstable, because of the tension.',
        ],
        explanation: '90 + 0 (Echo) − 10 (Veil) = 80; Veil at the head: +5 (85); Echo (core) ✕ Veil tension: −10. 75, stable but only just. And it is a waste: a real Echo, without a Veil, already draws a lookout’s attention away, for 2 ink instead of 4.',
      },
      {
        text: 'The old cracked garden wall threatens to fall onto the path to the school: bring it down cleanly, with a single seal. Resonance, power 3 or more, stability 80 or more.',
        hint: 'Wed Sound to Stone: the Echo agrees with the Rock, and that harmony pays for part of the knot.',
      },
      {
        text: 'At the pass, you will have to pass for a simple pedlar. Put a disguise on yourself: a veiled seal that targets you, stability 90 or more.',
        hint: 'The Mirror takes you as its target, lawfully. The Veil agrees with it… and with a core of light. Think of the head of the seal.',
      },
      {
        text: 'An illusion hurts no one, but it lies. Use it as Brother Anselme says in his letter: “to avoid a blow, never to deal one”. Go to bed. Oriane wants to see you before we leave.',
      },
    ],
  },
  'l-duel': {
    title: 'Reading the Opponent',
    summary: 'A duel hurts no one: you read the opposing seal and choose the counter.',
    steps: [
      {
        text: 'At daybreak, Oriane has pushed the workbenches against the walls and chalked two circles facing each other on the workshop floor. She is waiting for you in one of them, the brush tucked behind her ear.',
      },
      {
        text: 'The Grey Sentinel holds the pass. He will not let you through without a seal duel, so you might as well learn with me. Rule number one: you hurt no one, you DISARM. Every seal you counter wears down their Resolve; every seal that reaches you wears down your Concentration. The first to reach zero puts down their brush.',
      },
      {
        text: 'Rule number two: a seal can be read, even the one facing you. Look at its core, then its ring, and calculate. Its element tells you what dispels it: water, frost or ice drown fire; stone stops wind; only shadow undoes light. Its power tells you how much you need: as much or more. And sometimes my seal will be veiled from reading: you will only have the drawing. Then you recognise the glyphs.',
      },
      {
        question: 'Oriane traces: at the centre, a closed drop with its wick; in the ring, an arrow with a heel, and a cross barred at top and bottom. Which of your counter-seals wears down her Resolve?',
        choices: [
          'Wave + Amplification, simple circle.',
          'Frost + Amplification, simple circle.',
          'Rock + Rampart + Amplification.',
          'Breath + Amplification.',
        ],
        explanation: 'Flame, Ray, Amplification: Fire of power 3 + 2 = 5. Frost dispels Fire, and Frost + Amplification gives 5: a counter. The amplified Wave has only 4: the right element, too weak, and the fire gets halfway through (−3 Concentration). The stone Rampart of power 5 PARRIES: nothing gets through, but Oriane does not waver. Wind does not answer Fire: hit, −5.',
      },
      {
        text: 'A clean counter costs your opponent one notch. A PERFECT counter — a seal of stability 90 or more — costs them two: nothing breeds doubt like a flawless answer. And if you carry the same element as me, with a Mirror, at equal power or more, you SEND my own seal BACK at me: two notches as well.',
      },
      {
        question: 'Oriane casts a Flame alone (Fire, power 3). Which answer costs her two notches of Resolve?',
        choices: [
          'A Frost alone, simple circle.',
          'A Wave + Amplification, simple circle.',
          'A Wave alone, in the double circle.',
          'A Wave alone, in the simple circle.',
        ],
        explanation: 'You need Water or Frost of power 3 or more, and a stability of at least 90. The Wave in the double circle: 2 + 1 = 3 power, stability 90 + 5 = 95 → perfect counter. The Frost alone (3, stability 85) and the amplified Wave (4, stability 87, Amplification at the head) counter, and no more. The Wave in the simple circle has only 2 power: halfway.',
      },
      {
        text: 'If you do not have the right element, you can PARRY: a Rampart of equal power or more stops my seal, whatever it is… unless it spins. A Spiral goes round walls. And a veiled, stable seal makes me strike an illusion: but I only fall for that once per duel.',
      },
      {
        question: 'Oriane traces a Flame and a Spiral (Fire, power 4). You raise a Rampart: Rock, Rampart, Amplification (Stone, power 5, stability 90). What happens?',
        choices: [
          'Parry: your wall is stronger, nothing gets through.',
          'Perfect counter: stability 90.',
          'Hit: the Spiral goes round the Rampart, and Stone does not dispel Fire. −4 Concentration.',
          'Halfway: −2 Concentration.',
        ],
        explanation: 'Stone is not among Fire’s counters: no counter, perfect or otherwise. The parry would have been enough against a straight seal, but a Rampart does not stop a Spiral. “Halfway” only happens when you have the right element without enough power. Here, all the Fire gets through: −4.',
      },
      {
        text: 'And what if she casts two seals at once? How do you manage, with only one brush?',
      },
      {
        text: 'I can, with Time: a delayed seal only arrives in the next round, at the same moment as the new one. A Sphere answers every threat in a round; the other forms, only one. Time and Memory, Brother Anselme will teach you at the Monastery: a counter that carries Time stays on guard for the following round, and a counter that carries Memory replays once, without ink.',
      },
      {
        question: 'Round 1: Oriane traces a Frost carrying Time (power 3); nothing reaches you yet. In round 2, she will trace a Flame (power 3), and her Frost will arrive at the same moment. What should you trace in round 1? (Reason as if you already knew Time.)',
        choices: [
          'Nothing: no threat, I save my ink.',
          'A Flame carrying Time: it stays on guard and will dispel the late Frost, while my round-2 seal counters her Flame.',
          'A plain Flame straight away, to dispel the Frost in advance.',
          'I wait for round 2 and trace a Sphere of Wave, which answers both.',
        ],
        explanation: 'In round 1, there is nothing to counter: an ordinary seal would be wasted. A delayed counter, though, stays on guard. In round 2, two threats: your Frost of the moment dispels her Flame, your Flame on guard dispels her Frost (Fire dispels Frost). Two notches. A Sphere of Wave would answer both… but Water does not dispel Frost, and a Sphere takes away 1 power. Doing nothing lets one of the two seals through.',
      },
      {
        text: 'Oriane is preparing her amplified Flame (Fire, power 5). Trace the counter: Water, Frost, Ice or Storm, power 5 or more, stable.',
        hint: 'The Frost has 3 power on its own; the Wave has only 2, but the double circle adds 1.',
      },
      {
        text: 'Oriane raises her favourite wall: Rock and Rampart (Stone, power 3). Give her a perfect counter: Crumbling, Root or Resonance, power 3 or more, stability 90 or more.',
        hint: 'Turn her own stone against her: the inverted Rock crumbles. The Balance soothes the Inversion, and they agree.',
      },
      {
        text: 'Not bad. For real, now: join me at the chalk circle in the workshop, for a training duel. As many times as you like — I never tire of winning. And if one day you disarm me, the Sentinel had better watch out.',
      },
    ],
  },
  'l-memoire-temps': {
    title: 'Memory and Time',
    summary: 'Recalling a seal without ink; delaying an effect so that two things happen together.',
    steps: [
      {
        text: 'The scriptorium of the Copyists’ Monastery is so quiet you can hear the quills. At rows of writing desks, brothers copy the same seal, over and over again. Brother Anselme Verjus greets you with a weary smile; he knows your name, your mother’s, and the date you entered the High Quill.',
      },
      {
        text: 'Forgive me, I retain everything: it is my cross to bear. Our brothers invented a glyph so as to copy less. A seal that carries it remembers what it did, and it can be recalled once, onto another target, without opening the inkwell again. Books retain, you see. Sometimes, they retain too much.',
      },
      {
        text: 'Mnem, the Memory. An open book: two pages slightly raised, a binding in the middle, and a few lines of writing on each page. It is a modulator: after the cast, the effect is kept; the “Recall” action replays it once, without ink, on a new target. 3 ink, −10 stability. It agrees with the Persistence, the Echo, the Balance and the Threshold; it refuses the Ephemeral (nothing to hold on to) and Time (Memory lives in the past, Time in the future).',
      },
      {
        text: 'Trace the outline of the book in a single gesture, then the binding, then the lines of text, from left to right, as one writes.',
      },
      {
        question: 'The same seal has to ring twice. Which of these saves ink by carrying Memory (one cast, then a free recall) rather than being traced twice?',
        choices: [
          'The Echo alone.',
          'The Echo in a Sphere.',
          'The Resonance (Echo, Rock, Bond).',
          'None: Memory always costs more.',
        ],
        explanation: 'Memory costs 3: it only pays off if the seal, without it, costs more than 3. Echo alone: 2 + 2 = 4 against 2 + 3 = 5 — a loss. Echo in a Sphere: 4 + 4 = 8 against 4 + 3 = 7 — a gain of one ink. The Resonance already fills the simple circle: with Memory, you need the double circle, (7 + 3) × 1.5 = 15, against 7 + 7 = 14 — a loss.',
      },
      {
        text: 'The other glyph is stranger. It does not change what a seal does: it changes when. The record of its discovery… is one of the pages that were struck out here. I will speak to you of it, one day. Not today.',
      },
      {
        text: 'Hora, the Time. A round dial, two hands leaving the centre, and at the top a little knob on its stem, like a pocket watch. It is a modulator: the effect is delayed; it happens just after your next cast — or when you let time pass. Two effects can thus happen together. 2 ink, −5 stability. It agrees with the Threshold, the Persistence, the Attenuation and the Balance; it refuses the Ephemeral, the Memory and the Thrust, which is in too much of a hurry.',
      },
      {
        text: 'Trace the dial without hurrying, then the long hand, the short one, and finally the stem and its knob at the top.',
      },
      {
        question: 'You cast Flame + Time at the gate lantern, then trace a Wave on the courtyard brazier. When does the lantern light?',
        choices: [
          'Straight away, on the first cast.',
          'Just after the Wave: the two effects happen almost together. Without a second cast, it is enough to let time pass.',
          'Never: the Wave cancels the delayed effect.',
          'The next morning.',
        ],
        explanation: 'A delayed effect waits for the next cast: first the Wave acts, then the delayed effect happens, right after. It was not aimed at the same target: the water changes nothing. And if you do not want to cast anything else, “letting time pass” sets it off without ink.',
      },
      {
        question: 'Flame at the centre; Time in the north, then Persistence. What stability, and what duration?',
        choices: ['85, lasting', '75, brief', '83, lasting', '85, brief'],
        explanation: '90 − 5 (Flame) − 5 (Time) − 5 (Persistence) = 75; Time at the head: its penalty of 5, halved and rounded down, gives back 2 (77); Time ⟷ Persistence as neighbours: +8. 85. The Persistence makes the effect lasting; Time does not touch the duration: it only changes the moment.',
      },
      {
        question: 'A brother traces: Echo at the centre; Memory in the north, then Time. What does the table read?',
        choices: [
          '70: stable, only just — Memory and Time, as neighbours, thwart each other (−15).',
          '85: each modulator agrees with the Echo.',
          '55: unstable.',
        ],
        explanation: '90 − 10 (Memory) − 5 (Time) = 75; Memory at the head: +5 (80); Memory ✕ Time: −15 (65); Echo (core) ⟷ Memory: +5. 70, right at the limit. You pay 5 ink of modulators for a seal that doubts itself: Memory looks back, Time looks ahead. Better two seals.',
      },
      {
        text: 'The two bells in the bell tower must ring for the office, and ink is rationed at the Monastery: Sound in a Sphere, remembered, stability 90 or more, 7 ink at most.',
        hint: 'The Echo agrees both with the Sphere and with the Memory. The glyph at the head is the one with the heaviest penalty.',
      },
      {
        text: 'The lantern at the porter’s lodge must light after you have passed, and stay lit until dawn: Light, delayed, lasting, stability 90 or more.',
        hint: 'Time and Persistence agree; the Glow loves the Persistence.',
      },
      {
        text: 'You learn quickly. Too quickly for an old man with things to confess. Come to the monastery archives tomorrow: there is a register I do not have the courage to open alone.',
      },
    ],
  },

  // ───────────────────────────── Act 3 — The New Pact (rank 4) ─────────────────────────────
  'l-pacte': {
    title: 'The New Pact',
    summary: 'The Starred circle, a great ring to put in order; and the seal you trace with someone rather than on them.',
    steps: [
      {
        text: 'On the last night before the Source, you have been lent a cell at the Council. On the table, Ysaline has unrolled an immense sheet and traced, with a single sweep of the compass, a circle inscribed with a seven-pointed star. Isaure, the Grey Quill, sits on the edge of the bed, arms folded; Brother Anselme holds the struck-out register against his chest.',
      },
      {
        text: 'The Starred circle. Seven slots, one at each point. The star pulls on the stroke: a base of 85 instead of 90. In exchange, it carries far — +2 power — and it drinks: everything you draw inside it costs double the ink, core included. You do not trace it to light a candle. You trace it when everything must be said in a single seal.',
      },
      {
        question: 'An Echo alone, at the centre of a Starred circle, the ring empty. What does the table read (stability, power, ink)?',
        choices: ['90, power 2, 2 ink', '85, power 4, 4 ink', '85, power 4, 2 ink', '90, power 4, 4 ink'],
        explanation: 'Star base 85, Echo 0: 85. Power: 2 (Echo) + 2 (star) = 4. Ink: 2 (Echo) × 2 = 4. In the simple circle, the same Echo reads 90, power 2, 2 ink: the star doubles the voice and doubles the bill. It is only worth it if you need its reach or its seven places.',
      },
      {
        text: 'On a great ring, you get lost. Three places, everything touches; seven, almost nothing touches, and every gap cuts the thread. So you choose what goes in the north — the glyph that costs the most, since the head halves its penalty — and you make a chain: each glyph next to the one that loves it. The Erasers taught me that. To erase quickly.',
      },
      {
        question: 'Isaure traces an Echo at the centre of the star; in the north the Balance, then the Threshold, the Mirror and Time, and three empty places. The pact requires 85. What does the table read, and what must be changed?',
        choices: [
          '80: the Balance at the head gives nothing back and no neighbours agree. Threshold in the north, then Time, Balance, Mirror: 100.',
          '95: the Balance at the head protects the whole ring.',
          '80: an Attenuation must be added; the order changes nothing.',
          '65: unstable, the star is too big for four glyphs.',
        ],
        explanation: '85 + 0 (Echo) − 10 (Threshold) − 5 (Mirror) + 15 (Balance) − 5 (Time) = 80. The Balance has no penalty to halve: at the head, it gives nothing back; Balance–Threshold, Threshold–Mirror, Mirror–Time do not agree: 80, too little. Threshold in the north: +5 (85); then Threshold ⟷ Time, Time ⟷ Balance, Balance ⟷ Mirror: +8 three times, 109, capped at 100. Same glyphs, same ink (9 × 2 = 18): only the order has changed.',
      },
      {
        text: 'Before going down, Ysaline wants to leave the Hamlets a vigil that sings all night long: a Song in a Sphere, lasting, power 4 or more, stability 90 or more, and no more than 24 ink. Trace it in the Starred circle.',
        hint: 'The Song calls for the Echo, the Breath and the Bond; the Persistence loves the Sphere. In the double circle, this Song only reaches 3 power: the star gives the missing +2, but without the Balance (which loves the Bond) it does not get past 90. A sixth glyph would burst through the ink ceiling.',
      },
      {
        text: 'The register tells everything, now that I have read it to the end. The seven founders did not ask the Sleeper. They anchored, because the flood was coming. And the Second Interdict — never erase another’s seal without their consent —, we learnt it as a rule of property. It is a rule of consent. It does not protect the seal. It protects the one it binds.',
      },
      {
        text: 'Then we do not trace on him: we trace with him. Echo at the centre, because a pact begins with a question — we ask him, we do not tell him. The Threshold, because a pact is a door we open together: nothing happens unless he crosses it. He may refuse. A seal that does not allow refusal is not a pact.',
      },
      {
        text: 'The Mirror, because the seal comes back first on the one who traces it: we answer, we do not command, and we bind ourselves before binding the other. The Balance, so that no one takes more than they give — neither him, nor us. I have erased seals all my life without asking anyone. I did not know you could trace one that listens.',
      },
      {
        text: 'And Time. If the Sources are freed all at once, that is the flood the founders feared. Delayed, it is an awakening: it happens afterwards, in his own hour, not ours. But no Anchor: that would be chaining him a second time. And no Inversion: that would be erasing without offering anything.',
      },
      {
        question: 'At the Council, the Grand Archivist had proposed: “Keep your five glyphs, and just add Anchor and Persistence.” Threshold in the north, Anchor, Persistence, Mirror, Balance, Time. The table reads 100. What has he traced?',
        choices: [
          'A consented pact, sturdier than ours.',
          'A second anchoring: anchored and permanent. The five glyphs change nothing; stability does not say whether the other party consented.',
          'An erasure: the Persistence turns the core over.',
          'Nothing: seven glyphs do not fit in the star.',
        ],
        explanation: '85 − 10 − 5 − 5 − 5 + 15 − 5 = 70; Threshold at the head +5 (75); Threshold ⟷ Anchor, Anchor ⟷ Persistence, Mirror ⟷ Balance, Balance ⟷ Time: +8 four times, 107, capped at 100. Anchor + Persistence: permanent duration. A seal that is anchored and permanent is a second anchoring, however beautiful the rest: it locks the Threshold in, and the door now opens from one side only. And it costs 14 × 2 = 28 ink.',
      },
      {
        question: 'An Eraser from the Hamlets traces in the star: Echo at the centre; Inversion in the north, then Balance and Mirror. He reads 100, and says: “I am only giving the Sleeper back to himself.” Why does the Second Interdict condemn him?',
        choices: [
          'It does not condemn him: at 100, a seal wrongs no one.',
          'Because the Inversion is always forbidden.',
          'Because the Inversion turns Sound over into Silence: he erases the first seal without offering anything, and without having asked anything of the one it binds.',
        ],
        explanation: '85 − 15 (Inversion) + 15 (Balance) − 5 (Mirror) = 80; Inversion at the head: +7 (87); Inversion ⟷ Balance, Balance ⟷ Mirror: +16, 103, capped at 100 — and 7 × 2 = 14 ink. The Inversion makes the Sound a Silence: it is an erasure. Inversion is not forbidden in itself (you have already traced Silences); what is forbidden is erasing what binds another without their consent. There is no Echo that asks: there is only a Silence.',
      },
      {
        text: 'Three seals, then, and the table tells them apart without mercy. Anchored and permanent: a second anchoring. An Inversion, without an anchor: an erasure. Echo, Threshold, Mirror, Balance, Time, neither Anchor nor Inversion, and a hand sure enough for 85: a pact. The difference is not in the stability. It is in the question you ask.',
      },
      {
        text: 'Compose the pact, here, on the sheet, before tracing it for real: a Sound (or a Song) that can be refused (Threshold), that comes back to you (Mirror), delayed (Time), never anchored, stability 85 or more — with the Balance, and without Inversion.',
        hint: 'The Threshold has the heaviest penalty: put it in the north. Then make a chain: the Threshold loves Time, Time loves the Balance, the Balance loves the Mirror. No gaps between them.',
      },
      {
        text: 'That is right. I have nothing left to teach you — only to follow you. Take the seven hands with you and go down to the Source. Down there, it is no longer a lesson: it is a question. And it is he who will answer.',
      },
    ],
  },
};
