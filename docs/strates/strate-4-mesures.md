# Strate 4 — mesures d'équilibrage

*Fichier généré par `tests/equilibrage-reseau.test.ts` : ne pas le modifier à la main. Après un changement des règles, `npm run mesures` le régénère. Les cibles viennent de la [fiche](strate-4.md) et de l'issue #99.*

Chaque joueur est un joueur automatique (`sim/joueurs/reseau.ts`), qui joue à l'horloge (`sim/mesures/reseau.ts`) : il passe à son rythme et fait, à chaque passage, le geste que sa façon de jouer lui dicte. Ce sont les neuf profils de la fiche (§ 4). Une partie s'arrête au seuil, ou après 5 h de jeu.

## Joueurs

| Joueur | Jeu |
|---|---|
| parfait | naturel ; passe toutes les 2 s |
| naturel | passe toutes les 5 s ; répare d'abord ce qui monte le plus près de la ville, relie une sortie quand une conduite est au plus large, règle les vannes |
| prevoyant | naturel ; relie la route d'un bassin avant sa source |
| apprend | réflexe pendant 10 minutes, puis naturel |
| distrait | naturel ; passe chaque minute |
| prudent | naturel ; ne dépense jamais plus de la moitié de sa provision |
| sans-vannes | naturel, mais ne touche jamais une vanne |
| moins-cher | l'achat le moins cher, quel qu'il soit |
| reflexe | relie dès qu'il peut ; quand un bassin monte, élargit ce qui y entre |

## Sans artefact

| Joueur | Seuil | Sources 2 à 6 reliées | Plus rien ne monte | Achats | Vannes | Goulots avant le signal | Débordés | Temps avec un goulot | Reçu | Points | 22ᵉ point | Actes | κ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| parfait | 2 h 29 | 0 h 00, 0 h 25, 0 h 55, 1 h 24, 1 h 53 | 2 h 24 | 52 (5, 6, 41) | 3 | 41 | 14 | 45 % | 2,0 × 10¹⁵ | 21 | 21 min | goulot avant le signal, au plus juste, sans aide, sans artefact | +14 |
| naturel | 2 h 29 | 0 h 00, 0 h 25, 0 h 55, 1 h 24, 1 h 54 | 2 h 24 | 52 (5, 6, 41) | 3 | 41 | 14 | 46 % | 2,0 × 10¹⁵ | 21 | 21 min | goulot avant le signal, au plus juste, sans aide, sans artefact | +14 |
| prevoyant | 2 h 29 | 0 h 00, 0 h 25, 0 h 57, 1 h 22, 1 h 52 | 2 h 24 | 39 (5, 3, 31) | 0 | 25 | 11 | 52 % | 2,0 × 10¹⁵ | 21 | 21 min | goulot avant le signal, route avant la source, au plus juste, sans aide, sans artefact | +17 |
| apprend | 2 h 29 | 0 h 00, 0 h 25, 0 h 55, 1 h 24, 1 h 54 | 2 h 24 | 53 (5, 6, 42) | 3 | 40 | 15 | 53 % | 2,0 × 10¹⁵ | 21 | 21 min | goulot avant le signal, sans aide, sans artefact | +12 |
| distrait | 2 h 36 | 0 h 01, 0 h 26, 0 h 58, 1 h 28, 1 h 59 | 2 h 31 | 52 (5, 6, 41) | 3 | 33 | 17 | 60 % | 2,1 × 10¹⁵ | 21 | 21 min | goulot avant le signal, au plus juste, sans aide, sans artefact | +14 |
| prudent | 3 h 09 | 0 h 00, 0 h 25, 1 h 04, 1 h 38, 2 h 21 | 3 h 04 | 52 (5, 6, 41) | 3 | 30 | 17 | 73 % | 2,8 × 10¹⁵ | 21 | 16 min | goulot avant le signal, au plus juste, sans aide, sans artefact | +14 |
| sans-vannes | — | 0 h 00, 0 h 25, —, —, — | — | 18 (2, 2, 14) | 0 | 18 | 3 | 88 % | 4,0 × 10⁸ | 12 | — | goulot avant le signal, sans artefact | +8 |
| moins-cher | — | 0 h 00, 0 h 20, 1 h 44, —, — | — | 16 (3, 0, 13) | 0 | 7 | 6 | 96 % | 1,1 × 10⁶ | 8 | — | goulot avant le signal, sans artefact | +8 |
| reflexe | — | 0 h 00, 4 h 53, —, —, — | — | 6 (2, 0, 4) | 0 | 1 | 3 | 100 % | 3,0 × 10³ | 4 | — | goulot avant le signal, sans artefact | +8 |

## Avec les objets d'un jeu correct

La présélection de 9 points dans les caves, puis celle de 16 dans l'atelier : la lame courbe, la roue peinte, le cahier à lignes, la roue de pierre, le regard qui grossit, la vanne qui compte, le collier qui serre, la roue qui retient. Les multiplicateurs s'éveillent à la première source reliée : le débit × 2,156, la pose ÷ 1,5, soit × 3,23 (I2 : × 4 au plus).

| Joueur | Seuil | Sources 2 à 6 reliées | Plus rien ne monte | Achats | Vannes | Goulots avant le signal | Débordés | Temps avec un goulot | Reçu | Points | 22ᵉ point | Actes | κ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| parfait | 2 h 10 | 0 h 00, 0 h 25, 0 h 50, 1 h 15, 1 h 40 | 2 h 04 | 54 (5, 6, 43) | 3 | 52 | 5 | 22 % | 2,8 × 10¹⁵ | 21 | 7 min | goulot avant le signal, au plus juste, sans aide | +11 |
| naturel | 2 h 10 | 0 h 00, 0 h 25, 0 h 50, 1 h 15, 1 h 40 | 2 h 04 | 54 (5, 6, 43) | 3 | 51 | 6 | 24 % | 2,8 × 10¹⁵ | 21 | 7 min | goulot avant le signal, au plus juste, sans aide | +11 |
| prevoyant | 2 h 13 | 0 h 00, 0 h 25, 0 h 51, 1 h 18, 1 h 43 | 2 h 07 | 41 (5, 3, 33) | 0 | 34 | 3 | 21 % | 2,8 × 10¹⁵ | 21 | 7 min | goulot avant le signal, route avant la source, au plus juste, sans aide | +14 |
| apprend | 2 h 10 | 0 h 00, 0 h 25, 0 h 50, 1 h 15, 1 h 40 | 2 h 04 | 54 (5, 6, 43) | 3 | 49 | 6 | 31 % | 2,8 × 10¹⁵ | 21 | 7 min | goulot avant le signal, au plus juste, sans aide | +11 |
| distrait | 2 h 17 | 0 h 01, 0 h 26, 0 h 52, 1 h 22, 1 h 47 | 2 h 12 | 54 (5, 6, 43) | 3 | 45 | 11 | 44 % | 2,6 × 10¹⁵ | 21 | 8 min | goulot avant le signal, au plus juste, sans aide | +11 |
| prudent | 2 h 19 | 0 h 00, 0 h 25, 0 h 54, 1 h 19, 1 h 46 | 2 h 14 | 54 (5, 6, 43) | 3 | 45 | 14 | 51 % | 3,0 × 10¹⁵ | 21 | 7 min | goulot avant le signal, au plus juste, sans aide | +11 |
| sans-vannes | — | 0 h 00, 0 h 25, —, —, — | — | 19 (2, 2, 15) | 0 | 19 | 3 | 88 % | 8,7 × 10⁸ | 12 | — | goulot avant le signal | +5 |
| moins-cher | — | 0 h 00, 0 h 15, 0 h 47, —, — | — | 17 (3, 0, 14) | 0 | 8 | 5 | 96 % | 2,4 × 10⁶ | 8 | — | goulot avant le signal | +5 |
| reflexe | — | 0 h 00, 3 h 15, —, —, — | — | 6 (2, 0, 4) | 0 | 2 | 4 | 100 % | 3,0 × 10³ | 4 | — | goulot avant le signal | +5 |

## Les leviers

Le seuil de trois joueurs, avec le débit seul, puis avec les deux leviers d'un jeu correct (fiche, § 8).

| Multiplicateurs | naturel | prevoyant | prudent |
|---|---|---|---|
| aucun | 2 h 29 | 2 h 29 | 3 h 09 |
| débit × 1,25 | 2 h 26 | 2 h 25 | 3 h 01 |
| débit × 2,16 | 2 h 19 | 2 h 25 | 2 h 56 |
| jeu correct : débit × 2,16, pose ÷ 1,5 | 2 h 10 | 2 h 13 | 2 h 19 |

## Avec des absences

Sans objet. Pendant l'absence, le noyau rattrape le temps d'un coup, par la politique propre du réseau : l'eau coule à 80 %, douze heures au plus, les sources reliées montent et les bassins débordent, mais les cinq minutes ne s'écoulent qu'en présence du joueur (fiche, § 10). Le seuil est compté depuis l'arrivée, absences comprises.

| Rythme | Jeu | Seuil | Présence | Débordés | Perdu aux déversoirs | Points |
|---|---|---|---|---|---|---|
| naturel-1-h | naturel ; part une heure à 40 minutes, la source 3 en pleine montée | 3 h 19 | 2 h 19 | 16 | 4,5 × 10¹³ | 21 |
| naturel-nuit | naturel ; part huit heures à 1 h 30 | 10 h 10 | 2 h 10 | 15 | 1,4 × 10¹⁴ | 21 |
| naturel-12-h | naturel ; part douze heures à 40 minutes | 14 h 13 | 2 h 13 | 14 | 4,5 × 10¹³ | 21 |
| naturel-2-j | naturel ; part deux jours à 2 h, la source 6 en pleine montée | 2 j 2 h 10 | 2 h 10 | 14 | 8,4 × 10¹⁶ | 21 |
| naturel-cinq-minutes | naturel ; part une heure au milieu des cinq minutes | 3 h 29 | 2 h 29 | 14 | 4,5 × 10¹³ | 22 |
| prevoyant-12-h | prévoyant ; part douze heures à 40 minutes | 14 h 12 | 2 h 12 | 8 | 2,8 × 10¹⁴ | 21 |
| apprend-12-h | apprend ; part douze heures à 5 minutes, encore réflexe | 14 h 09 | 2 h 09 | 16 | 4,5 × 10¹³ | 21 |
| reflexe-12-h | réflexe ; part douze heures à 30 minutes | — | 2 j 20 h 00 | 4 | 6,5 × 10⁹ | 6 |

- **Seuil** : depuis l'arrivée, absences comprises. **Sources 2 à 6 reliées** : quand le joueur relie chacune ; la source 1 coule dès l'arrivée. **Plus rien ne monte** : les six sources à plein, le début des cinq minutes.
- **Achats** : en tout, puis les sources, les routes et raccourcis, et les calibres. **Vannes** : les réglages, d'un quart chacun. **Goulots avant le signal** : les bassins qui cessent de monter avant que leur déversoir ne coule. **Débordés** : ceux dont le déversoir a coulé. **Temps avec un goulot** : la part du temps de présence où quelque chose monte.
- **Reçu** : ce que la ville a reçu au seuil, ou après 5 h, en muids : la valeur convertible. **22ᵉ point** : le temps qu'il faut rester après le seuil pour l'avoir.
- **Actes** : les actes de compréhension accomplis (fiche, § 7), dans l'ordre. « Sans aide » se constate au seuil : ces joueurs n'ouvrent jamais l'aide. « Sans artefact » se constate à la descente, si aucun objet n'agissait. **κ** : ce qu'ils rapportent, au barème du noyau, sur les 17 points du réseau.
- **La durée** : le joueur naturel finit en 2 h 29, vers les 2 h 30 visées. Les sources fixent le rythme, avec leurs vingt-cinq minutes de montée chacune : cinq sources et les cinq minutes font 2 h 10 au plus tôt, et le prix des conduites fait le reste. Le plus lent des réguliers, le distrait, finit en 2 h 36, à 39 minutes d'I5. Le prudent, qui ne dépense jamais plus de la moitié de sa provision, finit en 3 h 09, à 6 minutes.
- **Le prix des conduites** est gardé : le calibre 1 coûte 2,4 muids. À 2,2, le naturel finirait en 2 h 25 et le prudent en 2 h 58, mais les objets ne feraient plus gagner que 14 minutes. À 2,0, le naturel finirait en 2 h 20, loin de la cible, et les objets ne feraient plus gagner que 10 minutes. Un prudent qui ne passe qu'une fois par minute finit en 3 h 24 : I5 se juge sur les joueurs qui réparent, comme dans la dette.
- **Ce que les objets font gagner** : 19 minutes au naturel, 16 au prévoyant, 50 au prudent. Le débit seul, × 2,16, n'en fait gagner que 9 au naturel : plus d'eau, c'est plus de goulots.
- **La route d'abord** : le prévoyant fait 39 achats au lieu de 52, ne touche aucune vanne, et finit à la même heure.
- **Les absences** : l'eau coule, mais rien ne se relie. Au retour, le joueur retrouve ses sources montées et ses bassins débordés, répare, et finit avec ses 21 points. Parti au milieu des cinq minutes, il les retrouve où il les a laissées : le seuil vient une heure plus tard, au même temps de présence. L'eau, elle, a coulé à plein pendant son absence : elle lui apporte le 22ᵉ point.
