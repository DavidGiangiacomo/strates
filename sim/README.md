# Simulateur d'équilibrage

Fait tourner la logique d'une strate sans rendu, sous Node ([#23](https://github.com/DavidGiangiacomo/strates/issues/23)). Il n'importe que des dossiers `logique/`.

- `joueurs/surface.ts` : un joueur automatique pour la surface, qui clique puis achète toujours ce qui se rembourse le plus vite. Il sert au test de partie complète de la strate 1 et à la génération des [sauvegardes nommées](../sauvegardes-nommees/README.md).
- `mesures/surface.ts` : les mesures d'une partie de la surface (seuil, points, objectifs, part du clic, attentes entre deux achats). Elles alimentent `tests/equilibrage-surface.test.ts` et le rapport [`docs/strates/strate-1-mesures.md`](../docs/strates/strate-1-mesures.md).
- `joueurs/caves.ts` : des joueurs automatiques pour les caves, du joueur réflexe, qui achète comme à la surface, aux joueurs qui prévoient l'hiver.
- `mesures/caves.ts` : les mesures d'une partie des caves, avec ou sans artefacts (seuil, points, premières ruptures, hivers manqués, attentes entre deux achats, décisions par tranche de 10 minutes, et les actes de compréhension avec le κ qu'ils rapportent, [#78](https://github.com/DavidGiangiacomo/strates/issues/78)). Elles alimentent `tests/equilibrage-caves.test.ts` et le rapport [`docs/strates/strate-2-mesures.md`](../docs/strates/strate-2-mesures.md).
- `joueurs/atelier.ts` : des joueurs automatiques pour l'atelier ([#96](https://github.com/DavidGiangiacomo/strates/issues/96)), du joueur réflexe, qui pose la pièce la moins chère sur la première case libre, aux joueurs qui cherchent la meilleure case et revoient leur plan.
- `mesures/atelier.ts` : les mesures d'une partie de l'atelier, avec ou sans artefacts (seuil, points, agrandissements du plan, dernier achat, attentes entre deux achats, achats par tranche de 10 minutes, gestes de la dernière ajustée, et les actes de compréhension avec le κ qu'ils rapportent). Elles alimentent `tests/equilibrage-atelier.test.ts` et le rapport [`docs/strates/strate-3-mesures.md`](../docs/strates/strate-3-mesures.md).
- `joueurs/lit.ts` : des joueurs automatiques pour le lit ([#91](https://github.com/DavidGiangiacomo/strates/issues/91)) : le prévoyant, l'attentif, le distrait, et celui qui ne fait rien. À chaque passage, ils ferment le premier creux qui n'est pas plein, quand ils le voient sous l'eau, ou d'avance s'ils prévoient.
- `mesures/lit.ts` : les mesures d'une partie du lit, jouée à l'horloge, avec ou sans artefacts, en continu ou avec des absences ([#116](https://github.com/DavidGiangiacomo/strates/issues/116)) : bassin plein, descente, temps de présence, levées, couches d'eau retenue, limon et points. Elles alimentent `tests/equilibrage-lit.test.ts` et le rapport [`docs/strates/strate-7-mesures.md`](../docs/strates/strate-7-mesures.md).
- `joueurs/reseau.ts` : les neuf joueurs automatiques du réseau ([#69](https://github.com/DavidGiangiacomo/strates/issues/69)), ceux de la fiche :
  - le naturel répare d'abord ce qui monte le plus près de la ville : il élargit une conduite pleine dont l'aval suit, ou relie une sortie neuve, et ferme d'un quart la vanne qui alimente trop un bassin qui ne peut plus rien élargir. Le parfait, le distrait, le prudent et celui qui ne touche jamais une vanne jouent comme lui ;
  - le prévoyant relie la route d'un bassin jusqu'à la ville avant la source qui s'y jette ;
  - le réflexe relie dès qu'il peut, et élargit ce qui entre dans un bassin qui monte ; celui qui apprend joue ainsi dix minutes, puis comme le naturel ;
  - le joueur « moins cher » fait l'achat le moins cher, quel qu'il soit.

  Ils servent aux tests de partie du réseau, au test des graphes et à l'équilibrage.
- `mesures/reseau.ts` : les mesures d'une partie du réseau, jouée à l'horloge, avec ou sans artefacts, en continu ou avec des absences ([#99](https://github.com/DavidGiangiacomo/strates/issues/99)). Elles comptent le seuil, les sources reliées, les achats, les réglages de vanne, les goulots défaits avant le signal et ceux qui ont débordé, l'eau reçue et perdue, les points et le temps du point suivant, et les actes de compréhension avec le κ qu'ils rapportent. Elles alimentent `tests/equilibrage-reseau.test.ts` et le rapport [`docs/strates/strate-4-mesures.md`](../docs/strates/strate-4-mesures.md).
- `joueurs/choeur.ts` : les douze joueurs automatiques du chœur ([#71](https://github.com/DavidGiangiacomo/strates/issues/71)), ceux de la fiche : le naturel vise le double, le triple et le quadruple, puis les autres rapports ; le parfait, le bon, le distrait, le prudent, l'impatient, l'obstiné et ceux qui prennent un rapport au hasard changent l'accord, l'attention ou la façon d'acheter ; le réflexe achète tout et ne règle rien. Ils servent aux tests de partie du chœur, et serviront à l'équilibrage ([#102](https://github.com/DavidGiangiacomo/strates/issues/102)).
- `joueurs/dette.ts` : les onze joueurs automatiques de la dette ([#73](https://github.com/DavidGiangiacomo/strates/issues/73), [#105](https://github.com/DavidGiangiacomo/strates/issues/105)), ceux de la fiche :
  - le naturel promet ce que la caisse paiera, au terme le plus court qui tient ; le parfait, le distrait et l'hésitant jouent comme lui ;
  - l'optimiste et le téméraire comptent sur un rapport qui croît ;
  - le réflexe promet la moins chère dès que la confiance le permet ; le naïf aussi, mais s'arrête tant qu'une échéance est reportée ; celui qui apprend est réflexe jusqu'à son premier report ;
  - le gourmand prend toujours le terme long ; le prudent ne promet que ce que sa caisse couvre déjà.
- `mesures/dette.ts` : les mesures d'une partie de la dette, jouée à l'horloge, avec ou sans artefacts, en continu ou avec des absences ([#105](https://github.com/DavidGiangiacomo/strates/issues/105)). Elles comptent l'issue, l'ouverture des tablettes, la dernière promesse, les termes, les reports, la plus grande caisse, les points, et les actes de compréhension avec le κ qu'ils rapportent. Elles alimentent `tests/equilibrage-dette.test.ts` et le rapport [`docs/strates/strate-6-mesures.md`](../docs/strates/strate-6-mesures.md).

## La commande

`npm run simuler -- <strate> [joueur… | tous] [options]` fait jouer une strate par un ou plusieurs joueurs, et donne pour chaque partie le temps jusqu'au seuil de fouille, la valeur convertible et les points de fouille, avec ce que la strate mesure en plus. Une partie complète prend une à deux secondes, et de 5 à 10 dans l'atelier, où le joueur cherche sa case.

```sh
npm run simuler -- surface                      # le joueur correct
npm run simuler -- surface tous                 # les six joueurs de la surface
npm run simuler -- caves correct --comparer     # sans objet, puis avec ceux d'un jeu correct, et I5
npm run simuler -- 2 reflexe --objets=s1-turbine,s1-equipe --limite=6
npm run simuler -- caves tous --json            # les résultats en JSON
npm run simuler -- atelier --comparer           # le joueur naturel, sans objet puis avec, et I5
npm run simuler -- reseau tous --comparer --limite=5  # les neuf joueurs du réseau, sans objet puis avec
npm run simuler -- dette tous --comparer --limite=6  # les onze joueurs de la dette, sans objet puis avec
npm run simuler -- lit tous --comparer          # les quatre joueurs du lit, sans objet puis avec
```

- **La strate** se nomme par son nom ou par sa profondeur : `surface` ou `1`, `caves` ou `2`, `atelier` ou `3`, `reseau` ou `4`, `dette` ou `6`, `lit` ou `7`.
- **Le joueur** est le correct quand on n'en nomme aucun ; dans l'atelier, le réseau et la dette, c'est le naturel, et dans le lit, l'attentif. Le seuil de la dette est son issue, soldée ou en défaut. Le lit n'a pas de seuil à franchir : le simulateur donne le moment de sa descente, une crue après le bassin plein.
- **`--objets`** emporte des objets d'en haut : `jeu-correct`, ou une liste d'identifiants. Le jeu correct, c'est la présélection de 12 points à la surface : l'équipe, le double écran, le serveur, la filiale, la turbine. L'atelier y ajoute celle de 9 points dans les caves : la faucille, le calendrier, le registre, la meule. Dans le réseau, la dette et le lit, ce sont les objets qui y agissent : pour le réseau, la présélection de 9 points dans les caves et celle de 16 dans l'atelier ; pour la dette, la présélection de 21 points dans le réseau et celle de 14 dans le chœur ; pour le lit, celle de 14 points dans le chœur et celle de 28 dans la dette. La surface n'en reçoit aucun.
- **`--comparer`** joue chaque partie deux fois, sans objet puis avec, et dit si I5 est tenu : le seuil en moins de 3 h 15 sans aucun artefact.
- **`--limite`** borne la partie, en heures de jeu (4 par défaut) ; **`--json`** rend les résultats en JSON.
- `sim/simulateur.ts` fait le travail, et `sim/simuler.mjs` le lance sous Node : Vite (`runnerImport`) charge le TypeScript et la logique des strates, sans rendu ni navigateur.

## Les stratégies

Chaque joueur est un rythme (clics, passages) et une façon d'acheter :
- **le glouton** achète ce qui se rembourse le plus vite ; c'est le cas de presque tous les joueurs. Dans l'atelier, une pièce se rembourse selon la case où il la poserait ;
- **le naïf**, `moins-cher`, achète toujours ce qui coûte le moins cher, au rythme du joueur correct à la surface, et du joueur réflexe dans les caves. Dans l'atelier, c'est le joueur réflexe ;
- dans les caves, les joueurs qui **prévoient** ne dépensent que ce qui laisse de quoi passer la prochaine soudure (`joueurs/caves.ts`). À partir de l'an 5, ils prennent aussi les rations les plus larges qu'ils peuvent tenir, et les resserrent à temps ([#163](https://github.com/DavidGiangiacomo/strates/issues/163)) ;
- dans l'atelier, acheter compte moins que **placer** (`joueurs/atelier.ts`). Les joueurs posent chaque pièce là où la production monte le plus, en gardant des dents libres vers les cases vides. Ils rouvrent leur rouage quand il se ferme, font de la place aux grandes pièces et revoient leur plan de temps en temps. À la fin, tout acheté, ils relient ce qui ne tourne pas, liment ce qui frotte et règlent le reste par des échanges. Le joueur réflexe, lui, pose tout tel quel sur la première case libre.

**Ce que montre le joueur naïf** :
- à la surface, il n'atteint le seuil qu'à 4 h 37, au-delà des 3 h 15 d'I5. Les joueurs gloutons l'atteignent entre 1 h 07 et 1 h 35. Acheter au meilleur rendement n'est pas qu'une optimisation : c'est la façon de jouer que la surface suppose ;
- dans les caves, il manque un hiver sur deux et n'atteint pas le seuil en 4 h sans objet ; avec les objets d'un jeu correct, il l'atteint à 2 h 12.

