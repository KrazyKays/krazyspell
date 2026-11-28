# Feuille de route

Le conseil a découpé le projet en jalons jouables. Chaque jalon livre un jeu complet et testé, jamais une maquette.

## ✅ Jalon 0.1 — « Le Premier Trait » (cette version)

- Moteur de sceaux déterministe et expliqué : 25 glyphes, 3 cercles, 4 encres, fusions, inversions, contradictions, compréhension par l’usage.
- Monde systémique à tags et règles de réaction, banc d’essai bac-à-sable.
- Acte 1 complet : 14 leçons (tutoriel immersif inclus), énigmes, quêtes principales et secondaires sur 3 chapitres, commissions quotidiennes, codex, scènes.
- Économie d’encre et de matériaux, recettes, repos et ration quotidienne.
- Interface : atelier, table à dessin (clic et glisser-déposer), grimoire, carte, journal ; mode sombre automatique ; réduction des animations ; tracé tactile.
- Sauvegarde locale, export/import.
- CI GitHub Actions : types, tests, build, déploiement GitHub Pages ; test de fumée Playwright.

## Jalon 0.2 — Approfondir l’artisanat

- **Finitions UX issues de la QA** : retour du lancer près du bouton sur mobile, raisons explicites sur les boutons désactivés, piège à focus des modales, regroupement des notifications.

- **Ordre des glyphes dans l’anneau** : un « sens de lecture » (premier glyphe après le nord) qui modifie la priorité des vecteurs.
- **Glyphes composés** : le joueur peut nommer et réutiliser un sous-sceau (macro) comme un glyphe, en payant sa complexité.
- **Encres vivantes** : encres qui vieillissent, encres d’humeur (selon le jour, la météo).
- **Atelier personnalisable** : pupitres, bocaux et outils qui donnent des bonus (calame de héron : −1 encre sur les formes, etc.).
- **Défis de maîtrise** par glyphe (niveau 4 « virtuose ») avec contraintes extrêmes.

## Jalon 0.3 — Acte 2 : « La Cime des Vents »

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
