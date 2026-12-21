# AGENTS.md — KrazySpell

Jeu web statique, développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

## 1. Vision du jeu
- Concept, boucle de gameplay, public, plateformes cibles → **`docs/GDD.md`** (source de vérité game design), écrit avec le propriétaire via `/grilling` avant le premier code de gameplay.
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : `/prototype` jouable sur téléphone, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants).
- **Le propriétaire** est développeur : vocabulaire technique bienvenu (sans remplissage). Mais il ne code pas sur ce projet : ne jamais lui demander de modifier du code, de lancer une commande ou d'aller sur GitHub ; les agents décident de l'implémentation et lui soumettent les choix de jeu et les arbitrages qui ont un vrai impact.
- **Mobile d'abord** : le seul testeur est le propriétaire du dépôt, surtout sur téléphone (portrait par défaut). L'ordinateur doit marcher aussi, mais l'arbitrage se fait en faveur du mobile.

## 2. Stack (par défaut, à ne changer que si le GDD l'exige)
- **TypeScript strict** + **Vite** (build statique dans `dist/`).
- Moteur : **Phaser 4** pour un jeu 2D ; Canvas/DOM natif si le jeu est très simple. Règles d'usage : `.claude/rules/phaser.md` (lire les skills officiels de `node_modules/phaser/skills/`, ne pas coder de mémoire en Phaser 3).
- Tests : **Vitest** (logique), **Playwright** (smoke test : le jeu se charge sans erreur console).
- Node **LTS actuel** pour la CI (`.nvmrc`), `engines.node: ">=22.12"` (Node des sessions cloud), gestionnaire **npm**, `package-lock.json` commité.
- Versions de départ vérifiées le 2026-12-17 (majeures à respecter, `npm view <paquet> version` pour la dernière) :
  | Paquet | Version | Remarque |
  |---|---|---|
  | phaser | ^4.3 | |
  | vite | ^8 | |
  | typescript | ~6.0 | **pas 7** : typescript-eslint exige `<6.1` |
  | vitest | ^5 | |
  | @playwright/test | ^1.66 | navigateur : voir §7 |
  | eslint / typescript-eslint / prettier | ^10 / ^8 / ^3 | config « flat » `eslint.config.js` |
  | Node (CI) | 26 (LTS) | |
- Monter une version majeure = une tâche à part, avec une ligne dans `docs/DECISIONS.md`.
- Aucune dépendance sans justification ; pas de backend, pas de clé API, pas de secret dans le code (tout est public).

## 3. Structure
```
src/
  main.ts          # point d'entrée
  scenes/          # écrans / scènes
  systems/         # logique pure, testable, sans dépendance au rendu
  config.ts        # constantes d'équilibrage (valeurs magiques interdites ailleurs)
public/assets/     # sprites, sons, polices (licence notée dans public/assets/CREDITS.md)
tests/             # *.test.ts (Vitest) + e2e/ (Playwright)
docs/              # GDD.md, DECISIONS.md, conseils/
.github/workflows/deploy.yml
.claude/           # settings.json (permissions, hooks), rules/, skills/, agents/
```

## 4. Commandes
```bash
npm ci            # installer
npm run dev       # serveur local
npm run build     # tsc --noEmit && vite build → dist/
npm test          # vitest run
npm run e2e       # playwright test --trace off
npm run lint      # eslint + prettier --check
```
Avant chaque commit : `lint`, `test`, `build` doivent passer.

## 5. Déploiement GitHub Pages
- Workflow `.github/workflows/deploy.yml` : sur chaque PR vers `main`, vérifications seules (lint, tests, build, e2e) ; sur push `main` + `workflow_dispatch`, vérifications puis déploiement. **Aucun merge sans CI de la PR verte.**
  Jobs : `build` = `actions/checkout` → `actions/setup-node` (cache npm) → `npm ci` → lint/test/build/e2e → `actions/upload-pages-artifact` (`dist/`, hors PR) ; `deploy` (hors PR) = `actions/configure-pages` → `actions/deploy-pages`.
  Permissions : `contents: read` pour tout le workflow, `pages: write` + `id-token: write` sur le seul job `deploy` ; `concurrency: pages` (un groupe par PR pour les vérifications).
- Utiliser les **dernières versions majeures** des actions officielles (au 2026-12-17 : `checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Vérifier avec `git ls-remote --tags https://github.com/actions/<nom>` (l'API GitHub des autres dépôts n'est pas accessible depuis les sessions cloud).
- Vite : `base: '/krazyspell/'` (sinon assets en 404 sur Pages). Chemins d'assets toujours relatifs à `import.meta.env.BASE_URL`.
- Réglage manuel unique (humain) : *Settings → Pages → Source : GitHub Actions*.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments verticaux (une feature complète > trois à moitié).
- Logique de jeu dans `systems/` (pure, testée selon le skill `tdd`), rendu dans `scenes/`. Boucle à pas de temps fixe ou `delta`, jamais dépendante du framerate.
- Équilibrage dans `config.ts` uniquement.
- Perf : 60 FPS sur mobile milieu de gamme, JS initial < 600 Ko **gzip** hors assets (Phaser seul ≈ 410 Ko gzip), Phaser dans un chunk séparé (`manualChunks`) pour profiter du cache, assets compressés (WebP/OGG/MP3), chargement paresseux.
- Entrées : **Pointer Events** (un seul code pour tactile + souris) + clavier en bonus. Zones tactiles ≥ 44 px, jouable au pouce, aucune info au survol seul.
- Écran : `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, unités `dvh`, marges `env(safe-area-inset-*)` (encoche), `touch-action: none` + `overscroll-behavior: none` sur le jeu (pas de zoom ni de pull-to-refresh), pas de sélection de texte ni de menu contextuel sur appui long.
- `manifest.webmanifest` (`display: standalone`) pour « Ajouter à l'écran d'accueil ». **Pas de service worker** tant qu'il n'est pas demandé (risque de version périmée en cache pendant les tests).
- Pause automatique sur `visibilitychange`. Ne pas compter sur l'API Fullscreen ni le verrouillage d'orientation (non pris en charge sur iPhone).
- Sauvegarde : `localStorage` versionné (`{ version, data }`) avec migration.
- Audio : démarrer après la première interaction utilisateur (politique navigateurs).
- Accessibilité minimale : remapping ou alternatives de touches, volume réglable, pas d'info portée par la seule couleur.
- Simplicité (plus petit changement complet, pas de code mort ni de TODO sans issue, commentaires pour le *pourquoi*) : `.claude/rules/simplicite.md`, toujours chargé.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu doit lui donner les infos lui-même.
- Version visible dans le jeu (hash court du commit injecté au build via `define` dans Vite).
- `?debug=1` : FPS, erreurs JS (`error` / `unhandledrejection`) affichées à l'écran, bouton « Copier le rapport » (version, user agent, taille d'écran, erreurs) à coller dans le chat.
- Playwright avec émulation d'appareils (`devices['iPhone 15']`, `devices['Pixel 7']`) et un profil desktop.
  - Sessions cloud : **seul Chromium** est installé (`/opt/pw-browsers/chromium`), pas de WebKit, et `npx playwright install` y est inutile (téléchargement probablement bloqué par le réseau). Dans `playwright.config.ts` : `browserName: 'chromium'` sur tous les projets (y compris iPhone), et `launchOptions.executablePath: process.env.CLAUDE_CODE_REMOTE === 'true' ? '/opt/pw-browsers/chromium' : undefined`. En CI : `npx playwright install --with-deps chromium`.
  - Lancer le serveur via `webServer` (`npm run build && npx vite preview`) pour tester ce qui sera déployé, base `/krazyspell/` comprise.
  - Captures d'écran de vérification : `deviceScaleFactor` de l'appareil, stockées dans `test-results/` (ignoré par git).
- Fin de chaque tâche : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Sessions cloud (claude.ai/code)
- Conteneur neuf à chaque session : le hook `.claude/hooks/session-start.sh` lance `npm ci` s'il y a un `package-lock.json`. Ne pas le contourner par un `npm install` qui réécrirait le lockfile.
- Réseau restreint (registres npm, GitHub ; pas de CDN arbitraire) : aucune dépendance chargée depuis un CDN au runtime, tout passe par npm et le bundle.
- Pousser uniquement sur la branche de travail désignée par la session ; jamais sur `main` directement (bloqué par `.claude/settings.json`).
- Le propriétaire ne peut tester sur téléphone qu'après merge sur `main` (un seul site Pages). Donc : PR petites, mergeables vite, et le jeu reste jouable à chaque merge.

## 9. Skills, règles et personas
| Outil | Quand | Déclenchement |
|---|---|---|
| `/grilling` | Écrire/compléter le GDD, clarifier une idée floue avec le propriétaire | demande ou auto |
| `/conseil` | Avis de personas experts sur une décision | demande seulement |
| `/prototype` | Trancher une question de design avant de l'intégrer | demande ou auto |
| `tdd` | Toute logique non triviale de `src/systems/` | auto |
| `diagnostic` | Bug signalé, rapport `?debug=1`, lenteur | auto |
| `/livrer` | Mettre en ligne (vérifs → merge → Pages → rapport) | auto à la fin de chaque développement, ou demande |
| `/passation` | Repartir dans une nouvelle session | demande seulement |
| `rules/phaser.md`, `rules/simplicite.md` | Code Phaser / tout code | toujours |
- Personas de `/conseil` dans `.claude/agents/` : `game-designer`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`.
- Skills intégrés à Claude Code utiles ici : `code-review` (utilisé par `/livrer`), `simplify`, `security-review`.
- Skill tiers : copie adaptée et figée dans le dépôt, lue en entier avant intégration, licence compatible, provenance dans `.claude/CREDITS.md`. Pas de plugin avec hooks ou scripts non lus.

## 10. Workflow Git
- Branche de travail → PR vers `main` → CI de la PR verte → merge = déploiement automatique. Le skill `.claude/skills/livrer/` fait tout ce trajet (vérifs, PR, attente de la CI, merge, suivi du déploiement, contrôle en ligne, rapport). **Livraison automatique** (décidée par le propriétaire le 2026-12-20) : à la fin de chaque développement qu'il a demandé, l'agent lance `/livrer` lui-même, sans attendre. Le skill s'arrête sans merger si une vérification échoue (lint, tests, build, e2e, revue de code, captures, CI de la PR, déploiement) et l'agent explique ce qui bloque. Hors de ce cas (travail exploratoire, question, prototype jetable), ne pas merger sans demande explicite.
- Commits courts, impératifs, en français (`Ajoute le système de sorts`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 11. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI.
3. Testé par Playwright (mobile + desktop), aucune erreur console.
4. Déployé sur `https://<owner>.github.io/krazyspell/`, points à tester sur téléphone fournis au propriétaire.
