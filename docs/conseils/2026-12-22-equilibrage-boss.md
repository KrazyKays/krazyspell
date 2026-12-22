# Conseil du 2026-12-22 — Équilibrage de la Dévoreuse

Demande du propriétaire : « Parle de l'équilibrage du boss avec le game designer ». Règles en vigueur : rythme du tour (chaque sort une fois par tour) et Enchaînement livrés.

## Constat (simulation, 300 runs, bot qui combine)
Le bot gagne 84 % des runs. Il arrive au boss avec 5,5 PV, gagne la phase 1 en 3,6 tours et la phase 2 en 4,4 tours, sans **jamais perdre un PV** : 0 défaite au boss. La Dévoreuse met environ 10 tours à atteindre le mage, et le répit la renvoie en haut.

## Avis du game designer (résumé)
- **Diagnostic** : la seule menace est l'arrivée en bas ; elle n'oblige jamais à se défendre. La carapace est une taxe d'un maillon, pas un dilemme. Ce n'est pas un problème de PV.
- **Cible pour un bon joueur** : 25 à 35 % de ses défaites au boss, 3 à 5 PV perdus, 4 à 5 tours par phase, une menace dès le 2e tour.
- **A (recommandée)** : *Crachat* annoncé un tour sur deux (2 dégâts, 3 en phase 2), annulé si elle est Gelée (palier 2) ou par une Brume entre elle et le mage ; 100 PV.
- **B** : un Fonceur craché en rangée 3 tous les 3 tours en phase 1 ; régurgités placés bas en phase 2 ; option *Dévorer* (elle mange un ennemi collé à elle : +8 PV).
- **C (référence)** : descente d'une rangée par tour, 120 PV, 4 dégâts ; répit qui ne la remonte que de 2 rangées.

## Mesures (même bot, qui ne cherche pas à annuler le crachat)
| Règles | Victoires | Défaites au boss | PV perdus (phase 1 + 2) | Tours par phase |
|---|---|---|---|---|
| Actuelles | 84 % | 0 | 0 + 0 | 3,6 / 4,4 |
| C : descente 1, 120 PV, 4 dégâts | 64 % | 59 | 0,6 + 0,7 | 4,9 / 4,9 |
| C2 : descente 1, 100 PV | 75 % | 26 | 0,3 + 0,5 | 4,2 / 4,3 |
| A : crachat 2/3, 100 PV | 17 % | 200 | 3,0 + 2,8 | 3,7 / 2,7 |
| A1 : crachat 1/1, 100 PV | 55 % | 87 | 1,7 + 1,8 | 4,0 / 4,3 |
| B : renforts + régurgités bas | 82 % | 4 | 0 + 0,1 | 4,2 / 5,0 |

Lecture : C donne des défaites « tout ou rien » (presque aucun PV perdu, puis la mort quand elle arrive en bas) : c'est le risque de défaite injuste annoncé. A aux chiffres proposés est trop dur, mais le bot n'annule que 2 % des crachats ; un joueur qui gèle ou embrume en annulerait davantage. A1 (crachat 1 dégât) tombe dans la cible de PV perdus. B seul ne change presque rien.
