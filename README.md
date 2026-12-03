# Les Arpenteurs

Un jeu de magie **tracée** sur une grille, pensé pour le **téléphone** (le doigt d’abord, la souris
aussi). Le joueur dessine son sort de A à Z : la position, la forme et la taille du tracé décident de
la zone de la grille sur laquelle il agit. Aucun aperçu de l’effet n’est jamais affiché : on apprend
ce que font les glyphes en cours et à l’entraînement, puis on compose ses propres sorts.

Public visé : adultes, joueurs occasionnels à réguliers.

## État : prototype, jalons P0 et P1 (0.8.0)

La feuille d’essai est jouable :

- tracé au doigt, à la souris ou au stylet sur une grille 9×9 (repli 7×7) ;
- un contour fermé se **cale sur la grille** à la levée du doigt ; un trait ouvert reste pâle et n’est pas lu ;
- deux doigts pour déplacer ou zoomer, toucher à deux doigts ou Ctrl+Z pour annuler, appui long pour
  effacer un tracé, loupe d’écriture, jauge d’encre ;
- dans un contour, les **14 glyphes** sont reconnus (quels que soient leur rotation, l’ordre et le sens
  des traits) et **se nettoient** en leur forme propre, sans nom ni couleur ; une **flèche** qui part
  d’un contour se redresse sur la grille ; si deux formes sont possibles, le joueur choisit ;
- écran de mesure (`#/mesures`) : taille réelle d’une case, usage de la loupe, fluidité, verdict
  9×9 / 7×7, export manuel des mesures (rien ne quitte l’appareil) ;
- étalonnage (`#/calibration`) : 105 tracés à recopier, qui mesurent la reconnaissance sur ta main et
  peuvent devenir des modèles personnels.

Les jalons suivants (reconnaissance des glyphes, lancer et simulation, énigmes, cours et carnet, test
utilisateur) sont décrits dans [`docs/v2/PROTOTYPE.md`](docs/v2/PROTOTYPE.md) § 6.

## Conception

Les documents de conception sont dans [`docs/v2/`](docs/v2/) :

| Document | Sujet |
|---|---|
| [`BRIEF.md`](docs/v2/BRIEF.md) | Cadre commun et révision du porteur (R1–R7), qui fait autorité |
| [`CONSEIL.md`](docs/v2/CONSEIL.md) | Synthèse, arbitrages et décisions du porteur |
| [`MAGIE.md`](docs/v2/MAGIE.md) | Système de magie : glyphes, contours, encre, énigmes |
| [`PEDAGOGIE.md`](docs/v2/PEDAGOGIE.md) | Apprentissage : cours, veillées, table à sable, carnet |
| [`UNIVERS.md`](docs/v2/UNIVERS.md) | Univers et récit |
| [`INTERACTION.md`](docs/v2/INTERACTION.md) | Saisie, ergonomie, accessibilité |
| [`PROTOTYPE.md`](docs/v2/PROTOTYPE.md) | Architecture, tests, plan de production |

## Développement

```bash
npm install
npm run dev        # serveur local ; ajouter -- --host pour l’ouvrir depuis un téléphone du même réseau
npm run typecheck
npm test           # tests unitaires du moteur
npm run build
npm run test:e2e   # test de fumée Playwright sur le build (toucher 390×844 et souris)
```

TypeScript strict, Vite, Vitest, aucune dépendance d’exécution. Le moteur (`src/core`) est pur et
déterministe : arithmétique entière, aucun accès au navigateur. L’interface est dans `src/ui`.

## Déploiement

Chaque push sur `main` lance les tests, le build et le déploiement sur GitHub Pages
(`.github/workflows/deploy.yml`).

L’ancien jeu (*L’Atelier des Sceaux*, 0.6) a été retiré ; il reste dans l’historique git
(commit `7612d93`).
