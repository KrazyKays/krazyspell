# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`.

- 2026-12-17 — Phaser 4 (pas Phaser 3) — version stable actuelle ; les agents s'appuient sur les skills officiels Phaser 4 (plugin `phaser@phaserjs`) plutôt que sur leur mémoire, majoritairement Phaser 3.
- 2026-12-17 — TypeScript 6.0.x épinglé — typescript-eslint 8.x n'accepte pas TypeScript 7 (`typescript <6.1`). À relever quand typescript-eslint le supportera.
- 2026-12-17 — Tests e2e sur Chromium uniquement (iPhone émulé avec Chromium) — seul navigateur disponible dans les sessions cloud ; le vrai Safari iOS est couvert par le test du propriétaire.
- 2026-12-17 — Budget bundle mesuré en gzip (< 600 Ko JS initial) — Phaser 4 seul pèse ~410 Ko gzip (1,5 Mo minifié), l'ancien « < 1 Mo » était intenable en non compressé.
- 2026-12-17 — Skill `/livrer` : l'agent merge lui-même la PR (squash, API) et suit le déploiement, uniquement sur demande `/livrer` du propriétaire, qui ne veut pas passer par GitHub ; le push direct sur `main` reste interdit pour garder une PR par livraison.
- 2026-12-17 — Skills tiers intégrés en copies adaptées : grilling, tdd, prototype, diagnostic (diagnosing-bugs), passation (handoff) de Matt Pocock ; règle simplicite.md tirée de ponytail. Écartés : hallmark et impeccable (pages web, pas un jeu en canvas), plugin ponytail (hooks inutiles), git-guardrails (bloquerait /livrer).
- 2026-12-17 — GDD écrit via `/grilling` (docs/GDD.md) : roguelite tactique au tour par tour, création de sorts en chaînes de maillons, grille 5×7, réactions élémentaires, front qui avance, boss à mécaniques — validé par le propriétaire.
- 2026-12-17 — Prototype visuel (cartoon / pixel art / vitrail) : style cartoon fantasy retenu ; les dessins faits en code sont jugés trop pauvres → images fixes générées par le propriétaire avec une IA d'image selon la bible de style du GDD, animation et effets dans le code. Prototype supprimé (historique git, commit « Ajoute un prototype jetable des trois pistes visuelles »).
- 2026-12-17 — Maillons de sort en exemplaires (pas en vocabulaire illimité) — rend réel l'arbitrage gros sort / petits sorts et donne du poids au draft.
- 2026-12-17 — Variantes de boss affichées, cause (régions ignorées) implicite — demande du propriétaire : découverte par l'expérience sans complexité affichée.
- 2026-12-17 — Jalon 1 : jeu en 720×1280 logique, mise à l'échelle Phaser `FIT` (bandes couleur du fond sur les écrans plus allongés) — le plus simple pour démarrer ; passer à `EXPAND` si la place perdue gêne au jalon 2.
- 2026-12-17 — Mode `?debug=1` en DOM (pas dans le canvas) — il reste lisible et copiable même si Phaser plante au démarrage.
- 2026-12-17 — Tests Playwright lancés aussi en CI avant le déploiement — un écran cassé ne part pas en ligne.
- 2026-12-17 — Jalon 2 découpé en tranches livrables : (1) combat jouable avec grimoire fixe, (2) éditeur de sorts, (3) autres éléments, réactions et décor, (4) ennemis variés et animation des sorts — PR petites, jeu jouable à chaque merge.
- 2026-12-17 — Règles tranchées pour la tranche 1 (le GDD ne les précisait pas) : l'intention ennemie est recalculée après chaque sort (elle suit sa position actuelle) ; un ennemi en dernière rangée y reste et frappe à chaque tour ; Repousser contre le bord de la grille = collision ; une réaction remplace la pose d'état (l'état est consommé) ; les états n'ont pas encore d'effet propre (Gelé n'immobilise pas, Brûlé ne brûle pas) ni d'effet sur les cases vides — à décider au sandbox.
