# Conseil du 2026-12-21 : états à paliers et Retarder

Pendant le `/grilling` sur la grammaire des sorts. Membre : `game-designer`, à la demande du propriétaire.

## Questions
1. **États à paliers** (idée du propriétaire). Un premier Givre ne pose qu'un état léger ; un second paralyse la cible un tour, puis elle fond. Même logique pour la Sève. Deux lectures possibles :
   - L1 : le premier Givre pose littéralement Mouillé.
   - L2 : il pose un état « Givré » qui réagit comme le Givre actuel.
2. **Retarder** : comment lui donner un vrai intérêt (piège qui reste tout le combat, contrepartie : la menace du siège avance) ?

## Avis du game designer (résumé fidèle)
**Paliers.** Oui, en lecture L2, et seulement pour Givre et Sève (les éléments de contrôle).
- L1 appauvrit les réactions : Choc thermique, Éclats et Ronces gelées disparaissent.
- Givré n'a pas d'effet propre et réagit comme le Givre. Givre sur Givré donne Gelé (ni déplacement ni attaque pendant 1 tour), puis la cible fond en Mouillé, ce qui nourrit Conduction et Brume.
- Gel prolongé devient « Mouillé + Givre = Gelé direct ». Par symétrie : Mouillé + Sève = Entravé direct.
- Amplifier compte pour deux applications.
- Ne pas généraliser à la Flamme ni à la Foudre. Palier affiché par un pictogramme à crans, pas par la couleur seule.
- Risque : un premier palier trop mou ; un palier illisible sur téléphone.

**Retarder.**
- Le piège reste tout le combat, sert une seule fois, et se déclenche quand un ennemi entre sur la case (même poussé ou attiré).
- Il met en attente le maillon modifié et toute la suite du sort, avec le multiplicateur figé au lancement.
- Au plus 2 pièges actifs ; un troisième remplace le plus ancien. Les ennemis ne les évitent pas.
- Les combats qui traînent exprès ne sont pas un vrai risque (usage unique, plafond, siège qui avance). Le vrai risque est la confusion avec les états de case.
- Visuel distinct (rune) et aperçu dans l'éditeur.

## Synthèse
Avis retenu comme base des questions du tour 2 du grilling. Décision du propriétaire : voir `docs/DECISIONS.md`.

## Réplique : Retarder placé avant les maillons différés
Proposition du propriétaire : `Impact → Retarder → Flamme → Givre` (« à partir d'ici, c'est différé ») plutôt que Retarder sous le maillon qu'il vise.

Avis du game designer :
- D'accord : ça se lit de haut en bas, comme la chaîne.
- `Impact → Givre → Retarder → Flamme` amorce la case tout de suite et la déclenche plus tard : un vrai plus.
- Un seul Retarder par sort, rangé dans une catégorie « Délai » à part (coupure visuelle dans l'éditeur). Coût : 1 mana, hors multiplicateur.
- Risque : l'amorçage expire (état de case, 2 tours) alors que le piège reste, et le combo rate sans explication. Il propose d'afficher les éléments en attente sur la case, de griser la partie différée dans l'aperçu, et de refuser un deuxième Retarder.

## Correction du propriétaire
L'exemple `Impact → Givre → Retarder → Flamme` est un mauvais piège : le Givré posé sur la case expire après 2 tours, alors que la Flamme reste en attente. `Impact → Retarder → Givre → Flamme` déclenche le Choc thermique à coup sûr, quel que soit le tour. La partie placée au-dessus de Retarder sert donc à un effet immédiat (blesser maintenant, piéger ensuite), pas à amorcer un combo.
