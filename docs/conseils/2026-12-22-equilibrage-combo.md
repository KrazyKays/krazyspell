# Conseil du 2026-12-22 — Réservoir et combo à 3 maillons trop fort

Demande du propriétaire, après avoir joué la tranche 3c-2 : « La relique qui donne max 13 mana remplit la réserve, c'est normal ? » et « un sort Impact → Flamme → Givre ou Impact → Flamme → Foudre suffit à gagner facilement la partie ».

## Mesures (bot de simulation, 300 runs, non commité)
Bot naïf : ne lance qu'un seul sort, à chaque tour où le mana suffit, sur l'ennemi le plus avancé ; défend le chemin le plus proche ; prend la 1re récompense ; ne change jamais de grimoire.

| Règles | Impact → Flamme → Givre | Impact → Flamme → Foudre | Impact → Flamme |
|---|---|---|---|
| Actuelles (élément 1 mana, départ 3) | 80 % (1,9 tour/combat) | 74 % | — |
| Élément 2 mana, départ 3 | 3 % | 0 % | 2 % |
| Élément 2 mana, départ 5 | 9 % | 2 % | 3 % |

Toutes les défaites ont lieu pendant le siège, presque aucune au boss.

## Avis du game designer (résumé)
- **Réservoir** : ne fait que relever le plafond ; le seul « plein » est le répit de la Dévoreuse (règle voulue), mais rien ne l'explique à l'écran. Relique peu utile tant qu'un combo à 3 mana se lance chaque tour. Alternative : « commence chaque combat à 6 mana (plafond 13) ».
- **Diagnostic** : coût du combo (3) = mana gagné par tour (3), donc aucun arbitrage ; et la réaction (4 dégâts non multipliés) suffit à tuer : même à ×1, 2 + 2 + 4 = 8 = PV max d'un ennemi normal. Baisser le multiplicateur ne règle rien et pénalise les gros sorts.
- **Options classées** : A. un élément coûte 2 mana (le combo passe à 5) ; B. PV ennemis +1 tous les 2 combats, en complément ; C. (rejetée) Choc 3 et mana 2 par tour.
- **Cibles** : bot naïf 10-25 %, Impact → Flamme seul ≤ 5 %, bot qui combine (garde son mana pour un sort de 4-5 maillons face à 3 ennemis ou plus, prend les reliques) 55-75 % ; 3-4 tours par combat.
- **Recommandation** : éléments à 2 mana, Réservoir qui fait partir à 6, puis remesurer ; B seulement si le bot naïf dépasse 25 %.
