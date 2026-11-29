import type { ContentOverlay } from '../content';
/** Scènes en anglais (par id ; répliques par position). Terminologie : voir l’en-tête de `./ui.ts`. */
export const STORY_EN: NonNullable<ContentOverlay['story']> = {
  // ═════════════════ Chapter 1 — The First Stroke ═════════════════
  's-prologue': {
    title: 'The night the Source murmured',
    lines: [
      'It is late. The mist of the Vélise has climbed all the way up the hill, and the High Quill is nothing but a tower of round windows, lit one by one. You hug a bundle to your chest, and the letter from your mother, the papermaker, which still smells of hide glue.',
      'Behind the tower, somewhere in the dark, water murmurs. Not like a stream: like someone leafing through a book, very gently, so as not to wake anyone.',
      'You hear it too? That’s the Source! She does that when it isn’t raining. Oriane says it’s the water running through the rock. I say she’s reading.',
      'Tibo, we do not leap on newcomers from a gutter. Forgive him. You must be {player}. We expected you before nightfall.',
      'The barge got lost in the mist. The ferryman said it was safer to wait for the lighthouse… well, he said there wasn’t a lighthouse any more.',
      'It’s been out since before I was born. Before Oriane was born, too, even though she’s very old.',
      'I am fourteen.',
      'Which makes her the eldest in this workshop, after me. Come in, {player}. Leave your shoes by the stove: we respect paper here, not mud.',
      'Mistress Ysaline Corvel is smaller than in the village tales. Her fingers are stained with indigo up to the second knuckle, and she reads your mother’s letter unhurriedly, twice.',
      'Your mother makes the finest paper in the Vale. She says you can tell a grain with your fingernail and a badly dried sheet by its smell. That is a good start. The rest can be learnt.',
      'Tomorrow, you will trace your first stroke. It will be bad. The one after will be a little less so. Here, we fail, then we understand: it is written above the door, and it is the only rule that suffers no exception… along with three others, which we shall talk about soon.',
      'The Interdicts! She loves talking about them. I prefer Sural, the glyph that makes hats fly. I’ll show you. Not with yours, it looks important.',
      'That night, beneath the sheets hung up to dry, you fall asleep listening to the Source turn its pages. You do not know it yet, but it is the last night it will murmur so loudly.',
    ],
  },
  's-fin-bienvenue': {
    title: 'A closed circle',
    lines: [
      'On your sheet, among the failed attempts, a circle finally holds. In the centre, a small Flame — Ignar — dances without burning the paper, then runs straight along the Ray you have traced, and lights the wick of the candle opposite.',
      'It took! First time! Well, eleventh time, but the first ten don’t count, it’s tradition.',
      'That is not tradition, you have just made it up. Your circle leans to the left, {player}. But it is closed. That is what matters, at the start.',
      'You counted my attempts?',
      'I count everything. The day someone here leaves a gap in a circle, I want to know which of their attempts taught them to be careless.',
      'Oriane means “well done”, in her own way. As for me, I shall ask you a question: why did the flame go as far as the candle, and nowhere else?',
      'Because the Ray told it where to go? Strah means “stroke”. It followed the stroke.',
      'Exactly. A seal never does what you want. It does what you wrote. The day you forget that, reread your circle before blaming the ink.',
      'The first time I did it, I wrote “light the fireplace” and I lit the cat. He’s fine. He just has fewer whiskers.',
      'Ysaline chalks your name on the apprentices’ board, beneath Tibo’s. The chalk squeaks. It seems like nothing; you already know you will remember it.',
    ],
  },
  's-fin-premieres-commandes': {
    title: 'Mother Galoche’s bread',
    lines: [
      'So you’re the new hand at the High Quill, are you? Your Breath dried my flour without sending half of it up to the ceiling. The last apprentice painted my loft white.',
      'It was a very nice white.',
      'You, off with you. Here, {player}. One loaf for the lamp, one for the Wave in the trough, and the third because you look like papier mâché. Doesn’t your mother feed you?',
      'She feeds me very well. It’s the ink. I spent three nights steeping the oak gall and botched the drop from the Source twice.',
      'Ah, the drop. Ysaline turned up at my door soaked as a sop, the year of the flood, and the first ink she made under my roof dyed my apron for good. Even mistresses fail, my little one.',
      'Mother Galoche, you tell that to every apprentice.',
      'Because it’s true for every one of them. Tell me, up at the workshop… the water of the Source, have you looked at it lately? My well has dropped. The washhouse too. And the Vélise is low for a month of rain.',
      'It has been dry, that is all.',
      'It’s rained all week, my girl. Well, then. Off to the Willow Edge and the Pond with you, now this little lot can hold a reed pen: Jessamine has orders for you, and you’ll be needing heron feathers.',
      'On the way back, Oriane walks faster than usual. She says nothing, but she watches the river, and the dark line the water has left on the stones, a foot above where it stands now.',
    ],
  },
  's-fin-la-source': {
    title: 'The grey seal',
    lines: [
      'The yard of the High Quill, at dawn. There is no murmur any more. Beneath the well-curb, the black water has dropped a whole hand’s breadth since yesterday, and all one can hear, very far off, is a drop falling.',
      'She isn’t reading any more. Mistress, the Source isn’t reading any more.',
      'I know, Tibo. {player}, come. Your Amplification last night did more than wake the Source: it brought out what someone had hidden. Look at the stone.',
      'On the well-curb, where generations of apprentices have sat, a perfect circle appears, in an ink the colour of wet ash. Its ring is made of glyphs you do not know. Some seem traced backwards. Others have been scraped off, then written over.',
      'That is a professional’s circle. Not one hesitation. Whoever traced it is better than I am.',
      'What does it do? It doesn’t burn, it doesn’t move…',
      'It drinks. It takes the living ink of the Source, drop by drop, and carries it off elsewhere. Without that water, no ink in the Vale will ever again trace a seal that takes.',
      'Then we rub it out! We take a rag, we scrub, and there we are!',
      'No. No one here can read this seal. To undo what you do not understand is to play with whatever it holds back. The Third Interdict applies to the eraser as much as to the reed pen. We shall learn to read it. Only then shall we see.',
      'And in the meantime? What if the Source runs dry first?',
      'In the meantime, we shall see whether this seal is alone. Strange things have been reported in the valley. A wheel stopped, a stone that sings. I took them for fireside tales.',
      'That morning, Ysaline takes from her pocket a notebook bound in black leather and begins to copy the grey seal, stroke by stroke. Her hands, for the first time, are not quite steady.',
    ],
  },

  // ═════════════════ Chapter 2 — The Seals of the Vale ═════════════════
  's-nuit-oriane': {
    title: 'On the roof, at night',
    lines: [
      'You cannot sleep. Without the murmur of the Source, the silence of the workshop is too big. Through the skylight, you glimpse a figure sitting on the slates, knees under chin.',
      'If you are coming up, do not step on the third slate. It is cracked. Tibo cracked it last winter trying to fly.',
      'You can’t sleep either.',
      'I am copying the grey seal in my head. Over and over. I know every stroke, and I understand nothing. Do you know what that does, to someone like me, understanding nothing?',
      'I think it does what it does to me, every day since I walked through the workshop door.',
      'Ha. Yes. I suppose it does. When I was eight, a neighbour copied a heat seal he had found in an old book. He wanted to warm his barn in winter. He could not read it. The barn burnt down with the animals inside.',
      'That is why I count everything. Why I check everything. Not to be the best. Well… not only.',
      'Whoever traced the grey seal can read it. They know exactly what they’re doing.',
      'That is precisely what frightens me. A botched seal can be mended. A perfect seal in the service of a bad idea… I do not know what one does with that.',
      'You stay there until the mist rises. As you are about to climb down, Oriane catches you by the sleeve.',
      'Your circle does not lean any more, by the way. Do not tell Tibo.',
    ],
  },
  's-fin-roue-arretee': {
    title: 'The wheel turns again',
    lines: [
      'With a groan of old wood, the great mill wheel starts again, a quarter turn at first, then a whole one. Water falls from the paddles in white sheaves. Mother Galoche, on the doorstep, has folded her arms so no one will see they are shaking.',
      'Three days. Three days without grinding. Six villages waiting for their flour. Who could have done that to my mill?',
      'Someone who knew it. The grey stroke was laid exactly on the old Current seal on the axle. Not an inch to either side. You do not find that spot by chance.',
      'And they didn’t steal anything! Not one sack. Not even the griddle cakes. I’d have taken the griddle cakes.',
      'The grey seal wasn’t destroying the old seal. It was traced on top of it. Like on the well-curb. As if someone had started erasing it to recover the ink.',
      'That is exactly it. You read it well, {player}. And your Thrust to restart the wheel was clean: not an ounce of force too much.',
      'Ysaline Corvel. I’ve known you fifty years. You’ve the face you had the winter of the flood. What aren’t you telling us?',
      'Nothing I know for certain, Galoche. And I accuse no one on the strength of a chalk mark.',
      'Hm. Then find your certainty quickly. In the meantime, these three eat at my table tonight. They got a wheel turning that three carpenters couldn’t shift.',
      'The griddle cakes! I knew there was justice in the world.',
    ],
  },
  's-fin-pierre-qui-chante': {
    title: 'What the stone was singing',
    lines: [
      'In Tharn Quarry, the low note finally dies away. The silence that follows is so deep you can hear the silver dust settling down the walls. In the light of your Glow, the veins of the rock shine like frozen rivers.',
      'It’s stopped. I liked the song, me. It was sad, but it was pretty.',
      'It wasn’t a song. It was a Rock seal traced to make the silver veins vibrate. And the vibration didn’t stay here.',
      'The Dyke. Every one of its blocks comes from this quarry. When the stone sang, the Dyke answered. If it had gone on one more season…',
      'The Dyke’s Rampart of Rock would have cracked block after block. And the Vélise would have taken back the valley she lost in the year 619.',
      'But why would anyone want to drown Brumeval? There’s nothing to steal in Brumeval. Apart from Mother Galoche’s griddle cakes.',
      'I do not believe anyone wants to drown Brumeval, Tibo. I believe someone is showing us that they could. One seal on the Source, one on the mill, one on the Dyke: someone is reciting the valley the way one recites a lesson.',
      'You recognised something, Mistress. In the way it was traced.',
      'Ysaline looks at you for a long time. Then she turns to the rock face, where the grey seal is fading, and lays a finger on the small mark traced beneath its circle: a feather, made in three strokes.',
      'I have seen that signature once. A very long time ago, in a place that no longer exists. Do not ask me more tonight, {player}. I promise to answer when I know.',
    ],
  },
  's-fin-ronces': {
    title: 'Those who erase',
    lines: [
      'The brambles draw back from the Willow Edge like an ebbing tide, leaving furrows of turned earth. At the heart of the thicket, an old willow bears, carved into its living flesh, a grey circle that the bark is already trying to close over.',
      'I told you those brambles weren’t from round here. Look what’s been done to this willow. Someone has anchored a Sap seal in a living tree. The old singers of the forest, at least, had the excuse of not knowing the rules.',
      'My Attenuation calmed the growth, but the seal is still there. It’s in the wood. If we take it out, the tree dies.',
      'Then we don’t take it out. We let it sleep, the way we’ve let the others sleep. That’s what they don’t understand, your Erasers: once you’ve written into the living, there’s no going back. Ever.',
      'The what? Era… Erased?',
      'Erasers. Jessamine is right to name them, and I was wrong not to. They are renegade scribes. They erase other people’s seals to recover the ink, a washed ink, grey, that no longer needs a Source. They anchor in the living. They laugh at the Interdicts.',
      'People said they had vanished after the Great Flood.',
      'People said so. I said so myself for fifty years, because it was simpler. Whoever signs with a grey feather never vanished. They were waiting.',
      'And what were they waiting for, Mistress Corvel? For the Order to be weak enough to be called to account?',
      'Perhaps. Or for someone to go back to the Archives. The grey seals trace a path, Jessamine: the Source, the mill, the Dyke, the Willow Edge. They all lead down towards Heron Pond. It is time I went to see Basile Fanal at the Old Lighthouse.',
      'Who’s Basile Fanal?',
      'Someone I have owed an apology for fifty years, Tibo. Pack your bags. We leave tomorrow.',
    ],
  },

  // ═════════════════ Chapter 3 — The Drowned Archives ═════════════════
  's-veillee-tibo': {
    title: 'Tibo’s questions',
    lines: [
      'On the eve of departure, Tibo has settled at the foot of your bed with three hats, a lantern and the air of someone with an important question. That is always a bad sign.',
      '{player}. Is it possible the Eraser is someone we know?',
      'Why do you say that?',
      'Because the Mistress recognised the signature. And when you recognise handwriting, it means you’ve read it loads of times. I recognise Oriane’s, because she corrects all my homework in red.',
      'Maybe. Ysaline worked at the Archives before the flood. She knew a lot of scribes.',
      'And what if it was one of her apprentices? What if one day I became an Eraser without meaning to? Do you go bad all at once, or little by little, the way you grow up?',
      'I don’t think you become an Eraser without meaning to, Tibo. You have to decide to trace something you know is forbidden. You always ask the question first.',
      'That’s true. It annoys everyone, actually.',
      'A sleepy voice comes through the wall.',
      'It annoys everyone, I can confirm. Bed, Tibo. And give Mother Galoche back her hat tomorrow.',
      'It’s a long-term loan! Goodnight, {player}. If you see the Eraser, ask them the question for me. I want to know why.',
    ],
  },
  's-fin-phare-eteint': {
    title: 'Basile’s lantern',
    lines: [
      'At the top of the Old Lighthouse, your Glow takes in the lantern for the first time in decades. The light sweeps the confluence, the mist, the distant roofs of Brumeval. On the river, a fisherman stands up in his boat and takes off his hat.',
      'I can see it. I can hardly see a thing any more, but I can see it. That’s a good seal, young one. Dur in its place, Lumen nicely centred. Who taught you to close a circle that round?',
      'Mistress Ysaline. She’s downstairs. She didn’t want to come up.',
      'Ha. Fifty years, and still not able to climb a staircase to say good morning. Ysaline! You can come up, I don’t bite any more, I haven’t enough teeth left!',
      'A long silence on the stairs. Then footsteps, slow. Ysaline appears in the doorway. She does not look at Basile. She looks at the light.',
      'You were right, Basile. About the flood. The diversion seal on the old channel had been erased. I knew it the very next day, and I said nothing, because I knew who had done it.',
      'I know you knew. That’s why I held it against you. Not for the water. For the silence.',
      'Who had done it, Mistress?',
      'Not yet, Oriane. I need proof, and the proof is down below, in the register hall. Basile, do the Threshold doors still hold?',
      'They hold. But someone tried them this spring. I felt the strokes under my fingers, on the upper door: grey ink. If you want to get down there before them, you’ll need a seal able to hold back an entire pond. Are your apprentices ready for that?',
      'No. But we weren’t ready for the wheel either, or the stone, or the brambles. We learn along the way, it’s tradition.',
      'I like that one. Keep him.',
    ],
  },
  's-fin-sous-les-eaux': {
    title: 'The register hall',
    lines: [
      'Your Rampart holds. Behind it, the pond presses with all its weight, and water streams down a wall you wrote yourself. Before you, the last Threshold door grows calm under Basile’s fingers and opens onto a room intact, dry, silent for fifty years.',
      'The register hall. Every scribe of the Order since the year 1. It still smells of wax. Ysaline, do you remember the smell?',
      'I have never managed to forget it.',
      'Mistress… someone has been here. There is grey ink on this writing desk, and pages have been cut out of the great register. The oldest ones.',
      'The founding register. Leaves are missing, but some are left. It speaks of “a pact made beneath the Summit”, of “a sleep that must not be disturbed”… and here, a whole line has been struck out. In black ink. Not grey.',
      'Black ink? Let me touch it. … That’s an Order stroke. A stroke by our own archivists, centuries old. We struck out our own history, Ysaline.',
      'And someone came looking for what we had hidden. Look at the copyists’ register, {player}. The year 799. The Archives page.',
      'A list of names, in a careful hand. The first is Ysaline Corvel’s, with the note “archivist, mistress of apprentices”. The second, that of her only apprentice, has been scraped away so deeply the parchment is pierced. Beside it, tiny, the signature of a feather in three strokes.',
      'Somebody erased themselves from the register? Are you allowed to do that?',
      'You’re not allowed, lad. But it’s the only seal you can erase without anyone’s consent: your own.',
      'Let us go back up. What the Erasers are looking for, they have almost found. And if they follow the thread of the register, they will not stop at the Pond. They will go back to where it all began.',
    ],
  },
  's-fin-plume-grise': {
    title: 'The Grey Quill',
    lines: [
      'The yard of the High Quill, in a fine rain. The grey seal on the well-curb glows with a sickly light. Before it, a figure in a rain cloak, face hidden under a hood, holds a dull steel pen. Your last seal has just held hers back. It amuses her.',
      'Pretty. A true seal, without a drop of ink too many. You’ve learnt well, {player}. She has taught you well. She was always a better teacher than archivist.',
      'Put down your pen. You had what you wanted at the Archives. Leave the Source of Brumeval alone.',
      'What I wanted, Ysaline? I wanted someone other than me to read that register. Your apprentice has read it. The pact beneath the Summit. The sleep. The line struck out by the Order. You never wanted to know what lay beneath.',
      'Tibo wanted me to ask you a question. Why? Why the mill, the Dyke, the brambles? There were people there.',
      'Because nobody listens to a murmur. The Sources are dying, all of them, and have been for fifty years, and the Order would rather count its drops than ask where they come from. I made a noise for them. Your Interdicts protect a lie, young one. The first scribe ever to anchor a seal in the living was the Order.',
      'And that gives you the right to erase ours? To carve into a living willow?',
      'No. It gives me a reason. That isn’t the same, and I know it better than you. Here: I’m giving you back a year. Perhaps two.',
      'With a single gesture, the Grey Quill traces a Revers over her own circle. The grey seal comes undone, stroke by stroke, and the black water rises in the well-curb with a sound of pages being turned, very fast, like a book catching its breath.',
      'She erased her own seal. The only one you can undo without anyone’s consent.',
      'Come up to the Summit when you’re ready. You above all, {player}. Go and see what sleeps beneath the first Source. Then you’ll choose which Interdicts deserve to be kept.',
      'A Breath lifts her cloak, and the grey figure vanishes into the rain, eastward, towards the mountains. No one gives chase. Ysaline stays motionless before the well-curb for a long time, her hand resting on the wet stone.',
      'Her name was… No. Not tonight. She was my first apprentice, {player}. The one I believed drowned in the flood. It is time I taught you everything I never wanted to teach. Tibo, go and fetch Galoche: tonight the Source is singing, and one does not leave a Source to sing alone.',
      'That night, the High Quill keeps watch until dawn. Far away, on the Windy Summit, something that has slept for eight centuries turns over in its sleep. End of Act I.',
    ],
  },

  // ═════════════════ Interdict ═════════════════
  's-premier-interdit': {
    title: 'The cold voice',
    lines: [
      'Your hand stops of its own accord above the paper. The seal you were drawing was meant to fix itself in a living being. Before you have understood why, another hand has come to rest on your wrist, dry and firm.',
      'Put down your reed pen, {player}. Gently. And look at me.',
      'I only wanted to see if it worked. I wouldn’t have cast it for real.',
      'That is what everyone said who did cast it for real. Recite the First Interdict to me.',
      'Never anchor a seal in a living being.',
      'Do you know why it is the first? A seal anchored in stone lasts as long as the stone. A seal anchored in a body grows with it, twists with it, and can no longer be erased without wounding it. In the year 212, the Order counted three hundred Marked. Some still live on in the tales of their great-grandchildren, and not as heroes.',
      'Mistress, {player} stopped of their own accord. I saw it. The stroke was not finished.',
      'I saw it too, Oriane. That is why I am speaking instead of shouting.',
      'Ysaline takes the sheet, folds it in four and slips it into the lamp flame. The paper blackens without a sound.',
      'You were right to stop, and wrong to begin. Remember both. Here, we fail, then we understand: but there are three things one does not fail at, because they cannot be mended. Tonight you know one more of them than you did this morning.',
    ],
  },

  // ═════════════════ Rank passages ═════════════════
  's-rang-1': {
    title: 'The copper pen',
    lines: [
      'There is no ceremony at the High Quill, only a habit: on the day someone changes rank, the whole workshop dines in the hall of writing desks, and it is the person who has just changed rank who lights the lamps.',
      'Without setting fire to the cat, this time!',
      'I’ve never set fire to a cat. That was you.',
      'Exactly. That’s why I remind everyone, so nobody does it again.',
      'Come here, {player}. Your mother has written to me. She asks whether you are eating, whether you are sleeping, and whether your circles are round. What shall I tell her?',
      'Yes, not enough, and nearly.',
      'I shall tell her: yes, not enough, and round. You have left the rank of Novice. You can close a circle and put a core in it. From tomorrow, you will learn to listen to what the glyphs say to one another.',
      'Welcome to the rank of Apprentice. Your writing desk has been moved next to mine. It is not an honour; it is so I can keep an eye on your gaps.',
      'You light the lamps one by one, without missing a single one. Through the round window, Brumeval lights up too, house after house, as though the village were answering you.',
    ],
  },
  's-rang-2': {
    title: 'Two circles, a single stroke',
    lines: [
      'Oriane is waiting for you in the yard at dawn, a silver compass resting on her palm. She is not quite smiling, which in her is a form of intense emotion.',
      'It was mine. The Mistress gave me a new one last year. I kept it “just in case”. I did not know in case of what. Now I do.',
      'Oriane… you’re giving me your compass?',
      'I am lending it to you. For ever. That is not the same. The Double circle is traced in a single gesture, the inner circle first, then the outer, without lifting the point. If you lift the point, I shall know.',
      'She’ll know. She always knows. Once I lifted the point in a different room and she shouted “NO” from the loft.',
      'Companion of the High Quill. It is the rank at which one stops being a pupil and begins to answer for the work of others. The commissions you sign from now on will bear the workshop’s name.',
      'And what if I get it wrong?',
      'Then the workshop will have got it wrong with you, and we shall mend it together. That is what a workshop is. Not a place where nobody fails. A place where nobody ever fails alone.',
      'You trace your first Double circle on the damp cobbles, in chalk. The point does not lift. Oriane nods, just once, and it is the finest compliment anyone has paid you since you arrived.',
    ],
  },
  's-rang-3': {
    title: 'Your name in the register',
    lines: [
      'Mistress Ysaline’s study, at the very top of the tower. You had never gone in without knocking; today, it is she who opens the door to you. On the table, the register of the High Quill lies open, fresh ink beside it.',
      'Write your name yourself. That is the custom: a scribe signs their entry in the register with their own hand, in their own ink. It is the first seal you trace that does nothing but say “I am here”.',
      'There are a lot of names before mine. Some of them are very old.',
      'Forty-two scribes in four centuries. You will notice that none has been erased. Not even those who disappointed us. A register does not judge: it remembers. That is all we ask of it.',
      'You sign. The ink takes, with that sheen you have learnt to recognise by eye, the sheen of living ink. On the stairs, you hear Tibo and Oriane arguing over who gets to put an ear to the door.',
      'Is that it? Are they a scribe now? Can I come in? Can I be a scribe too, then, by catching it?',
      'It is not catching, Tibo. It is learnt. Congratulations, {player}. Sincerely. And do not get used to me saying “sincerely”.',
      'A scribe may open a workshop, train apprentices, sign for the Order. But first, you must know what you will never trace. Sit down. We have glyphs to study that no one in this tower will ever trace outside this room.',
      'She takes a small iron key from her bodice. For the first time, you notice that her hand no longer trembles at all when she speaks of the Interdicts. It trembles before.',
    ],
  },

  // ═════════════════ Act 2 — Chapter 4: The Pass of Echoes ═════════════════
  's-acte-2': {
    title: 'The road to the Summit',
    lines: [
      'Three weeks after the night at the well-curb, the first frost whitens the yard. The Source murmurs again, but more softly, like someone reading while counting the pages left. On the big table, Ysaline has unfolded a map no one had ever seen: the Vale, and above it, in older strokes, the mountain.',
      'A year, perhaps two. That is what she gave back to us. I have no intention of waiting for her to come back for the rest. We leave for the Summit at dawn. {player}, Tibo: with me.',
      'The Summit! The real one? The one where the winds never drop? I’m taking Sural, three spare hats, and…',
      'Socks, Tibo. Not hats. Socks. … Mistress, and what about me?',
      'You stay. The High Quill needs a hand to watch over the Source, sign Galoche’s orders and stop the cat catching fire. It is your workshop, Oriane, until I return.',
      'My workshop. … You do realise I am going to tidy everything, and you will never find anything again?',
      'I am counting on it.',
      'What is up there, Mistress? Really?',
      'On the way, the Pass of Echoes, where a bell once rang. Higher up, the Copyists’ Monastery, which keeps the duplicates of all our registers — perhaps even of the one the Order struck out. And at the very top, what the Grey Quill wants you to see. On the road, I shall teach you two glyphs that are not taught down here: one makes stones speak, the other makes eyes lie.',
      'In the evening, Oriane is waiting for you in the yard with two wooden reed pens and her look of great occasions.',
      'Every time you come back down, we shall fight. Not for real: the old way, a seal duel. The first to disarm the other wins, and nobody gets hurt. Except their pride. Yours.',
      'I’m betting on {player}. Well, I’m betting a hat. Not mine.',
      'At dawn, three figures follow the Vélise upstream, to the north-east. On the hill, in the round window of the study, a lamp stays lit long after they can no longer be seen. Act II — The Windy Summit.',
    ],
  },
  's-fin-depart': {
    title: 'What answers',
    lines: [
      'The last hamlet of the Vale is behind you. At the edge of the mule track, a stone waymark bears an old seal the lichen has almost eaten away. You have just traced your first Echo on it — Resonn — and the waymark answers: a clear note, then another, higher up the mountain, then a third.',
      'It spoke! And the other one answered, up there! {player}, do it again. Do it again!',
      'The muleteers’ waymarks. They were traced three centuries ago, so the caravans could find one another in the snow: when one rings, the next answers. This one had not sung in fifty years.',
      'And the Veil? I didn’t really understand what it was for, apart from making Tibo believe he had two hats.',
      'I did have two hats. For a moment, I really had two hats. It was the best moment of my life.',
      'Velum touches nothing and breaks nothing. It deceives what is looking, and nothing else. Players used it long before the Order. It is the gentlest magic there is: it makes people step back without hurting them. Where we are going, you will need it.',
      'Why?',
      'Because at the Pass, it is no longer the bell that keeps watch. Listen.',
      'You strain your ears. High above, the note of the last waymark stops dead, like a mouth being gagged. Then nothing. Not even the wind.',
      'A Silence seal: the Echo turned over by a Revers. Someone holds the Pass, and does not want to be heard coming — nor for those who cross it to be heard.',
      'Then we’ll be very, very discreet. I know how to be discreet. … Why are you both looking at me?',
    ],
  },
  's-fin-guetteurs': {
    title: 'Seven times',
    lines: [
      'The Pass of Echoes is a cleft so narrow that the sky shows as a ribbon. Every footstep comes back seven times. Behind you, two Eraser lookouts — two local lads, barely older than Oriane — are still tearing down towards the valley, convinced an avalanche chased them.',
      'They screamed like goats. Was that your Veil, the avalanche? It looked real. I nearly ran off with them.',
      'There wasn’t a single snowflake. Just a drawing of snow, well closed. They weren’t hurt.',
      'That is the only victory I shall ever wish you, {player}: the one where the other goes home whole, and a little ashamed.',
      'In the rock face, the lookouts’ alarm seals are mute, smothered by your Silence. You recognise the grey of washed ink, but not the hand: heavy, pressed strokes, those of someone who learnt to write late.',
      'It isn’t the Grey Quill. These are apprentice seals. Well made, but an apprentice’s.',
      'The Erasers are recruiting. People of the Pass, whom the Order forgot. They are given an ink that needs no Source and a reason to be angry. Up here, both are easy to come by.',
      'Mistress… there’s a bell up there. A huge one. And someone sitting next to it.',
      'At the top of the pass, beneath a blackened wooden canopy, hangs a bronze bell as big as a boat. Its clapper is bound with ropes and covered in Silence seals. A man as broad as a door sits on the ledge of the bell tower, a bone whistle at his neck. He has been watching you come for a long while.',
      'You frightened my lads without laying a finger on them. I thank you for that. It’s more than the Order ever did for them.',
      'But nobody crosses the Pass while I hold it. If you want to get through, little scribe, you’ll have to take my pen from me. The old way.',
      'A seal duel. He knows the rules, {player}, and he will keep them: one disarms, one never wounds. Read every seal before you answer it.',
    ],
  },
  's-fin-le-col': {
    title: 'The bell of the Pass',
    lines: [
      'The Sentinel’s pen falls into the snow. His last seal has come undone against yours, without a flash, like a sentence left unfinished. He looks at his empty hands for a long time, then laughs, a throaty laugh that comes back seven times along the pass.',
      'Disarmed. By an apprentice of the High Quill. My father would turn in his grave, if he had one. Folk of the Pass don’t: it’s the mountain that keeps them.',
      'Why did you silence your own bell?',
      'My name is Aubin Clergue. I rang that bell for twenty years. Its Echo seal guided the caravans through the blizzard; you could hear it as far as the Monastery. After the Great Flood, the Order stopped bringing us living ink: it had to be saved for the Vale. The seal went out in the winter of 807.',
      'That winter, the salt caravan was lost three hundred paces from here. My sister was leading it. We found the mules in the spring. So when a woman in grey offered me an ink without a Source, I said yes. And I silenced the bell, so the Order would know what it feels like, not to be heard any more.',
      'I did not know, Aubin. That is a poor excuse. It is the only one I have.',
      'Can we ring it? Now? For your sister? {player} knows how. The waymark down below sang first time.',
      'Aubin hesitates, then cuts the ropes on the clapper himself. You erase your Silence, and on the bronze you trace a clean Echo, well closed. The bell of the Pass rings. Once, then seven times, then a hundred, all the way into the depths of the mountain.',
      'When the last echo dies, a lantern comes down the path from above. A thin old man, his sleeves blackened to the elbows, stops before you, short of breath, and looks at the bell the way one looks at someone one believed dead.',
      'Forty-six years since I last heard that note. I am Brother Anselme Verjus, Prior of the Copyists. Ysaline Corvel. You have grown old.',
      'So have you, Anselme. You know why we are climbing.',
      'I have known since a woman in grey passed beneath our walls ten days ago, without knocking. Come. The Monastery has kept every register of the Order. It is time someone read them through.',
      'She went up to the Summit, scribe. She told me she was going to “wake what sleeps”. I didn’t ask what. I should have.',
    ],
  },

  // ═════════════════ Chapter 5 — The Copyists’ Monastery ═════════════════
  's-scriptorium': {
    title: 'The scriptorium, at night',
    lines: [
      'The Copyists’ Monastery clings to the mountain like a swallow to a wall. Nine copyists still live there, in forty cells. At night, the scriptorium is lit by a single lamp, and all you can hear is the scratching of pens. And Tibo.',
      'Brother Anselme, is it true you know all the registers by heart? All of them? Even the goat one?',
      'There is no goat register, my boy. There is the register of tithes in kind, folio 212, in which eleven goats appear, one of them named Penance. I do not know why. I do not know everything.',
      'Penance! If I ever have a goat, she’ll be called Penance.',
      'Why keep duplicates of everything here, so far from the Vale?',
      'Because water rises and fire takes, and a mountain does not burn. When the Archives were drowned, our duplicates became the only ones. We have been copying everything for eight centuries. Even what we were asked to forget.',
      'You mean the founding register.',
      'Anselme’s pen stops. A drop falls on his page and spreads. He watches it dry without wiping it, something you have never seen anyone who holds a pen do.',
      'I mean that our duplicate is struck out too. In black ink. But a copyist never copies only what he sees, {player}. He also copies what the page remembers. Tomorrow, I shall teach you how.',
      'Pages remember? So they know I knocked the inkwell over on the desk at the back?',
      'They will know it until the end of time. Go to sleep, Tibo.',
      'Later, passing his cell, you hear Anselme talking to himself, very low. He repeats a woman’s name you do not know, the way one rereads a mistake that can no longer be corrected.',
    ],
  },
  's-fin-copistes': {
    title: 'Mnem and Hora',
    lines: [
      'On your writing desk, an open book drawn in a single stroke: Mnem, Memory. Beside it, a circle crossed by two hands: Hora, Time. Your first remembered seal relit one lamp, then a second, without a drop more ink. Your first deferred seal rang the refectory bell… somewhat late.',
      'Very somewhat late. We’d finished the soup. Brother Anselme said it was the first time in a hundred years anyone had turned up early for pudding.',
      'Which is a compliment, in a way. Memory lives in the past, {player}, and Time in the future. Never put them in the same circle: they would quarrel like two old brothers in chapter.',
      'Why did the copyists invent Mnem?',
      'Out of laziness, and out of humility. A brother who copies the same seal a thousand times will end up botching one. A seal that remembers itself does not get botched. And it keeps a trace of what it was, even when someone has struck it out.',
      'So that is how you mean to read the register. By asking the page to recall what was written there before the black ink.',
      'That is how. It is also why we were allowed to keep those pages, long ago: they knew the pages would never be entirely erased, and they thought no one up here would dare read them.',
      'And Hora? Where does it come from?',
      'Hora is the last glyph codified by the Order. The page recording its discovery is struck out, like the other. I have never read it. I have always told myself I had a good reason not to.',
      'What reason?',
      'I have forgotten it, my boy. Memory is very convenient: it forgets exactly what you ask it to forget.',
      'Outside, snow covers the courtyard. On the scriptorium wall, the flasks of ink in their rows each bear a date chalked on. Some are older than you.',
    ],
  },
  's-fin-registre': {
    title: 'What the page remembers',
    lines: [
      'The hall of duplicates is vaulted and icy. On the lectern lies the founding register, copied in the year 31: the oldest book in the Monastery. One line in it is barred in black. You lay a Memory seal on the page and recall what it has kept. Beneath the crossing-out, slowly, the old ink rises, like a fish towards the surface.',
      'Read it aloud, {player}. My eyes are not what they were, and I do not want to be the only one to have heard it.',
      '“We, seven, have anchored the first seal in the One who sleeps beneath the Summit, that his sleep may last and his sap flow towards the Vale. What we have done, let no one do again.” Then seven names.',
      'Anchored. In something that sleeps. Something alive.',
      'But that’s the First Interdict! Never anchor in a living being. They did it? The very first ones? Before it was forbidden?',
      'Two hundred and eleven years before. And the day after the Bleeding, when the First Interdict had to be written, this line was struck out. So that no one could say: “the founders did it, so why not me?”',
      'There’s something else. The duplicate of the Archives register, the year 799. Here, the page hasn’t been scraped.',
      'A list of names, in a careful hand. Ysaline Corvel, archivist, mistress of apprentices. And below, intact, in living ink: “Isaure Vellane, apprentice, eleven years old, of Sorbiers-sur-Morne. Quick stroke; reads fast; asks why.”',
      'Isaure. No one has said it aloud in fifty years. She was always asking why. Like you, Tibo.',
      '… I won’t become an Eraser. I already told {player}. You have to do it on purpose.',
      'She did do it on purpose, my boy. But not alone. In 802, an apprentice of fourteen came up here, by night, to see this register. I told her a page had been struck out at the Archives and would never be read. I said it the way one closes a door. She heard it the way one points out a path.',
      'Anselme…',
      'I know. Fifty-one years of bad conscience, Ysaline. I have made a fair copy of every one.',
    ],
  },
  's-fin-pages-raturees': {
    title: 'The hour taken from him',
    lines: [
      'The grey copyist drops his pen on the flagstones of the scriptorium. His seals were veiled, traced so that only the Veil would be seen; you read the drawing beneath. Under the hood, it is Brother Gilles, the youngest in the Monastery: twenty years old, grey ink up to the wrists and, in his satchel, the page of Hora, cut out clean.',
      'Gilles. You.',
      'The young copyist does not get up. “She told me you would never read it, Brother. She was right. I only wanted to take it to her.”',
      'I don’t want to take it. I want to read it. Together, aloud.',
      'The page from the year 702. The copyist Odon Bréchet went up to the Summit to take down the first seal. At its core, he found an unknown glyph, a clock with no hour, which he named Hora. In the margin, in a cramped hand: “The first seal does not make him sleep. It defers the waking. Every Source pays for the hour. The ink wears thin: the waking will come.”',
      'Time. The first seal is a deferred seal. They did not put the Sleeper to sleep: they pushed back his waking, hour by hour, for eight centuries.',
      'And the Sources are the hour taken from him. His sap, which flows as long as he does not wake. If they are running dry, it is because the seal is wearing thin. An ink has an age too.',
      'So he’s going to wake up? And then what does he do? Is he hungry? Is he nice? How big is he? Bigger than the mill?',
      'Or else he fades, Tibo. If the sap runs out first.',
      'Sitting against the wall, Brother Gilles speaks at last, without raising his eyes. “She wants to erase the first seal. To free him. She says we have no right to keep someone asleep for eight centuries to fill our inkwells.”',
      'She is not wrong. That is precisely what frightens me. To erase all at once a seal that holds back eight centuries of sap is to open a dyke over the whole valley. She has done it once already. She knows what the water carries away.',
      'The road to the Summit is open. I shall keep Gilles, and the page. Go. And {player}… read before tracing. Up there more than anywhere.',
    ],
  },

  // ═════════════════ Chapter 6 — The Windy Summit ═════════════════
  's-refuge': {
    title: 'The last refuge',
    lines: [
      'The last refuge before the Summit is a drystone hut half buried in snow. Tibo is asleep, rolled up in three blankets and a hat. Ysaline has not closed her eyes. She holds her cup in both hands, without drinking.',
      'You want to know, do you not? About the night of the flood.',
      'Only if you want to tell it.',
      'She was fifteen. The finest stroke I have ever corrected. She had come back down from the Monastery with one fixed idea: the struck-out page. I refused to open the register hall to her. I was an archivist; I believed that by keeping a door shut, I was protecting her.',
      'On the night of the 9th of Brumaire, she erased the diversion seal on the old channel. She wanted the keepers to rush to the Dyke and leave the hall unguarded. She had misread a single line of the old seal. The water did not go towards the Dyke. It went to the Archives.',
      'She drowned what she wanted to read.',
      'And she believed, I think, that she had drowned Basile. I saw her in the morning, on the bank, covered in mud. She looked at me. I said nothing. I let her go, and I let the Vale believe her dead. It was easier than admitting that my apprentice had done that.',
      'You protected her.',
      'I protected myself. With her silence and with mine. Basile was right: the worst is not the water. It is the silence.',
      'Outside, the wind drops all at once. In the calm that follows, you hear, beneath the snow, beneath the rock, something breathing: a long intake of breath that lasts as long as it takes to count to a hundred.',
      'Mmh… The mountain’s snoring…',
      'Tomorrow, when we find her, I do not want you to beat her, {player}. I want you to disarm her. And I want her standing to hear what I have to say to her.',
    ],
  },
  's-fin-ascension': {
    title: 'The mountain’s back',
    lines: [
      'The Windy Summit. Seen from here, it is not a peak: it is a back. A long ridge of blue ice, too regular, which rises ever so slightly and falls again, every hour. The wind does not come down from the sky. It rises from beneath, lukewarm, smelling of iron.',
      'We made it up. We really made it up! I said I’d come to the Summit! Sural, did you see? … He’s frozen. Sural’s frozen. Never mind, he’s a glyph.',
      'The slate ruins over there are the council hall. No one has sat there for centuries. And in the middle of the cirque… the first Source.',
      'Beneath ice that never melts, the water is not black as it is in Brumeval: it is golden, thick, and it beats. All around, carved into the rock a hundred paces wide, a circle so large it can only be seen whole from the ridge.',
      'It’s a seal. A single seal, as big as a village, made of seven crossed circles. I recognise Hald, the Anchor, at every branch… and at the core, Hora.',
      'The first seal. Eight hundred and fifty-three years old. Look at the ink, {player}.',
      'It’s crazing, like silver ink tarnishing. Whole strokes have already gone.',
      'And there, grey strokes. Brand new. Someone has started erasing it.',
      'Tibo cups his hands round his mouth before anyone can stop him.',
      'Hello! Is anybody there?',
      '… anybody … is there … anybody …',
      '{player}. The mountain answered me. It didn’t repeat. It answered.',
      'It is not the mountain, Tibo. Step back, gently. And ask it nothing more until we know how to read what it answers.',
    ],
  },
  's-fin-le-dormeur': {
    title: 'The one who sleeps',
    lines: [
      'Your Echo seal goes down into the ice, then into the rock, then deeper than the rock. When it comes back up, it is no longer your seal. It is a voice, immense and slow, made of your own words put back in another order.',
      'Who are you?',
      '… who … you are … what you have drunk …',
      'The ink. All the living ink of the Vale. Every seal I have traced in sixty years. He is saying it was him.',
      'Are you in pain?',
      '… pain … the seal holds … seven hands … holding … for a long time …',
      'Seven hands. The seven founders. They’re still holding him. Like you hold someone who wants to get up.',
      'Do you want to wake up?',
      '… wake … or end … the seal wears thin … someone … must choose …',
      'The ice trembles. Beneath your feet, the first Source beats faster, and you feel, very far below, all the Sources of the Vale beating with it: Brumeval, the Willow Edge, the lighthouse. Like a pulse in a wrist being squeezed.',
      'The seven found a being asleep, or wounded, or dying, and they anchored a seal in him so that his sleep would last and his sap would flow. That is where the Order was born. Of the one fault it punishes with banishment.',
      'And afterwards, they wrote the First Interdict so that no one would do it again.',
      'So that no one would do it again, and so that no one would know. Both at once. It is always both at once.',
      'You’ve heard him now. Eight centuries he’s been sleeping because we are thirsty. Tell me again that your Interdicts are just, Ysaline. Here. In front of him.',
    ],
  },
  's-fin-plume-grise-cime': {
    title: 'Disarmed',
    lines: [
      'The steel pen spins in the air, once, twice, and plants itself in the snow at the edge of the first seal. The Grey Quill’s last Revers — the one meant to erase the founders’ circle — has come undone against your counter-seal, stroke by stroke, without touching either the ice or her.',
      'Disarmed. Not beaten: disarmed. She taught you the old way. You read fast, {player}. Faster than I did at your age.',
      'You were going to erase the seal. Eight centuries of sap all at once. Brumeval is down there. The whole Vale is down there.',
      'I know. I’ve already seen what water does when you open the wrong door. I thought that this time I was opening the right one. He is suffering. You heard him, same as I did.',
      'She pushes back her hood. A woman of sixty-five, grey hair cut short, a frost burn on her cheekbone. She looks at Ysaline the way one looks at a door one closed oneself, a very long time ago.',
      'Isaure.',
      'You remember my name. You never said it to anyone.',
      'I let you go on the riverbank, and I let the Vale believe you dead. Your seal drowned the Archives; my silence drowned the rest. I do not ask you to forgive me. I ask you not to do it again.',
      'Can I ask my question now? If the Order made the mistake first… does that mean the Interdict is wrong?',
      'That is the only question that matters, little one. And I haven’t managed to answer it in fifty years.',
      'I don’t think so. The rule is just, even if those who wrote it had broken it — perhaps precisely because they knew what it cost. But a just rule doesn’t give anyone the right to lie about where it comes from.',
      '… where it comes from … choose … not alone … not alone …',
      'He asks neither to be chained, nor to be freed all at once. He asks to be asked. No seal of the Order has ever been written for that.',
      'Isaure pulls her pen from the snow, looks at it, and holds it out to you by the handle. Beneath your feet, the first Source beats more slowly. There remains a year, perhaps two, before the first seal gives way. Something else will have to be written: neither anchoring nor erasing. A pact. End of Act II. To be continued: The New Pact.',
    ],
  },

  // ═════════════════ Rank passage (act 2) ═════════════════
  's-rang-4': {
    title: 'The Starred circle',
    lines: [
      'That evening, far from the High Quill, Ysaline asks you to trace a circle in the snow. Then a second, offset. Then a third. At the seventh, the circles cross in a star, and the snow at the centre begins to glow without a single drop of ink having fallen on it.',
      'The Starred circle. Seven circles, a single core. It is the circle of Masters of Ink. They say it has seven branches because the Order had seven founders. They say a great many things.',
      'Seven! Like the echoes in the Pass! Everything comes in sevens round here. I had seven hats, too. Before the Pass.',
      'Master of Ink? Me? Not so long ago, I couldn’t close a circle.',
      'Not so long ago, you could tell a badly dried sheet by its smell. The rest has been learnt. A Master of Ink may trace seals that no register yet contains. It is a dangerous right. It is given only to those who have proved they know how to stop.',
      'And what if one day a seal has to be written that no one has ever written?',
      'Then you will read it first in your head, a hundred times. Then you will show it to someone who has the right to tell you no. That is the whole difference between a Master of Ink and an Eraser, {player}: the one accepts being told no.',
      'From her satchel she takes a letter folded in four, closed with a seal of wax perfectly centred. There is only one person in the world who would centre a wax seal with a compass.',
      '“{player}. The Mistress writes that you are to become a Master of Ink. I am not jealous. I am slightly jealous. Your writing desk is tidied. The cat has not caught fire. The Source drops a little every week; I measure it every morning. Do not lift the point. — O.”',
      'She wrote “slightly jealous”! For Oriane, that’s practically a declaration of eternal friendship.',
      'You trace the Starred circle in the snow once more, for yourself alone. At the centre, the light holds for a long time. Higher up, in the mountain, something seems to be watching it.',
    ],
  },

  // ═════════════════ Act 3 — Chapter 7: The Divided Vale ═════════════════
  's-acte-3': {
    title: 'The descent',
    lines: [
      'You do not come down a mountain the way you go up it. Going up, you watch your feet. Coming down, you see the whole valley, and everything you are going to have to tell it. On the first day, no one speaks. Isaure’s steel pen weighs at your belt like a pebble in a pocket.',
      'She’s been walking behind us since this morning. She isn’t tied up. She isn’t with us either. What do you call someone who’s neither a prisoner nor a friend?',
      'Someone who chose to come back down, Tibo. That’s already a lot.',
      'Mostly someone who’s cold. I shan’t run away, little one. I have no pen any more, and nowhere left to go that isn’t down there.',
      'At the Pass of Echoes, the bell rings as you pass, once, then seven times. Aubin Clergue has put the clapper back and now sleeps beneath the canopy, with his former lookouts. He greets Ysaline with a nod, and looks for a long time at the woman in grey.',
      'The Pass stays open, scribe. For you, for the caravans, for whoever wants to come up. Even for her. Tell them down there that the bell is ringing: it’ll give them some news that isn’t frightening.',
      'At the Monastery, Brother Anselme is waiting for you at the gate, a bundle of papers under his arm. Nine copyists, Brother Gilles among them, are copying the page of Hora day and night: one for every workshop in the Vale.',
      'Forty-two copies as of tonight. They will go down with the muleteers. What the Order struck out, the copyists copy. It is the only penance I know how to do properly.',
      'A year, perhaps two, Anselme. And the Vale knows nothing.',
      'The Vale already knows more than you think. Muleteers speak of villages along the Morne where the old seals are scraped off the roofs to make grey ink. They call them the Grey Hamlets. Isaure, you know what I am talking about.',
      'I do. I taught them. Ten years ago, it seemed like a good idea.',
      'On the evening of the fourth day, at the last bend of the mule track, the Vale opens beneath you in the mist. Brumeval is there, with its hill and its tower. But further south, along the Morne, smoke is rising, thin and grey, of a colour you have learnt to recognise. Act III — The New Pact.',
    ],
  },
  's-plume-d-isaure': {
    title: 'Isaure’s pen',
    lines: [
      'The yard of the High Quill. The Source murmurs, more quietly than in autumn. Oriane is waiting for you on the steps, compass in her pocket, arms folded. She hugs Tibo, shakes your hand, bows to Ysaline. Then she looks at Isaure, and does not move.',
      'It is her. The one from the willow. The one from the Dyke. The one who nearly drowned Brumeval to make a noise.',
      'It’s me. You trace very straight, you know. I saw the repairs on the well-curb as I passed through this summer. I wondered who had a hand like that.',
      'Do not pay me compliments. I do not know what to do with them, coming from you.',
      'Mother Galoche arrives along the mill path, flour up to her elbows. She stops in front of Isaure, studies her face, and her voice grows very soft, which never happens to her.',
      'The little Vellane girl. The one who ate my griddle cakes while she read. We threw flowers in the Vélise for you, in 803. I cried for three days. You owe me three days, my girl.',
      'I owe you far more than that, Mother Galoche. I’ve nothing to pay with.',
      'She will sleep in the barn tonight. No one will lock the door. No one will guard her either.',
      'Later, when the tower is asleep, you take the steel pen from your belt. It is dull, scratched, the nib worn down on one side only, like that of a hand that always presses a little too hard. Ysaline is on the threshold of your study, a lamp in her hand.',
      'She held it out to you, not to me. I shall not tell you what to do with it. A pen given back is a trust. A pen kept is a caution. Both are a scribe’s gestures.',
      'And you, Mistress, what would you have done?',
      'I? Fifty years ago, I let her walk away along a riverbank without a word. I am not the best placed to give advice on the matter.',
    ],
    choice: {
      prompt: 'Isaure’s steel pen lies on your writing desk. What do you decide?',
      options: {
        rendre: {
          text: 'Go to the barn and give her back her pen, by the handle.',
          reply: [
            'Isaure is not asleep. Sitting on a bale of straw, she looks at the pen you hold out to her, by the handle, as she once held it out to you. She takes a long time to take it.',
            'No one has given me anything back in fifty years. They took a name from me, a mistress, a valley. I’d asked for it. Thank you, {player}. I shan’t trace anything with it that I haven’t been asked to.',
            'I saw you cross the yard. I am saying nothing. I am counting, that is all. If she traces a single crooked stroke, I shall know.',
          ],
        },
        garder: {
          text: 'Put it away in the drawer of your writing desk. Not yet.',
          reply: [
            'In the morning, you tell Isaure yourself, in the barn. You were expecting anger. She simply nods, brushing the straw from her cloak.',
            'You’re right. I wouldn’t give it back to myself. Keep it. A pen can be made; trust has to be earned. I can still cut a reed pen.',
            'Keeping is not punishing, {player}. Let her know it by something other than words. She always read gestures better than sentences.',
          ],
        },
      },
    },
  },
  's-fin-hameaux-gris': {
    title: 'The roofs they eat',
    lines: [
      'Sorbiers-sur-Morne, the largest of the Grey Hamlets. The roofs have no seals left: they were scraped off for washed ink, and the rain comes straight through. The fields have no frost seal left: those were scraped off too. In the market hall, grey flasks stand in rows like savings.',
      'The hamlet’s Eraser has dropped her pen in the middle of the square. She is a washerwoman, Mahaut Brisset, with chapped hands and grey ink up to the wrists. Your last seal undid hers without so much as splashing her apron. “You’ll take the ink back from us,” she says. “The way the Order took back the Source.”',
      'I don’t want to take anything back from you. But you’re erasing your own roofs to write. Every grey flask is a seal that no longer protects anyone.',
      'Mahaut does not answer straight away. “When our Source went quiet, the Order told us to wait. We waited two winters. Then a woman in grey taught us to stop waiting.”',
      'That was me, Mahaut. I was born three houses down. I taught you to eat your roofs so you’d never have to ask the Order for anything. It works, grey ink. It doesn’t need a Source. It only needs there to be something left to erase.',
      'And when there’s nothing left to erase?',
      'Then there’ll be nothing left, little one. That’s the whole question I didn’t want to ask myself.',
      'There is worse than grey ink, Mahaut: the silence that gave birth to it. The Order kept the living ink for the Vale and left you the promises. I have come to tell you why the Sources are falling silent. All of them. Not only yours.',
      'Ysaline tells it all. The struck-out register, the seven founders, the Sleeper beneath the Summit, the hour taken from him. In the square, other people come out of the houses, buckets in hand, and stay there listening, under the rain that comes through the roofs.',
      'When she falls silent, Mahaut picks up her pen, looks at it, and lays it on the rim of the well, handle turned towards you, the way one returns a tool one has misused. “If it’s true,” she says, “the Willow Edge must know. And Jessamine Drouet will say it better than a mistress of the Order. No offence meant.”',
      'None taken. She is right twice over.',
    ],
  },
  's-voix-de-jessamine': {
    title: 'The voice of the Willow Edge',
    lines: [
      'The willow cabin, at the Willow Edge. A hundred bunches hang drying upside down, and Jessamine Drouet listens to you without interrupting, which is more unsettling than anger. When you have finished, she lays her root knife on the table.',
      'Eight centuries. Eight centuries of drawing from someone asleep, and your masters call it “a Source”. The old singers of the forest, at least, asked the tree before they carved.',
      'I know what you think of the Order, Jessamine. You have often been right.',
      'It isn’t what I think of the Order that matters, Mistress Corvel. It’s what the miller of Brumeval will think when she learns where the ink in her lamps comes from. She has the right to know. The whole Vale has the right to know.',
      'That’s what I said too, and I made the stone sing under the Dyke so it would be heard. Your way is better. But truth, let loose all at once, does the same thing as a flood.',
      'Nobody’s asking your opinion on how to say things.',
      'I’d have wanted to be told. Even if it’s frightening. Especially if it’s frightening. Otherwise you’re frightened anyway, but you don’t know of what.',
      'Anselme writes that the Grand Archivist is going to reopen the Council, on the Summit. The masters of the seven Sources will go up. If the Vale learns everything before them, they will arrive up there with the villages’ fear behind them. If it learns afterwards, it will also learn that it was decided without it.',
      'You scribes always find two good reasons not to choose. {player}, you’re the one who read the register aloud. Me, I’m a voice; I can carry this on every barge and to every market between now and the new moon. Or I keep it, and carry it to the Council, before their black robes. Tell me.',
    ],
    choice: {
      prompt: 'Jessamine is waiting for your answer. What should she do with the truth?',
      options: {
        repandre: {
          text: 'Spread it through the whole Vale: everyone has the right to know where the ink comes from.',
          reply: [
            'Good. Galoche tonight, the boatmen tomorrow, the Thursday market. Truth is like a willow seed: you don’t choose where it falls, but you choose to sow it.',
            'In ten days, the whole Vale knows. At the mill, in the market hall, on the barges, people speak in low voices of the One who sleeps. Some villages pray. Two more hamlets turn to grey ink. And in Brumeval, for the first time, people climb up to the High Quill not to order a lamp, but to ask a question.',
          ],
        },
        reserver: {
          text: 'Keep it for the Council: let the masters hear it first, from her own lips.',
          reply: [
            'The Council, then. I’ll go up with you, and I’ll say it myself, to their faces. But I’m warning you, {player}: if your masters decide in silence, I’ll come back down, and I’ll tell everyone.',
            'The Vale knows nothing, or almost: a muleteers’ rumour, a washerwoman from Sorbiers who talks too much. The lamps burn as before. And in the willow cabin, Jessamine writes by night, in a herbalist’s hand, everything she will say up there.',
          ],
        },
      },
    },
  },
  's-fin-voix-de-jessamine': {
    title: 'The summons',
    lines: [
      'The summoning seal arrives at the High Quill one morning of melting snow: an Echo folded in black paper, which unfolds by itself on the table and speaks in the dry voice of a man unused to being answered.',
      '“The Grand Archivist of the Order of Scribes, Mathurin Lescure, summons the masters and mistresses of the seven Sources to the Council of the Summit, for the first time since the year 212. Order of business: the first seal. There will be no other.”',
      'Mathurin. He was twenty, the night of the flood. He held the door of the registers while the water rose. I pulled him out by the collar when it reached his chin. He never thanked me. I don’t think he ever quite got out of that water.',
      'Basile, did you walk here from the lighthouse?',
      'On foot, by boat, and on a boatman’s back. If the fate of the Vale is going to be decided on the Summit, I want to be there. I waited fifty years to be believed. I’m not going to miss the day it counts.',
      'I am coming up too. Galoche will mind the well-curb; she says she has watched enough ink being made to know when it is being spoilt. And Tibo will not go up without me: he lost his socks at the Pass last time.',
      'I lent them to the mountain. That’s not the same.',
      'The seven Sources, you say? Then there’ll be seven masters, a Grand Archivist, a herbalist who can’t hold her tongue, and the whole Vale waiting down below. You’ll have to find me a chair.',
      'They’ll want to judge me up there. Mathurin especially. I’m going up all the same.',
      'Why?',
      'Because I know Mathurin. He didn’t summon the Council to ask what to do. He summoned it so that we’d help him do what he’s already decided. And I know what a man who is afraid of water decides.',
    ],
  },

  // ═════════════════ Chapter 8 — The Council ═════════════════
  's-concile': {
    title: 'The Council of the Summit',
    lines: [
      'The slate ruins of the Summit have found a roof again: tarpaulins of oilcloth, stretched between the walls by the people of the Pass. Seven stone seats in a half-circle, seven workshop masters in black robes, lamps of living ink nobody has dared put out. Beneath the flagstones, every hour, the mountain breathes.',
      'I shall be brief, since we have little time and the mountain has made that known to us. The first seal is giving way. In a year, perhaps two, eight centuries of sap will come down into the Vale. I have seen the water come in once. I will not see it again.',
      'There is a solution our founders found before us: a second anchoring. A Starred circle, Hald at every branch, traced over the first. It would give us a century. A hundred years to look for something better, a hundred years of lit lamps, a hundred years without a flood.',
      'A hundred more years of drawing from someone asleep, without asking him. You call that a solution, Grand Archivist? Where I come from, we call it a habit.',
      'Where you come from, madam, no one has ever held a door while the water rose. I like what I propose no better than you do. I propose what works.',
      'What works, Mathurin, is exactly what the Order struck out in 212. You want to repeat the fault so you won’t have to confess it.',
      'Isaure Vellane. You drowned my Archives, and you come here to talk to me of faults. I have not forgotten your face. I was twenty, and you were fifteen, and the water made no distinction.',
      'A silence falls on the Council, so thick you can hear the tarpaulins snap. The seven masters look at their hands. Ysaline says nothing. Nor does Anselme. Every gaze, little by little, slides towards you: the youngest hand of ink in the hall, the one that read the register aloud.',
      'The Council recognises the voice of any Master of Ink. It is written in the rule of the year 1, which no one struck out, that one. {player} may speak. Or keep silent. Both will be recorded.',
    ],
    choice: {
      prompt: 'The Council is waiting. What do you do?',
      options: {
        parler: {
          text: 'Stand up and speak against the second anchoring.',
          reply: [
            'A seal does what was written, not what was wanted. The founders wrote “that his sleep may last”. It lasted. If we trace the same thing, we will get the same thing: a century, then another hall full of masters who are afraid. I don’t want to bequeath my fear to apprentices who aren’t born yet.',
            'Fine words. You did not see the water come in, {player}.',
            'I did, Mathurin. And I agree with the apprentice. You don’t stop up a breach with the same stone that made it.',
          ],
        },
        'se-taire': {
          text: 'Stay seated, and let the masters speak.',
          reply: [
            'You stay seated. After a long moment, it is Ysaline who rises, slowly, leaning on the stone.',
            'I kept silent for fifty years, Mathurin, and the Vale paid for my silence. I will not let the Order keep silent for another century. I vote against. And if my apprentice is silent today, it is because they are listening. That too is a scribe’s gesture.',
            'Listen before tracing. The oldest rule of all. The Council will note that the youngest hand in the hall respected it.',
          ],
        },
      },
    },
  },
  's-fin-concile': {
    title: 'Three against three',
    lines: [
      'Three days of sitting. Three days of open registers, of duplicates brought from the Monastery, of seals traced in chalk on the slate to be debated, erased, traced again. On the evening of the third, the Council votes. The seven masters raise their hands, one by one.',
      'For the second anchoring: three. Against: three. The master of the Source of Tharn abstains; he says he cannot read what he is being asked to sign. I note that this is the most honest answer of the Council.',
      'Then the Council decides nothing, and the mountain will decide for us. Very well. I am Grand Archivist of the Order. I do not need a vote to hold a door.',
      'Mathurin. You are not going to trace that alone.',
      'Not alone. With those who will follow me. At dawn, at the edge of the cirque. You cannot stop me, Ysaline, and you know it: no Interdict forbids the Order from copying its own seal.',
      'The First does. Your seal is in the living. You know that as well as I do.',
      'Lescure does not answer. He rolls up his register, tucks it under his arm and goes out into the snow, followed by three masters who look at no one. The tarpaulins snap behind them.',
      'We can’t let him do it. But we can’t hurt him either. So what do we do?',
      'The old way, Tibo. We take his pen. We take nothing else.',
      'He is seventy, he has been tracing for fifty-five years, and he keeps every procedure of the Order in his head. His seals will be slow, heavy, and perfectly closed. Read everything, {player}. Especially what arrives late.',
    ],
  },
  's-fin-grand-archiviste': {
    title: 'The man who held the door',
    lines: [
      'Dawn, at the edge of the frozen cirque. The Grand Archivist’s pen slides across the ice and comes to rest against the first seal. His Hald never closed: your last counter-seal undid them, branch after branch, without touching either the rock or him. The three masters who followed him lowered their reed pens long before.',
      'Disarmed. By a hand of the High Quill. Ysaline, you have always had the best apprentices and the worst ideas.',
      'Sit down, Mathurin. You’re shaking.',
      'I have been shaking since the 9th of Brumaire 803, Basile. Every autumn, when the Vélise rises, I go down to see the Dyke at night. I count the blocks. I did not want a century for the Order. I wanted a century without hearing the water.',
      'No one here wants the flood. We just don’t want to prevent it by doing again what made it ready.',
      'Then the first seal will have to be undone. Not all at once, as she wanted to do it. Stroke by stroke. There is a procedure, at the Archives, that no one has ever used: the lifting of a seal by several hands. A seal traced by seven hands can only be undone by seven hands, each taking up one branch.',
      'The ritual of the seven hands. It appears in the register of procedures, folio 9. I thought it a legend.',
      'Nothing is legendary at the Archives, Brother. Everything is merely badly filed. Seven scribes, each to their branch, and an eighth hand to trace the core. The one who wrote the new seal.',
      'He looks at you over his horn-rimmed spectacles for a long time. Then he detaches from his ring of keys a key of verdigrised brass, the smallest, and holds it out to you.',
      'It is the key to a room that has been under water for fifty years. It opens nothing any more. Keep it all the same. The day you write what you are going to write, I want an object from the Archives to be there to see it.',
    ],
  },
  's-fin-sept-mains': {
    title: 'The one you leave',
    lines: [
      'Seven names, written in your hand on a sheet of your mother’s paper, pinned to the wall of the refuge. Eight people have read it. Seven are on it. The one who is not took a long time to raise their eyes, and nobody dared speak before they did.',
      'The one you leave behind counts as much as those you take, {player}. The Council will not write it down. I am telling you.',
      'I didn’t want to leave anyone out.',
      'I know. That is why it was yours to choose, and not mine. I would have chosen by my debts. You chose by the seal.',
      'That makes seven. Like the founders. Like the echoes in the Pass. Like my hats, before. Everything comes in sevens.',
      'Seven hands held on, seven hands will let go. Each hand takes up a branch; none traces the core. The core is the eighth. Yours.',
      'Under the cirque, there’s a fissure. I felt the warm air coming up through the flagstones, with my fingertips. The first seal is carved on top, but the Source, the real one, is underneath. That’s where you’ll have to write. Not on him: beside him.',
      'I went down there two years ago, to prepare my Revers. I didn’t dare go to the bottom. You can hear him thinking, down there.',
      'That night, at the refuge, nobody sleeps much. On the pinned sheet, seven names, and an empty margin nobody dares look at. Outside, the mountain breathes in, for a long time, and for the first time, it seems to be holding its breath.',
    ],
  },

  // ═════════════════ Chapter 9 — The New Pact ═════════════════
  's-plume-haute': {
    title: 'The iron key',
    lines: [
      'In the morning, Ysaline takes you up onto the ridge with Oriane. It is a clean cold, without wind. Far below, so far it can barely be made out, the hill of Brumeval rises from the mist, and the weathervane of the High Quill catches a little sunlight.',
      'Whatever happens down there, beneath the ice, the High Quill will need a mistress in the spring. The Sources will never again be what they were. Someone will be needed to teach apprentices to trace with what is left.',
      'You speak as though you were not coming back down.',
      'I shall come back down, Oriane. But I am seventy-seven, and I have carried that tower for thirty years with a secret in my pocket. I do not know whether I want to carry it without.',
      'She takes the small iron key from her bodice, the key to the study at the very top of the tower, the key to the glyphs that are not taught down below. She holds it out to no one. She lays it on a stone, between the three of you.',
      'I am fourteen. I kept the workshop for one winter. The cat did not catch fire. That is no reason to make me a mistress.',
      'You kept the Source alone, measured the water every morning, signed Galoche’s orders and wrote a letter in which you confessed to being “slightly jealous”. I know masters of sixty who have never managed the last.',
      'Why is it me you’re showing the key to, Mistress?',
      'Because in a few days, you will trace the seal on which the valley depends. I want the person who writes it to tell me who must learn to reread it after us. And because Oriane would not listen to me. She will listen to you. She will not tell you so, but she will listen to you.',
    ],
    choice: {
      prompt: 'The iron key lies on the stone. What do you say?',
      options: {
        oriane: {
          text: '“The High Quill belongs to Oriane. She has already kept it.”',
          reply: [
            'You… Well. Very well. But I am changing the order of the jars. And the register will be kept with a compass. And Tibo will give back the hats. All of them.',
            'Take the key, Oriane. In the spring, you will hang it yourself above the door, beside the rule. And you will fail, then you will understand, like everyone else.',
            'Oriane takes the key. She grips it so hard that the iron leaves a mark in her palm. She does not cry. She is counting, very fast, something no one else can see.',
          ],
        },
        ysaline: {
          text: '“Stay, Mistress. Without the secret — that is just the point. We need someone who can finally say everything.”',
          reply: [
            'Stay. Without the secret. I had not thought of that. Thirty years keeping silent in that tower, and you suggest I speak there.',
            'That suits me. Truly. I still have everything to learn, and I would rather learn it from someone who hides nothing any more. But the key stays on the stone until I am ready. It is I who will take it back.',
            'Ysaline picks up the iron key, but does not put it back in her bodice. She threads it on a cord around her neck, in plain sight. Like something that no longer needs hiding.',
          ],
        },
      },
    },
  },
  's-fin-q9-la-source': {
    title: 'The Source beneath the Summit',
    lines: [
      'Beneath the cirque, the fissure slopes gently down, lukewarm, damp, the colour of honey. The walls are not of stone: they are smooth and warm under your hand, and they beat. At the very bottom, a golden water fills an immense basin, and the light rising from it casts no shadow.',
      'We’re inside. {player}, we’re inside him. Or up against him. It’s like putting your ear to the back of someone asleep.',
      'Above your heads, carved backwards into the vault, you see the first seal from below: the seven branches, the seven Hald driven into the flesh of the mountain like nails into a beam, and at the core, Hora, beating in time with the Source. Isaure’s grey strokes leave fresh scars across it.',
      'Seen from here, it isn’t a seal of sleep. It’s a hand laid over a mouth.',
      'That’s what I saw, two years ago. And that’s why I wanted to tear it all away at once. You don’t think, when you see a hand over a mouth.',
      'And yet that is precisely where one must think. If you tear the hand away, he cries out, and the whole Vale hears it. If you leave it, he suffocates. It must be lifted finger by finger, asking him whether he wants us to go on.',
      '… ask … go on … no one … has asked …',
      'No register contains that seal. The founders wrote an order. We shall have to write a question. Resonn to ask him, Lim so that he may refuse, Sui so that he may answer, Pesh so that the balance holds, Hora so that the waking takes the time of a waking.',
      'And neither Hald nor Revers.',
      'Neither Hald nor Revers. It will be your hardest lesson, {player}, and the only one I have never given: the one to which I do not know the answer. We shall learn it together, Isaure, Anselme and I. Then you will show it to someone who has the right to tell you no.',
      'In the basin, the golden water quivers, like someone who has heard their name in a conversation and is pretending to be still asleep.',
    ],
  },
  's-le-sceau-final': {
    title: 'The final seal',
    lines: [
      'At the edge of the golden basin, seven hands rest on seven branches of the first seal. No one speaks. The lamps have been put out; only the Source gives light, from below, on faces you know by heart. Your reed pen is loaded. Your hand does not tremble. It trembled before.',
      'You trace. The Starred circle first, seven circles in a single gesture, without lifting the point. Then the core. Then the ring, glyph after glyph, exactly as you have read it a hundred times in your head, exactly as you decided to write it.',
      'At each branch, a hand takes up a stroke of the first seal. The eight-century-old ink lifts beneath their fingers like a scab from a wound, and the whole mountain holds its breath with you.',
      'Do not look at the others, {player}. Look at your circle. It will not do what you wanted. It will do what you wrote.',
      'I know, Mistress. I wrote it.',
      'You close the ring. The ink takes, with that sheen you learnt to recognise in your first month, at the workshop, on a sheet of your mother’s paper. For an instant, nothing happens. Then the Source stops beating.',
      'An hour, perhaps. Or as long as it takes to count to a hundred. In the golden dark, each of you hears your own heart, and beneath the rock, something immense listening to yours.',
      '… what you wrote … {player} … what you wrote …',
      'Then the mountain answers. And what it answers, the Vale will learn within the year, in its wells, in its mills, in the colour of its inks, in the registers that will be written after you. End of Act III.',
    ],
  },
};

/** Fragments d’épilogue en anglais. */
export const ENDINGS_EN: NonNullable<ContentOverlay['endings']> = {
  // ───────────── 1. Opening: the path of the final seal ─────────────
  'ouverture-pacte': {
    title: 'A waking, not a flood',
    lines: [
      'The waking took a whole season. All winter long, the Summit stirred the way someone stirs who is stretching under too heavy a blanket: one shoulder, then the other, unhurried. Not one avalanche. Not one flood. By spring, the mountain had changed shape a little, and no one in the Vale could have said when.',
      '… asked … I was asked … yes … not everything … not always …',
      'The Sources still flow, less strongly, and differently. Brumeval’s murmurs again, in an undertone. No one draws from it now without first tracing a small Echo on the well-curb; most of the time, the water rises. Some mornings it does not. Then one waits for the next day, and traces with what one has.',
      'He said yes, {player}. Not to everything. That is the best answer we could have hoped for: the answer of someone who is awake.',
    ],
  },
  'ouverture-ancrage': {
    title: 'A hundred years',
    lines: [
      'The second anchoring took at the first attempt. Seven new Hald bit into the mountain beside the old ones, and the Summit went back to sleep with a long sigh that rattled the windowpanes as far as Brumeval. In spring, the Sources of the Vale rose again, golden, higher than they had been for fifty years.',
      '… again … without asking … again …',
      'Then nothing more. The Sleeper no longer answers the Echo. The lamps of the Vale burn as before, the mills turn, the apprentices trace without counting. No one saw a flood. No one will see one for a hundred years.',
      'You know what you wrote. You anchored a seal in a living being, like the seven before you, so that others might eat. Your name is in the register, beside his, and this time no one will strike out the line. You saw to that yourself.',
      'You have bought a century, {player}. Let no one forget with what coin. That is all that now sets you apart from the founders: they hid what they had done.',
    ],
  },
  'ouverture-effacement': {
    title: 'The sap set free',
    lines: [
      'The Revers turned the first seal over branch after branch, with seven hands, and that is the only reason there is still a Vale. The sap did not come down in one night: it took three days. A golden flood, thick, smelling of iron and honey, which covered the low meadows up to the Dyke.',
      'The Dyke held. The mill wheel did not. No one died, which was either a miracle or the work of seven hands, and Mother Galoche says those are the same thing.',
      '… free … alone … free …',
      'He rose. The Summit split along its whole length, then the mountain’s breath drew away, deeper, further, towards mountains that have no name. Within the year, the seven Sources of the Vale fell silent, one after another.',
      'There is no living ink any more. Every seal traced now is a seal erased somewhere else. The workshops are learning thrift the way one learns a language: slowly, with mistakes. The Sleeper owes nothing to anyone any more. The Vale, for its part, must begin everything again.',
    ],
  },

  // ───────────── 2. Isaure and Ysaline ─────────────
  'isaure-reconciliee': {
    title: 'Two pens at the desk at the back',
    lines: [
      'Isaure Vellane held a branch of the first seal with the pen you had given back to her. When the stroke lifted beneath her fingers, she did not cry. Ysaline did.',
      'You asked me not to do it again. I didn’t do it again. I finished it, that’s not the same.',
      'You always had the last word, Isaure. Keep it. I owe you fifty years of silence; I mean to pay them back in conversation.',
      'Ever since, on Thursdays, two old women occupy the writing desk at the back of the High Quill. They argue about the cut of nibs, the dates of inks, everything. The apprentices tiptoe past. No one remembers ever hearing Ysaline laugh so loudly.',
    ],
  },
  'isaure-sans-plume': {
    title: 'A reed pen',
    lines: [
      'Isaure held her branch of the first seal with a reed pen cut the day before, badly balanced, which spluttered. She did not make a single blot. Her steel pen stayed in the drawer of your writing desk, and she never asked for it back.',
      'You were right to keep it, {player}. It had learnt too much about erasing. This one can’t do anything yet. I’m going to teach it something else.',
      'She went back down to Sorbiers-sur-Morne to retrace, one by one, the roof seals she had taught people to scrape off. Ysaline writes to her every week. Isaure answers one time in three, in three lines. That is already more than in fifty years.',
      'She has not forgiven me. She has not forgiven herself either. But she answers. Where we come from, that is called a beginning.',
    ],
  },
  'isaure-ancrage': {
    title: 'The hand that held',
    lines: [
      'Isaure held her branch to the very end. She could have let go when she saw what you were tracing. She did not: a stroke abandoned in the middle of a seal is a flood. She knew that better than anyone.',
      'I held on, {player}. Because you asked me to, and because I didn’t want to drown anyone any more. Don’t ask me to say it was right.',
      'She left the next day, towards the Morne, without saying goodbye to Ysaline. In the spring, a letter arrived at the High Quill, unsigned, with nothing but a feather drawn in three strokes. Ysaline has kept it on her writing desk. She has not opened it yet.',
    ],
  },
  'isaure-au-bord': {
    title: 'At the edge of the cirque',
    lines: [
      'Isaure was not among the seven hands. She watched from the edge of the basin, standing, arms folded inside her rain cloak, like a former pupil attending someone else’s examination.',
      'You were right. My hand has learnt too much about tearing away. It needed hands that only know how to hold.',
      'She went back down alone to Sorbiers-sur-Morne and stayed there. They say she teaches the children of the Hamlets to read the seals on their roofs before touching them, and that she begins every lesson with the same sentence: “First, ask why.”',
      'She will not come back to Brumeval, I think. But she teaches. It is the only way we have left, she and I, of still speaking to each other.',
    ],
  },

  // ───────────── 3. Ysaline outside the hands ─────────────
  'ysaline-sans-calame': {
    title: 'The mistress who watched',
    lines: [
      'For the first time in sixty years, Ysaline Corvel witnessed the greatest seal of her life with empty hands. You had left her out of the seven. She never reproached you for it.',
      'All my life, I held other people’s reed pens. That night, I only watched my apprentice write without me. It is the hardest thing I have ever done. And the most just.',
      'She told Galoche about it later, in the mill kitchen. Galoche says she has never seen her so proud, and that she ate three griddle cakes without noticing.',
    ],
  },

  // ───────────── 4. The High Quill ─────────────
  'oriane-maitresse': {
    title: 'The mistress with the compass',
    lines: [
      'In the spring, Oriane Vasselot hangs the iron key above the door of the High Quill herself, beside the carved rule. She is fourteen. She is the youngest workshop mistress in the history of the Vale, and she knows it, and she pretends not to.',
      'The jars are arranged by date now. Not by shade: by date. An ink has an age. And one learns to trace with what one has, not with what one had.',
      'Ysaline has settled into the little room above the mill, at Galoche’s. She climbs to the tower twice a week, knocks at the study door, and waits to be told to come in. Oriane always makes her wait three seconds. Not one more.',
      'My first apprentice arrives at Martinmas. She is nine and she asks why about everything. I think I shall count her attempts, {player}. Every one.',
    ],
  },
  'ysaline-reste': {
    title: 'A tower where people talk',
    lines: [
      'Ysaline Corvel remained Mistress of the High Quill, the iron key at her neck, in plain sight. On the first evening, she gathered the whole village in the hall of writing desks and told everything, from the riverbank in 803 onwards. It took all night.',
      'Thirty years this tower has kept silent. It is going to learn to talk. So am I.',
      'Oriane, who had held a branch of the first seal without trembling, went up to spend the following winter at the Monastery, with Brother Anselme, to learn to reread what people dare not read. She writes every week. Her letters are closed with a perfectly centred seal.',
      '“The key stays on the stone until I am ready. I shall be ready in two years. Perhaps three. Do not lift the point. — O.”',
    ],
  },
  'oriane-gardienne': {
    title: 'The night at the well-curb',
    lines: [
      'Left out of the seven hands, Oriane went back down on the eve of the final seal, at a forced march, to keep watch over the Source of Brumeval. On the night of the final seal, she was alone in the yard, sitting on the well-curb, a lamp at her feet.',
      'I felt the water stop. Then change. I noted the hour, the height, the colour. Someone had to note it down below. You were all up there writing history; I wrote down what it was doing to the Vale.',
      'Ysaline remained Mistress of the High Quill, as you had asked her. But on the apprentices’ board, beneath her own name, she chalked: “Oriane Vasselot, second mistress”. She never erased it.',
      'The one who stays below keeps the workshop while the others keep the mountain. That does not get written in the chronicles, Oriane. It gets written on the board.',
    ],
  },

  // ───────────── 5. Tibo ─────────────
  'tibo-cime': {
    title: 'Tibo’s notebook',
    lines: [
      'Tibo held his branch of the first seal with both hands, tongue between his teeth, the way one holds the bridle of a horse that is too big. He was ten. He did not let go.',
      'I asked to stay. At the last refuge, which the people of the Pass have done up; Aubin comes up to see me every week, and Brother Anselme every month. Someone has to listen to the mountain, now we know it talks. And I’m the first one it answered. That counts.',
      'He keeps a notebook. Every morning, he climbs to the edge of the cirque, cups his hands round his mouth and asks a question. He writes down what the mountain answers, and the days when it answers nothing. No one else is allowed to read the notebook. Not even Anselme, who is dying to.',
      'I’ll fly all the way down with Sural for Martinmas, {player}. Keep me a hat. A real one. Not a loan.',
    ],
  },
  'tibo-plume-haute': {
    title: 'Sural and the hats',
    lines: [
      'Tibo was not among the seven hands. He sulked for three whole days, which is his record. On the fourth, he came and sat at the foot of your bed with a lantern and the air of someone with an important question.',
      'Did you leave me out because I’m ten? Or because someone had to be able to tell it afterwards, without having had their hands in it?',
      'You answered him. He thought for a long time, then nodded, very seriously. Since then he has gone back down to the High Quill, he makes the village hats fly with Sural, and he tells the story of the night of the final seal to anyone who will listen. He is the only one who tells it without giving himself the fine part.',
      'The one you leave counts just as much. The Mistress said so. Well, I count. I count very well, actually.',
    ],
  },

  // ───────────── 6. The Vale and Jessamine ─────────────
  'val-verite-repandue': {
    title: 'The voice of the Vale',
    lines: [
      'The Vale knows. It knows where the ink comes from, and what was traced up there in its name. It learnt it from the lips of Jessamine Drouet, on the barges and at the markets, long before the masters came back down, and it did not wait for their permission to think something of it.',
      'We were frightened, it’s true. Two more hamlets went over to grey. Then people understood what grey ink eats, and they stopped scraping their roofs. Nobody ordered them to. They knew, that’s all.',
      'In the market hall of Brumeval, on Thursdays, people now discuss the Sources the way they discuss the harvest: out loud, arguing. Mahaut Brisset, the washerwoman from Sorbiers, sits with Jessamine on the new council of villages, which the Order consults before tracing anything at all above a well.',
      'You let me sow, {player}. It’s growing crooked, like everything that grows. But it’s growing in everyone’s garden.',
    ],
  },
  'val-verite-reservee': {
    title: 'What the Vale does not know',
    lines: [
      'Jessamine Drouet told the truth before the Council, as promised, standing, without a chair. Then she kept her word on the rest too: when the masters wanted to keep it among themselves, she came back down, and told it at the Willow Edge. No further. Not yet.',
      'The people of Brumeval light their lamps without knowing. The Grey Hamlets know, and they keep their grey ink, because nobody has given them a reason to give it up. Silence always makes two Vales, {player}. One that knows, one that pays.',
      'She copied out everything she heard up there into a cloth-bound exercise book, in a herbalist’s hand, between two recipes for tisane. The book is put away in the willow cabin, upside down, among the bunches.',
      'The day the Vale wants to know, it will know where to look. That day will come. Truths hung up to dry always fall in the end.',
    ],
  },

  // ───────────── 7. The Order, Anselme, the Grand Archivist ─────────────
  'ordre-voix': {
    title: 'The register reopened',
    lines: [
      'The Council entered your words in the register, word for word, in Brother Anselme’s hand. What was done afterwards is entered there too, straight after, in the same ink. A register does not judge: it remembers.',
      'I scraped away the crossing-out of the year 212. With my own hands, with a scraper, under the lamp. The founders’ line can now be read in every duplicate in the Monastery. It took me fifty-one years to make that gesture. It took me ten minutes.',
      'Mathurin Lescure laid down his Grand Archivist’s robe in the spring. He asked for a single office: the keeping of the Dyke. He can be seen on flood nights, lantern in hand, counting the blocks. He says he sleeps better now he is allowed to be afraid out loud.',
      'You spoke when it was needed, {player}. At your age, I was holding a door. I should have spoken too. It would not have stopped the water. It would have stopped the rest.',
    ],
  },
  'ordre-silence': {
    title: 'The masters spoke',
    lines: [
      'At the Council, it was the masters who spoke, and the Order reformed itself the way it always does: slowly, from the top, by dint of procedures. But it did reform. The seven workshops now meet every autumn on the Summit, beneath the tarpaulins of the people of the Pass.',
      'The crossing-out of the year 212 was lifted by a vote, four voices to three. A vote, for the right to read one’s own history. I found it ridiculous, then very beautiful. It is often the same thing, with the Order.',
      'Mathurin Lescure stayed on as Grand Archivist for one more year, long enough to have what remained beneath the pond inventoried. Then he withdrew to the Monastery, where he files the duplicates. He says nothing is legendary at the Archives, that everything is merely badly filed, and he files.',
      'You listened, {player}, when everyone wanted to speak. That is not a Council virtue. It is an archivist’s virtue. I have noted it.',
    ],
  },

  // ───────────── 8. Basile ─────────────
  'basile-main': {
    title: 'Basile’s fingers',
    lines: [
      'Basile Fanal held his branch without seeing it, with his fingertips, the way he has read everything since the flood. He felt the first stroke lift before anyone else, and all he said was: “There. Gently. There.”',
      'Fifty years nobody believed me. And the day it counted, it was my hands they wanted, not my eyes. I’m not complaining.',
      'He went back down to the Old Lighthouse. The boatmen bring their apprentices there now, so he can teach them to read a seal with their eyes shut. He says it is the only way to be sure you are reading it, and not guessing.',
    ],
  },
  'basile-phare': {
    title: 'The lantern lit',
    lines: [
      'Basile Fanal was not among the seven. He went back down to the Old Lighthouse the day before, on a boatman’s back, grumbling that his eyes would have been no use up there anyway.',
      'The night of the seal, I lit the lantern. All night long. So that those up there, coming back down, would see there was still someone below waiting for them. I know what it is, to wait for someone to come back.',
      'Ever since, the lighthouse lantern has burnt every night. Ysaline sometimes takes a boat down to the confluence to see it up close. They do not talk about the flood. They talk about the weather, which, between the two of them, is a form of tenderness.',
    ],
  },

  // ───────────── 9. Aubin ─────────────
  'aubin-main': {
    title: 'Hands of rope',
    lines: [
      'Aubin Clergue held his branch with a bell-ringer’s hands, broad, calloused, used to holding back a bell as big as a boat. When the stroke lifted, he murmured a woman’s name. His sister’s.',
      'I did it for her, scribe. So that nobody down there ever again decides who gets ink and who gets lost in the snow.',
      'He went back to the Pass of Echoes. His former lookouts have become bell-ringers there. The bell rings for every caravan, and the Pass now receives its share of ink before the Vale, whatever that ink may be. It is written in the register, in Anselme’s hand.',
    ],
  },
  'aubin-cloche': {
    title: 'Seven times',
    lines: [
      'Aubin Clergue was not among the seven. He said that was just as well: someone had to hold the Pass. On the night of the seal, he stayed beneath the canopy, his hand on the clapper.',
      'When the mountain answered, I rang. Once, then seven times, then a hundred. So the Vale would hear it was over before you even came back down. My sister would have liked that. She used to say good news should always arrive before the messengers.',
      'The bell of the Pass was heard as far as Brumeval that night. Mother Galoche swears it made the loaves shake in the oven.',
    ],
  },

  // ───────────── 10. The Interdicts ─────────────
  'interdits-intacts': {
    title: 'Three things one does not fail at',
    lines: [
      'Not once, from your first drop of ink to your last seal, did you bring your reed pen near a living being to anchor something in it. Not even to see whether it worked.',
      'I have written a line in the register of the High Quill, beside your name. It does not say you were gifted. Many are. It says: “Never brushed against the First Interdict.” In four centuries, this is the third time that line has been written.',
      'It is not a medal. It is a line of ink, in a register nobody reads. But it is the only one you truly wanted to see there.',
    ],
  },
  'interdits-froles': {
    title: 'The sheet folded in four',
    lines: [
      'You brushed against it, the First Interdict. At least once, your hand began a seal meant to fix itself in a living being, and at least once, it stopped.',
      'You were right to stop, and wrong to begin. I told you so that night. I tell you again today, because today is the day it counts: it is because you know what it feels like to begin that you were able to write something else, up there.',
      'In the register, beside your name, nothing is written about the Interdicts. But in a drawer of your writing desk, you keep a sheet of your mother’s paper, folded in four, on which you have never traced anything. To remember.',
    ],
  },

  // ───────────── 11. Closing (always played) ─────────────
  'cloture-transmission': {
    title: 'What is passed on',
    lines: [
      'No ending restores the world as it was before. The Sources will never again flow as they did when no one knew where they came from. But every ending passes it on: what we now know, what we have done, and the way we have told it.',
      'Here, we fail, then we understand. There are three things one does not fail at, because they cannot be mended. And there is a fourth, which you taught us, {player}: one does not take without asking. Even when one is thirsty. Especially when one is thirsty.',
      'One morning, at the High Quill, a papermaker’s child knocks at the door with a bundle and a letter that smells of hide glue. She asks whether this is where one learns to write seals. Someone hands you the chalk.',
      'Come in. Leave your shoes by the stove. Tomorrow, you will trace your first stroke. It will be bad. The one after will be a little less so. And the day you don’t understand why we do things this way, ask. Someone here will answer you.',
      'You chalk her name on the apprentices’ board, beneath yours. The chalk squeaks. It seems like nothing. You already know she will remember it. The End.',
    ],
  },
};
