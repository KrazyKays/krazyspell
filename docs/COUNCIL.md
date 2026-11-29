# Conseil de conception — Bible partagée

Ce document est la **référence commune** du conseil d’agents qui a conçu le jeu.
Tout identifiant cité ici est contractuel : le code, les données et les tests s’y réfèrent.

## Le conseil

| Siège | Responsabilité | Livrables |
|---|---|---|
| **Architecture** (coordination) | Moteur, contrat de types, intégration, build & déploiement | `src/core/*`, `src/ui/*`, CI, cette bible |
| **Game design** | Énigmes, quêtes, commissions, économie, rejouabilité | `src/data/puzzles.ts`, `quests.ts`, `commissions.ts`, `docs/GAME_DESIGN.md` |
| **Lore & narration** | Univers, personnages, scènes, codex | `src/data/characters.ts`, `lore.ts`, `story.ts`, `docs/LORE.md` |
| **Pédagogie** | Leçons, tutoriel, courbe d’apprentissage, quiz | `src/data/lessons.ts`, `docs/PEDAGOGY.md` |
| **UI/UX** | Table à dessin, grimoire, lisibilité, accessibilité | `src/ui/*`, `src/styles/*` |
| **QA** | Tests unitaires de contenu, test e2e, revue | `tests/**`, `docs/QA.md` |

## Principes directeurs (votés à l’unanimité)

1. **La magie est un artisanat, pas un don.** Tout sort est un dessin lisible : un cercle, un cœur, un anneau de glyphes. Comprendre un sceau, c’est pouvoir le prédire.
2. **Déterminisme pédagogique.** Aucun hasard dans la lecture d’un sceau. L’erreur est toujours explicable (la table à dessin explique chaque point de stabilité).
3. **Systémique avant scripté.** Les énigmes sont résolues par des réactions génériques (tags) : plusieurs solutions sont possibles, et le joueur est récompensé pour l’élégance (encre économisée).
4. **Apprendre en faisant.** Chaque glyphe est introduit par une leçon (observer → tracer → comprendre → appliquer), puis approfondi par l’usage (compréhension niveaux 1 → 3).
5. **Les Interdits comptent.** On ne trace jamais un sceau ancré sur un être vivant. C’est à la fois une règle du lore et une règle du moteur.
6. **Aucun placeholder.** Chaque texte est écrit pour être lu.

## Univers (résumé)

- **Monde** : le **Val de Vélin**, une vallée fluviale de brumes et de moulins, en aval des montagnes de la Cime. La magie s’y **dessine** à l’encre : c’est un savoir d’atelier, transmis de maître à apprenti, régi par l’**Ordre des Scribes**.
- **Village** : **Brumeval**, au bord de la Vélise (rivière). L’atelier de la **Plume Haute** domine le village.
- **Crise** : la **Source d’Encre** de Brumeval (une source minérale dont on tire l’encre vive) **se tarit**. Des sceaux étranges, tracés d’une encre grise, apparaissent dans la vallée : l’œuvre des **Ratureurs**, des scribes renégats qui « effacent » les sceaux des autres et ancrent la magie dans le vivant.
- **Le joueur** : un·e jeune apprenti·e (nom choisi), enfant d’une papetière de Brumeval, accueilli·e à la Plume Haute. Accord grammatical neutre/inclusif (« apprenti·e ») ou tournures épicènes.

## Personnages (`src/data/characters.ts`, ids contractuels)

| id | Nom | Rôle |
|---|---|---|
| `ysaline` | Maîtresse Ysaline Corvel | Maîtresse de la Plume Haute, mentore. Patiente, exigeante sur les Interdits. Ancienne archiviste de l’Ordre. |
| `oriane` | Oriane Vasselot | Apprentie aînée (2 ans d’atelier). Brillante, compétitive, au fond protectrice. Spécialiste des formes. |
| `tibo` | Tibo | Plus jeune apprenti, 10 ans, curieux, adore l’Ascension. Pose les questions qu’on n’ose pas poser. |
| `galoche` | Mère Galoche | Meunière du Val, bourrue et généreuse. Donne des commissions. |
| `jessamine` | Jessamine Drouet | Herboriste de la Lisière. Connaît les plantes et les vieux sceaux de la forêt. |
| `basile` | Basile Fanal | Gardien du vieux phare et des Archives englouties. Ancien scribe de l’Ordre, à demi aveugle. |
| `plume-grise` | La Plume Grise | Ratureur mystérieux. Ne se montre qu’au chapitre 3. Croit que la magie doit être libérée des Interdits. |
| `narrateur` | — | Voix narrative (italique). |
| `joueur` | (nom du joueur) | Répliques du joueur. |

## Lieux (`src/data/world.ts`)

| id | Nom | Déblocage | Récolte |
|---|---|---|---|
| `atelier` | Atelier de la Plume Haute | départ | suie |
| `brumeval` | Brumeval | départ | noix de galle |
| `lisiere` | La Lisière des Saules | quête `q1-premieres-commandes` | résine, graines |
| `etang` | L’Étang aux Hérons | quête `q1-premieres-commandes` | plumes de héron |
| `moulin` | Le Moulin de la Vélise | quête `q2-la-roue-arretee` | noix de galle, suie |
| `carriere` | La Carrière de Tharn | quête `q2-pierre-qui-chante` | poussière d’argent |
| `phare` | Le Vieux Phare | quête `q3-le-phare-eteint` | pierre de lune |
| `archives` | Les Archives englouties | quête `q3-sous-les-eaux` | pierre de lune, poussière d’argent |
| `cime` | La Cime des Vents | rang 4 (fin de version) | toutes |

## Matériaux & encres

Matériaux : `noix-galle`, `suie`, `resine`, `graines`, `plume-heron`, `poussiere-argent`, `pierre-lune`.
Encres : `commune` (réserve en unités), `argentee`, `ambree`, `nocturne` (flacons).

## Rangs

| niveau | titre | savoir | débloque |
|---|---|---|---|
| 0 | Novice | 0 | cercle simple |
| 1 | Apprenti·e | 100 | leçons de rang 1 |
| 2 | Compagnon·ne | 320 | cercle double, leçons de rang 2 |
| 3 | Scribe | 650 | leçons de rang 3 |
| 4 | Maître·sse d’encre | 1600 | cercle étoilé, la Cime |

## Leçons (`src/data/lessons.ts`, ids contractuels)

| id | rang | requiert | enseigne |
|---|---|---|---|
| `l-premier-trait` | 0 | — | `flamme` |
| `l-cercle-ferme` | 0 | `l-premier-trait` | `rayon` |
| `l-onde-souffle` | 0 | `l-cercle-ferme` | `onde`, `souffle` |
| `l-moduler` | 0 | `l-onde-souffle` | `amplification` |
| `l-terre-lumiere` | 1 | `l-moduler` | `roche`, `lueur` |
| `l-seve` | 1 | `l-moduler` | `seve`, `persistance` |
| `l-mouvement` | 1 | `l-terre-lumiere` | `ascension`, `elan` |
| `l-sphere-prudence` | 1 | `l-seve` | `sphere`, `attenuation` |
| `l-givre` | 2 | `l-sphere-prudence` | `givre`, `ephemere` |
| `l-double-cercle` | 2 | `l-mouvement` | `rempart`, `courant` |
| `l-liaison` | 2 | `l-givre` | `liaison`, `equilibre` |
| `l-miroir-attraction` | 2 | `l-double-cercle` | `miroir`, `attraction` |
| `l-revers` | 3 | `l-liaison` | `inversion`, `spirale` |
| `l-interdits` | 3 | `l-revers` | `ancrage`, `seuil` |

## Chapitres & drapeaux narratifs

- **Chapitre 1 — Le Premier Trait** (rang 0→1). Arrivée à l’atelier, premiers glyphes, premières commandes du village. Fin : la Source d’Encre baisse ; on trouve un sceau gris sur la margelle. Drapeaux : `intro-vue`, `source-tarit`, `sceau-gris-trouve`.
- **Chapitre 2 — Les Sceaux du Val** (rang 1→2). La roue du moulin arrêtée, la carrière qui « chante », les ronces de la Lisière : partout, des sceaux gris sabotent la vallée. Drapeaux : `chapitre-2`, `ratureurs-nommes`.
- **Chapitre 3 — Les Archives englouties** (rang 2→3). Le phare éteint, les Archives sous l’étang, la rencontre avec la Plume Grise. Fin ouverte : la Source est sauvée pour un temps, la Plume Grise s’enfuit vers la Cime. Drapeaux : `chapitre-3`, `archives-ouvertes`, `plume-grise-rencontree`, `fin-acte-1`.

Identifiants de quêtes principales (contractuels car cités ci-dessus) :
`q1-bienvenue`, `q1-premieres-commandes`, `q1-la-source`, `q2-la-roue-arretee`, `q2-pierre-qui-chante`, `q2-ronces`, `q3-le-phare-eteint`, `q3-sous-les-eaux`, `q3-la-plume-grise`.

## Vocabulaire de tags du monde

Voir l’en-tête de `src/data/reactions.ts`. Toute énigme doit n’utiliser que ces tags,
ou déclarer ses propres `rules` qui en introduisent de nouveaux.

---

# Acte 2 — « La Cime des Vents » (jalon 0.3)

## Nouveaux systèmes (moteur, déjà implémentés)

| Système | Règle | Fichiers |
|---|---|---|
| **Écho** (`echo`, cœur, élément `son`) | sonne (`cloche`), sonde les creux (`creux` → `revele`), distrait (`guetteur` → `distrait`). Fusions : son+pierre = `resonance` (fait s’effondrer ce qui est `fissure`, puissance ≥ 3), son+vent = `chant` (apaise une `bete`). Inversion : `silence` (`alarme` → `muet`, soi → `silencieux`). | `glyphs.ts`, `elements.ts`, `reactions.ts` |
| **Voile** (`voile`, modulateur) | effet **illusoire** : n’active QUE les règles marquées `illusory: true` (guetteurs effrayés, bêtes leurrées, `credule` → `trompe`, soi → `deguise`). Ne brise rien. | `spell.ts`, `world.ts` |
| **Mémoire** (`memoire`, modulateur) | l’effet appliqué est gardé ; action **Rappeler** = le rejouer une fois sans encre (nouvelle cible). Étape de solution `{ action: 'recall', target }`. | `world.ts` (`recallMemory`) |
| **Temps** (`temps`, modulateur) | l’effet est **différé** : il se produit juste après le lancer suivant (ou l’action **Laisser passer le temps** : `{ action: 'wait' }`). Deux effets peuvent donc arriver « ensemble ». | `world.ts` (`pending`, `passTime`) |
| **Duels de sceaux** | voir l’en-tête de `src/core/duel.ts` : contre (table `COUNTERS` de `elements.ts`, puissance ≥), contre parfait (stabilité ≥ 90 : −2), renvoi (Miroir + même élément), parade (Rempart, sauf Spirale), leurre (Voile stable, une fois), touche. Sceaux adverses différés (Temps) qui arrivent à la passe suivante ; Sphère = répond à toutes les menaces ; garde (Temps) et mémoire (Mémoire) du joueur. `hidden: true` = lecture voilée, il faut lire le dessin. | `duel.ts`, `types.ts` (`DuelDef`) |
| **Encres qui vieillissent** | flacons datés : ambrée mûrie (≥ 4 j : +5 stab), argentée ternie (≥ 5 j : −1 puissance), nocturne apaisée (≥ 3 j : +10 stab). | `game.ts` (`INK_AGING`) |
| **Leçons conditionnées** | `LessonDef.requiresFlags` | `types.ts` |
| **Objectif de quête** | `{ type: 'duel', duel, text }` | `types.ts` |

Les 4 glyphes de l’acte 2 sont de **rang 3** (Scribe) : l’acte 2 commence au rang 3 ; le rang 4 (Cercle étoilé, 1600 savoir) s’atteint pendant l’acte.

## Personnages ajoutés

| id | Nom | Rôle |
|---|---|---|
| `anselme` | Frère Anselme Verjus | Prieur des Copistes, gardien des doubles de registres. Voix douce, mémoire prodigieuse, mauvaise conscience. Mentor de l’Écho, du Voile, de la Mémoire et du Temps. |
| `sentinelle` | La Sentinelle grise | Ratureur qui tient le Col des Échos. Ancien sonneur de cloches. Peut être convaincu. |
| `dormeur` | Le Dormeur | L’être immense endormi sous la Cime, dont les Sources sont la sève. Parle rarement, par échos. |
(La Plume Grise garde l’id `plume-grise` ; son vrai nom est révélé à l’acte 2.)

## Lieux

| id | Nom | Déblocage |
|---|---|---|
| `col` | Le Col des Échos | quête `q4-depart` |
| `monastere` | Le Monastère des Copistes | quête `q4-le-col` |
| `cime` | La Cime des Vents | quête `q5-pages-raturees` |

## Leçons de l’acte 2

| id | rang | requiert | drapeaux | enseigne | mentor |
|---|---|---|---|---|---|
| `l-echo-voile` | 3 | `l-interdits` | `chapitre-4` | `echo`, `voile` | `anselme` (ou `ysaline` en route) |
| `l-duel` | 3 | `l-echo-voile` | `chapitre-4` | — (lire un sceau adverse, contres, parades) | `oriane` |
| `l-memoire-temps` | 3 | `l-echo-voile` | `chapitre-5` | `memoire`, `temps` | `anselme` |

## Chapitres, quêtes, drapeaux

- **Chapitre 4 — Le Col des Échos.** Scène d’ouverture déclenchée par `fin-acte-1`, qui pose `chapitre-4`. Quêtes : `q4-depart` (leçon `l-echo-voile`, débloque `col`), `q4-guetteurs` (énigme au col), `q4-le-col` (duel `d-sentinelle`, débloque `monastere`). Fin : drapeau `chapitre-5` (posé par la scène de fin de `q4-le-col`).
- **Chapitre 5 — Le Monastère des Copistes.** `q5-copistes` (leçon `l-memoire-temps`), `q5-registre` (énigmes du monastère), `q5-pages-raturees` (duel `d-copiste-gris` ; débloque `cime`). Révélation : le registre de fondation raturé. Fin : `chapitre-6`.
- **Chapitre 6 — La Cime des Vents.** `q6-ascension` (énigmes de la Cime), `q6-le-dormeur` (révélation : les Sources sont la sève du Dormeur, ancré par les sept fondateurs), `q6-plume-grise` (duel final `d-plume-grise` : on la désarme, on ne la blesse pas). Fin : `fin-acte-2`, ouverture vers l’acte 3 (« Le Nouveau Pacte »).

## Duels (ids contractuels)

| id | lieu | adversaire | rôle |
|---|---|---|---|
| `d-oriane` | `atelier` | `oriane` | duel d’entraînement amical (rejouable), accessible dès `chapitre-4` via la leçon `l-duel` |
| `d-sentinelle` | `col` | `sentinelle` | premier vrai duel |
| `d-copiste-gris` | `monastere` | « Le copiste gris » | sceaux à lecture voilée |
| `d-gardien-cime` | `cime` | « Le gardien de la Cime » | sceaux différés (Temps) |
| `d-plume-grise` | `cime` | `plume-grise` | duel final |

---

# Acte 3 — « Le Nouveau Pacte » (jalon 0.5)

## Systèmes (moteur, déjà implémentés)

| Système | Règle | Fichiers |
|---|---|---|
| **Choix de scène** | `StoryScene.choice = { prompt, options: [{ id, text, flags, reply? }] }`. Le choix est proposé à la fin de la scène ; chaque option pose ses drapeaux ; un choix par scène, définitif. | `types.ts`, `game.ts` (`choose`) |
| **Les sept mains** | on choisit **7** mains parmi 8 candidats : `ysaline`, `plume-grise` (Isaure), `oriane`, `basile`, `anselme`, `sentinelle` (Aubin), `jessamine`, `tibo`. Celui qu’on laisse compte autant. Drapeaux posés : `main:<id>` pour chaque main, et `sept-mains`. | `pact.ts`, `game.ts` (`setHands`), écran `#/mains` |
| **Le sceau final** | tracé à la Source (écran `#/pacte`, Cercle étoilé). Sa NATURE est le choix moral : **pacte consenti** (contient Écho, Seuil, Miroir, Équilibre, Temps ; ni Ancrage ni Inversion ; stabilité ≥ 85) → drapeau `pacte-consenti` ; **second ancrage** (ancré et permanent) → `second-ancrage` ; **effacement** (contient l’Inversion, non ancré) → `effacement`. Dans tous les cas : `sceau-final-trace`. | `pact.ts`, `game.ts` (`traceFinalSeal`) |
| **Respect des Interdits** | `state.transgressions` compte chaque fois que le joueur a frôlé le Premier Interdit (ancrer dans un vivant), sur toute la partie. | `game.ts` |
| **Épilogue composé** | `src/data/endings.ts` : liste ordonnée de fragments `{ id, when, title?, lines }`. Conditions `when` : `flags`, `notFlags`, `handsInclude`, `handsExclude`, `maxTransgressions`, `minTransgressions`. Tous les fragments dont la condition est remplie sont joués, dans l’ordre, après le drapeau `fin-acte-3`. | `pact.ts` (`composeEnding`) |
| **Objectif de quête** | `{ type: 'flag', flag, text }` (ex. `sept-mains`, `sceau-final-trace`). | `types.ts` |

## Lieux

| id | Nom | Déblocage |
|---|---|---|
| `hameaux` | Les Hameaux gris | quête `q7-retour` |
| `concile` | Le Concile de la Cime | quête `q7-la-voix-de-jessamine` |
| `source` | La Source sous la Cime | quête `q8-sept-mains` |

## Personnages ajoutés

| id | Nom | Rôle |
|---|---|---|
| `archiviste` | (nom à inventer par le siège Lore) | Grand Archiviste de l’Ordre, au Concile. Veut tracer le **second ancrage** pour gagner un siècle. Pas un monstre : un homme terrifié par la crue. On le désarme en duel. |

## Chapitres, quêtes, drapeaux

- **Chapitre 7 — Le Val divisé.** Scène d’ouverture sur `fin-acte-2` → pose `chapitre-7`. Quêtes : `q7-retour` (redescendre avec Isaure ; débloque `hameaux`), `q7-hameaux-gris` (énigmes des Hameaux, duel `d-hameau`), `q7-la-voix-de-jessamine` (la vérité se répand ; débloque `concile`). Fin : `chapitre-8`.
- **Chapitre 8 — Le Concile.** `q8-concile` (le Concile hésite : second ancrage ?), `q8-le-grand-archiviste` (duel `d-grand-archiviste`), `q8-sept-mains` (objectif `flag: sept-mains` ; débloque `source`). Fin : `chapitre-9`.
- **Chapitre 9 — Le Nouveau Pacte.** `q9-la-source` (énigmes de la Source), `q9-le-pacte` (leçon `l-pacte`, objectif `flag: sceau-final-trace`). La scène déclenchée par `sceau-final-trace` pose `fin-acte-3`, puis l’épilogue composé est joué.
- Choix de scènes attendus (drapeaux contractuels, utilisés par l’épilogue) :
  - `s-plume-d-isaure` : rendre sa plume à Isaure (`plume-rendue`) ou la garder (`plume-gardee`) ;
  - `s-voix-de-jessamine` : répandre la vérité dans tout le Val (`verite-repandue`) ou la réserver au Concile (`verite-reservee`) ;
  - `s-concile` : prendre la parole contre le second ancrage (`voix-au-concile`) ou laisser parler les maîtres (`silence-au-concile`) ;
  - `s-plume-haute` : confier la Plume Haute à Oriane (`oriane-maitresse`) ou demander à Ysaline de rester (`ysaline-reste`).

## Leçon, duels

| id | type | détails |
|---|---|---|
| `l-pacte` | leçon | rang 4, requiert `l-memoire-temps`, drapeaux `['chapitre-9']`, n’enseigne aucun glyphe ; mentor `ysaline` (avec `plume-grise` et `anselme`) ; Cercle étoilé, composition d’un pacte consenti, relecture du Deuxième Interdit comme règle de consentement. |
| `d-hameau` | duel | `hameaux`, un Ratureur des villages à l’encre grise |
| `d-grand-archiviste` | duel | `concile`, adversaire `archiviste` |
