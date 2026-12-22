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

## Second tour (même jour) : le propriétaire veut du dynamisme
Retour du propriétaire : remplir le mana au répit permet de tuer la Dévoreuse en un tour ; il préfère **plusieurs sorts par tour et des monstres plus solides** plutôt que des sorts plus chers lancés un tour sur deux ; il demande un bot qui réfléchit un minimum.

**Bot « réfléchi »** : compose son grimoire depuis l'inventaire, de deux façons (réactions concentrées ou un élément par sort), et garde la meilleure ; à chaque lancer il essaie tous ses sorts sur toutes les cibles et garde le meilleur coup ; plusieurs sorts par tour ; prend reliques et éléments+, achète chez le marchand, se soigne. Le bot naïf répète Impact → Flamme → Givre.

**Idées du game designer** : 1) un emplacement du grimoire ne sert qu'une fois par tour ; 2) une réaction rend 1 mana ; 3) un kill rend 1 mana (max 2/tour) ; 4) état posé par un sort et consommé par un autre dans le même tour = +2 dégâts ; 5) relancer le même sort dans le tour coûte +1. Répit : le mana repart à sa valeur de départ. Cibles : naïf 5-20 %, réfléchi 55-70 %, 3-4 tours/combat, 2-3 sorts/tour, mana restant ≤ 2.

**Mesures (300 runs, répit au mana de départ sauf « actuel »)**

| Règles | Réfléchi | Naïf | Tours/combat | Sorts/tour | Mana restant |
|---|---|---|---|---|---|
| Actuelles | 97 % | 78 % | 1,7 | 1,2 | 0,8 |
| A : +5/tour, départ 5, plafond 12, PV ×2,5, boss ×2 | 94 % | 93 % | 1,8 | 1,6 | 1,2 |
| B : +6/tour, départ 6, plafond 12, PV ×3, Choc 3, boss ×2,5, budget +2 | 85 % | 67 % | 2,0 | 2,0 | 1,0 |
| C : +4/tour, départ 4, PV ×2, boss ×2 | 79 % | 72 % | 2,1 | 1,3 | 1,2 |
| A + 1 emplacement 1×/tour | 64 % | 8 % | 2,7 | 1,3 | 3,6 |
| B + 1 emplacement 1×/tour | 25 % | 0 % | 3,6 | 1,5 | 5,4 |
| C + 1 emplacement 1×/tour | 69 % | 26 % | 2,3 | 1,2 | 2,0 |
| **A + 1×/tour, PV ×3, kit + Sève + Impact** | **75 %** | **4 %** | **2,6** | **1,6** | **1,5** |

Constats : sans la règle « une fois par tour », plus de mana et plus de PV ne séparent pas le naïf du réfléchi (répéter le combo reste optimal). Avec elle, le naïf s'effondre, mais le kit de départ (2 éléments) ne permet qu'un vrai sort : le mana reste inutilisé, d'où l'ajout d'une Sève et d'un Impact au kit. L'idée 3 (mana sur kill) ne change rien de mesurable. Le boss ne fait presque jamais perdre le bot réfléchi : à revoir ensuite.
