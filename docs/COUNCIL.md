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
