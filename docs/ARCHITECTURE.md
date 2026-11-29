# Architecture

## Principes

1. **Le moteur est pur.** `src/core/spell.ts` et `src/core/world.ts` n’ont aucune dépendance au DOM : ils se testent en Node et garantissent que la magie est **déterministe** (un même dessin donne toujours le même effet).
2. **Le contenu est de la donnée typée.** Tout ce qui se joue (glyphes, réactions, leçons, énigmes, quêtes, commissions, scènes, lore) est décrit dans `src/data/*` selon les types de `src/core/types.ts`. Ajouter du contenu ne demande pas de toucher au moteur.
3. **Un seul point de mutation.** Toute modification de l’état passe par la classe `Game` (`src/core/game.ts`), qui notifie l’interface et alimente les quêtes par événements.
4. **Pas de framework UI.** L’interface est faite de fonctions qui construisent du DOM (`ui/dom.ts`, helper `h()`), ce qui garde le build léger et sans dépendance d’exécution.

## Flux

```
 joueur ──▶ UI (écran) ──▶ Game.méthode() ──▶ état muté ──▶ emit(événement)
                                                   │              │
                                                   │              ├─▶ progression des quêtes
                                                   │              ├─▶ déclenchement des scènes
                                                   │              └─▶ passage de rang
                                                   ▼
                                         subscribe() ─▶ re-rendu (écrans « live »), sauvegarde
```

- **Lecture d’un sceau** : `readSeal(draft, { glyphLevels })` → `SpellEffect` (statut, élément(s), forme, vecteurs, puissance, durée, stabilité, coût, notes explicatives, signature).
- **Lancer dans une scène** : `castInScene(scene, effect, cibleId, règlesDeLÉnigme)` applique les règles de réaction aux entités ciblées. Les règles propres à l’énigme sont évaluées avant les règles globales (`data/reactions.ts`).
- **Paiement** : `Game.cast(draft)` vérifie et débite l’encre, compte l’usage des glyphes (compréhension), enregistre les signatures inédites (savoir) et émet l’événement `cast`.

## Solveur, générateur, partage (jalon 0.4)

- `core/solver.ts` — `candidateSeals(glyphes)` construit les effets distincts traçables (cercle simple) ; `solvePuzzle(énigme, glyphes)` cherche la solution la moins chère (Dijkstra sur les états de scène, lancers sans effet élagués). Bornes : encre, nombre d’états, nombre de lancers.
- `core/generator.ts` — `generatePuzzle(graine, glyphes, options)` : déterministe ; ne retient que des énigmes résolues par le solveur ; `par` = solution optimale, budget = par + marge.
- `core/share.ts` — codes `SCEAU-…` et `ENIGME-…` (JSON en base64url + somme de contrôle), décodage validé contre les données ; `buildCustomPuzzle` transforme une énigme faite main en `PuzzleDef`.
- `ui/puzzleSource.ts` — une énigme peut être officielle, du jour (`jour-AAAA-MM-JJ-tN`), générée (`aleatoire-graine`) ou faite main (`perso-…`) ; l’écran d’énigme est commun.

## Écrans

| Route | Fichier | Rôle |
|---|---|---|
| `#/atelier` | `ui/screens/atelier.ts` | Tableau de bord : que faire maintenant, quêtes, commissions, encrier, repos |
| `#/lecons`, `#/lecon/<id>` | `ui/screens/lecons.ts` | Liste et lecteur de leçon (dialogue, observation, tracé, quiz, défi) |
| `#/table` | `ui/screens/table.ts` | Table à dessin + banc d’essai |
| `#/grimoire/<onglet>` | `ui/screens/grimoire.ts` | Glyphes, sorts, carnet, règles, codex |
| `#/carte`, `#/lieu/<id>` | `ui/screens/carte.ts` | Carte du Val, lieux, récolte, énigmes |
| `#/enigme/<id>` | `ui/screens/enigme.ts` | Énigme systémique |
| `#/journal` | `ui/screens/journal.ts` | Quêtes |
| `#/defis` | `ui/screens/defis.ts` | Défi du jour, classement, énigmes générées, énigmes faites main |
| `#/editeur/<id>` | `ui/screens/editeur.ts` | Éditeur de scènes vérifié par le solveur |
| `#/duel/<id>` | `ui/screens/duel.ts` | Duel de sceaux |
| `#/reglages` | `ui/screens/reglages.ts` | Confort, export/import, nouvelle partie |

Le composant central `ui/sealEditor.ts` (table à dessin) est réutilisé partout : atelier, défis de leçon (`free: true`), énigmes, commissions.

## Étendre le jeu

| Pour ajouter… | Modifier | Vérifié par |
|---|---|---|
| un glyphe | `data/glyphs.ts` (+ une leçon qui l’enseigne) | `spell.test.ts`, `lessons.test.ts` |
| une fusion / inversion | `data/elements.ts` (+ type `Element`) | `spell.test.ts` |
| une réaction | `data/reactions.ts` ou `rules` d’une énigme | `world.test.ts`, `content.test.ts` |
| une énigme | `data/puzzles.ts` avec sa `solution` de référence | `content.test.ts` rejoue la solution |
| une quête | `data/quests.ts` | `content.test.ts` (références) |
| une commission | `data/commissions.ts` | `content.test.ts` (satisfiabilité) |
| une scène | `data/story.ts` | — |
| une entrée de codex | `data/lore.ts` + récompense `lore` | `content.test.ts` |

## Sauvegarde

`localStorage` (clé `atelier-des-sceaux/sauvegarde`), versionnée (`SAVE_VERSION`). `migrate()` complète toute sauvegarde ancienne avec les valeurs par défaut. L’export/import passe par un code base64 (Réglages).

## Déploiement

Vite produit un site statique avec des chemins relatifs. Le routage par ancre évite toute réécriture d’URL côté serveur, ce qui le rend compatible avec GitHub Pages sous n’importe quel sous-chemin.
