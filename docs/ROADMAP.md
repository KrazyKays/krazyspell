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

## Jalon 0.3 — Acte 2 : « La Cime des Vents »

- Encres qui vieillissent : lots datés de flacons spéciaux (l’ambrée mûrit, l’argentée se ternit).

- Lieux : la Cime, le Col des Échos, le Monastère des Copistes.
- Nouveaux glyphes : Écho (son), Mémoire (enregistrer un effet), Voile (illusion), Temps (retarder).
- Duel de sceaux contre les Ratureurs : tour par tour, lecture des sceaux adverses, contre-sceaux (Inversion, Équilibre), sans violence — on **désarme**, on n’attaque pas.
- Le registre de fondation raturé et la vérité sur l’Ordre (voir `LORE.md`).

## Jalon 0.4 — Rejouabilité et communauté

- **Défi du jour** commun à tous (graine par date) avec classement local d’élégance.
- **Partage de sceaux** par code (comme les sauvegardes) et galerie d’« ex-libris ».
- **Mode bac-à-sable étendu** : éditeur de scènes, pour créer et partager ses propres énigmes.
- Générateur procédural d’énigmes à partir du vocabulaire de tags, validé par un solveur.

## Jalon 0.5 — Acte 3 et finitions

- Acte 3 : « La Source sous la Cime », fin morale à choix multiples selon le respect des Interdits.
- Doublage textuel complet, musique d’ambiance procédurale, sons de plume.
- Traductions (anglais d’abord) via extraction des textes de `src/data`.
- Accessibilité : navigation complète au clavier sur la table à dessin, lecteur d’écran pour la lecture du sceau (déjà partiellement en place), contraste renforcé.

## Dette technique suivie

- Le solveur d’énigmes (recherche bornée sur les sceaux connus) servira aussi à vérifier qu’aucune énigme n’est soluble par un sceau trivial non voulu.
- Découper `game.ts` en sous-systèmes (`economy`, `quests`, `narrative`) quand l’acte 2 arrivera.
