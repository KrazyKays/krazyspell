# Assurance qualité & UX

Ce document est tenu par le siège **QA & UX** du conseil (voir [COUNCIL.md](COUNCIL.md)).
Il décrit comment le jeu est testé, ce qui a été vérifié en jouant réellement dans un navigateur,
les défauts trouvés et corrigés, et ce qui reste à améliorer.

## 1. Stratégie de test

Quatre étages, du plus rapide au plus réaliste :

| Étage | Fichiers | Ce qu’il garantit |
|---|---|---|
| **Unitaires du moteur** | `tests/unit/spell.test.ts`, `world.test.ts`, `trace.test.ts` | Lecture déterministe des sceaux (stabilité, harmonies, conflits, fusions, inversions, puissance, encre), réactions à tags, portée des formes, évaluation du tracé (fidèle / incomplet / gribouillis). |
| **Contenu** | `tests/unit/content.test.ts`, `lessons.test.ts` | Toutes les références croisées (glyphes, lieux, quêtes, lore) existent ; **chaque énigme est rejouée avec sa solution de référence** et doit être résolue dans son budget ; chaque commission est satisfiable ; chaque défi de leçon est réalisable avec les seuls glyphes connus à ce moment ; les chiffres cités dans les leçons correspondent à `readSeal`. |
| **Partie simulée** | `tests/unit/playthrough.test.ts` | Un joueur automatique suit les leçons, résout les énigmes, honore les commissions, récolte, prépare l’encre, se repose : il doit finir l’acte 1 sans blocage ; les commissions d’un jour sont reproductibles. |
| **Non-régression QA** | `tests/unit/qa.test.ts` | Un test par bug trouvé en jouant (commissions du jour 1, import de sauvegarde, portée des sceaux côté interface). |
| **Fumée navigateur** | `tests/e2e/smoke.mjs` | Le build de production démarre ; nouvelle partie, prologue, **première leçon avec un vrai tracé à la souris** (un gribouillis doit échouer, un tracé fidèle doit réussir), quiz ; table à dessin (refus d’un contact hors de portée sans dépense d’encre, puis bougie allumée) ; tous les écrans principaux ; reprise sur mobile 390 px ; aucune erreur console. Captures dans `tests/e2e/screenshots/`. ~13 s. |

### Lancer les suites

```bash
npm run typecheck          # tsc --noEmit
npm test                   # Vitest : moteur, contenu, partie simulée, non-régression (~1 s)
npm run build              # types + build de production dans dist/
npm run test:e2e           # fumée Playwright sur dist/ (après le build)
```

Le test e2e choisit un port libre et lance `vite preview` directement avec Node, ce qui garantit
qu’il teste le build courant et ne laisse aucun serveur orphelin. Playwright et Chromium doivent
être installés (globalement ou localement). La CI (`.github/workflows/deploy.yml`) exécute
`typecheck`, `test` et `build` ; la fumée e2e reste locale.

### Explorer à la main (ou par script)

`window.__atelier` expose l’`App`, et `__atelier.game` la partie. Pour préparer un état :

```js
const g = __atelier.game;
['flamme', 'rayon', 'onde'].forEach((id) => g.learnGlyph(id));
g.grant({ savoir: 200, ink: 30 });
g.changed();            // re-rendu + sauvegarde
```

## 2. Matrice des parcours testés

Joué dans Chromium (Playwright) en 1360×900, 1280×860 sombre, 390×844 tactile clair et sombre.
« Auto » = couvert par la fumée e2e ou un test unitaire ; « Manuel » = joué par script d’exploration
et vérifié sur captures.

| # | Parcours | Manuel | Auto | Résultat |
|---|---|---|---|---|
| 1 | Nouvelle partie → prologue (13 répliques) au clic et au clavier (Entrée) | ✔ | ✔ | OK |
| 1 | Leçon 1 complète : dialogues, observation, **tracé réel ×3**, 3 quiz, récompense | ✔ | ✔ | OK après correctif (gribouillis accepté, voir B1) |
| 1 | Leçon 2 : deux défis à la table compacte, mauvais puis bon sceau, exigences en direct | ✔ | — | OK |
| 2 | Palette : clic (cœur puis anneau), glisser-déposer vers un emplacement précis | ✔ | — | OK |
| 2 | Glisser un non-cœur au centre → refus expliqué | ✔ | — | OK |
| 2 | Déplacer un glyphe posé vers un autre emplacement (souris) | ✔ | — | OK (souris) ; impossible au doigt (D1) |
| 2 | Retrait par clic et par clavier (Entrée/Suppr) | ✔ | ✔ | OK |
| 2 | Cercle / encre (listes), lecture, notes, jauge | ✔ | — | OK |
| 2 | Consigner au grimoire, recharger depuis le grimoire | ✔ | — | OK |
| 2 | Banc : cible requise, Sphère sans cible, estompage hors de portée | ✔ | ✔ | OK |
| 2 | Contact sur cible lointaine | ✔ | ✔ | Corrigé (B2) |
| 3 | Énigme rang 0 « Les premières lueurs » via l’UI : ★★★, modale, retour au lieu | ✔ | ✔ (solution rejouée) | OK |
| 3 | Énigme « La roue arrêtée » (6 glyphes donnés) : sceau gris, Élan amplifié, budget d’encre épuisé | ✔ | ✔ | OK |
| 4 | Commission : ouvrir, sceau insuffisant (refus), remettre, Échap | ✔ | ✔ (simulée) | OK ; commissions absentes le jour 1 corrigé (B3) |
| 5 | Encrier : récolter la suie, préparer l’encre commune, se reposer (jour 2, ration, nouvelles commissions) | ✔ | ✔ (simulée) | OK |
| 6 | Grimoire (5 onglets), carte, lieux (ouvert / verrouillé), journal, leçons | ✔ | ✔ | OK après correctif (B4) |
| 6 | Réglages : export, import illisible, import d’un JSON quelconque, import valide, nouvelle partie | ✔ | ✔ (unitaire) | Corrigé (B5) |
| 6 | Rechargement sur une route profonde → « Reprendre » → même route | ✔ | ✔ | OK |
| 7 | Mobile 390×844 : en-tête, table à dessin, énigme, lecture, banc | ✔ | ✔ | Corrigé (B6, B7) ; défauts restants D1, D4 |
| 7 | Mode sombre : sceau, répliques, en-tête | ✔ | — | Corrigé (B8) |
| 8 | Focus clavier visible, noms accessibles, contrastes (audit scripté) | ✔ | — | Corrigé (B9, B10) ; restants D5 |
| — | Erreurs console (`pageerror`, `console.error`) sur tous les parcours | ✔ | ✔ | Aucune |

## 3. Bugs trouvés et corrigés

| # | Gravité | Défaut | Correctif |
|---|---|---|---|
| B1 | Haute | **Un gribouillis réussissait le tracé.** Les glyphes occupent une grande partie du carré 0–100 : des traits au hasard sur toute la feuille atteignent couverture ≥ 75 % et précision ≥ 60 %. Mesuré sur 22 glyphes : de 0 à 40 gribouillis aléatoires sur 40 acceptés selon le glyphe (35/40 ou plus pour la moitié d’entre eux). Les essais ratés s’accumulant sur la feuille, réessayer sans effacer finissait toujours par « réussir ». | `core/trace.ts` : nouveau critère `MAX_INK_RATIO = 2.5` (longueur tracée / longueur du modèle). 0 gribouillis accepté, 100 % des tracés fidèles ou maladroits (décalage ±4, tremblement ±3) acceptés, repasser deux fois reste permis. Message dédié dans `ui/tracer.ts`. Tests dans `trace.test.ts` et la fumée e2e. |
| B2 | Moyenne | **Un sceau de contact lancé sur une cible lointaine dépensait l’encre** (et comptait comme échec dans une énigme, coûtant une étoile) pour un simple « hors de portée ». | `ui/sceneView.ts` `outOfReach()` ; `table.ts` et `enigme.ts` bloquent le lancer avec l’explication pédagogique, sans rien dépenser. |
| B3 | Moyenne | **Aucune commission le jour 1** : elles ne sont tirées qu’au repos, et l’atelier affichait « Toutes les commissions du jour sont honorées » après la première leçon. | `core/game.ts` `learnGlyph` : le premier glyphe appris tire les commissions du jour (déterministe, une seule fois). |
| B4 | Basse | Grimoire : les cartes des glyphes inconnus mettaient « ??? » et le texte dans une colonne de 60 px (3 enfants dans une grille à 2 colonnes). | `ui/screens/grimoire.ts` : corps enveloppé dans `.gc-body`. |
| B5 | Haute | **Importer un JSON valide qui n’est pas une sauvegarde écrasait la partie** par une partie vierge « Apprenti·e », sans confirmation. | `core/save.ts` `looksLikeSave()` + erreur ; `reglages.ts` demande confirmation (« partie de X, jour N remplacée par… »). |
| B6 | Moyenne | Mobile : la jauge de savoir et le rang étaient écrasés à 0 px dans l’en-tête. | CSS : marque + ressources sur la 1ʳᵉ ligne, rang et jauge sur la 2ᵉ. |
| B7 | Moyenne | Mobile : la palette (4 familles empilées) repoussait le sceau à ~1 100 px ; on plaçait un glyphe sans voir le résultat. | CSS : palette en bandeau horizontal défilant sous 760 px. |
| B8 | Haute | Mode sombre : le cadre du sceau et les glyphes posés (encre commune `#2b2440`, encre nocturne) étaient quasi invisibles ; les noms des personnages (couleurs sombres) illisibles ; un halo clair en haut à gauche noyait le rang et les sous-titres. | Couleur d’affichage des encres via `--seal-ink-<id>` (commune = `--ink`) ; couleurs de personnage via `--who`, éclaircies par `color-mix` en sombre ; halo `--glow` adapté au thème. |
| B9 | Basse | Contraste : `--muted` à 4,1–4,47:1 sur le papier ; badges illisibles en sombre (2,65:1) ; leçons verrouillées à 2:1. | `--muted` assombri (≥ 4,5:1), texte de badge sombre en mode sombre, opacités des éléments verrouillés relevées. |
| B10 | Basse | Modales : le focus restait derrière la commission ouverte et ne revenait pas au bouton d’origine. | `ui/common.ts`, `ui/app.ts` : focus dans la boîte à l’ouverture, retour au déclencheur à la fermeture. |
| B11 | Basse | Les notifications (jusqu’à 5, 4 s) couvraient et **bloquaient** les boutons « Lancer » / « Continuer » en bas à droite. | `.toasts { pointer-events: none }`, 4 notifications au plus. |
| B12 | Outillage | `tests/e2e/smoke.mjs` lançait Vite via `npx` : `kill()` laissait un `vite preview` orphelin sur le port 4179, et les exécutions suivantes testaient silencieusement ce vieux serveur. | Port libre, Vite lancé avec Node, attente active du serveur. |

Aucune donnée de `src/data/*.ts` ni règle chiffrée de `core/spell.ts` n’a été modifiée.

## 4. Défauts connus restants

| # | Défaut | Impact |
|---|---|---|
| D1 | Au doigt, on ne peut ni glisser depuis la palette ni déplacer un glyphe posé (glisser-déposer HTML5 et `pointerup` capturé par l’élément d’origine) : le tactile n’a que « toucher pour placer au premier emplacement libre ». Idem au clavier. | Moyen : l’ordre de l’anneau (adjacences !) se règle en retirant/replaçant. |
| D2 | Tracé : pour les glyphes à plusieurs traits courts (Lueur, Givre, Liaison…), tracer ~60 % de chaque trait suffit encore (tolérance 9 en couverture). | Faible ; choix pédagogique à arbitrer avec le siège Pédagogie (`MIN_COVERAGE` 0,75 → 0,85 ramène de 11 à 4 les glyphes concernés, sans faux refus mesuré sur les tracés fidèles). |
| D3 | Énigme : quand l’encre allouée ne suffit plus, le bouton « Lancer » reste actif (simple message) ; seule issue : « Recommencer ». La commission laisse aussi « Remettre » actif si les exigences ne sont pas remplies. | Faible. |
| D4 | Mobile : le déroulé (« Ce qui s’est passé ») est loin sous le bouton « Lancer » ; on ne voit l’effet que par les notifications. | Moyen. |
| D5 | Modales sans piège à focus (Tab peut sortir de la boîte) ; le canevas de tracé n’a pas d’alternative clavier autre que « Passer le tracé ». | Faible. |
| D6 | Quitter une leçon ou recharger la page perd la progression de la leçon (annoncé dans le lien « Quitter »). | Faible. |
| D7 | Après un import, la page revient à l’écran titre : il faut cliquer « Reprendre ». | Très faible. |
| D8 | Sur grand écran, les notifications masquent encore visuellement le bas de la lecture pendant ~4 s (elles ne bloquent plus le clic). | Faible. |

## 5. Recommandations UX (par priorité)

1. **Placement « armé » au toucher et au clavier** (D1) : toucher un glyphe de la palette l’arme, toucher un emplacement l’y pose ; toucher deux glyphes posés les échange. Une seule interaction pour souris, doigt et clavier.
2. **Résultat du lancer près du bouton** (D4) : afficher la dernière ligne du déroulé sous « Lancer » (ou faire défiler vers le banc) sur mobile.
3. **Désactiver les actions impossibles avec la raison en clair** (D3) : « Lancer » grisé quand l’encre de l’énigme manque, « Remettre » grisé tant qu’une exigence n’est pas remplie (la liste est déjà affichée).
4. **Notifications groupées** (D8) : regrouper les gains d’un même événement (« Leçon terminée : +10 savoir, +6 encre, glyphe Flamme ») et les placer en haut à droite sur grand écran.
5. **Arbitrer la tolérance du tracé** (D2) avec le siège Pédagogie, outil de mesure : voir la méthode en § 2 (échantillonnage des chemins SVG, tracés fidèles bruités vs gribouillis).
6. **Accessibilité** (D5) : piège à focus dans les modales, `aria-describedby` reliant les emplacements du sceau aux notes de lecture.
7. **Fumée e2e en CI** : ajouter l’installation de Chromium au workflow et y lancer `npm run test:e2e`.


## Suivi après la revue QA (coordination)

- **Déplacement au doigt / au clavier** : corrigé. Activer un glyphe posé le « prend en main » ; activer un autre emplacement l'y déplace (échange) ; l'activer à nouveau le retire ; `Suppr` retire directement, `Échap` annule. Couvert par le test de fumée.
- **Couverture minimale du tracé** relevée à 0,85, comme recommandé (aucun tracé fidèle refusé dans les mesures QA).
- **Test de fumée navigateur ajouté à la CI** (`.github/workflows/deploy.yml`).
- Restent ouverts (reportés au jalon 0.2, voir `ROADMAP.md`) : résultat du lancer affiché près du bouton sur mobile, boutons désactivés avec raison explicite (énigme sans encre, commission non conforme), piège à focus des modales, regroupement des notifications.
