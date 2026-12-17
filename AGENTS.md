# AGENTS.md — KrazySpell

Jeu web statique, développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

## 1. Vision du jeu
- Concept, boucle de gameplay, public, plateformes cibles → **`docs/GDD.md`** (source de vérité game design, à créer avec le premier prototype).
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : prototype minimal jouable, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants).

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
- Entrées : clavier + souris + **tactile**. Responsive, plein écran, pause si l'onglet perd le focus.
- Sauvegarde : `localStorage` versionné (`{ version, data }`) avec migration.
- Audio : démarrer après la première interaction utilisateur (politique navigateurs).
- Accessibilité minimale : remapping ou alternatives de touches, volume réglable, pas d'info portée par la seule couleur.
- Pas de code mort, pas de TODO sans issue. Commentaires pour le *pourquoi*, pas le *quoi*.

## 7. Workflow Git
- Branche de travail → PR vers `main` → merge = déploiement automatique.
- Commits courts, impératifs, en français (`Ajoute le système de sorts`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 8. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI.
3. Testé dans le navigateur (desktop + viewport mobile), aucune erreur console.
4. Déployé et accessible sur `https://<owner>.github.io/krazyspell/`.
