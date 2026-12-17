# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`.

- 2026-12-17 — Phaser 4 (pas Phaser 3) — version stable actuelle ; les agents s'appuient sur les skills officiels Phaser 4 (plugin `phaser@phaserjs`) plutôt que sur leur mémoire, majoritairement Phaser 3.
- 2026-12-17 — TypeScript 6.0.x épinglé — typescript-eslint 8.x n'accepte pas TypeScript 7 (`typescript <6.1`). À relever quand typescript-eslint le supportera.
- 2026-12-17 — Tests e2e sur Chromium uniquement (iPhone émulé avec Chromium) — seul navigateur disponible dans les sessions cloud ; le vrai Safari iOS est couvert par le test du propriétaire.
- 2026-12-17 — Budget bundle mesuré en gzip (< 600 Ko JS initial) — Phaser 4 seul pèse ~410 Ko gzip (1,5 Mo minifié), l'ancien « < 1 Mo » était intenable en non compressé.
- 2026-12-17 — Skill `/livrer` : l'agent merge lui-même la PR (squash, API) et suit le déploiement, uniquement sur demande `/livrer` du propriétaire, qui ne veut pas passer par GitHub ; le push direct sur `main` reste interdit pour garder une PR par livraison.
- 2026-12-17 — Skills tiers intégrés en copies adaptées : grilling, tdd, prototype, diagnostic (diagnosing-bugs), passation (handoff) de Matt Pocock ; règle simplicite.md tirée de ponytail. Écartés : hallmark et impeccable (pages web, pas un jeu en canvas), plugin ponytail (hooks inutiles), git-guardrails (bloquerait /livrer).
