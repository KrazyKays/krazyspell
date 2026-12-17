# AGENTS.md — KrazySpell

Jeu web statique, développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

## 1. Vision du jeu
- Concept, boucle de gameplay, public, plateformes cibles → **`docs/GDD.md`** (source de vérité game design, à créer avec le premier prototype).
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : prototype minimal jouable, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants).
- **Mobile d'abord** : le seul testeur est le propriétaire du dépôt, surtout sur téléphone (portrait par défaut). L'ordinateur doit marcher aussi, mais l'arbitrage se fait en faveur du mobile.

## 2. Stack (par défaut, à ne changer que si le GDD l'exige)
- **TypeScript strict** + **Vite** (build statique dans `dist/`).
- Moteur : **Phaser** (dernière version stable) pour un jeu 2D ; Canvas/DOM natif si le jeu est très simple.
- Tests : **Vitest** (logique), **Playwright** (smoke test : le jeu se charge sans erreur console).
- Node **LTS actuel**, gestionnaire **npm**, `package-lock.json` commité.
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
docs/              # GDD.md, DECISIONS.md
.github/workflows/deploy.yml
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
- Workflow `.github/workflows/deploy.yml` : déclenché sur push `main` + `workflow_dispatch`.
  Jobs : `actions/checkout` → `actions/setup-node` (cache npm) → `npm ci` → lint/test/build → `actions/configure-pages` → `actions/upload-pages-artifact` (`dist/`) → `actions/deploy-pages`.
  Permissions : `contents: read`, `pages: write`, `id-token: write` ; `concurrency: pages`.
- Utiliser les **dernières versions majeures** des actions officielles.
- Vite : `base: '/krazyspell/'` (sinon assets en 404 sur Pages). Chemins d'assets toujours relatifs à `import.meta.env.BASE_URL`.
- Réglage manuel unique (humain) : *Settings → Pages → Source : GitHub Actions*.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments verticaux (une feature complète > trois à moitié).
- Logique de jeu dans `systems/` (pure, testée), rendu dans `scenes/`. Boucle à pas de temps fixe ou `delta`, jamais dépendante du framerate.
- Équilibrage dans `config.ts` uniquement.
- Perf : 60 FPS sur mobile milieu de gamme, bundle initial < 1 Mo hors assets, assets compressés (WebP/OGG/MP3), chargement paresseux.
- Entrées : **Pointer Events** (un seul code pour tactile + souris) + clavier en bonus. Zones tactiles ≥ 44 px, jouable au pouce, aucune info au survol seul.
- Écran : `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, unités `dvh`, marges `env(safe-area-inset-*)` (encoche), `touch-action: none` + `overscroll-behavior: none` sur le jeu (pas de zoom ni de pull-to-refresh), pas de sélection de texte ni de menu contextuel sur appui long.
- `manifest.webmanifest` (`display: standalone`) pour « Ajouter à l'écran d'accueil ». **Pas de service worker** tant qu'il n'est pas demandé (risque de version périmée en cache pendant les tests).
- Pause automatique sur `visibilitychange`. Ne pas compter sur l'API Fullscreen ni le verrouillage d'orientation (non pris en charge sur iPhone).
- Sauvegarde : `localStorage` versionné (`{ version, data }`) avec migration.
- Audio : démarrer après la première interaction utilisateur (politique navigateurs).
- Accessibilité minimale : remapping ou alternatives de touches, volume réglable, pas d'info portée par la seule couleur.
- Pas de code mort, pas de TODO sans issue. Commentaires pour le *pourquoi*, pas le *quoi*.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu doit lui donner les infos lui-même.
- Version visible dans le jeu (hash court du commit injecté au build via `define` dans Vite).
- `?debug=1` : FPS, erreurs JS (`error` / `unhandledrejection`) affichées à l'écran, bouton « Copier le rapport » (version, user agent, taille d'écran, erreurs) à coller dans le chat.
- Playwright avec émulation d'appareils (`devices['iPhone 15']`, `devices['Pixel 7']`) et un profil desktop.
- Fin de chaque tâche : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Conseils de personas (sous-agents)
Sur demande (« fais un conseil sur… »), lancer le skill `/conseil`. Personas disponibles dans `.claude/agents/` : `game-designer`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`.

## 9. Workflow Git
- Branche de travail → PR vers `main` → merge = déploiement automatique.
- Commits courts, impératifs, en français (`Ajoute le système de sorts`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 10. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI.
3. Testé par Playwright (mobile + desktop), aucune erreur console.
4. Déployé sur `https://<owner>.github.io/krazyspell/`, points à tester sur téléphone fournis au propriétaire.
