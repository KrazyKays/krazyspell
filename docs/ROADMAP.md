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

## Jalon 0.5 — Acte 3 et finitions

- Acte 3 : « La Source sous la Cime », fin morale à choix multiples selon le respect des Interdits.
- Doublage textuel complet, musique d’ambiance procédurale, sons de plume.
- Traductions (anglais d’abord) via extraction des textes de `src/data`.
- Accessibilité : navigation complète au clavier sur la table à dessin, lecteur d’écran pour la lecture du sceau (déjà partiellement en place), contraste renforcé.

## Dette technique suivie

- Le solveur d’énigmes (recherche bornée sur les sceaux connus) servira aussi à vérifier qu’aucune énigme n’est soluble par un sceau trivial non voulu.
- Découper `game.ts` en sous-systèmes (`economy`, `quests`, `narrative`) quand l’acte 2 arrivera.
