---
name: conseil
description: Réunit un conseil d'experts nommés (game designers, développeurs, artistes…) pour donner leur point de vue sur une question du projet, d'après leurs positions publiques sourcées. À lancer seulement quand l'utilisateur demande un conseil ou l'avis de personnes précises.
disable-model-invocation: true
argument-hint: "<question> avec <personne 1>, <personne 2>…"
---

# Conseil d'experts

Objectif : obtenir des perspectives utiles et **fiables** sur une décision, sans inventer ce que ces personnes ont dit.

## 1. Cadrer
- Reformuler la question en une phrase et rappeler le contexte utile (`docs/GDD.md`, état actuel du jeu, `docs/DECISIONS.md`).
- Membres : ceux que l'utilisateur nomme. S'il n'en nomme pas, en proposer 3 à 5 aux approches complémentaires et lui laisser valider.

## 2. Documenter chaque membre
- Chercher d'abord dans `docs/conseils/MEMBRES.md` ; sinon faire une recherche web et ajouter le profil.
- Sources acceptées : conférences (GDC…), livres, articles ou interviews signés, postmortems, œuvres publiées. Pas de forum anonyme, pas de citation sans source.
- Profil = 3 à 6 principes de design ou de travail, chacun avec un lien.
- Personne peu documentée publiquement ou privée : demander à l'utilisateur ce qu'il veut que cette personne apporte, et le noter comme « fourni par l'utilisateur ».

## 3. Délibérer
- Chaque membre donne son avis **en appliquant ses principes sourcés** à notre question : avis, risque principal repéré, une recommandation concrète.
- Écrire « perspective inspirée de X », jamais « X dit » ; pas de fausse citation ni d'imitation de style.
- Faire ressortir les désaccords : c'est là que se trouve l'intérêt d'un conseil.

## 4. Synthétiser
- Points d'accord, désaccords et arbitrages possibles, puis 1 à 3 recommandations classées par impact / effort, adaptées à un jeu web mobile testé par une seule personne.
- La décision revient à l'utilisateur : ne rien implémenter avant sa validation.

## 5. Archiver
- Compte rendu : `docs/conseils/AAAA-MM-JJ-<sujet>.md` (question, membres, avis, synthèse, sources).
- Une fois la décision prise : une ligne dans `docs/DECISIONS.md` et mise à jour du GDD si besoin.
- Réponse dans le chat : uniquement la synthèse et le lien vers le compte rendu.
