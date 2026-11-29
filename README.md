# L’Atelier des Sceaux

> *Dans le Val de Vélin, la magie ne se reçoit pas : elle se dessine.*

Un **RPG éducatif de magie par glyphes**, jouable dans le navigateur, inspiré dans son esprit de *Witch Hat Atelier* (la magie comme artisanat dessiné, l’apprentissage en atelier, la responsabilité des Interdits) mais avec un univers, des personnages et un système entièrement originaux.

Tu entres comme apprenti·e à l’atelier de la Plume Haute. Tu y apprends des glyphes, tu comprends leurs lois — stabilité, harmonies, conflits, fusions, inversions — et tu inventes tes propres sorts pour résoudre les problèmes de la vallée, pendant que la Source d’Encre de Brumeval se tarit et que des sceaux gris apparaissent dans la vallée.

## Jouer

- **En ligne** : déployé automatiquement sur GitHub Pages à chaque push sur `main` (voir *Déploiement*).
- **En local** :

```bash
npm install
```

```bash
npm run dev
```

## Ce que contient la version jouable (actes 1 à 3, jalon 0.6)

| Système | Contenu |
|---|---|
| **Glyphes** | 29 glyphes en 4 familles (8 cœurs, 4 formes, 4 vecteurs, 13 modulateurs), chacun avec tracé, coût, stabilité, harmonies/conflits, 3 propriétés révélées par la compréhension, et lore |
| **Moteur de sceaux** | Lecture déterministe : cercle, encre, adjacence dans l’anneau, tension avec le cœur, contradictions, fusions (11 éléments composés), inversions, puissance, durée, coût. Chaque point de stabilité est expliqué à l’écran |
| **Monde systémique** | ~70 règles de réaction (feu, eau, givre, vent, pierre, lumière, sève et leurs dérivés) sur des entités à tags : plusieurs solutions possibles à chaque problème |
| **Leçons** | 14 leçons (observer → tracer → comprendre → appliquer) avec tracé des glyphes au doigt/à la souris, quiz de raisonnement et défis à la table à dessin |
| **Table à dessin** | Éditeur de sceaux (clic ou glisser-déposer), visualisation des harmonies/conflits, lecture en direct, banc d’essai bac-à-sable, grimoire de sorts |
| **Énigmes** | Scènes à objectifs, budget d’encre, 3 étoiles (résolution, propreté, élégance) |
| **Progression** | 5 rangs, savoir, compréhension des glyphes (appris → étudié → maîtrisé), cercles double et étoilé, déblocage de lieux |
| **Économie** | Encre (réserve + ration quotidienne de la Source), 7 matériaux récoltés par lieu, 5 recettes d’encre dont 3 encres spéciales aux effets distincts |
| **Rejouabilité** | Commissions quotidiennes tirées de façon reproductible, étoiles d’énigmes, solutions multiples, carnet de découvertes, signatures de sorts |
| **Artisanat (0.2)** | Tête du sceau (l’ordre compte), ligatures (deux glyphes par emplacement), météo qui favorise certains éléments, 6 outils de pupitre, 25 défis de virtuosité |
| **Acte 2 (0.3)** | Glyphes Écho, Voile, Mémoire, Temps ; duels de sceaux non violents (lire, contrer, parer, renvoyer, leurrer) ; encres qui vieillissent ; Col des Échos, Monastère des Copistes, Cime des Vents |
| **Communauté (0.4)** | Défi du jour commun (graine = date) avec classement d’élégance et série ; énigmes générées à l’infini et prouvées faisables par un solveur ; éditeur de scènes ; partage de sceaux (ex-libris) et d’énigmes par code |
| **Acte 3 (0.5)** | Hameaux gris, Concile, Source sous la Cime ; choix de scène, sept mains, sceau final moral (pacte, ancrage ou effacement) et épilogue composé ; son synthétisé, voix, contraste renforcé, interface en anglais |
| **Transmission (0.6)** | Jeu entièrement jouable en anglais ; Nouvelle partie + (grimoire conservé, glyphes qui reviennent au niveau atteint, énigmes remixées à chaque cycle) ; énigmes « la main sûre » à stabilité minimale |
| **Narration** | 9 personnages, 3 chapitres, scènes dialoguées, codex de 36 pages, Trois Interdits inscrits dans les règles mêmes du moteur |

## Développement

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification des types + build de production dans `dist/` |
| `npm test` | Tests unitaires (moteur, contenu, leçons, énigmes, économie) |
| `npm run test:e2e` | Test de fumée navigateur (après `npm run build`, nécessite Playwright) |

Pile : **TypeScript + Vite**, sans framework UI ni dépendance d’exécution. Le jeu est une application statique : tout tient dans `dist/`.

## Structure

```
src/
  core/        moteur pur, testable sans navigateur
    types.ts     contrat de données (tout le contenu est typé)
    spell.ts     lecture déterministe des sceaux
    world.ts     simulation des scènes (réactions à tags)
    game.ts      état, progression, quêtes, commissions, narration
    trace.ts     évaluation du tracé des glyphes
    save.ts      sauvegarde locale, export/import
  data/        contenu : glyphes, éléments, réactions, leçons, énigmes, quêtes, commissions, lore, scènes
  ui/          interface (DOM natif) : coquille, table à dessin, scènes, écrans
  styles/      feuille de style (thème parchemin, mode sombre automatique)
tests/
  unit/        Vitest
  e2e/         test de fumée Playwright
docs/          bible du conseil, game design, pédagogie, lore, architecture, roadmap, QA
```

## Documentation

- [docs/COUNCIL.md](docs/COUNCIL.md) — le conseil de conception et la bible partagée (identifiants contractuels)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — architecture et extension du jeu
- [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) — boucle de jeu, système de magie chiffré, économie
- [docs/PEDAGOGY.md](docs/PEDAGOGY.md) — approche pédagogique et carte des compétences
- [docs/LORE.md](docs/LORE.md) — l’univers du Val de Vélin
- [docs/ROADMAP.md](docs/ROADMAP.md) — feuille de route
- [docs/QA.md](docs/QA.md) — stratégie de test

## Déploiement

Le workflow `.github/workflows/deploy.yml` vérifie les types, lance les tests, construit et publie sur GitHub Pages à chaque push sur `main`.
Activation, une seule fois : *Settings → Pages → Build and deployment → Source : GitHub Actions*.
Le build utilise des chemins relatifs (`base: './'`) et un routage par ancre (`#/…`) : il fonctionne sous n’importe quel sous-chemin, sans configuration.
