# Strate 5 — Le chœur

*Fiche de design, issue [#7](https://github.com/DavidGiangiacomo/strates/issues/7), révisée par [#63](https://github.com/DavidGiangiacomo/strates/issues/63) après la bible narrative ([#43](https://github.com/DavidGiangiacomo/strates/issues/43)), le design de la Compréhension ([#44](https://github.com/DavidGiangiacomo/strates/issues/44)), le catalogue des objets ([#57](https://github.com/DavidGiangiacomo/strates/issues/57)) et la [fiche du réseau](strate-4.md). Les chiffres viennent des douze joueurs automatiques branchés sur la boucle codée par [#71](https://github.com/DavidGiangiacomo/strates/issues/71) (§ 4) ; [#102](https://github.com/DavidGiangiacomo/strates/issues/102) les réglera.*

*Choix tranchés le 23 décembre 2026 :*
- *la retenue se met à l'épreuve : la lueur monte dès le premier accord plein et retombe à chaque achat ; après le point d'orgue, la **foule** se presse au porche, et les rangs coûtent dix fois moins jusqu'au seuil (§ 4) ;*
- *on **vise en silence** : pendant qu'on tire une barre, rien ne tremble et le pupitre se tait. Le chœur répond au lâcher, et le battement se suit au cran (§ 3) ;*
- *trois actes propres : à l'œil (4), l'accord riche (2), la retenue (2) (§ 7) ;*
- *après le jouet de [#71](https://github.com/DavidGiangiacomo/strates/issues/71) (§ 12) : le mur de la nef a **des joints**, un par hauteur de bourdon ; le chœur **se tait au repos**, et ses voix ont le timbre d'**une flûte** (§ 6).*

*Choix proposés, à trancher à la relecture :*
- *la hauteur d'une barre **est** la note que chante le pupitre : régler un rapport de hauteurs, c'est accorder ;*
- *acheter dérange : un pupitre qui reçoit un rang **détonne**, et il faut le réaccorder ;*
- *le seuil demande **le point d'orgue**, le dernier achat de la strate, puis l'accord plein tenu 90 s ;*
- *à l'écran de fouille, la valeur s'écrit en barres, et les points restent des chiffres ;*
- *le chœur n'expose aucune formule ;*
- *l'absence fait venir des Voix, mais ne compte pas dans les 90 s ;*
- *le bourdon chante à 185 Hz, trois fois la note de la citerne du réseau (§ 6) ;*
- *la nef se dessine en SVG, et non en Canvas (§ 6).*

*Renvois : « §6 » désigne une section du [design doc](../design-doc.md), « § 6 » une section de cette fiche.*

Le design doc demandait de concevoir cette strate avant les autres : avec les caves, c'est la plus originale, et « si celles-là ne tiennent pas, le concept ne tient pas ». **L'avis est au § 12 : elle tient sur le papier, à deux conditions, qu'un jouet a vérifiées au début de [#71](https://github.com/DavidGiangiacomo/strates/issues/71).**

### Ce que la révision change

**Le test du MVP n'a pas eu lieu** : le projet continue sans lui ([D-008](../decisions.md)), et son compte rendu est vide. Les enseignements viennent donc des strates codées depuis et de leurs joueurs automatiques.

| Ce qu'on a appris | Où | Ce que le chœur en fait |
|---|---|---|
| Une règle que rien ne met à l'épreuve reste ignorée | la fiche elle-même : la première version ne cassait jamais la tenue | la lueur dès le premier accord plein, puis la foule au porche (§ 4) |
| La seconde moitié d'une strate se vide | les caves, avant les rations ([#163](https://github.com/DavidGiangiacomo/strates/issues/163)) | de 6 à 10 décisions par tranche de 10 minutes, jusqu'au bout (§ 4) |
| Un acte doit distinguer qui a compris | l'atelier : « le seuil sans limer », presque impossible, a quitté le barème ([#96](https://github.com/DavidGiangiacomo/strates/issues/96)) | le joueur naturel gagnait « les neuf rapports » sans y penser, et les deux meilleurs profils le manquaient. Il est remplacé (§ 7) |
| Un signal qui désigne la réponse remplace la recherche | le réseau : le carnet nomme le goulot, mais plus tard ([fiche](strate-4.md), § 12) | on vise en silence : la barre ne dit rien tant qu'on la tient (§ 3) |
| Les tenues se jouent en présence | le réseau et ses cinq minutes ([fiche](strate-4.md), § 10) | la même règle, déjà écrite ici (§ 10) |

La révision corrige aussi une erreur. Le tremblement devait suivre le vrai battement acoustique, plafonné à trois par seconde. Or une paire fausse bat de 2 à 15 fois par seconde : à l'écran, le tremblement serait resté presque toujours au plafond, et le joueur ne l'aurait pas vu ralentir. Il suit désormais l'écart (§ 6).

## 1. Identité

| | |
|---|---|
| Verbe | accorder |
| Ressource | Voix |
| Unité et notation | **Aucun chiffre, nulle part dans la strate.** Une quantité est une barre : sa hauteur, sa largeur, son éclat. Un prix est une jauge qui se remplit. Une comparaison est un rapport entre deux barres, qu'on lit à l'œil. Aucune autre strate n'écrit ses quantités sans nombres (I1). |
| Ordre de grandeur final | Sans nombres. En interne, ≈ 10¹⁰ Voix venues : 1,5 × 10¹⁰ au seuil en simulation (§ 9). C'est entre les 10¹⁵ du réseau et les 10²⁰ de la dette, et le joueur n'en sait rien (I3). |
| Durée cible | 2 h ; en simulation, 1 h 51 avec les objets d'un jeu correct, et 2 h 18 sans aucun artefact ; à la précision mesurée au jouet, 2 h 21 et 3 h 07 (§ 4, § 8). |
| κ à l'entrée → à la sortie | 55 → 70, au mieux |

**Le vocabulaire.**
- Un **pupitre** est un groupe de chanteurs qui tient une note. À l'écran, c'est une barre verticale. Le chœur en compte huit au plus : le **bourdon**, qui ne bouge jamais, et sept autres.
- La **hauteur** d'un pupitre est sa note, et c'est la hauteur de sa barre. Le bourdon vaut 1 ; les autres se règlent entre 1 et 4,2 fois le bourdon.
- Les **rangs** d'un pupitre sont ses rangées de chanteurs, et la largeur de sa barre.
- Les **Voix** sont les gens qui viennent chanter : un chœur juste en attire. Celles qui arrivent attendent au **porche** d'être placées. Les placer est la seule dépense de la strate.
- L'**accord plein** : aucune paire n'est fausse ni confondue, et tous les pupitres qui chantent sont liés par des paires justes, directement ou de proche en proche.
- La **lueur** monte dans la nef tant que l'accord est plein, en 90 secondes. Elle retombe à la première paire fausse, et à chaque achat.

## 2. La civilisation

*D'après la bible narrative ([`bible.md`](../bible.md), § 4).*

Un peuple qui chantait juste, et qui ne comptait pas. Il ne savait pas combien il était : il savait si c'était juste. Ses seules mesures étaient des rapports : cette voix, deux fois plus haute que celle-là ; ce pupitre, une fois et demie cet autre. On reconnaît le chant à plusieurs voix, le bourdon, la nef voûtée, les intervalles justes.

Il optimisait **la justesse**. Un chœur juste attirait des voix, les voix nouvelles dérangeaient l'accord, et il fallait le refaire, plus large. Tout son savoir tenait dans ce geste : faire entrer, puis accorder.

Il a fini par saturation. Un jour, l'accord a été plein : huit pupitres, tous liés, plus rien de faux. Y ajouter une voix l'aurait défait. Dehors, on se pressait encore pour entrer. Ils ont tenu, et ils n'ont plus rien ajouté. C'est la première couche du jeu dont le dernier geste a été de s'abstenir.

- **Sa voix** : les indications qu'on donne à un chœur pour le mener. Des infinitifs et des adverbes, jamais une phrase, aucun chiffre. Ce sont des mots dits : ce peuple n'écrivait pas.
- **Ses mots** : tenir, plus haut, plus bas, sans presser, ensemble, juste, le double. Ni quinte, ni quarte, ni octave : ce sont des chiffres déguisés. Cette fiche s'en sert parfois, pour nous ; le jeu, jamais.
- **La nef** est la salle voûtée que les fontainiers du réseau ont trouvée en creusant leur dernier bassin, et dont ils ont fait une citerne. Aucun texte ne le dit. Le bourdon, lui, s'accorde avec elle (§ 6).
- **Ses restes** : des tablettes couvertes de signes, trouvées sous la nef. Il en a pavé le sol, face écrite contre la terre : ce sont les tablettes de la dette. Il ne les nomme pas, puisqu'il ne lit pas. Le pavement se dessine au pied des barres (§ 6).
- **Ce qu'il a compris des objets du réseau** : il les a nommés par un son ou un geste, le grave qui dure, ce qui tient (§ 8).

## 3. Boucle courte

On ne produit pas, on n'achète pas plus gros : on **accorde**. Le chœur attire des Voix selon sa justesse. On les place dans les pupitres, ce qui les fait détonner, et on réaccorde. La boucle tient en trois temps : **placer, viser, affiner**.

### Les rapports justes

Deux pupitres sont dans un rapport juste quand leurs hauteurs sont entre elles comme deux petits nombres entiers, de 1 à 6. Entre 1 et 4 fois le bourdon, il y en a neuf.

| Rapport | À l'œil | Nom, pour nous |
|---|---|---|
| 6 : 5 | un cinquième de plus | tierce mineure |
| 5 : 4 | un quart de plus | tierce majeure |
| 4 : 3 | un tiers de plus | quarte |
| 3 : 2 | une fois et demie | quinte |
| 5 : 3 | deux tiers de plus | sixte |
| 2 : 1 | le double | octave |
| 5 : 2 | deux fois et demie | — |
| 3 : 1 | le triple | — |
| 4 : 1 | le quadruple | — |

**L'écart** d'une paire est sa distance au rapport juste le plus proche, ou à l'unisson. On le compte en cents (un centième de demi-ton ; une octave en vaut 1 200). **La marge** vaut 15 cents : moins de 1 % de la hauteur. Pour x = écart / marge, une paire est :

| État | Écart | Facteur m | À l'écran et à l'oreille |
|---|---|---|---|
| **juste** | x ≤ 1, autour d'un rapport juste | de 2 (pur) à 1 : `2 − x` | un arc relie les deux barres, d'autant plus net que la paire est pure ; le son se pose |
| **fausse** | 1 < x ≤ 3 | descend jusqu'à 0,5 à x = 2, puis remonte à 1 | les deux barres battent : leur sommet tremble, le son aussi |
| **étrangère** | x > 3 | 1 | rien |
| **confondue** | x ≤ 1, autour de l'unisson | 1 | les deux barres ont la même hauteur |

- Juste au-delà de l'unisson, la paire est fausse elle aussi : deux voix presque à la même hauteur battent plus que toutes les autres.
- **Les neuf rapports comptent autant.** Un quadruple se trouve en deux secondes, un cinquième de plus en vingt. Mais les rapports faciles sont vite pris, et les derniers pupitres obligent à chercher les autres : la difficulté vient sans règle de plus.

### Ce que le chœur attire

`Voix par seconde = Σ ampleur(p) × résonance(p)`, sur tous les pupitres.
- **L'ampleur** d'un pupitre vaut `1,5^rangs`.
- **Sa résonance** est le produit des facteurs m de ses paires avec les sept autres. Un pupitre juste avec cinq autres porte 32 fois plus que seul ; un pupitre faux avec deux autres, quatre fois moins.
- La résonance d'un pupitre est son **éclat** à l'écran : un pupitre bien lié brille, un pupitre faux est terne. On voit lequel cloche, et lequel gagnerait à chanter ailleurs.

Les Voix venues s'ajoutent au cumul (la valeur convertible, § 9) et aux **Voix qui attendent**, que le joueur place.

### Placer

Il y a quatre choses à faire des Voix qui attendent. Chacune a sa jauge, qui se remplit ; pleine, on peut la jouer.

| Id | Geste | Prix, en Voix | Effet |
|---|---|---|---|
| `rang` | un rang de plus dans un pupitre | `10 × 2,05^rangs` du pupitre ; dix fois moins entre le point d'orgue et le seuil (§ 4) | son ampleur × 1,5 ; **le pupitre détonne** |
| `pupitre` | faire entrer un pupitre | 7 100, 230 000, 3,3 × 10⁶, 2,9 × 10⁷, 2,4 × 10⁸, 10⁹ (du 3ᵉ au 8ᵉ) | il entre faux, aussi large que le plus mince |
| `ecoute` | l'écoute d'un pupitre | 81 000, 1,2 × 10⁶, 10⁷, 8,4 × 10⁷, 3,5 × 10⁸, 1,1 × 10⁹, 3,2 × 10⁹ (de la 1ʳᵉ à la 7ᵉ) | un pupitre qui s'écoute revient seul à sa place |
| `orgue` | le point d'orgue | 2,3 × 10⁹ | la lueur repart du sol, et peut fermer la voûte (§ 4) |

- **Détonner.** Le pupitre qui reçoit un rang glisse de 25 à 40 cents, vers le haut ou vers le bas, tiré par la graine. C'est toujours assez pour sortir de la marge, et trop peu pour cesser de battre : ses paires justes deviennent fausses, et on voit lequel a glissé. Le bourdon ne détonne pas.
- **L'entrée d'un pupitre.** Il entre à une hauteur tirée par la graine, fausse avec au moins un autre et juste avec aucun. Il a autant de rangs que le pupitre le plus mince : il compte tout de suite.
- **L'écoute.** Elle apparaît avec le quatrième pupitre. Un pupitre qui s'écoute et qui détonne revient au bout de 6 secondes là où le joueur l'avait posé. Si cette place est juste avec le bourdon, il la trouve **pure** : c'est ce que l'écoute apporte de plus que la main. Il sonne faux pendant ce temps, mais il n'y a plus rien à faire.
  - Le brouillon de simulation le supposait sans le dire. Sans cette règle, les quelques cents que laisse chaque réglage se paient sur toutes les paires, et le joueur naturel met 3 h 55 au lieu de 2 h 18.
- **Un rang appartient à un pupitre**, et chaque pupitre a son prix. Le rang le moins cher est toujours celui du pupitre le plus mince : le chœur s'élargit de partout.
- Tous les prix sont à régler à l'équilibrage ([#102](https://github.com/DavidGiangiacomo/strates/issues/102)).

### Régler

Régler ne coûte rien, et rien n'empêche de régler pendant qu'un pupitre revient. Le geste a deux temps : l'œil, puis l'oreille.

1. **Viser.** On tire le sommet d'une barre, à la souris ou au doigt. Tant qu'on la tient, le pupitre se tait, et rien ne tremble : la nef ne dit pas où l'on en est.
2. **Lâcher.** Le chœur répond :

   | La barre tombe, avec un autre pupitre | La réponse |
   |---|---|
   | dans la marge (15 cents, 0,9 %) | un arc : c'est juste, du premier coup |
   | à moins de 45 cents (2,6 %) | les deux barres battent : presque |
   | à moins de 100 cents (5,9 %) du bourdon ou de la dernière barre touchée | une **esquisse** : un arc en pointillé, qui s'efface en deux secondes. Il y a quelque chose tout près |
   | plus loin | rien |

3. **Affiner.** La molette, les flèches haut et bas, ou deux boutons au pied de la barre choisie, déplacent la barre de 2 cents par cran, et de 10 avec Maj. Un bouton ou une touche tenus répètent huit crans par seconde. Ici, tout répond en direct : le battement ralentit quand on approche, et s'arrête quand c'est juste. C'est le geste d'accorder une guitare.

- **Pourquoi en silence.** Si la barre répondait pendant qu'on la tire, il suffirait de la balayer de bas en haut, jusqu'à ce que ça s'arrête. L'œil n'aurait rien à estimer, et la promesse du §5 serait fausse.
- **L'esquisse** n'est qu'un signal : elle ne change pas les Voix. Elle ne parle que du bourdon et de la dernière barre touchée, comme les repères (§ 7) ; sinon, huit pupitres en couvriraient la nef.
- **Où tombe un premier lâcher**, selon l'erreur de l'œil, c'est-à-dire l'écart type de ce qu'il vise. Le jouet a mesuré 0,3 % sur un joint du mur (§ 6) ; entre deux, trop peu de mesures pour conclure (§ 12).

  | Erreur de l'œil | Juste du premier coup | Bat, ou juste | Une réponse au moins |
  |---|---|---|---|
  | 3 % | 25 % | 68 % | 97 % |
  | 5 % | 18 % | 51 % | 86 % |
  | 8 % | 15 % | 42 % | 75 % |
  | au hasard | 10 % | 29 % | 60 % |

  Sans l'esquisse, un œil qui se trompe de 5 % n'obtiendrait rien une fois sur deux. Avec elle, il obtient une réponse six fois sur sept.

### L'arrivée

Le bourdon et un deuxième pupitre chantent déjà, sans aucun rang de plus. Le deuxième est posé 32 cents au-dessus d'une fois et demie le bourdon : la paire est fausse, et les deux barres battent. Ses deux boutons de réglage fin sont déjà là, à son pied : neuf crans la rendent juste, seize la rendent pure. La première jauge de rang se remplit en 9 secondes.

### État et actions, pour la boucle ([#71](https://github.com/DavidGiangiacomo/strates/issues/71))

```ts
interface Pupitre {
  hauteur: number;        // en hauteurs de bourdon, de 1 à 4,2 ; le bourdon vaut 1
  rangs: number;
  ecoute: boolean;
  place: number;          // la hauteur où le joueur l'a posé : c'est là qu'il revient
  retour: number | null;  // secondes avant le retour d'un pupitre qui s'écoute
  aViser: boolean;        // il est entré, ou tient un rapport juste : son prochain lâcher compte (§ 7)
}

interface EtatChoeur {
  temps: number;                 // secondes simulées depuis l'arrivée, absences comprises
  pupitres: Pupitre[];           // le bourdon d'abord, puis dans l'ordre d'entrée
  attente: number;               // les Voix qui attendent d'être placées
  cumul: number;                 // toutes les Voix venues : la valeur convertible
  orgue: boolean;                // le point d'orgue est acquis
  lueur: number;                 // secondes d'accord plein, de 0 à 90, en présence du joueur
  retombee: boolean;             // la lueur est retombée entre le point d'orgue et le seuil (§ 7)
  seuilA: number | null;         // valeur de `temps` au seuil
  tenues: number[];              // secondes tenues par chaque rapport juste, jusqu'à 5 : son repère
  aLoeil: number[];              // les rapports approchés du premier lâcher (§ 7)
  objets: string[];              // les objets d'en haut qui agissent ici (§ 8), relus à chaque tick
  multiplicateurs: { bourdon: number; tenue: number }; // ce qu'ils multiplient, relu à chaque tick
  gestes: { achats: number; lachers: number; crans: number; chutes: number }; // pour la recette
  alea: EtatAlea;                // les entrées et les glissements
}

type ActionChoeur =
  | { type: "regler"; pupitre: number; hauteur: number; geste: "lacher" | "cran" }
  | { type: "rang"; pupitre: number }
  | { type: "pupitre" }
  | { type: "ecoute"; pupitre: number }
  | { type: "orgue" };
```

- **Le code** : `src/strates/s5-choeur/logique/`.
- **`tick(dt)`** ajoute les Voix venues, fait avancer les retours, les repères et la lueur. Tout achat remet la lueur à zéro. Entre deux actions, la production ne change qu'au retour d'un pupitre : le pas est coupé à ce moment-là.
- **`pasMax`** vaut 1 s.
- **`regler`** borne la hauteur entre 1 et 4,2. Tant que le joueur tient la barre, la vue la déplace seule : une action part au lâcher, une à chaque cran.
- **`absence`** est un calcul direct (§ 10). **`seuil`** est atteint quand la lueur ferme la voûte (§ 4). **`valeurConvertible`** rend `cumul`.
- La borne haute est à 4,2, et non à 4 : une barre poussée au maximum ne tombe sur aucun rapport juste.
- Un achat impossible est ignoré sans erreur.
- **Seul aléatoire** : la hauteur d'entrée d'un pupitre et le glissement d'un pupitre qui détonne. Il passe par la graine de la strate.
- **`releve`**, pour la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)) : le temps, les pupitres, les paires justes et fausses, les rapports tenus, les lâchers et les crans, les rapports approchés à l'œil, la lueur et ses chutes. Avec le temps, il dit quand le joueur cesse d'acheter pour accorder : c'est la fin des dix minutes du §5.

## 4. Boucle moyenne et seuil de fouille

### Progression

Les temps sont ceux du joueur « naturel » de la simulation, sans aucun artefact ; avec les objets d'un jeu correct, tout va un cinquième plus vite (§ 8).

| Temps | Étape | Contenu |
|---|---|---|
| 0 – 7 min | Deux voix | Le bourdon et un pupitre. On découvre qu'une barre se règle, que le battement s'arrête à certaines hauteurs, que la lueur monte alors, et qu'un rang de plus la fait retomber. |
| 7 – 36 min | Trois, puis quatre pupitres | Chaque pupitre qui entre doit s'accorder au bourdon **et** aux autres. Le double, le triple et le quadruple se visent à l'œil. L'écoute apparaît à 20 minutes. |
| 36 – 80 min | Les rapports difficiles | Cinquième et sixième pupitres. Les rapports évidents sont pris : il faut un quart de plus, un tiers de plus. Certaines paires ne peuvent plus être justes : on choisit lesquelles. Les écoutes s'achètent une à une. |
| 80 – 136 min | Le chœur plein | Septième et huitième pupitres. Il reste à trouver un accord où plus rien n'est faux, à faire chanter ailleurs un pupitre terne, et à payer le point d'orgue. |
| 136 – 138 min | La tenue | Quatre-vingt-dix secondes sans rien ajouter, quand tout invite à ajouter. |

La boucle moyenne du §3, c'est **l'entrée d'un pupitre** : six fois dans la strate, un inconnu arrive faux, et l'accord est à refaire, plus large. Entre deux entrées, on élargit le chœur rang par rang, et chaque rang redemande un réglage. Le joueur naturel fait 118 achats et 45 réglages. Après la première heure, il achète ou règle encore 6 à 10 fois par tranche de 10 minutes, et n'attend jamais plus de 5 min 30 entre deux achats.

### Quel accord

Un pupitre peut être juste avec le bourdon et faux, ou étranger, avec un autre. Huit pupitres font 28 paires, et elles ne peuvent pas toutes être justes.
- **Au mieux : 21 paires justes sur 28**, par exemple avec les hauteurs 1, 6:5, 5:4, 3:2, 5:3, 2, 5:2 et 3. C'est le résultat d'une recherche exhaustive.
- **L'accord qui vient naturellement** (1, 5:4, 4:3, 3:2, 2, 5:2, 3, 4) en a 19.
- **Sept rapports justes pris au hasard** en donnent de 15 à 21, et jamais une paire fausse : qui accorde tout sur le bourdon ne peut pas se tromper, seulement chanter moins bien.
- **Qui accorde de proche en proche** se trompe. Trois « une fois et demie » empilées donnent 27:8 ; avec un pupitre à 10:3, tout proche, la paire est fausse, alors que chacun est juste avec son voisin. Il faut accorder sur le bourdon. C'est la comma des musiciens, et le jeu n'a aucune règle pour elle : elle sort des rapports.
- **Un pupitre terne peut chanter ailleurs.** Le déplacer ne coûte rien. C'est ce qui sauve un accord pauvre (« En simulation », plus bas), et l'éclat des barres montre lequel déplacer.

### La lueur

Dès que l'accord est plein, à deux pupitres comme à huit, une lueur monte du sol le long de la voûte, en 90 secondes. Elle retombe d'un coup à la première paire fausse, et à tout achat, même celui d'un rang du bourdon, qui ne détonne pas, ou d'une écoute.
- **Elle n'éclaire que les travées occupées** : une par pupitre qui chante. Avec trois pupitres, le reste de la nef est noir, et la voûte n'est jamais fermée. Avec huit, il manque encore la clé, tant que le point d'orgue n'est pas acquis.
- **Elle ne rapporte rien.** Une variante où elle attirait des Voix a été simulée : attendre la lueur avant chaque achat y restait plus lent, la règle ne servait à personne, et elle aurait poussé à attendre.
- **Elle enseigne la fin.** Le joueur naturel la voit retomber une centaine de fois avant le point d'orgue. Quand il faut enfin la garder, il sait déjà ce qui la fait monter, et ce qui la fait tomber.

### Le seuil

- **Condition** : le point d'orgue acquis, puis les huit pupitres et l'**accord plein** tenus 90 secondes, sans rien acheter. La lueur ferme la voûte.
- **À l'écran** : le point d'orgue pose la clé, un losange vide entre les deux travées du milieu. Au seuil, la clé se remplit, et l'arc de chaque travée se dore : la voûte est fermée. Elle le reste, même si le joueur élargit encore et que la lueur retombe.
- **Le point d'orgue** est le dernier achat de la strate, et le plus cher : il vient 29 minutes après le huitième pupitre. Il donne à la strate un dernier but, une fois le chœur au complet, et à la tenue un début qu'on a voulu. La lueur repart alors du sol : on ne peut pas l'avoir gagnée d'avance.
- **La foule au porche.** Au point d'orgue, tous ceux qui attendaient dehors veulent entrer : jusqu'au seuil, un rang coûte **dix fois moins**. Les jauges de rang se remplissent en une dizaine de secondes, toutes à la fois, et une rumeur vient du porche. Il faut les laisser pleines. Tenir, c'est **ne plus rien ajouter** : un seul rang, et les 90 secondes sont à refaire. Régler reste permis, tant qu'aucune paire ne devient fausse.
- **Personne n'est bloqué.** En simulation, le joueur obstiné, qui achète tout ce qu'il peut et n'apprend jamais, fait retomber la lueur 57 fois. Puis les rangs deviennent trop chers pour se remplir en 90 secondes, même au dixième : il franchit le seuil quand même, 37 minutes plus tard, et finit en 3 h 01. Celui qui comprend à la troisième chute n'y perd qu'une minute ou deux.
- **Le dixième, comparé à d'autres prix** ([#85](https://github.com/DavidGiangiacomo/strates/issues/85), huit graines) :

  | Un rang coûte | Les jauges se remplissent en | L'impatient tient en | L'obstiné tient en |
  |---|---|---|---|
  | **un dixième** | 9 à 14 s | 2,6 min | 40 min |
  | un cinquième | 22 à 32 s | 3,4 min | 28 min |
  | un tiers | 39 à 56 s | 4,4 min | 17 min |

  Au dixième, la tentation est là dès le début, et dure plus d'une minute. Plus cher, elle vient tard, et celui qui apprend y perd plus de temps, pas moins : chaque chute vient plus loin dans les 90 secondes. Seul l'obstiné y gagne, et aucun joueur ne devrait l'être 57 fois. Le dixième est donc gardé.
- **À l'œil seul.** Un test joue la fin de la strate avec ce que l'écran dessine, et rien d'autre : il accorde deux barres au tremblement et aux arcs, pose le point d'orgue, laisse les jauges pleines, et regarde monter la lueur jusqu'à la clé. Il réussit aussi avec les hachures de « moins de mouvement » (`vue/vue.svelte.test.ts`).
- **Une fois atteint**, le seuil le reste.
- **Ce qu'il dit de la civilisation** : elle ne voulait pas le chœur le plus grand, elle voulait un accord auquel on ne puisse plus rien ajouter. Le seuil se franchit en s'abstenant.
- **Pas d'accumulation seule (I4)** : accumuler défait l'accord. En simulation, le joueur qui achète tout et ne règle rien a quatre ou cinq pupitres après trois heures. Celui qui accorde mais n'élargit jamais attend le troisième pupitre 36 minutes, au lieu de 7, et n'en voit pas d'autre en cinq heures.
- **Issues** : une seule.
- **L'objectif n'est jamais affiché comme tel.** La lueur monte, et c'est tout.

### Après le seuil

- Le chœur continue, et les Voix viennent encore. La foule s'en va, et les rangs reprennent leur prix. On peut encore élargir, et retenir ensuite.
- Rester rapporte peu : aucun point de plus en 10 minutes, un en une heure, deux en deux heures (§ 9). C'est pourquoi la foule ne reste pas : avec des rangs au dixième, une heure rapporterait deux points.
- **Filet** : comme partout, si le joueur n'a pas creusé 5 minutes après le seuil, une fissure part du pied du bourdon et monte vers le bouton du bandeau (`src/noyau/logique/filet.ts`).

### En simulation

Douze joueurs automatiques (`sim/joueurs/choeur.ts`), branchés sur la boucle codée à travers le noyau, sans aucun artefact, sur douze graines chacun : la durée du milieu, et les extrêmes quand ils s'écartent. `partie.test.ts` rejoue les principaux.
- Tous règlent un pupitre faux avant d'acheter autre chose, sauf le joueur réflexe.
- Un réglage prend de 6 à 15 secondes, viser et affiner compris, et s'arrête à 1 à 6 cents du rapport pur, selon le joueur.

| Profil | Jeu | Seuil | Points | Paires justes | Lueur retombée après le point d'orgue |
|---|---|---|---|---|---|
| parfait | le meilleur accord ; règle en 6 s, à 1 cent ; passe toutes les 2 s | 1 h 30 | 14 | 21 | jamais |
| bon | le rapport le plus juste avec les autres, à chaque entrée | 2 h 02 | 14 | 21 | jamais |
| naturel | le double, le triple, le quadruple, puis les autres ; passe toutes les 5 s | 2 h 18 | 14 (1,5 × 10¹⁰) | 19 | jamais |
| apprend | réflexe jusqu'à 8 min, puis naturel | 2 h 19 | 14 | 19 | jamais |
| distrait | naturel ; passe chaque minute, et achète alors par lots | 2 h 50 | 14 | 19 | jamais |
| prudent | naturel ; ne dépense jamais plus du dixième de ce qui attend | 2 h 42 | 13 | 19 | jamais |
| impatient | naturel ; achète dès qu'il peut, et comprend la foule à la troisième chute | 2 h 24 | 14 | 19 | 3 fois |
| obstiné | impatient, et ne comprend jamais | 3 h 01 | 15 ou 16 | 19 | 57 fois |
| hasard | un rapport juste au hasard à chaque entrée, jamais revu | de 2 h 08 à 3 h 44 | 14 | 15 à 21 | jamais |
| hasard, puis revoit | le même ; il déplace le pupitre le plus terne dès que rien ne s'achète depuis deux minutes | de 2 h 06 à 2 h 26 | 14 | 20 ou 21 | jamais |
| hasard, puis revoit tard | le même, après une heure et demie seulement | de 2 h 06 à 2 h 52 | 14 | 20 ou 21 | jamais |
| réflexe | achète tout dès qu'il peut, ne règle rien | jamais | 10 après 3 h | 0 à 4 | — |

- **La durée dépend de l'accord** : chaque paire juste double deux pupitres. Le joueur « hasard » dépasse 3 h 15 sur 3 graines sur 12. Mais il lui suffit de **revoir** son accord, même tard, pour rester sous 3 h 00 à tous les coups ; s'il le fait dès la première attente de deux minutes, il finit en moins de 2 h 30. L'interface doit donc montrer le pupitre terne, et dire qu'il se déplace (§ 6).
- **La durée dépend aussi du doigt**, tant qu'un pupitre ne s'écoute pas : chaque cent d'erreur se paie sur toutes ses paires. Le joueur naturel s'arrête, par hypothèse, à 5 cents du rapport pur :

  | Il s'arrête à | 2 cents | 5 cents | 7 cents | 10 cents | 14 cents, au bord de la marge |
  |---|---|---|---|---|---|
  | Seuil | 1 h 58 | 2 h 18 | 2 h 36 | 3 h 08 | 4 h 09 |

- **Le jouet a mesuré 10 cents, et non 5** (§ 12). À cette précision, en 11 secondes par réglage :

  | Profil | Sans objet | Avec les objets d'un jeu correct |
  |---|---|---|
  | bon | 2 h 43 | 2 h 06 |
  | naturel | 3 h 07 | 2 h 21 |
  | distrait | 3 h 19 | 2 h 30 |
  | prudent | 3 h 41 | 2 h 53 |

  Sans objet, le distrait et le prudent dépassent les 3 h 15 (I5). C'est le premier réglage à faire avec [#102](https://github.com/DavidGiangiacomo/strates/issues/102) : une récompense plus plate dans la marge, une écoute plus tôt, ou des prix plus bas. L'arc plus net et le battement qui ralentit encore (§ 6) peuvent aussi donner envie d'aller plus loin que l'arc : à observer à la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)).
- **Les points ne dépendent presque pas du jeu** : les prix fixent ce qu'il faut de Voix pour arriver au seuil. Bien jouer fait gagner du temps, pas des points (§ 9).

## 5. Le choc d'arrivée

Le joueur arrive du réseau. Quatre strates lui ont appris trois réflexes, et la dernière les a renforcés ([fiche](strate-4.md), § 13) :
- **lire le nombre** : chercher le compteur, la jauge chiffrée, le maillon le plus faible ;
- **élargir** : dans le réseau, une conduite de plus réparait toujours quelque chose ;
- **plus, c'est mieux** : relever ce qui est bas, pousser au maximum.

Le chœur les prend tous les trois à contre-pied. Mais il ne punit pas : c'est la différence avec les caves. Ici, les vieilles habitudes ne font pas échouer. Elles ne mènent nulle part.

### Ce qu'il fait

1. **Il cherche le nombre.** Il n'y en a pas : ni au survol, ni dans les jauges. Des barres, deux qui tremblent, et un son qui bat.
2. **Il achète.** La jauge au pied d'une barre est pleine en 9 secondes. Il clique : la barre s'élargit, glisse un peu, et le battement change. Il recommence. En simulation, le joueur réflexe fait 21 achats en dix minutes.
3. **Il pousse une barre au maximum**, ou il la ramène à la hauteur du bourdon. Rien ne se passe : tout en haut, la paire est étrangère ; tout en bas, les deux voix se confondent, ou battent plus fort encore.
4. **Le chœur n'avance pas.** Le troisième pupitre entre vers 11 minutes, faux, et rien ne brille. Il faut 40 minutes pour le quatrième, contre 19 au joueur qui accorde ; plus de deux heures et demie pour le cinquième, contre 36 minutes. À 30 minutes, le joueur réflexe a attiré huit fois moins de Voix ; à une heure, soixante fois moins.

### Pourquoi ça échoue

Dans le réseau, on relevait le maillon le plus faible, et chaque calibre de plus servait. Ici, **aucune barre n'est trop basse** : ce qui compte, c'est le rapport entre deux barres. Et **chaque achat défait ce rapport**. Acheter sans régler, c'est élargir un chœur faux. La grammaire du chœur tient en un ordre : **placer, puis accorder**.

### Comment il le comprend

- **Quelque chose cloche dès la première seconde.** Deux barres tremblent, et le son bat. Rien ne dit quoi, mais c'est le seul mouvement de l'écran.
- **La barre est le seul autre objet qu'on puisse toucher.** Un cran, et le battement ralentit, ou s'emballe : il y a donc un bon côté. Neuf crans du bon côté, et il s'arrête : un arc se pose entre les deux barres, elles s'éclairent, le son se pose, les jauges se remplissent deux fois plus vite, et une lueur monte.
- **S'il la tire, elle se tait.** Il la lâche plus haut : silence. Ailleurs : elle tremble. Il apprend que la nef répond, et qu'elle ne répond qu'à certaines hauteurs.
- **L'achat suivant le défait sous ses yeux.** Le pupitre glisse, l'arc tombe, la lueur aussi, le battement revient. Il sait déjà le refaire.
- **Il découvre qu'il voit juste.** Le troisième pupitre entre à 7 minutes. Il vise le double, à l'œil, et lâche : ça bat, tout près, ou c'est juste. C'est la promesse du §5 : dix minutes de désorientation, puis la surprise d'estimer très correctement sans aucun chiffre. Le silence du geste est là pour que cette surprise soit la sienne.

### Pourquoi c'est agréable, pas frustrant

- **Rien ne se perd.** Aucune Voix ne repart, aucun pupitre ne se tait pour de bon. Un chœur faux attire moins, c'est tout.
- **Le premier accord est à une minute**, et il est simple : deux barres, un seul rapport, et la barre est déjà presque au bon endroit.
- **La récompense est immédiate, et elle n'est pas un nombre** : un arc, de la lumière, un son qui se pose. Tout le monde sait d'avance ce qu'est une note fausse. La strate s'appuie sur ce savoir, pas sur un tutoriel.
- **La correction ne demande aucun retour en arrière.** Le profil qui apprend à 8 minutes atteint le seuil en même temps que le joueur naturel.
- **La découverte continue** : chaque pupitre qui entre repose le problème, avec des rapports de moins en moins évidents.

### Ce que les objets n'y changent pas

Les objets d'en haut élargissent le bourdon (§ 8). Ils n'accordent rien : avec les multiplicateurs au plafond, le joueur réflexe n'atteint toujours pas le seuil en cinq heures. Ils peuvent agir dès l'arrivée.

## 6. Interface et direction artistique

Vertical, coloré, sonore (§5). C'est la strate la moins écrite du jeu, et la seule qu'on entend avant de la lire. La réalisation est l'objet de [#86](https://github.com/DavidGiangiacomo/strates/issues/86) ; le son, de [#100](https://github.com/DavidGiangiacomo/strates/issues/100).

- **Disposition** : **la nef**. Huit barres montent du sol, sur toute la hauteur de l'écran, le bourdon à gauche.
  - **La hauteur** d'une barre est sa note, en échelle linéaire : une barre deux fois plus haute chante l'octave. Le bourdon occupe un peu moins du quart de la hauteur.
  - **Sa largeur** montre ses rangs.
  - **Son éclat** montre sa résonance. À côté des autres, un pupitre mal lié est terne : c'est lui qu'on gagne à déplacer.
  - **Les arcs** : une paire juste est reliée par un arc fin, de sommet à sommet. Plus la paire est pure, plus l'arc est net. À mesure que le chœur s'accorde, les arcs se croisent et dessinent **une voûte**.
  - **La lueur** monte du sol, derrière les barres, travée par travée (§ 4). Avec le point d'orgue, elle rejoint la clé, et la voûte se ferme.
  - **Le battement** : le sommet de deux barres fausses tremble, au rythme de leur **écart** : trois fois par seconde au plus loin, une fois par seconde au bord de la marge, puis plus du tout. Le vrai battement acoustique est trop rapide pour l'œil (« Le son », plus bas) ; et trois éclats par seconde sont la limite d'un écran sans danger.
  - **L'esquisse** : au lâcher, un arc en pointillé, pâle, deux secondes (§ 3).
  - **Les joints du mur** : la nef est bâtie en assises, chacune haute comme le bourdon. Le double est au deuxième joint, le triple au troisième. Ils donnent à l'œil une unité, sans nommer un rapport : entre deux joints, il estime encore. Le jouet les a rendus nécessaires (§ 12).
  - **Le pied** de chaque barre porte sa jauge de rang et, sur la barre choisie, les deux boutons du réglage fin. Un pupitre qui s'écoute porte un anneau au sommet.
  - **Le porche**, à droite : les Voix qui attendent, et les jauges du prochain pupitre, de la prochaine écoute et du point d'orgue. Sur un téléphone, il passe sous la nef.
  - **Les repères** (§ 7) : de fines encoches sur la barre qu'on règle, aux hauteurs des rapports déjà tenus, et de ceux que posent deux objets d'en haut (§ 8).
  - **Le pavement** : au pied des barres, des tablettes d'argile jointes, face contre terre. Un détail, qu'aucun texte ne relève (§ 2). Les objets d'en haut y sont posés, au pied du bourdon (§ 8).
- **Dessin** : en **SVG**. Huit barres, vingt-huit arcs au plus et une lueur ne demandent pas de Canvas. Et chaque barre reste un élément que le clavier et les lecteurs d'écran atteignent.
- **Palette** : une pierre sombre, bleu nuit. Les barres ont les couleurs saturées d'un vitrail, une teinte par pupitre. Les arcs sont dorés. Aucune autre strate n'a ces couleurs : la surface est blanc cassé, les caves brunes ; l'atelier est un papier gris-vert au graphite ([fiche](strate-3.md), § 6), et le réseau, une pierre claire, du plomb et de l'eau bleu clair ([fiche](strate-4.md), § 6).
- **Typographie** : presque aucun texte. Les rares mots (l'aide, les notes des jauges une fois levées) sont en petites capitales espacées, comme des indications sur une partition. **Aucun chiffre**, pas même dans l'aide.
- **L'indication** : une seule ligne, au bas du pavé, toujours à la même place. Elle dit ce qu'on touche, la barre ou la jauge (§ 11). Le lien de l'aide est au bout.
- **Mouvement** : vertical et lent. Les barres glissent, elles ne sautent pas.
- **Jouable sans le son.** Le battement, les arcs, l'éclat et la lueur disent tout ce que dit l'oreille. Le son rend le réglage plus rapide et plus plaisant ; il ne porte aucune information qui manque à l'écran.
- **Accessibilité** :
  - *moins de mouvement* : le battement devient une hachure fixe au sommet des barres, plus serrée quand l'écart est grand ;
  - *couleurs* : aucune information ne tient à la teinte seule. Juste, c'est un arc ; faux, un tremblement ou une hachure ;
  - *clavier* : tout se fait au clavier, pupitre par pupitre. Les flèches règlent cran par cran, et le geste est alors tout entier à l'oreille ou au battement ;
  - *geste fin* : la marge fait 2 à 3 pixels pour une barre moyenne. Le réglage fin est donc un réglage au cran, pas un geste de précision.
- **Ce qui la distingue** : pas un chiffre, presque pas un mot, et un écran qu'on peut jouer le son coupé.
- **À l'écran de fouille** (§ 9) : deux barres, l'une pleine et l'autre en pointillé, devant un morceau du mur.

### Dans le code ([#86](https://github.com/DavidGiangiacomo/strates/issues/86))

*Choix tranchés sur images le 23 décembre 2026 : des vitraux pour les barres ; des flammes pour la foule au porche.*

- **La palette** (`vue/theme.ts`) :
  - la nuit au fond des baies, une pierre bleue à peine plus claire, et des moulures ;
  - les joints du mur à plus de 3:1 sur la nuit comme sur la pierre : on doit pouvoir les suivre d'un bout à l'autre ;
  - huit verres saturés, un par pupitre, qui lui donnent son nom : rouge pour le bourdon, puis bleu, vert, violet, orange, turquoise, rose et jaune ;
  - l'or pour les arcs, la lueur, et ce qui est prêt. Les tests gardent les contrastes, l'écart entre les teintes, et vérifient qu'aucune autre strate n'est bleu nuit.
- **La police** : des petites capitales gravées et espacées, Copperplate d'abord, sinon Futura ou Century Gothic. L'Optima de l'interface provisoire était déjà celle du lit.
- **Les vitraux** : chaque barre est un verre serti de plomb, en losanges, sous une arête claire qui marque sa hauteur.
  - **L'éclat est une lumière** : terne, le verre est presque éteint ; allumé, il a un cœur clair, un halo, et jette sa couleur sur le pavé.
  - **Des losanges, et non des bandes** : un plomb horizontal se confondrait avec les joints du mur. Et chaque vitrail a son propre pas : compter les losanges ne donne pas le rapport.
- **La nef** : une baie en arc brisé par pupitre. Celles qui attendent un pupitre restent murées de pierre sombre. La baie choisie a des moulures claires.
- **La lueur est l'aube** : elle monte dans les baies où l'on chante, dorée au sol, plus pâle en haut.
- **Les arcs** : un trait d'or sur un trait large et pâle, qui s'efface à mesure que la paire est pure. Un arc nouveau se tend d'un sommet à l'autre, et la voûte se ferme d'un trait, baie par baie.
- **Le pavement** : des tablettes d'argile de largeurs inégales, jointes au mortier, dans l'ombre. Rien n'y est écrit, et aucune ne se distingue.
- **Les objets** (`vue/objets.ts`) : dix dessins au trait, un par objet descendu. On reconnaît la chose (une loupe, un volant, une vanne), pas ce qu'elle fait.
- **Le porche** (`vue/Porche.svelte`, `vue/flammes.ts`) : une porte ouverte sur la nuit, et des flammes.
  - Une seule personne qui attend suffit à une flamme. Le porche est plein, à soixante-quatre, quand il y a assez de monde pour la jauge qui en demande le plus.
  - On ne les compte pas : elles sont semées sans rang, plus serrées devant, et gardent leur place.
  - Du point d'orgue au seuil, la foule se presse : le porche reste plein aux quatre cinquièmes au moins, même si l'on dépense.
  - Sur un téléphone, c'est une frise au-dessus des jauges.
- **Le mouvement** : une barre glisse, et s'élargit de même. Les flammes tremblent à peine. Rien n'est flouté : des dégradés suffisent.
- **Le clavier** :
  - haut et bas règlent d'un cran, de cinq avec la majuscule ;
  - Page haut et Page bas montent et descendent d'un demi-ton, pour viser de loin ;
  - gauche et droite passent à la barre voisine ;
  - Entrée élargit le pupitre, si sa jauge est pleine.
- **Les lecteurs d'écran** : chaque barre dit son état en un mot. L'accord plein s'annonce (« ensemble, juste »), puis la voûte (« la voûte, fermée »), sans un nombre.
- **Moins de mouvement** : les hachures remplacent le battement, les flammes ne tremblent plus, et ni les arcs ni la voûte ne se tracent.
- **À l'écran de fouille** : la barre des Voix venues est un vitrail doré, devant les pierres de la nef.
- **Écarts à la fiche** :
  - la police change, pour la raison dite plus haut ;
  - la lueur monte dans les baies, et non sur tout le mur : l'or des arcs reste lisible, et les baies vides restent dans la nuit ;
  - Page haut, Page bas, gauche, droite et Entrée ne sont pas dans la fiche. Sans eux, traverser la nef au clavier demandait des centaines de crans.

### Le son : ce qu'il demande au moteur

Le moteur audio ([#46](https://github.com/DavidGiangiacomo/strates/issues/46) ; [architecture](../architecture.md), § 5) a déjà tout ce qu'il faut : des voix tenues de synthèse, aux timbres de voyelles, qui glissent et respirent (`son.voix`), des notes (`son.note`), et une banque d'effets calculés. **Seul le timbre des pupitres y est ajouté**, après le jouet. Le code est dans `src/strates/s5-choeur/vue/chant.ts`. [#100](https://github.com/DavidGiangiacomo/strates/issues/100) ajoutera la banque, et jugera le tout à l'oreille.

- **Une voix par pupitre** : `son.voix("pupitre-1", …)` à `"pupitre-8"`. Le battement s'entend parce qu'il est réel : deux sons presque justes battent d'eux-mêmes, par leurs harmoniques communes.
- **Le bourdon chante à 185,25 Hz**, trois fois la note de la voûte du réseau (61,75 Hz, `NOTE_VOUTE` dans `src/strates/s4-reseau/vue/sons.ts`). La citerne et le chœur sont dans un rapport juste, et rien ne le dit. Le pupitre le plus haut chante à 778 Hz : un petit haut-parleur rend toute la strate, ce qu'il ne faisait pas une octave plus bas. C'est aussi la note que la conduite qui chante fait entendre au seuil du réseau ([#118](https://github.com/DavidGiangiacomo/strates/issues/118)).
- **On n'entend que ce qu'on touche.** Le jouet a trouvé le chœur fatigant, d'abord parce qu'il ne s'arrêtait jamais (§ 12). Au repos, il se tait :

  | Quand | Ce qui chante | Combien de temps |
  |---|---|---|
  | un lâcher, un cran | le pupitre qu'on règle, le bourdon, et ceux contre qui il bat | 3 secondes après le dernier geste |
  | un pupitre entre, ou détonne | les mêmes | 2,2 secondes |
  | l'accord devient plein | tout le chœur | 2,6 secondes, une fois |
  | du point d'orgue au seuil, tant que l'accord tient | tout le chœur | sans arrêt : ces 90 secondes s'écoutent (§ 10) |

- **Tous les pupitres ont le même timbre, une flûte** (`timbre: "flute"`, ajouté au moteur) : une voix tenue, de six harmoniques qui décroissent, sans rien au-dessus. Les voix se distinguent par leur place, de gauche à droite (`panoramique`, de −0,6 à 0,6).
  - **Choisi à l'oreille**, entre cinq voix désignées par des lettres, par deux personnes, sur les haut-parleurs d'un ordinateur : toutes deux ont préféré la même.
  - Le « a », puis la bouche fermée, du jouet sonnaient du nez : une dent de scie passée dans des formants, dont un petit haut-parleur perd le grave.
- **La vitesse du battement**, avec ce bourdon, et sa **part** : ce que pèsent les harmoniques communes dans ce qu'on entend, à l'oreille.

  | Rapport | Au bord de la marge (15 cents) | Au plus loin d'un glissement (40 cents) | Part |
  |---|---|---|---|
  | 2 : 1 | 3,2 par seconde | 8,7 | 80 % |
  | 3 : 1 | 4,8 | 13 | 76 % |
  | 4 : 1 | 6,4 | 17 | 62 % |
  | 3 : 2 | 4,8 | 13 | 29 % |
  | 5 : 2 | 8,1 | 22 | 20 % |
  | 4 : 3 | 6,4 | 17 | 13 % |
  | 5 : 3 | 8,1 | 22 | 10 % |
  | 5 : 4 | 8,1 | 22 | 5 % |
  | 6 : 5 | 9,7 | 26 | 2 % |

  **Le prix d'une voix aussi pure** : les rapports faciles battent franchement, les derniers presque plus. À l'oreille seule, un quart ou un cinquième de plus ne se distinguent plus d'un peu faux ; c'est le tremblement des barres et l'arc qui le disent. Avec la bouche fermée, un quart de plus pesait 31 %, et un cinquième 12 %. [#100](https://github.com/DavidGiangiacomo/strates/issues/100) dira s'il faut leur rendre un battement, par exemple en renforçant la seule harmonique commune de la paire qu'on règle.
  Au-delà de vingt battements par seconde, l'oreille n'entend plus un battement, mais une rugosité : c'est le cas des rapports de cinq et de six, au plus loin.
- **L'oreille va plus loin que l'arc.** Dans la marge, la paire est juste et l'arc est posé, mais le son bat encore, de plus en plus lentement, jusqu'au rapport pur. L'œil lit la même chose dans la netteté de l'arc.
- **Juste et faux ne se confondent pas** : juste, le son est posé, et une note légère sonne une fois sur l'harmonique commune, ou une octave plus bas si elle passe 1 400 Hz (`son.note`, un sinus d'une seconde) ; faux, il bat.
- **Le geste** :
  - *viser* : la voix de la barre qu'on tient s'éteint (`volume: 0`, en 50 ms) ;
  - *lâcher* : elle reprend à sa nouvelle hauteur, d'une attaque douce ;
  - *affiner* : la barre choisie chante devant (volume 0,42), le bourdon et ce qui bat contre elle derrière (0,26). Ce qui sonne faux chante plus bas que ce qui est juste : le battement s'entend, sans agresser.
- **Un pupitre qui s'écoute** revient en silence, si l'on ne règle rien : on le voit battre, puis se poser.
- **La respiration** (`souffle: 0.3`) : la houle du moteur fait un tour en quatre à sept secondes. Elle est bien plus lente que le plus lent des battements d'une paire fausse : les deux ne se confondent pas.
- **Les volumes** : 0,25 par voix quand les huit chantent ensemble, et davantage quand elles sont moins nombreuses : le chœur s'entend autant à deux voix qu'à huit.
- **La banque**, calculée comme celles des autres strates : un rang qui prend place, des pas sur l'argile ; un pupitre qui entre ; la lueur qui retombe, un souffle ; le point d'orgue ; la foule au porche, une rumeur sans voyelle, du point d'orgue au seuil ; la voûte qui se ferme.
- **La fatigue de l'oreille** : sur deux heures, le chœur ne chante que quelques minutes, par phrases de deux ou trois secondes. Il se tait quand l'onglet est caché, comme partout.
- **Le chœur commence au premier geste**, car aucun navigateur ne joue de son avant.

## 7. Opacité et Compréhension

C'est « le pic de la mécanique de Compréhension » (§5), et pour une raison simple : ici, comprendre **est** le jeu. Ce que κ ne donnera jamais, le joueur doit le trouver seul : lire un rapport à l'œil.

Au mieux, le joueur arrive avec κ = 55. Les joueurs automatiques du réseau en sortent avec 39 s'ils ont gardé leurs objets, et 48 s'ils n'en ont jamais emporté ; le prévoyant, avec 42 ou 51 ([`comprehension.md`](../comprehension.md), § 8). Le délai de levée vaut alors de 7 minutes et demie à 9 minutes et demie : ce sont les dix minutes de désorientation du §5.

- **Jamais caché** : le battement, les arcs, l'éclat, la lueur et les jauges. Le seuil en dépend, et le chœur doit rester faux par maladresse, pas par ignorance.
- **Jamais montré** : les nombres. Aucune valeur ne se lève, quel que soit κ : la strate est exemptée du délai pour toutes ses valeurs ([`comprehension.md`](../comprehension.md), § 4).
- **Jamais expliqué** : la lueur. Elle n'a pas de légende, même quand tout est levé.

Ce qui peut être opaque sans nombres, ce sont les mots, et les encoches :

| Élément opaque | À l'arrivée | Levé par l'usage | Par un objet | Délai |
|---|---|---|---|---|
| les noms : le pupitre, le rang, l'écoute, le point d'orgue | des signes sans légende | chacun à son premier achat | le doigt qui montre, le regard qui grossit | oui |
| les rôles : ce que font les jauges | aucune note | chacun à son premier achat | le doigt qui montre | oui |
| l'arc et le battement | ils se voient, sans légende | le premier arc tenu cinq secondes | le doigt qui montre | oui |
| les repères : une encoche par rapport juste | aucun | un rapport juste tenu cinq secondes laisse le sien | la vanne qui compte : une fois et demie ; ce qui monte : un quart de plus, deux fois et demie | **non** |

- **Un repère** est une encoche sur la barre qu'on règle, à la hauteur d'un rapport déjà tenu, par rapport au bourdon et à la dernière barre touchée. Neuf rapports, neuf repères. Ils se voient même pendant qu'on tire la barre. Ils ne règlent rien : ils disent où chercher, et le chœur répond au lâcher.
- **Le délai ne donne pas les repères** : il dit ce que sont les choses, il ne dit pas où poser les barres.

**Les actes de compréhension propres**, 8 points sur les 15 du barème ([`comprehension.md`](../comprehension.md), § 2) :

| Acte | Définition | Poids |
|---|---|---|
| À l'œil | trois rapports différents approchés du premier lâcher. Un pupitre vient d'entrer, ou de quitter un rapport tenu ; son premier lâcher le pose à moins de 45 cents d'un rapport avec le bourdon, alors qu'il en était à plus de 100, et que ce rapport n'a pas encore son repère | 4 |
| L'accord riche | au seuil, 20 paires justes ou plus sur 28 | 2 |
| La retenue | le seuil, sans que la lueur soit retombée depuis le point d'orgue | 2 |

- S'y ajoutent les deux actes génériques, sans aide (4) et sans artefact (3).
- **À l'œil** est le modèle de la famille ([`comprehension.md`](../comprehension.md), § 2) : trouver avant que le jeu ne le montre, c'est-à-dire avant le repère. Il ne demande pas de tomber juste, ce que personne ne fait à coup sûr, mais d'assez près pour que l'oreille prenne le relais. Un rapport peut venir par chance, trois non. Sur les six entrées de la strate, un œil qui se trompe de 3 % l'accomplit neuf fois sur dix, de 5 % six fois sur dix, et qui lâche au hasard une fois sur dix. Chaque pupitre déplacé donne une chance de plus.
- **L'accord riche** demande de revoir un accord qui marche déjà. Le joueur naturel en reste à 19. Celui qui déplace ses pupitres ternes en a 20 ou 21.
- **La retenue** est l'acte de la civilisation. Il se manque au premier rang de trop, et la foule est là pour ça.
- **Les signaux d'acte** partent de l'état (§ 3) : `aLoeil` quand il atteint trois rapports, `retombee` et le compte des paires au seuil.
- **« Les neuf rapports »**, un acte de la première version, est abandonné. En simulation, l'accord naturel les tient tous les neuf, et le meilleur accord, huit seulement : l'acte récompensait qui n'avait pas cherché.
- **Ce que gagne un jeu correct** : le joueur naturel gagne de 9 à 13 points sans objet, et de 6 à 10 avec, selon son œil. Il arrive alors dans la dette avec κ = 57 à 61, ou 45 à 49.

**Le graphe de dépendances** paraît ici pour la première fois du jeu, si κ vaut 50 ou plus : au mieux, ou pour le prévoyant qui a laissé ses objets en haut. Il ne porte aucun nombre :
- la hauteur de deux pupitres donne leur rapport, et le rapport donne l'état de la paire ;
- les paires d'un pupitre donnent sa résonance ; ses rangs, son ampleur ;
- l'ampleur et la résonance de tous les pupitres donnent les Voix qui viennent ;
- les Voix qui attendent paient les rangs, les pupitres, les écoutes et le point d'orgue ;
- un rang fait détonner : il renvoie à la hauteur. L'écoute ramène ;
- l'accord plein et le point d'orgue donnent la lueur, et la lueur le seuil. Ce dernier nœud ne paraît qu'une fois le point d'orgue acquis.

**Les formules** : **aucune**. Le module n'implémente pas `formules()`, ce que `tests/graphes.test.ts` attend déjà.
- Une formule ramènerait des nombres dans la seule strate qui n'en montre pas.
- Une formule sans chiffres serait un repère, et les repères existent déjà : ce sont eux, les « formules réelles » du chœur, et on les gagne en jouant.
- Elle ne servirait presque à personne : à κ = 55, le meilleur joueur n'en verrait qu'une.

### Dans le code ([#101](https://github.com/DavidGiangiacomo/strates/issues/101))

*Choix tranché le 23 décembre 2026 : tant que leur nom est opaque, les trois jauges du porche montrent un dessin ; le mot le remplace une fois levé.*

- **Des éclats de verre** : l'alphabet de la strate est ◇◆◈▢▣▦▧▨. Pas de triangle, qui dirait de quel côté une barre est fausse. Pas de rond, qui est l'anneau de l'écoute. Chaque état d'une barre y a son signe, et chaque pupitre le sien : on peut les reconnaître avant de les lire.
- **Ce qui est opaque à l'arrivée** (`OPAQUES`, `logique/regles.ts`) :

  | Élément | Où il s'écrit | Levé par l'usage |
  |---|---|---|
  | quatre noms : élargir, faire entrer, s'écouter, le point d'orgue | l'indication, le porche, le graphe | le premier achat de chacun ; celui de « faire entrer » lève aussi les noms des pupitres |
  | cinq rôles : les notes des jauges, et le dessin « élargir » de l'aide | l'indication, l'aide | le même achat ; le bourdon, qui ne détonne pas, a son rôle à lui |
  | l'arc et le battement : les états d'une barre, et les dessins « juste » et « presque » de l'aide | l'indication, l'aide, le graphe | le premier rapport tenu cinq secondes, en présence du joueur |

- **Le porche** : une baie et la barre qui y entre, une barre et l'anneau de l'écoute, une voûte et son point. Le rang garde son icône, opaque ou levé.
- **L'aide reste ouverte à tous** : ses cinq dessins se voient dès l'arrivée. Seules trois légendes attendent ; « régler » et « terne » se lisent tout de suite.
- **Les lecteurs d'écran** ont toujours le nom et l'état de chaque barre. C'est tout ce qu'ils ont de sa couleur, de l'arc et du battement, que rien ne cache à l'œil. Le nom d'une jauge, lui, reste un signe jusqu'à sa levée, et son rôle ne se dit pas.
- **Les raccourcis** : le doigt qui montre lève tout, le regard qui grossit les noms. Sur le pavement, ils sont toujours éclairés.
- **Le délai** vaut 8 min à κ = 48, et 9 min 30 à κ = 39. En simulation, le joueur naturel lève le rang et l'arc dans la première minute, et « faire entrer » vers la septième. L'écoute et le point d'orgue ne se présentent que plus tard : c'est toujours le délai qui les lève.
- **Les actes** : la logique signale « à l'œil » au troisième rapport, « l'accord riche » et « la retenue » au seuil. Mesuré sur douze graines, sans aide ouverte :

  | Joueur | À l'œil | L'accord riche | La retenue | Points sur 15 |
  |---|---|---|---|---|
  | naturel, sans objet | 12 sur 12 | 0 | 12 sur 12 | 13 |
  | naturel, objets d'un jeu correct | 11 sur 12 | 0 | 12 sur 12 | 10, une fois 6 |
  | apprend, sans objet | 11 sur 12 | 0 | 12 sur 12 | 13, une fois 9 |
  | apprend, objets d'un jeu correct | 10 sur 12 | 0 | 12 sur 12 | 10, deux fois 6 |
  | impatient, sans objet | 12 sur 12 | 0 | 0 | 11 |
  | impatient, objets d'un jeu correct | 11 sur 12 | 0 | 0 | 8, une fois 4 |
  | parfait, sans objet | 10 sur 12 | 12 sur 12 | 12 sur 12 | 15, deux fois 11 |
  | parfait, objets d'un jeu correct | **0** | 12 sur 12 | 12 sur 12 | 8 |

  Le joueur naturel est au haut de la fourchette prévue plus haut : il arrive dans la dette avec κ = 61 ou 49.
- **« À l'œil » se joue sur quatre rapports**, pas sur neuf : le double, le triple, le quadruple et deux fois et demie. Une fois et demie est la place du deuxième pupitre, qui entre déjà trop près. Les quatre plus petits se tiennent d'abord entre deux autres pupitres : leur repère est posé avant qu'on les vise depuis le bourdon. Ce qui monte pose d'avance deux fois et demie : avec lui, il faut le double, le triple **et** le quadruple. Le parfait, qui laisse le quadruple de côté, n'y arrive jamais. À reprendre à l'équilibrage ([#102](https://github.com/DavidGiangiacomo/strates/issues/102)).

## 8. Artefacts reçus

Les objets du réseau sont **puissants**, ceux de l'atelier **utiles**, ceux des caves **décoratifs** ; ceux de la surface sont des cailloux. Les catalogues sont dans [`artefacts.md`](../artefacts.md), § 8 ([#57](https://github.com/DavidGiangiacomo/strates/issues/57)) : leurs effets suivent la réception par famille ci-dessous. Les multiplicateurs et les repères sont codés ([#87](https://github.com/DavidGiangiacomo/strates/issues/87)), les raccourcis aussi, avec l'opacité ([#101](https://github.com/DavidGiangiacomo/strates/issues/101), § 7) ; les effets uniques viendront avec [#118](https://github.com/DavidGiangiacomo/strates/issues/118).

| Famille d'effet | Réception dans le chœur |
|---|---|
| multiplicateur | **levier principal `bourdon`** : l'ampleur du bourdon × m. **Levier secondaire `tenue`** : un pupitre détonne m fois moins loin. Dès l'arrivée. |
| affichage | des repères posés d'avance, entre les joints du mur : deux pour un objet puissant, un seul pour un objet utile |
| raccourci | les noms et les rôles levés à l'arrivée, sans attendre le délai (§ 7) |
| unique | au cas par cas, au seuil |

**Les objets du réseau, puissants, et ceux de l'atelier, utiles :**

| Objet | Venu de | Effet dans le chœur |
|---|---|---|
| le grave qui dure | le réseau | levier `bourdon` × 1,4 |
| ce qui tient | le réseau | levier `tenue` × 1,5 |
| ce qui monte | le réseau | les repères d'un quart de plus et de deux fois et demie, posés d'avance |
| le doigt qui montre | le réseau | les noms et les rôles levés à l'arrivée |
| le battement sec | le réseau | au seuil, les Voix venues s'inscrivent une fois dans la nef, en sceaux, puis s'effacent : le seul nombre du chœur, quand plus rien n'est à régler |
| la roue qui retient | l'atelier | levier `bourdon` × 1,25 |
| le collier qui serre | l'atelier | levier `tenue` × 1,25 |
| la vanne qui compte | l'atelier | le repère d'une fois et demie, posé d'avance |
| le regard qui grossit | l'atelier | les noms levés à l'arrivée : les pupitres, le rang, l'écoute et le point d'orgue |
| la conduite qui chante | l'atelier | au seuil, un stylet sur l'argile, entendu une fois |

**Ce que veut dire un multiplicateur dans une strate sans nombres.** Il se voit, il ne s'écrit pas :
- **`bourdon`** : la première barre est plus large. Avec les objets d'un jeu correct (× 1,75), elle a d'avance l'épaisseur d'un rang et demi, et elle la garde.
- **`tenue`** : un pupitre qui détonne glisse moins loin. À × 1,88, de 13 à 21 cents au lieu de 25 à 40 : l'affinage est deux fois plus court, et une fois sur cinq la paire reste juste. La lueur, elle, retombe quand même.
- **Ce que le joueur lit** : l'objet est posé au pied du bourdon, sur le pavement, et s'éclaire quand il agit. Son nom ne paraît que dans l'inventaire du noyau.

**Pourquoi ces trois repères.** *Choix tranché le 23 décembre 2026.* La première version posait le double, et le double avec une fois et demie. Depuis, le jouet a donné des joints au mur (§ 6) : ils montrent déjà le double, le triple et le quadruple, et la vanne qui compte n'aurait plus servi à rien.
- Les trois repères tombent entre les joints, là où l'œil n'a pas d'appui.
- Ils sont différents : qui a emporté les deux objets a trois repères.
- Celui d'une fois et demie sert dès l'arrivée : c'est la place du deuxième pupitre, qui chante d'abord un peu trop haut.

**Pourquoi le bourdon, et pas tout le chœur.** Les prix de la strate sont fixes : un multiplicateur sur toutes les Voix la raccourcit presque d'autant. En simulation, × 2,5 sur tout le chœur ramène la strate à une heure environ. Le bourdon porte environ un tiers du chœur, parce qu'il est juste avec tous : le renforcer aide franchement, sans emporter la strate.

| Multiplicateur sur le bourdon | aucun | × 1,5 | × 1,75 | × 2,5 | × 4 (plafond) |
|---|---|---|---|---|---|
| Seuil du joueur naturel | 2 h 18 | 2 h 00 | 1 h 53 | 1 h 36 | 1 h 15 |

- **Durée** : avec les objets d'un jeu correct, × 1,75 (la roue qui retient et le grave qui dure), la strate dure 1 h 53, et 1 h 51 avec le levier `tenue`. C'est la cible de 2 heures.
- **Le levier `tenue`** ne touche pas aux Voix, et ne fait gagner que deux minutes : il épargne des gestes.
- **Les objets ne rapportent pas de points** : 14 avec ou sans (§ 9). Ils rapportent du temps.
- **Les repères posés d'avance** retirent leurs rapports de ceux que l'acte « à l'œil » peut compter : trois au plus. Il en reste six, et il en faut trois ; mais trois seulement se visent vraiment, le double, le triple et le quadruple (§ 7). En simulation, avec les deux objets, le joueur naturel en approche encore trois dans onze parties sur douze ; sans objet, trois ou quatre.
- **Le joueur réflexe** n'atteint pas le seuil, même avec les dix objets de l'atelier et du réseau (I4).
- **I2** : le noyau plafonne le produit des multiplicateurs à × 4. Au plafond, tout sur le bourdon, la strate dure encore 1 h 15.
- **I5** : toute la simulation du § 4 est faite **sans aucun artefact**. Le joueur naturel finit en 2 h 18, le distrait en 2 h 50, le prudent en 2 h 42, sous les 3 h 15. À la précision mesurée au jouet, ces deux-là dépassent (§ 4). Un accord pauvre et jamais revu peut dépasser ; revu, même tard, il ne dépasse plus (§ 4).
- **Les noms d'en bas** : un peuple qui n'écrit pas ne peut pas noter « les chanteurs ont compris la roue chaude ». Les noms sont ceux du catalogue, que la strate dit au noyau par `nommes()` : le grave qui dure, ce qui tient, ce qui monte, le doigt qui montre, le battement sec.
- **Les ornements** : les objets des caves, décoratifs, n'ont pas de place dans la nef. L'inventaire les montre.
- Les effets uniques ne doivent ni accorder un pupitre à la place du joueur, ni tenir l'accord pour lui.

### Dans le code ([#87](https://github.com/DavidGiangiacomo/strates/issues/87))

- **La logique** : `etat.objets` garde les objets qui agissent ici, relus à chaque tick. L'état passe en version 2. `REPERES_POSES` (`logique/regles.ts`) donne les repères de chacun ; ils s'ajoutent à ceux qu'on a tenus, sans se confondre avec eux. La strate nomme les cinq objets du réseau (`nommes()`).
- **Sur le pavement** (`vue/objets.ts`) : sous la jauge du bourdon, là où les autres barres ont leurs deux boutons, chaque objet est dessiné tel qu'on l'a descendu ([#86](https://github.com/DavidGiangiacomo/strates/issues/86), § 6).
- **Il s'éclaire quand il agit** : toujours pour le bourdon et pour les raccourcis ; quand un pupitre glisse pour la tenue ; quand ses encoches se voient pour un repère. Les objets étranges restent éteints jusqu'à [#118](https://github.com/DavidGiangiacomo/strates/issues/118).
- **Un lecteur d'écran** ne les lit pas là : l'inventaire du noyau les nomme et les décrit.
- **La barre du bourdon** s'élargit du multiplicateur comme elle le ferait de rangs en plus.

## 9. Valeur convertible

- C'est le **cumul des Voix venues** dans la strate. Les placer ne le diminue pas (D-003).
- **La croissance colle à D-003**, qui attend ≈ 10¹⁰ et ≈ 14 points. Pour le joueur naturel :

  | Temps | 10 min | 30 min | 1 h | 1 h 30 | 2 h | seuil, 2 h 18 |
  |---|---|---|---|---|---|---|
  | Voix venues | 5 × 10⁴ | 5 × 10⁶ | 1,3 × 10⁸ | 1,4 × 10⁹ | 7 × 10⁹ | 1,5 × 10¹⁰ |
  | Points | 6 | 9 | 11 | 12 | 13 | **14** |

  Il faut 10¹⁰ Voix pour 14 points, et 5,2 × 10¹⁰ pour 15.
- Au seuil, le cumul va de 0,8 à 2,6 × 10¹⁰ selon le profil : **14 points** pour tous, sauf le joueur prudent, qui en a 13. L'obstiné, qui élargit encore après le point d'orgue, en a 15 ou 16.
- **Le budget est presque le même pour tous**, avec ou sans artefacts : les prix fixent ce qu'il faut de Voix pour arriver au seuil. C'est la réponse à la question de D-003, « ce que la conversion récompense » : **la conversion ne récompense pas un jeu plus habile, elle constate que l'accord a été tenu.** L'habileté se paie en temps : de 1 h 30 à 2 h 50. L'écart de quatre points entre un jeu correct et un jeu parfait (§4) n'existe pas dans le chœur. C'est cohérent avec une civilisation qui ne comptait pas, et avec le lit, où le budget est fixe.
- Rester rapporte peu : 14 points après 10 minutes de plus, 15 après une heure, 16 après deux.
- **Le catalogue** ([`artefacts.md`](../artefacts.md), § 8) : 5 objets, 17 points. Avec 14 points, le joueur laisse un objet en haut, toujours.

### L'écran de fouille

L'écran de fouille appartient au noyau. Il écrit la valeur convertible, les points, et le prix d'un point de plus.
- **La valeur s'écrit en barres**, pas en chiffres : une barre pour les Voix venues, et à côté, plus haute, la barre qu'il faudrait pour un point de plus. Le joueur lit le rapport à l'œil, comme il l'a fait pendant deux heures. C'est la notation de la strate (I1).
- **Les points et les coûts restent des chiffres.** Ils appartiennent au noyau, comme le bandeau, qui a affiché « Profondeur 5 » et « Compréhension 48 % » pendant toute la strate. Les nombres ne reviennent pas dans le chœur : ils n'avaient jamais quitté la voix de celui qui fouille.
- **Le retour des nombres est donc assumé, et borné** : le chœur n'en montre aucun, le fouilleur compte toujours.
- **Un morceau de la nef** : les deux barres se tiennent devant le même mur, bâti en assises hautes comme la première. On compte les assises, puis on estime ce qui dépasse, comme avec le bourdon. La seconde barre est en pointillé, comme une esquisse : elle n'est pas là. Le rapport va de presque un à un peu plus de cinq.
- **En trois temps**, comme pour toutes les strates : la première barre, les points, puis la barre en pointillé.
- **Pour un lecteur d'écran**, les barres disent « presque aussi haut » ou « bien plus bas », puis « plus haut ».
- **Dans le contrat** : `DefinitionStrate.vueValeur`, un composant à la place de `formaterValeur` et d'`apparenceValeur` ([#85](https://github.com/DavidGiangiacomo/strates/issues/85) ; `vue/Valeur.svelte`). L'écran de fouille le monte une fois pour chaque barre.

## 10. Hors-ligne

**Politique propre, presque standard : « le chœur tient, mais ne compte pas sans vous ».** Le réseau a repris la même règle pour ses cinq minutes ([fiche](strate-4.md), § 10).

- **Les Voix viennent** pendant l'absence comme ailleurs : 80 % du temps, plafonné à 12 h, au rythme du chœur tel qu'il a été laissé. Rien ne détonne tout seul : un chœur accordé le reste.
- **La lueur attend.** Ses 90 secondes ne s'écoulent qu'en présence du joueur. Elle ne retombe pas non plus : elle reste où elle était.
- **Les repères attendent aussi** : les cinq secondes d'un rapport tenu se passent devant la nef.
- **Au retour**, le résumé du chœur ne donne aucun chiffre ; le noyau écrit la durée avant lui : « Absence : 8 h. », puis « Tenu. Des voix, au porche. »

**Pourquoi.** Avec la politique standard, il suffirait de régler l'accord plein et de fermer l'onglet : le seuil tomberait en l'absence du joueur. Or ces 90 secondes sont le seul moment où le chœur chante sans qu'on le dérange. Elles s'écoutent.

**Conséquences** :
- Un onglet caché est une absence pour le noyau : la tenue se joue la page ouverte.
- **Une nuit paie beaucoup.** Huit heures d'absence, pour le joueur naturel, qui joue sinon 2 h 18 :

  | Il part à | 20 min | 40 min | 1 h | 1 h 30 | 2 h |
  |---|---|---|---|---|---|
  | Il aura joué | 1 h 51 | 1 h 40 | 1 h 02 | 1 h 32 | 2 h 02 |

  Parti après une heure de jeu, il achète au retour tout ce qui reste, et finit en deux minutes. Les points ne changent presque pas (de 13 à 15). La surface se raccourcit de même, d'une demi-heure environ ([fiche](strate-1.md), § 10). À reprendre avec [#102](https://github.com/DavidGiangiacomo/strates/issues/102) : un plafond plus bas que douze heures, ou un porche qui se remplit.
- **Implémentation** : `absence(etat, duree, ctx)` est un calcul direct, puisque la production est constante. Elle termine d'abord les retours en cours.
- **Remontée finale** (§11) : à décider avec [#128](https://github.com/DavidGiangiacomo/strates/issues/128).

## 11. Textes

- **Budget** : environ 300 mots, le plus petit du jeu avec le lit ([bible](../bible.md), § 9). La rédaction est l'objet de [#72](https://github.com/DavidGiangiacomo/strates/issues/72).
- **Ton** : celui des indications d'une partition. Des infinitifs et des adverbes, jamais une phrase : « tenir », « plus haut », « sans presser ». Rien ne s'adresse au joueur, et rien ne raconte. Même l'aide et le résumé d'absence s'écrivent ainsi.
- **Aucun chiffre dans aucun texte**, ni en chiffres ni en lettres pour les quantités : « le double » est permis, « deux cents voix » ne l'est pas. Un test le vérifiera, comme il vérifie l'absence de « creuser ». Il refusera aussi quinte, quarte, tierce, sixte et octave, que la bible écarte (§ 4).
- **À écrire** :
  - les noms des huit pupitres, du rang, de l'écoute et du point d'orgue ;
  - une note de quelques mots pour chaque jauge, montrée une fois le rôle levé ;
  - la légende des arcs et du battement ; la lueur n'en a pas (§ 7) ;
  - l'état d'une paire pour les lecteurs d'écran : « juste », « presque », « loin », sans dire de quel côté, puisque la nef ne le dit pas non plus ;
  - le résumé d'absence (§ 10) ;
  - le rappel de reprise ([`bible.md`](../bible.md), § 10) : une seule indication, « accorder » si une paire est fausse, « tenir » si l'accord est plein, « faire entrer » sinon ;
  - `fouille.valeur`, le nom de la valeur à l'écran de fouille : « Voix venues » ;
  - l'aide : une page courte, écrite comme la première page d'une partition. Elle dit qu'une barre se règle, qu'un chœur juste attire, qu'un rang dérange, et qu'un pupitre terne peut chanter ailleurs. Elle ne nomme aucun rapport, et ne dit rien de la lueur, de la foule, ni du bandeau.
- **Traces laissées au fond** (strate 8) : pas de phrase. Le dernier accord, dessiné : huit barres et leur voûte, aux hauteurs où le joueur les a tenues. Une ligne : « tenir ».
- **Aucun texte ne mentionne « creuser ».**

### Dans le code ([#72](https://github.com/DavidGiangiacomo/strates/issues/72))

*Choix tranchés le 23 décembre 2026 : une seule ligne d'indication, au bas du pavé ; une aide dessinée.*

- **Le compte** : 161 mots écrits sur 300, noms d'en bas du réseau compris, hors trace. Un test le garde (`textes.test.ts`).
- **L'indication** dit la barre qu'on règle et son état (« la voix bleue : presque »), ou la jauge qu'on touche et ce qu'elle fait (« élargir : attirer davantage, et détonner »).
  - À la souris et au clavier, elle suit la jauge survolée, ou celle qui a le focus. Au doigt, rien ne survole : elle dit trois secondes la jauge touchée, même si elle n'est pas pleine. Un réglage la rend à la barre.
  - Un éclat de verre, à la couleur du pupitre, dit de quelle barre elle parle. Il est doré pour ce qui concerne tout le chœur.
  - Le bourdon a sa propre note, « attirer davantage, sans détonner » : son rang est le seul qui ne dérange rien (§ 3).
  - Les lecteurs d'écran ne la lisent pas : ils ont déjà l'état de chaque barre, et chaque jauge est décrite par sa note, une fois son rôle levé.
- **L'aide**, « avant de chanter », a cinq dessins, chacun sur une indication :
  - « régler, plus haut, plus bas » ;
  - « ensemble, juste : attirer des voix » ;
  - « presque : affiner, sans presser » ;
  - « élargir, détonner, accorder encore » ;
  - « terne : chanter ailleurs ».
- **Rien ne s'y mesure.** Les vitraux de l'aide sont coupés au pied : on n'y lit aucun rapport. La légende des arcs et du battement, c'est elle qui la donne, en dessin ; la nef n'en porte pas.
- **Les états** sont « juste », « presque », « faux », et « loin » pour une barre qui ne répond à aucune autre. Pendant qu'on la tire, « en silence ». Aucun ne dit de quel côté.
- **La trace** : un mot, « tenir ». Le dernier accord se dessine au fond ([#109](https://github.com/DavidGiangiacomo/strates/issues/109)).
- **À l'arrivée**, une partie de ces mots est opaque ([#101](https://github.com/DavidGiangiacomo/strates/issues/101), § 7) : l'indication s'écrit en éclats de verre, et trois légendes de l'aide aussi.

## 12. Critère R5

**Avis : la strate tient, comme jeu autonome de 2 heures, à deux conditions. Le jouet de [#71](https://github.com/DavidGiangiacomo/strates/issues/71) dit oui à la première, et à moitié à la seconde.**

Ce qui la fait tenir :
- **Un geste qui est un plaisir en soi.** Viser une hauteur en silence, lâcher, entendre la réponse, puis suivre le battement qui ralentit et s'arrête : c'est une petite boucle complète, de dix secondes, avec son suspens, sa tension et sa résolution. Aucune autre strate n'a une boucle courte aussi sensuelle.
- **Une vraie grammaire d'incrémental, et pas un jouet sonore.** Il y a des prix, une courbe, des paliers, une automatisation qui s'achète (l'écoute). Mais la croissance vient de l'accord, et chaque achat le défait : la tension entre grandir et rester juste dure jusqu'à la dernière minute.
- **Un problème qui se renouvelle six fois.** Chaque pupitre qui entre change l'accord à trouver. Les premiers rapports se voient ; les derniers se cherchent ; à huit, toutes les paires ne peuvent plus être justes, et il faut choisir.
- **Une profondeur qui ne coûte aucune règle.** La comma, les accords plus riches que d'autres, l'intérêt d'accorder sur le bourdon : tout sort des neuf rapports.
- **Un arc lisible et une fin qui est une vraie fin.** La lueur se lit dès la première minute, et le dernier geste est de refuser ce qu'on a cherché pendant deux heures.
- **Rien de commun avec les autres strates (I1).** Ni nombre, ni saison, ni grille, ni débit. Le seul cousinage est avec la surface, pour les prix qui montent, et il est voulu : c'est le squelette d'un incrémental, vu sans ses chiffres.

**Les deux conditions**, que le papier ne pouvait pas vérifier :
1. **Que le geste reste un plaisir à la centième fois.** La strate demande une cinquantaine de réglages. S'il devient une corvée avant que l'écoute ne le remplace, la strate est ratée. Tout dépend du toucher : la vitesse du glisser, la cadence des crans, la netteté du battement, le son de l'accord qui se pose.
2. **Que l'œil tombe assez près.** Le silence du geste fait de l'estimation le cœur de la strate. Si les joueurs visent à 8 % près, un lâcher sur quatre ne répond rien, et viser devient tâtonner.

**Ce qui la ferait tomber** : un joueur qui, après un quart d'heure, lâche au hasard en attendant une réponse, et trouve ça long.

**Le point faible** est le même que celui des caves avant les rations : la seconde moitié. Après une heure, le joueur naturel décide 6 à 10 fois par tranche de 10 minutes, autour de la cible fixée pour les caves ([#163](https://github.com/DavidGiangiacomo/strates/issues/163)). Mais ce sont des joueurs automatiques, qui ne s'ennuient pas, et les écoutes retirent des gestes à mesure qu'on avance.

**Le jouet** (`src/dev/choeur/`, `npm run jouet`) : trois barres, le son, le battement, les arcs, l'esquisse, sans économie. Le porteur du projet l'a joué deux fois, le 23 décembre 2026. La seconde version ajoutait les joints du mur et le silence au repos.

| Mesure, au milieu | Attendu | Première version | Seconde version |
|---|---|---|---|
| poser une voix, viser et affiner compris | 12 s au plus | 31,5 s | **10,7 s** |
| l'écart qui reste alors au rapport pur | — | 6,6 cents | 9,9 cents |
| les premiers lâchers à moins de 45 cents | la moitié | 2 sur 8 | 2 sur 7 |
| les premiers lâchers à moins de 100 cents : une réponse au moins | — | 3 sur 8 | 5 sur 7 |
| l'erreur de l'œil, hors du jeu | — | 134 cents | 5 cents sur un joint ; entre deux, de 17 à 88, sauf une consigne mal comprise |
| affiner, avec le son puis sans | les mêmes temps | 3 s, puis 1,7 s | 1,9 s, puis 3 s |
| le geste | un plaisir | un plaisir | un plaisir |
| en refaire trente | oui | peut-être | **oui** |
| le son | — | fatigant | fatigant, nasillard |

- **La première condition tient** : le geste reste un plaisir, et trois fois plus rapide avec les joints.
- **La seconde tient à moitié.** L'œil ne tombe pas à moins de 45 cents une fois sur deux. Mais grâce aux joints et à l'esquisse, cinq premiers lâchers sur sept reçoivent une réponse, au lieu de trois sur huit, et l'affinage fait le reste en deux secondes.
- **Le toucher est réglé** : la marge à 15 cents, le cran à 2, huit crans par seconde, l'esquisse, le silence du geste, et les joints.
- **La voix** a été choisie après coup : une flûte (§ 6).
- **Le son ne change pas nettement la durée d'un affinage** : plus lent avec lui la première fois, plus rapide la seconde. La strate peut donc se jouer sans lui.
- **Un seul joueur, qui connaît le projet, et moins de dix réglages par mesure** : c'est peu. La recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)) refera les mesures avec d'autres.

## 13. Questions ouvertes

1. **Le battement des rapports difficiles** (§ 6) : la flûte choisie ne le fait presque plus entendre. L'écran suffit-il ? À juger avec le son ([#100](https://github.com/DavidGiangiacomo/strates/issues/100)) et à la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)).
2. **La foule au dixième** (§ 4) : la tentation doit se sentir sans écœurer. En simulation, le dixième est le meilleur prix. Reste à le sentir : à observer à la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)).
3. **La lueur se comprend-elle sans légende ?** (§ 7) Le joueur la voit monter et retomber depuis la première minute. S'il ne la relie à rien, il peut chercher longtemps ce que demande le point d'orgue. À observer à la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)).
4. **Un accord pauvre** (§ 4) : la durée ne tient que si le joueur revoit ses pupitres ternes. Si l'éclat ne suffit pas à le dire, l'aide le dit ; sinon, baisser les prix des trois derniers pupitres.
5. **Détonner à chaque rang** : c'est le cœur de la strate, et c'est aussi ce qui peut lasser. Variantes à essayer : un glissement plus court quand le pupitre est large ; l'écoute plus tôt.
6. **La marge à 20 cents** : plus facile à l'œil et au doigt, elle garde les mêmes accords, de 15 à 21 paires justes. Mais la comma (21,5 cents) y devient presque juste, et une leçon se perd. Le jouet n'a pas trouvé 15 cents trop fins ; à reprendre si la recette dit le contraire, ou si trop de joueurs s'arrêtent loin du rapport pur (§ 4).
7. **La fatigue de l'oreille** (§ 6) : le silence au repos suffit-il sur deux heures ? À juger avec le son ([#100](https://github.com/DavidGiangiacomo/strates/issues/100)), et à faire entendre à la recette.
8. **Les lecteurs d'écran** : la strate est faite pour l'œil et l'oreille. Elle se joue au clavier, et dit en mots l'état de chaque barre et de l'accord ([#86](https://github.com/DavidGiangiacomo/strates/issues/86), § 6). Est-ce encore le même jeu ? À observer à la recette ([#112](https://github.com/DavidGiangiacomo/strates/issues/112)).
9. **κ à l'arrivée dans la dette** (§ 7) : le lien de départ de la dette suppose κ = 60, ce qu'atteint le joueur naturel sans objet. Avec les objets d'un jeu correct, il arrive avec 45 à 49, et ne voit pas le graphe. Les actes codés ([#101](https://github.com/DavidGiangiacomo/strates/issues/101)) le confirment : 61 sans objet, et 49 avec, à un point du graphe. À reprendre à l'équilibrage ([#102](https://github.com/DavidGiangiacomo/strates/issues/102)).
10. **Faire taire un pupitre** : écarté, pour garder peu de gestes. La mise en avant du pupitre qu'on affine (§ 6) en tient lieu.
11. **Le temps hors ligne des politiques propres** : la question 5 de la [fiche des caves](strate-2.md), § 13, vaut aussi ici.
12. **La remontée finale** (§ 10) : à décider avec [#128](https://github.com/DavidGiangiacomo/strates/issues/128).
13. **La nuit d'absence** (§ 10) : elle paie presque toute la fin de la strate. À régler avec [#102](https://github.com/DavidGiangiacomo/strates/issues/102).
14. **La précision du doigt** (§ 4) : à 10 cents du rapport pur, deux profils dépassent 3 h 15 sans objet. À régler avec [#102](https://github.com/DavidGiangiacomo/strates/issues/102).
