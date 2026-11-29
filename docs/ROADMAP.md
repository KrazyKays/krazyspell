# Feuille de route

Le conseil a découpé le projet en jalons jouables. Chaque jalon livre un jeu complet et testé, jamais une maquette.

## ✅ Jalon 0.1 — « Le Premier Trait »

- Moteur de sceaux déterministe et expliqué : 25 glyphes, 3 cercles, 4 encres, fusions, inversions, contradictions, compréhension par l’usage.
- Monde systémique à tags et règles de réaction, banc d’essai bac-à-sable.
- Acte 1 complet : 14 leçons (tutoriel immersif inclus), énigmes, quêtes principales et secondaires sur 3 chapitres, commissions quotidiennes, codex, scènes.
- Économie d’encre et de matériaux, recettes, repos et ration quotidienne.
- Interface : atelier, table à dessin (clic et glisser-déposer), grimoire, carte, journal ; mode sombre automatique ; réduction des animations ; tracé tactile.
- Sauvegarde locale, export/import.
- CI GitHub Actions : types, tests, build, déploiement GitHub Pages ; test de fumée Playwright.

## ✅ Jalon 0.2 — « L’Artisanat »

Principe : chaque nouvelle règle ne peut qu’**aider** (bonus de stabilité, réductions d’encre), si bien qu’aucune énigme, aucun défi ni aucune commande existants ne deviennent infaisables — les tests de contenu le vérifient.

- **Tête du sceau** (ordre des glyphes) : l’emplacement nord est lu en premier ; la pénalité de stabilité du glyphe qui s’y trouve est divisée par deux, et un vecteur en tête l’emporte sur son contraire. L’ordre de l’anneau devient une décision (ex. la Spirale en tête suffit à arracher les pieux gris).
- **Ligatures** (glyphes composés) : au rang Compagnon·ne, deux glyphes étudiés se forgent en une ligature qui occupe un seul emplacement (+1 encre, −5 stabilité). Un cercle simple peut ainsi porter jusqu’à six glyphes.
- **Humeur de l’encre** (météo) : 7 temps tirés de façon reproductible ; les cœurs favorisés gagnent +10 stabilité et −1 encre ; certaines récoltes sont plus riches. Les leçons, à l’abri, n’en dépendent pas.
- **Pupitre d’atelier** : 6 outils à fabriquer (bocal à résine, calame de héron, loupe à graines de lumen, compas d’argent, pierre à encre de lune, diapason de cristal), 2 posés à la fois (3 au rang Scribe).
- **Virtuosité** : 25 défis (un par glyphe), proposés au niveau « maîtrisé » ; réussis, ils font passer le glyphe au niveau 4 (+3 stabilité). Tous sont vérifiés réalisables par un solveur.
- **Finitions UX** (issues de la QA) : résultat du lancer affiché sous le bouton, raisons explicites des boutons désactivés, piège à focus des modales, notifications regroupées.

Reporté au jalon 0.3 : le **vieillissement des encres** (lots datés de flacons spéciaux), qui demande de revoir l’inventaire.

## ✅ Jalon 0.3 — Acte 2 : « La Cime des Vents »

- **4 nouveaux glyphes** (rang Scribe) : **Écho** (cœur de son ; fusions Résonance et Chant ; inversion Silence), **Voile** (illusions : règles réservées aux effets voilés, qui ne transforment rien mais trompent), **Mémoire** (rappeler un effet une fois sans encre), **Temps** (effets différés qui se produisent au lancer suivant).
- **Duels de sceaux** non violents : lire le sceau adverse (parfois sans l’aide de la lecture), contrer (table des contres élémentaires), contre parfait, renvoi (Miroir), parade (Rempart, sauf Spirale), leurre (Voile), Sphère contre plusieurs menaces, sceaux adverses différés, garde (Temps) et mémoire (Mémoire) du joueur.
- **Encres qui vieillissent** : flacons datés ; l’ambrée mûrit, l’argentée se ternit, la nocturne s’apaise ; le plus ancien sert en premier.
- **3 nouveaux lieux** (Col des Échos, Monastère des Copistes, Cime des Vents), chapitres 4 à 6, leçons conditionnées par l’histoire, énigmes, duels, quêtes, commissions, scènes et codex de l’acte 2 : la vérité sur l’Ordre et le Dormeur.

## ✅ Jalon 0.4 — Rejouabilité et communauté

- **Solveur d’énigmes** (`src/core/solver.ts`) : recherche à coût uniforme sur les états de scène, à partir des effets distincts traçables (élagage de Pareto sur puissance/encre, règles pré-filtrées par effet). Il retrouve en quelques millisecondes la solution la plus économe — souvent le « par » exact des énigmes officielles.
- **Générateur procédural** (`src/core/generator.ts`) : assemble des objets du catalogue (`src/data/archetypes.ts`, 22 archétypes dont des fausses pistes), ne retient que les énigmes prouvées faisables, et fixe leur « par » à la solution optimale. Une même graine donne toujours la même énigme.
- **Défi du jour** commun à tous les joueurs d’un même palier (Apprenti·e, Compagnon·ne, Scribe) : graine = date. Première réussite récompensée, records personnels, élégance (par ÷ encre), série de jours consécutifs.
- **Énigmes du Val à l’infini** : générées à partir d’une graine libre, partageables en donnant la graine.
- **Éditeur de scènes** : composer une énigme avec les objets du Val, la faire vérifier par le solveur (solution optimale affichée), la jouer, la partager par code `ENIGME-…`.
- **Ex-libris** : chaque sceau du grimoire se partage par code `SCEAU-…` (somme de contrôle, validation des glyphes) et s’exporte en image SVG ; les sceaux reçus rejoignent le grimoire.

## ✅ Jalon 0.5 — Acte 3 « Le Nouveau Pacte » et finitions

- **Acte 3** (chapitres 7 à 9) : les Hameaux gris et leur encre sans Source, le Concile de la Cime, la Source sous la Cime ; énigmes de synthèse (Cercle étoilé), duels contre un Ratureur des hameaux et le Grand Archiviste, quêtes, commissions, scènes et codex.
- **Une fin morale composée** : quatre **choix de scène** définitifs, le choix des **sept mains** parmi huit (celui qu’on laisse compte autant), le **respect des Interdits** sur toute la partie, et surtout le **sceau final** — dont la nature EST le choix : pacte consenti (Écho, Seuil, Miroir, Équilibre, Temps), second ancrage ou effacement. L’épilogue est assemblé à partir de 24 fragments (768 combinaisons vérifiées par les tests).
- **Son** synthétisé (Web Audio, aucun fichier) : plume, sceaux, pages, découvertes, et musique d’ambiance générative ; **lecture à voix haute** des dialogues (synthèse vocale du navigateur).
- **Accessibilité** : contraste renforcé (clair et sombre), annonce de la lecture du sceau aux lecteurs d’écran, navigation au clavier entre les emplacements (flèches, Entrée, Suppr, Échap), focus piégé dans les fenêtres.
- **Traductions** : infrastructure `t()` (la phrase française sert de clé), extraction `npm run i18n:extract`, **interface entièrement traduite en anglais** (549 chaînes) et données de base (glyphes, éléments, lieux, personnages, outils, météos, rangs).

## ✅ Jalon 0.6 — Traduction complète et transmission

- **Le jeu entier en anglais** : 18 leçons, tout le codex, toutes les scènes et leurs choix, l’épilogue composé, 51 quêtes, 44 énigmes, 7 duels, 45 commissions, défis de virtuosité, objets du générateur, réactions, et tous les messages du moteur (786 chaînes d’interface, 88 noms de découvertes). Surcouches par identifiant (`src/i18n/en/*`), couverture vérifiée par les tests (nombres, variables, mise en forme, neutralité de genre du joueur).
- **Nouvelle partie +** : après l’épilogue, recommencer l’apprentissage en gardant ce qui se transmet (grimoire, ex-libris, ligatures, codex, énigmes faites main, classement). Les glyphes réappris reviennent au niveau atteint ; chaque lieu propose deux **énigmes remixées** par le générateur, différentes à chaque cycle.
- **La main sûre** : les règles de réaction peuvent exiger une stabilité minimale ; trois énigmes et une quête où un tracé qui tremble, même un peu, gâche tout.

## Jalon 0.7 — Pistes

- Une troisième langue (la surcouche par identifiant le permet sans toucher aux données).
- Éditeur d’énigmes avancé : règles personnalisées et partage des scènes avec leurs règles.
- Mode « atelier partagé » : plusieurs apprentis sur une même table, à tour de rôle.

## Dette technique suivie

- Le solveur d’énigmes (recherche bornée sur les sceaux connus) servira aussi à vérifier qu’aucune énigme n’est soluble par un sceau trivial non voulu.
- Découper `game.ts` en sous-systèmes (`economy`, `quests`, `narrative`) quand l’acte 2 arrivera.
