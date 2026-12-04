# Krazyspell

Un jeu de magie où l'on apprend une **langue inventée en la pratiquant**. Personne ne te
dit ce que veulent dire les mots : tu regardes les professeurs, tu essaies, tu rates,
tu déduis.

▶︎ Jouer : https://krazykays.github.io/krazyspell/

## La boucle de jeu

1. **Cours** : un professeur lance quelques sorts devant toi, sans rien traduire.
2. **Exercices** : un problème concret (allumer des torches, contenir une crue…) à résoudre
   avec les mots connus. Plusieurs solutions possibles ; une étoile récompense les sorts
   les plus courts (en syllabes).
3. **Laboratoire** : un bac à sable libre pour tester ses hypothèses.
4. **Grimoire** : on note ce qu'on pense de chaque mot. Les notes s'affichent en infobulle
   au survol du mot, partout dans le jeu (tuiles, journal, démonstrations…).
5. **Créer ses sorts** : un sort réussi peut recevoir un nom inventé, qui s'emploie ensuite
   comme un mot (seul ou combiné). Chaque sort nommé a un lien de partage qui l'ouvre dans
   le laboratoire d'un autre joueur.
6. **Examen** : trois épreuves sans démonstration, qui exigent des mots jamais enseignés
   (à déduire par le verlan) et scellent certains mots pour forcer d'autres solutions.

## La langue

Grammaire : `GESTE ESSENCE [FORME] [mo ESSENCE]`

- Chaque mot a deux syllabes ; **le verlan donne l'opposé** (et permet de trouver des mots
  jamais enseignés).
- **Répéter un mot** intensifie le sort ; trop de répétitions le rend instable.
- **L'ordre compte** : un sort mal construit rate de façon lisible (il se retourne, se
  répand aux pieds du mage, etc.).

Le lexique complet est dans `src/lang/lexicon.ts` (attention : ça gâche la découverte).

## Développement

```bash
npm install
npm run dev        # serveur local
npm test           # langue, simulation, et chaque exercice est soluble dans son objectif
npm run build && npm run test:e2e   # test de fumée navigateur (Playwright)
```

Organisation :

- `src/lang/` : lexique et analyse des incantations
- `src/sim/` : la grille (automate cellulaire) et l'application des sorts
- `src/game/` : cours, exercices (avec solution de référence testée), déroulé d'un essai
- `src/ui/` : interface (canvas, panneau de sorts, grimoire, écrans)

Le déploiement sur GitHub Pages se fait par GitHub Actions à chaque push sur `main`
(`.github/workflows/deploy.yml`). Dans les réglages du dépôt, *Pages → Source* doit être
sur **GitHub Actions**.
