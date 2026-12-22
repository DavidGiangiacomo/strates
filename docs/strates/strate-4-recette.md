# Strate 4 — recette R5 du réseau

*Protocole, issue [#111](https://github.com/DavidGiangiacomo/strates/issues/111). Il est écrit **avant** la recette, pour qu'on ne puisse pas ajuster les critères au résultat. La recette elle-même ajoutera son compte rendu à la fin de cette page (§ 10), et l'issue reste ouverte jusque-là. Depuis D-008, une recette n'arrête pas le projet : elle dit si le réseau tient (R5), et nourrit la décision de garder huit strates ou d'en retirer une ([#133](https://github.com/DavidGiangiacomo/strates/issues/133)).*

*Choix tranchés le 17 décembre 2026 :*
- *les testeurs arrivent dans le réseau par un **lien de départ**, sur la version publiée, **sans aucun objet**, avec la Compréhension d'un jeu correct qui n'a jamais rien emporté : κ = 34 (§ 3). Toute l'opacité est à lever, et la strate se joue à sa durée la plus longue ;*
- *la recette **s'arrête au seuil**. Le chœur n'existe pas encore : au seuil, « creuser » dit que la suite arrive bientôt ;*
- *le **graphe de dépendances à κ = 50**, que demande l'issue, et les **absences**, l'organisateur les vérifie à l'essai (§ 9).*

*Comme pour la dette et le lit : les testeurs jouent **chez eux**, à leur rythme, sans observateur, et sont **quatre**, trois joueurs d'incrémentaux et un non-joueur.*

*Renvois : « §13 » désigne une section du [design doc](../design-doc.md), « § 3 » une section de cette page, et « la fiche » celle du [réseau](strate-4.md). Le [protocole de la recette de la dette](strate-6-recette.md) sert de modèle : ce qui n'est pas repris ici y est décrit.*

## 1. La question

Le critère R5 (§13) : chaque strate doit tenir **comme jeu autonome de deux heures**. Celle qui ne tient pas est reprise ou retirée.

La fiche donne son avis (§ 12) : le réseau tient deux heures et demie, à une condition, **que le goulot se cherche, et ne se montre pas**. Elle dit aussi ce qui le ferait tomber : un réseau qu'on répare en cliquant sur ce que le carnet nomme, sans lire le plan ; ou une attente entre deux sources. La recette pose cinq questions :

1. **Le goulot se cherche-t-il ?** Le testeur trouve-t-il, en aval de ce qui monte, la conduite à élargir, avant que le carnet ne la nomme ?
2. **La conduite au plus large et la vanne se comprennent-elles ?** Quand une route ne s'élargit plus, relie-t-il une autre route, ou règle-t-il la vanne d'un raccourci ?
3. **Attend-on entre deux sources ?** Les vingt-cinq minutes de montée occupent-elles, ou laissent-elles le testeur sans rien à faire ?
4. **Les cinq minutes se regardent-elles ?** Ou sont-elles une attente vide devant des jauges immobiles ?
5. **Va-t-on jusqu'au bout ?** Le testeur atteint-il le seuil, ou décroche-t-il ?

**Ce que la recette ne juge pas** :
- les objets d'en haut. La recette se joue sans, pour juger la strate seule, à sa durée la plus longue : 2 h 29 pour le joueur naturel, contre 2 h 10 avec les objets d'un jeu correct. Leurs effets sont mesurés par l'équilibrage, et tenus par les tests ([#84](https://github.com/DavidGiangiacomo/strates/issues/84), [#99](https://github.com/DavidGiangiacomo/strates/issues/99)) ;
- l'enchaînement depuis l'atelier, et vers le chœur, qui n'est pas encore codé : la partie complète les jugera ([#132](https://github.com/DavidGiangiacomo/strates/issues/132)) ;
- l'équilibrage, mesuré par les joueurs automatiques ([#99](https://github.com/DavidGiangiacomo/strates/issues/99), [`strate-4-mesures.md`](strate-4-mesures.md)).

## 2. Les testeurs

**Quatre testeurs** :
- **Trois joueurs d'incrémentaux**, le public visé : au moins une dizaine d'heures à un incrémental au cours des deux dernières années.
- **Un non-joueur**, qui n'a jamais joué à un incrémental.

**Exclusions** : quiconque a participé à la conception, lu le design doc ou une fiche, ou joué à une version de Strates, les recettes de la dette et du lit comprises.

**Codes.** Chaque testeur reçoit un code, seul identifiant dans les données : R1, R2 et R3 pour les joueurs d'incrémentaux, R4 pour le non-joueur. Tous ont le même départ.

**Un testeur qui n'atteint pas le seuil dans les sept jours n'est pas remplacé** : c'est le décrochage que la recette mesure (C1). Seul celui qui n'a pas commencé, empêché, est remplacé.

**Avant les quatre**, l'organisateur fait un essai (§ 9). Ses données ne comptent pas.

## 3. Le matériel

- **La version publiée** : <https://davidgiangiacomo.github.io/strates/>. Le menu, au bout du bandeau, affiche la version et le commit du build, et le journal les garde.
  - Le build ne change pas pendant la recette, puisque chaque merge republie le jeu. Si un merge ne peut pas attendre, le compte rendu le dit, et le journal date chaque séance de sa version.
- **Le lien de départ** de chaque testeur, avec son journal : `https://davidgiangiacomo.github.io/strates/?depart=reseau&journal=R1` (puis `R2`, `R3`, `R4`).
- **Ce que fait le lien** (`src/playtest/depart.ts`) :
  - il commence une partie neuve à l'arrivée dans le réseau ;
  - les trois strates d'avant sont au journal de partie, à leur rythme, et l'atelier vient de finir ;
  - la partie n'a **aucun objet** : chaque strate d'avant a eu sa fouille, et n'en a rien emporté. Rien n'agit dans le réseau, et rien n'y lève l'opacité ;
  - elle a la Compréhension d'un jeu correct qui n'a jamais rien emporté : κ = 34, dont l'acte « sans artefact » des caves et de l'atelier (fiche, § 7) ;
  - les noms du plan, les unités, le rôle de la vanne et le goulot s'écrivent donc d'abord en glyphes, ◇ ◆ □ ■ △ ▽ ◁ ▷, et les positions de la vanne en quarts de disque. L'usage les lève, ou, au plus tard, le délai : 10 min 29 s à κ = 34 ;
  - le graphe de dépendances et les formules ne paraissent pas : il faut κ = 50.
- **Ses deux garde-fous**, comme pour la dette et le lit :
  - il ne remplace jamais une partie en cours : il faut un navigateur sans partie. Sinon, le jeu le dit, et la partie en cours continue ;
  - l'adresse l'oublie aussitôt : un rechargement reprend la partie, sans la refaire. Le journal, lui, reprend seul.
- **Le réseau n'a pas de suite** dans cette version. Au seuil, « creuser » cesse de résister, et dit : « La descente n'existe pas encore dans cette version : la suite arrive bientôt. » Cinq minutes après le seuil, si le testeur n'a pas creusé, la fissure du filet monte vers le bouton.
- **Un ordinateur de bureau**, un navigateur récent, dans un profil neuf ; pas de navigation privée, où le navigateur peut refuser le stockage. Le son est conseillé, pas exigé.
- **Le journal de session** ([#26](https://github.com/DavidGiangiacomo/strates/issues/26)) : le bouton « journal R1 », en bas à gauche, l'exporte d'un clic. Rien de personnel n'y est noté.
- **Un appel**, en vidéo ou au téléphone, pour l'entretien (§ 7).

## 4. Le déroulé

Chez le testeur, sans observateur.

| Étape | Quand | Ce qui se passe |
|---|---|---|
| 0. L'envoi | J0 | L'organisateur envoie le lien et la consigne (plus bas), et convient de l'entretien. |
| 1. Le jeu | dès J0, sept jours au plus | Le testeur ouvre le lien, et joue comme il veut, en une ou plusieurs fois. |
| 2. La fin | au seuil | Le carnet écrit « Aucun goulot depuis 5 minutes. », et « creuser » dit que la suite arrive bientôt. Le testeur exporte le journal et l'envoie. |
| 3. L'entretien | dans les 24 heures | 20 à 25 minutes, le guide du § 7. |

Le réseau dure deux heures et demie pour un jeu correct, plus pour qui découvre : beaucoup joueront en plusieurs fois. Pendant l'absence, l'eau coule à 80 %, douze heures au plus : les sources reliées montent, et les bassins débordent si un goulot les attend. Les cinq minutes du seuil, elles, attendent le retour (fiche, § 10). Au retour, le carnet dit ce que la ville a reçu, et quels bassins ont débordé. La recette observe ce que les testeurs en font : elle ne le corrige pas.

**Après le seuil**, le réseau coule encore, et un 22ᵉ point vient au bout de 21 minutes (fiche, § 4). La consigne demande d'exporter le journal dès que le jeu dit qu'il n'y a pas de suite. Si le testeur joue au-delà, rien de ce qui suit ne compte.

**La consigne**, envoyée telle quelle avec le lien :

> Voici un jeu, ou plutôt un moment d'un jeu plus long : vous arrivez au milieu d'une partie. Jouez comme vous le feriez chez vous, à votre rythme, sur un ordinateur, avec le son si vous le pouvez, en une ou plusieurs fois. Quand le jeu vous dira que la suite n'existe pas encore, la partie sera finie : avant toute autre chose, cliquez sur le bouton « journal », en bas à gauche, puis sur « Exporter », et envoyez-moi le fichier. Nous parlerons ensuite de la partie.

Ni la consigne ni l'organisateur ne parlent de source, de bassin, de conduite, de calibre, de vanne, de goulot, de carnet, de seuil ou de « creuser ». À une question avant l'entretien, il répond : « Faites comme vous le sentez. »

## 5. Ce qu'on observe

Le journal donne les faits ; l'entretien, le reste. `npm run analyse -- journal-R1.json …` lit les journaux exportés (`src/playtest/analyse.ts`) : pour chaque testeur, les lignes de sa fiche (§ 8), puis un tableau de tous, pour le compte rendu.

**Depuis le journal :**
- *les séances* : chaque ouverture du jeu dans le réseau ;
- *les départs* : les absences d'au moins cinq minutes, et le temps passé devant le réseau avant le premier ;
- *la présence* : le temps passé devant le réseau, sur le temps du réseau, absences comprises ;
- *les sources reliées*, de la 2 à la 6, chacune avec son heure : leur rythme dit s'il a attendu entre deux sources ;
- *les gestes* : les routes et les raccourcis posés, les élargissements, les vannes réglées, les regards ouverts tant que les unités ne se lisaient pas ;
- *les goulots défaits avant le signal* : un bassin qui cesse de monter avant que son déversoir ne coule. Le relevé du réseau les compte, depuis cette recette ;
- *les goulots que le carnet a nommés* : les déversoirs qui ont coulé, et le premier ;
- *la citerne*, trouvée puis pleine ;
- *le seuil*, et quand ;
- *les ouvertures de l'aide*, les clics sur « creuser » avant le seuil, et s'il a creusé après.

**Depuis l'entretien :** ce qu'il a fait en arrivant, ce qu'il a compris d'un bassin qui monte, et où il cherchait ; ce que lui servait le carnet ; ce qu'il a fait d'une conduite qui ne s'élargissait plus, et des vannes ; la note des dernières minutes ; ses attentes, ses absences et ce qu'il a trouvé en revenant ; les glyphes, les nombres, le son, la durée.

## 6. Les critères, écrits avant la recette

| Critère | Atteint si… |
|---|---|
| **C1** · le bout | Au moins trois testeurs sur quatre atteignent le seuil dans les sept jours (au journal). |
| **C2** · le goulot cherché | Au moins trois testeurs sur quatre défont autant de goulots avant le signal que le carnet n'en nomme, ou plus (au journal : « avant le signal » ≥ « signaux »). |
| **C3** · en aval | Au moins trois testeurs sur quatre disent, d'eux-mêmes ou à la question 3, qu'un bassin qui monte se répare plus bas que lui, sur ce qui en sort vers la ville, et non sur ce qui y entre. |
| **C4** · le plus large | Parmi les testeurs qui ont relié la source 3 (au journal), tous sauf un au plus disent (questions 5 et 6) ce qu'ils ont fait d'une conduite qui ne s'élargissait plus : relier une autre route, ou régler la vanne d'un raccourci. |
| **C5** · les cinq minutes | Parmi les testeurs arrivés au seuil, la note des dernières minutes (question 7) vaut au moins 3 pour plus de la moitié, et aucune ne vaut 1. |

- **Le repère de C2**, en simulation (fiche, § 4) : le joueur naturel défait 41 goulots avant le signal et en laisse nommer 14 ; le distrait, 33 et 17. Un joueur qui attend le carnet pour réparer n'en défait presque aucun.
- **C4 et C5 ne se jugent que sur ceux qu'ils concernent.** Si deux testeurs ou moins ont relié la source 3, ou sont arrivés au seuil, le critère n'est pas jugé : le compte rendu le dit, et la recette suivante le reprendra.
- **Tous les testeurs** comptent pour C1 à C3, qu'ils aient atteint le seuil ou décroché.

**L'échec** que la fiche redoute (§ 12) a sa propre définition. Deux testeurs ou plus décrivent l'une de ses deux chutes :
- ils réparaient ce que le carnet nommait, sans chercher sur le plan (questions 3 et 4), et le journal le confirme : moins de goulots défaits avant le signal que de signaux ;
- ou ils ont attendu, entre deux sources, sans rien à faire, et le disent (question 8).

**La lecture :**

| Résultat | Lecture |
|---|---|
| C1 à C5 atteints, ou non jugés | **Le réseau tient (R5).** |
| C1 non atteint, ou l'échec | **Le réseau ne tient pas.** Il est repris, avec une montée plus courte (fiche, § 13, question 3) ou un signal plus tardif, ou la question passe à [#133](https://github.com/DavidGiangiacomo/strates/issues/133). |
| C2 ou C3 non atteint | **À retravailler : le goulot se montre au lieu de se chercher.** Le testeur attend le carnet (fiche, § 13, question 5) : le signal peut venir plus tard, ou les jauges se lire mieux. |
| C4 non atteint | **À retravailler : la conduite au plus large et la vanne** (fiche, § 13, question 4) : la ligne « au plus large » du carnet, le regard, la notice. |
| C5 non atteint | **À retravailler : les cinq minutes** (fiche, § 13, question 8) : le carnet pourrait en dire un peu plus pendant qu'elles passent. |

**Les critères ne se réajustent pas.** Si l'un d'eux se révèle mal posé, le compte rendu le dit, mais garde son verdict tel qu'il est écrit ici. Le critère corrigé ne vaut que pour la recette suivante.

**Les invariants** (§9), vérifiés par les tests, avant la recette :

| Invariant | Dans le réseau | Vérifié par |
|---|---|---|
| I1 · rien de commun | lui seul compte en pouces et en muids, et sépare les milliers d'un point | `src/strates/s4-reseau/textes.test.ts` |
| I2 · × 4 au plus | sans objet dans cette recette ; avec ceux d'un jeu correct, × 3,23, et le plafond n'agit jamais | `tests/equilibrage-reseau.test.ts` |
| I3 · pas de croissance monotone | 2 × 10¹⁵ muids reçus, après les 10¹² de l'atelier, et avant le chœur, qui ne compte rien | `tests/equilibrage-reseau.test.ts` |
| I4 · pas de seuil par accumulation | le réflexe, le joueur « moins cher » et celui qui ne règle aucune vanne n'atteignent pas le seuil en cinq heures | `tests/equilibrage-reseau.test.ts` |
| I5 · moins de 3 h 15 sans artefact | de 2 h 29 à 3 h 09 pour qui répare en aval | `tests/equilibrage-reseau.test.ts` |

## 7. Le guide d'entretien

De 20 à 25 minutes, dans les 24 heures qui suivent la fin. Les questions vont de l'ouvert au fermé, et aucune ne contient sa réponse. L'organisateur relance par « Et ensuite ? » ou « Qu'est-ce qui vous a fait penser ça ? », jamais en proposant une explication.

1. « Racontez-moi la partie, depuis le début. »
2. « En arrivant, qu'avez-vous essayé de faire ? »
3. « Quand quelque chose montait sur le plan, que faisiez-vous ? Comment choisissiez-vous où agir ? »
4. « Les lignes qui s'écrivaient à côté du plan : à quoi vous servaient-elles ? Les attendiez-vous pour agir ? »
5. « Une conduite a-t-elle cessé de s'élargir ? Qu'avez-vous fait alors ? »
6. « Les disques posés sur certaines conduites : à quoi servaient-ils ? Vous en êtes-vous servi ? »
7. « Comment la partie s'est-elle finie ? Que s'est-il passé dans les dernières minutes ? » Puis : « Ces dernières minutes, de 1, une attente vide, à 5, une fin qu'on regarde, où les placeriez-vous ? Pourquoi ? »
8. « Vous est-il arrivé d'attendre, sans rien à faire ? Quand, et combien de temps ? »
9. « Avez-vous quitté le jeu, puis êtes-vous revenu ? Qu'avez-vous trouvé en revenant ? »
10. « Au début, des signes remplaçaient certains mots : qu'en avez-vous fait ? Et les grands nombres, comment les lisiez-vous ? »
11. « Le son : l'aviez-vous ? Qu'avez-vous entendu ? »
12. « Combien de temps avez-vous joué, à votre avis ? Était-ce trop long, trop court ? »
13. « Voulez-vous ajouter quelque chose ? »

Ensuite seulement, si le testeur le demande, l'organisateur peut expliquer le projet.

## 8. La fiche du testeur

Une fiche par testeur, remplie à l'entretien, puis complétée par le journal.

```
Testeur : R_   Profil : joueur d'incrémentaux / non-joueur
Build : ________   Partie : du ____ au ____   Entretien : le ____

Depuis le journal (npm run analyse) :
  Séances, départs, premier départ, présence :
  Sources reliées, et quand ; routes, élargies, vannes, regards :
  Goulots défaits avant le signal ; nommés par le carnet :   → C2
  Citerne ; seuil ; aide ; « creuser » avant et après :      → C1

L'entretien :
  En arrivant (2) :
  Ce qui monte, où agir (3) :                            → C3 : oui / non
  Les lignes du carnet (4) :
  La conduite qui ne s'élargit plus (5) :                → C4 : oui / non
  Les vannes (6) :
  La fin (7) : note _ /5, pourquoi :                     → C5
  Attendre sans rien à faire (8) :                       → l'échec
  Partir et revenir (9) :
  Les signes, les nombres (10) :
  Le son (11) :
  La durée (12) :
  Mots notables, tels quels :
```

## 9. Avant la recette

La recette attendait les textes, les objets, l'opacité, la direction artistique, le son et l'équilibrage du réseau ([#70](https://github.com/DavidGiangiacomo/strates/issues/70), [#84](https://github.com/DavidGiangiacomo/strates/issues/84), [#98](https://github.com/DavidGiangiacomo/strates/issues/98), [#83](https://github.com/DavidGiangiacomo/strates/issues/83), [#97](https://github.com/DavidGiangiacomo/strates/issues/97), [#99](https://github.com/DavidGiangiacomo/strates/issues/99)) : ils sont faits. Avec ce protocole, le réseau est publié. L'atelier ne l'est pas : seul le lien de départ y mène.

**L'essai de l'organisateur**, avant les quatre :
- **sur la version publiée**, le lien, le journal, l'export et l'analyse (§ 5), sur une partie jouée jusqu'au seuil, et la phrase de « creuser » au seuil ;
- **les absences**, sur la même partie :
  - pendant une montée, il ferme l'onglet, et le rouvre le lendemain. Il vérifie le retour : la durée de l'absence, « comptée à 80 % » ; « La ville a reçu … muids. » ; « Bassin … : a débordé. » si un goulot attendait ; le rappel de reprise ; le journal qui note l'absence ;
  - pendant les cinq minutes, à « Aucun goulot depuis 2 minutes. », il ferme l'onglet une heure. Au retour, le seuil n'est pas venu, et les minutes reprennent où il les a laissées.

  Les tests le couvrent déjà sans navigateur (`tests/equilibrage-reseau.test.ts`, d'une heure à deux jours) ; l'essai vérifie le vrai retour, dans un vrai navigateur ;
- **le graphe à κ = 50**, que demande l'issue, en développement (`npm run dev`) : les outils fixent κ = 50 et sautent dans le réseau. Pendant la montée de la source 3, il ouvre le graphe et les formules, et vérifie qu'ils ne résolvent pas le réseau :
  - le graphe ne montre que ce qui est relié : les tracés libres, où passerait la réparation, n'y sont pas ;
  - rien n'y dit où l'eau bute, ni quelle conduite est pleine ;
  - les formules disent les règles, pas le goulot.

  Les tests le gardent (`src/strates/s4-reseau/logique/reseau.test.ts`, `tests/graphes.test.ts`). Dans une vraie partie, κ vaut 38 au plus à l'arrivée, et le graphe ne paraît jamais dans le réseau (fiche, § 7).

Ce qu'il trouve va au compte rendu. Viennent ensuite le build figé (§ 3), puis les quatre testeurs.

**La recommandation de la fiche** (§ 12), observer si les joueurs cherchent le goulot en aval avant que le carnet ne le nomme, et s'ils comprennent la conduite au plus large et la vanne, se fait avec cette recette : ce sont les questions 1 et 2 du § 1.

**Le coût** : l'envoi, quatre entretiens de vingt-cinq minutes, et une demi-journée d'analyse.

## 10. Compte rendu

*À remplir après les quatre entretiens, sans modifier ce qui précède.*
- *Ce qu'a trouvé l'essai : les absences, et le graphe à κ = 50.*
- *Le tableau du journal, par testeur (`npm run analyse`).*
- *Pour chaque critère : atteint, non atteint, ou non jugé, et pourquoi.*
- *La lecture du § 6, les observations secondaires, et les mots des testeurs.*
