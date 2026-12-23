# Strate 4 — Le réseau

*Fiche de design, issue [#62](https://github.com/DavidGiangiacomo/strates/issues/62). Écrite après la bible narrative ([#43](https://github.com/DavidGiangiacomo/strates/issues/43)), le design de la Compréhension ([#44](https://github.com/DavidGiangiacomo/strates/issues/44)) et le catalogue des objets ([#57](https://github.com/DavidGiangiacomo/strates/issues/57)), qui avait déjà nommé ceux du réseau. Les chiffres viennent des joueurs automatiques de la boucle codée ([#69](https://github.com/DavidGiangiacomo/strates/issues/69)), neuf profils de joueur (§ 4), qui ont repris une première simulation grossière. L'équilibrage les a repris avec le simulateur headless ([#99](https://github.com/DavidGiangiacomo/strates/issues/99)) : leurs mesures sont dans [`strate-4-mesures.md`](strate-4-mesures.md). Le réseau est publié pour sa recette ([#111](https://github.com/DavidGiangiacomo/strates/issues/111), [`strate-4-recette.md`](strate-4-recette.md)), où seul un lien de départ mène.*

*Choix tranchés le 27 novembre 2026 :*
- *capter, puis réparer. Sur un plan fixe, six sources se relient une à une, chacune des centaines de fois plus forte que la précédente. Chacune crée des goulots en aval, qu'on répare en élargissant une conduite ou en reliant une autre route ;*
- *le seuil demande les six sources reliées et toute leur eau menée à la ville, sans une source ni un bassin qui monte, pendant cinq minutes. Ces minutes ne s'écoulent qu'en présence du joueur ;*
- *le réseau compte en pouces de fontainier et en lignes, un cent quarante-quatrième de pouce ; les nombres s'écrivent en entier ;*
- *les objets d'en haut agissent sur le débit des sources (levier `debit`) et sur le prix des conduites (levier `pose`).*

*Choix proposés, à trancher à la relecture :*
- *le volume se compte en muids, et un pouce verse un muid par minute ; les milliers se séparent d'un point, pour ne pas écrire comme les caves (§ 1) ;*
- *une source reliée ne donne pas tout d'un coup : son débit double toutes les deux minutes et demie, vingt-cinq minutes durant (§ 3) ;*
- *l'eau se partage à parts égales entre les conduites qui sortent d'un bassin. Une conduite pleine laisse le reste aux autres, et les vannes, réglées au quart, corrigent le partage (§ 3) ;*
- *un bassin tient deux minutes de ce que ses conduites emportent : un goulot se voit monter deux ou trois minutes avant de déborder (§ 3) ;*
- *trois actes propres : le goulot trouvé avant le signal, la route reliée avant sa source, et le seuil au plus juste (§ 7).*

*Renvois : « §6 » désigne une section du [design doc](../design-doc.md), « § 6 » une section de cette fiche.*

Le réseau est la strate où rien ne produit seul (§5). Une source qui coule ne rapporte rien tant que son eau n'atteint pas la ville, et l'eau n'atteint la ville que par où le réseau la laisse passer. Tout est débit et goulot. Le joueur arrive de l'atelier, où il achetait des pièces et les plaçait. Ici, il n'achète presque plus rien qui produise : il cesse d'acheter des générateurs et se met à **réparer des goulots** (§10).

## 1. Identité

| | |
|---|---|
| Verbe | relier |
| Ressource | Flux : l'eau menée jusqu'à la ville |
| Unité et notation | **Le pouce de fontainier.** C'est une unité de débit : « Source 2 : 4.000 pouces ». Un pouce vaut cent quarante-quatre lignes, et sous dix pouces, le débit s'écrit aussi en lignes : « 3 pouces 130 lignes ». **Le volume se compte en muids** : un pouce verse un muid par minute. La provision, ce qu'on a à dépenser, les prix et le compteur de la ville s'écrivent en muids. Tous les nombres sont **entiers et écrits en entier**, sans suffixe, sans décimale ni puissance de dix, les milliers séparés d'un point : « 150.000.000.000.000 pouces ». Le temps se compte en minutes, celles du relevé. Aucune autre strate ne compte en pouces ni en muids, ni ne sépare ses milliers d'un point (I1). |
| Ordre de grandeur final | ≈ 10¹⁵ muids reçus par la ville : 2,05 × 10¹⁵ au seuil pour le joueur naturel sans aucun objet, soit « 2.050.000.000.000.000 muids ». Il vient après les 10¹² pièces de l'atelier, et avant le chœur, qui ne montre aucun nombre (I3). À plein, le réseau porte 1,5 × 10¹⁴ pouces. |
| Durée cible | 2 h 30. En simulation, le joueur naturel finit en 2 h 29 sans aucun artefact, et en 2 h 10 avec les objets d'un jeu correct (§ 4, § 8). |
| κ à l'entrée → à la sortie | 38 → 55, au mieux |

*Les nombres de cette fiche sont écrits pour l'équipe, avec des puissances de dix quand ils sont grands. À l'écran, tout s'écrit en entier.*

**Le vocabulaire.** La bible donne au réseau ses mots : source, bassin, conduite, vanne, jauge, niveau, débit, regard, déversoir et relevé ([bible](../bible.md), § 4).
- **Le plan** : le schéma du réseau, des sources sur les hauteurs à la ville en bas. Ses **tracés** sont les conduites qu'on peut poser, numérotées de 1 à 13.
- **Une source** coule sur les hauteurs. Tant qu'elle n'est pas reliée, son eau se perd. **Relier** une source, c'est poser sa conduite.
- **Un bassin** reçoit l'eau de ses conduites d'amont et la rend par celles d'aval. Il y en a quatre : le **bassin bas**, le **bassin du milieu**, le **bassin haut**, et le quatrième, qui se révèle **la citerne** (§ 2).
- **Une conduite** porte au plus son **calibre** : 10 pouces au calibre 1, dix fois plus à chaque calibre. **Élargir** une conduite, c'est lui donner un calibre de plus.
- **Une vanne** est posée sur chaque conduite, avec son numéro. Elle s'ouvre au quart : fermée, d'un quart, de moitié, aux trois quarts, ouverte. Celle de la grande conduite est **la vanne maîtresse**.
- **La jauge** d'un bassin marque son **niveau de service**, où l'eau se tient quand tout passe.
- **Le déversoir** : quand un bassin est plein, l'eau en trop s'y perd.
- **Un goulot** : une conduite pleine sous une source ou un bassin qui monte.
- **Le regard** d'une conduite donne son débit, son calibre et sa vanne.
- **Le carnet de relevés** est la voix du réseau : il note ce qui change, d'une ligne.
- **La ville** reçoit l'eau. **Son compteur** totalise ce qu'elle a reçu, en muids.

## 2. La civilisation

Des fontainiers. Des sources, des bassins, des conduites, des vannes et des jauges : une ville dont l'eau allait partout. On reconnaît les aqueducs, les canaux d'irrigation, l'art de répartir l'eau. Rien n'y produisait seul : tout était débit et goulot (§5).

Ils optimisaient **le débit sans goulot** : que chaque conduite porte ce qu'elle peut, ni plus ni moins. Leur temps était celui des relevés. On passait aux vannes, on lisait les jauges, on notait les niveaux, et l'on recommençait.

Ils ont fini par saturation. Toutes les sources étaient captées et toute leur eau arrivait en ville. Le réseau a tourné sans un goulot si longtemps qu'il n'y avait plus rien à réparer, et les jauges ne bougeaient plus.

En creusant leur dernier bassin, ils sont tombés sur une salle voûtée, immense. Ils en ont fait une citerne ; pleine, elle bourdonne. C'est leur reste ([bible](../bible.md), § 3), et c'est la nef du chœur, dessous : aucun texte ne le dit. Leur voix, leurs mots et leurs traces sont dans la bible ([`bible.md`](../bible.md), § 4).

## 3. Boucle courte

Rien ne se clique pour produire, et presque rien ne s'achète qui produise. Le réseau tient en trois gestes : **relier, élargir, régler**. Une source reliée monte, son eau bute quelque part, et il faut trouver où.

### Le plan

```
  source 1  source 2     source 3      source 4  source 5       source 6
       1 \    / 3            | 4          7 \    / 10              | 11
       bassin bas  <-- 5 --  bassin du  <-- 8 --  bassin   <-- 12 --  la citerne
           |                  milieu              haut
           | 2                  | 6                 | 9                 | 13
           v                    v                   v                   v
       =========================== la ville ===============================
```

Les bassins s'échelonnent dans la vallée, du plus proche de la ville au plus lointain. Chacun peut se vider de deux façons. Par **un raccourci**, court et bon marché, vers le bassin voisin (5, 8, 12). Ou par **sa route** jusqu'à la ville, longue et chère (2, 6, 9, 13). La route de la citerne est **la grande conduite**.

| Tracé | De | Vers | Calibre de pose | Calibre le plus fort | Prix |
|---|---|---|---|---|---|
| 1 | source 1 | bassin bas | 1, posé à l'arrivée | 4 | × 1 |
| 2 | bassin bas | ville | 1, posé à l'arrivée | 5 | × 1 |
| 3 | source 2 | bassin bas | 1 | 5 | × 1 |
| 4 | source 3 | bassin du milieu | 4 | 8 | × 1 |
| 5 | bassin du milieu | bassin bas | 4 | 7 | × 1 |
| 6 | bassin du milieu | ville | 4 | 9 | × 3 |
| 7 | source 4 | bassin haut | 6 | 10 | × 1 |
| 8 | bassin haut | bassin du milieu | 6 | 10 | × 1 |
| 9 | bassin haut | ville | 6 | 13 | × 3 |
| 10 | source 5 | bassin haut | 9 | 13 | × 1 |
| 11 | source 6 | citerne | 12 | 15 | × 1 |
| 12 | citerne | bassin haut | 11 | 13 | × 1 |
| 13 | citerne | ville : la grande conduite | 11 | 15 | × 3 |

- **Un calibre n porte 10ⁿ pouces** : 10 au calibre 1, 100.000 au calibre 5, 10¹⁵ au calibre 15.
- **Le prix** : obtenir le calibre n coûte 2,4 × 10ⁿ⁻¹ muids, arrondi au muid. Cela vaut pour poser une conduite à son calibre de pose comme pour l'élargir d'un calibre. Relier la source 2 coûte 2 muids, le calibre 2 en coûte 24, le calibre 3, 240. **Les trois routes lointaines coûtent trois fois plus** (6, 9 et 13). Un calibre de plus coûte ainsi un peu plus de deux minutes de ce que la conduite portait.
- **Le calibre le plus fort** : chaque tracé a le sien. La route du bassin bas ne porte jamais plus de 100.000 pouces, et celle du milieu, jamais plus d'un milliard. **Une conduite au plus large ne s'élargit plus** : l'eau en trop doit prendre une autre route (§ 4).

### Les sources

| Source | Débit plein | |
|---|---|---|
| 1 | 10 pouces | coule à plein dès l'arrivée |
| 2 | 4.000 pouces | |
| 3 | 1.600.000 pouces | |
| 4 | 640.000.000 pouces | |
| 5 | 256.000.000.000 pouces | |
| 6 | 150.000.000.000.000 pouces | la source de la citerne |

- **Chaque source donne quatre cents fois la précédente, ou presque.** La sixième donne près de six cents fois la cinquième. Le débit plein d'une source ne s'écrit que lorsqu'elle l'atteint, sauf avec un objet (§ 8). Pendant sa montée, le regard de sa conduite donne ce qu'elle donne déjà.
- **Une source reliée monte.** Elle donne d'abord un mille vingt-quatrième de son débit, puis double toutes les deux minutes et demie : elle est à plein au bout de vingt-cinq minutes. Le carnet le note : « Source 2 : reliée. », puis « Source 2 : à plein. 4.000 pouces. ».
- **Les sources se relient dans l'ordre**, de la 2 à la 6 : la suivante paraît sur le plan quand la précédente est reliée.
- **Un bassin paraît avec la première source qui s'y jette** : le bassin du milieu avec la source 3, le bassin haut avec la source 4, le quatrième bassin avec la source 6. On peut poser ses conduites avant que l'eau n'y arrive. Le quatrième se révèle à la première conduite qu'on y pose : c'est une salle voûtée, la citerne (§ 2).

### L'eau

L'eau passe d'amont en aval, à chaque instant. Elle part des sources, traverse les bassins et finit en ville.
- **Le partage.** L'eau qui sort d'un bassin, ou d'une source, se partage **à parts égales** entre ses conduites d'aval. Ce qu'une conduite pleine ne prend pas va aux autres.
- **La vanne.** Une vanne ouverte d'un quart ne laisse passer que le quart du calibre de sa conduite, et une vanne fermée ne laisse rien passer. Les vannes sont la seule façon de corriger le partage. Régler une vanne ne coûte rien.
- **Le bassin.** Un bassin, comme la vasque d'une source, tient deux minutes de ce que ses conduites d'aval emportent. Ensuite, tout dépend de ce qu'il reçoit.
  - Quand il reçoit plus que ses conduites n'emportent, il **monte** : sa jauge passe au-dessus du niveau de service, et le carnet note « Bassin bas : monte. ».
  - Plein, il **déborde** : le déversoir coule et l'eau en trop se perd. C'est **le signal**. Le carnet nomme alors le goulot : « Bassin bas : déborde. Conduite 2 : goulot. », et ajoute « au plus large » si la conduite ne s'élargit plus.
  - Quand il reçoit moins, il **redescend** jusqu'à son niveau de service : « Bassin bas : stable. ».
- **Le goulot est en aval de ce qui monte.** Un bassin qui monte a toutes ses conduites d'aval pleines. Élargir ce qui y entre n'y change rien, ou le fait monter plus vite.
- **Le temps du signal.** Quand une source monte, il s'écoule de deux à trois minutes entre la conduite pleine et le déversoir : 178 secondes, au milieu, en simulation (§ 4).
- **La ville reçoit tout ce qui lui arrive.** Le compteur avance d'un muid par minute et par pouce reçu, et la provision aussi.

### Les gestes

- **Relier** : poser la conduite d'un tracé, à son calibre de pose. Le tracé doit partir d'une source ou d'un bassin qui a paru sur le plan. Pour une source, c'est la relier.
- **Élargir** une conduite d'un calibre, jusqu'au plus fort de son tracé.
- **Régler une vanne**, d'un quart à la fois.
- **Ouvrir un regard** sur une conduite : « Conduite 6 : 1.600.000 pouces sur 10.000.000. Vanne ouverte. ».
- Seuls relier et élargir coûtent. Rien ne se défait : une conduite posée le reste, et une vanne fermée en tient lieu.

### L'arrivée

Le plan est presque vide. Sur les hauteurs, la source 1 coule dans le bassin bas par la conduite 1, et le bassin bas se vide en ville par la conduite 2. Les deux conduites sont au calibre 1 : elles portent les 10 pouces de la source, ni plus ni moins. Les jauges sont au niveau de service et le compteur avance de dix muids par minute. Un peu plus haut, la source 2 paraît, sans débit écrit. La relier coûte 2 muids, soit douze secondes d'eau. Plus loin, les autres tracés sont en pointillés, et le carnet est vierge.

### État et actions, pour la boucle ([#69](https://github.com/DavidGiangiacomo/strates/issues/69))

```ts
type IdNoeud =
  | "source1" | "source2" | "source3" | "source4" | "source5" | "source6"
  | "bas" | "milieu" | "haut" | "citerne" | "ville";

type Ouverture = 0 | 0.25 | 0.5 | 0.75 | 1;

interface Conduite {
  trace: number;                    // de 1 à 13 : le tracé du plan, et le numéro de sa vanne
  calibre: number;                  // elle porte 10^calibre pouces
  vanne: Ouverture;                 // la part de son calibre qu'elle laisse passer
}

interface EtatReseau {
  temps: number;                    // secondes depuis l'arrivée, absences comprises
  conduites: Conduite[];            // celles qui sont posées
  reliees: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, number>>; // quand chaque source a été reliée
  attente: Partial<Record<IdNoeud, number>>; // l'eau au-dessus du niveau de service, en muids
  montees: Partial<Record<IdNoeud, number>>; // depuis quand une source ou un bassin monte
  caisse: number;                   // la provision : les muids à dépenser
  recu: number;                     // tout ce que la ville a reçu, en muids : la valeur convertible
  perdu: number;                    // l'eau des déversoirs, pour le journal
  tenue: number;                    // secondes sans goulot, les six sources à plein, en présence
  carnet: string[];                 // les dernières lignes, pour la vue et le rappel
  multiplicateurs: { debit: number; pose: number }; // artefacts, relus à chaque tick
}

type ActionReseau =
  | { type: "relier"; trace: number }     // pose la conduite de ce tracé
  | { type: "elargir"; trace: number }    // un calibre de plus
  | { type: "vanne"; trace: number; ouverture: Ouverture };
```

- **`tick(dt)`** fait passer l'eau d'amont en aval : la source 6, la citerne, les sources 4 et 5, le bassin haut, la source 3, le bassin du milieu, les sources 1 et 2, le bassin bas, puis la ville. Chaque nœud reçoit, partage, monte ou déborde. La ville reçoit, et la provision avec elle.
- **`pasMax`** vaut une seconde.
- **`absence(duree)`** fait couler le réseau sur l'absence, comptée à 80 % et à 12 h au plus, par pas d'une seconde. Elle ne compte pas la tenue (§ 10).
- **`seuil()`** est atteint quand la tenue arrive à 300 secondes.
- **`valeurConvertible()`** rend `recu`.
- La strate n'utilise pas d'aléatoire. Un geste impossible est ignoré sans erreur : élargir au-delà du plus fort, relier un tracé déjà posé, payer sans provision.

### Dans le code ([#69](https://github.com/DavidGiangiacomo/strates/issues/69))

Le module du réseau est dans `src/strates/s4-reseau`, et il suit ce paragraphe.
- **Les règles** (`logique/regles.ts`) : les treize tracés, les six sources, les calibres et les prix, la montée et le partage à parts égales.
- **La boucle** (`logique/index.ts`) : l'eau d'amont en aval, les trois gestes, le carnet, la montée, le signal, la tenue du seuil et l'absence.
- **L'état** (`logique/etat.ts`) garde aussi ce que la vue et le journal lisent : le débit de chaque conduite au dernier instant, les nœuds qui redescendent, et les goulots défaits avant le signal, que l'acte du § 7 comptera ([#98](https://github.com/DavidGiangiacomo/strates/issues/98)).
- **Les conduites des sources 5 et 6 se posent au calibre de leur premier filet**, 9 et 12 au lieu de 8 et 11. Sans cela, ces deux sources débordaient de leur propre conduite dès qu'on les reliait. Les durées n'en changent pas, et le joueur naturel fait deux achats de moins.
- **Le seuil** ([#82](https://github.com/DavidGiangiacomo/strates/issues/82)) est codé avec la boucle : la tenue, la règle de l'absence et les minutes du carnet. Un goulot qui paraît à 4 min 59 s remet la tenue à zéro, et les tests le vérifient.
- **La notation** (`logique/notation.ts`) écrit les débits en pouces et en lignes, et les volumes en muids, en entier. Les lecteurs d'écran reçoivent les nombres sans séparateur, qu'ils lisent comme des nombres.
- **Des joueurs automatiques** (`sim/joueurs/reseau.ts`) jouent les neuf profils du § 4 à travers le noyau. Sans objets, ils retrouvent la première simulation à la minute près.

## 4. Boucle moyenne et seuil de fouille

### Progression

Les temps sont ceux du joueur « naturel » de la simulation, sans aucun artefact. Avec les objets d'un jeu correct, il finit 19 minutes plus tôt (§ 8).

| Temps | Étape | Contenu |
|---|---|---|
| 0 – 25 min | La source 2 | Relier la source 2 coûte 2 muids. Sa montée fait monter le bassin bas dès la première minute. Il faut élargir la conduite 2, en aval, trois fois, et la conduite 3 aussi. À 25 minutes, la source 2 donne ses 4.000 pouces, et le réseau les porte. |
| 25 – 55 min | La source 3 | 1.600.000 pouces dans le bassin du milieu, qui n'a pas encore de sortie. On relie d'abord le raccourci 5 vers le bassin bas. Mais la conduite 2 est au plus large à 100.000 pouces : il faut la route du milieu, la 6. Le raccourci, qui se remplit le premier, verse encore trop : la vanne 5 se ferme d'un quart. |
| 55 – 84 min | La source 4 | 640.000.000 pouces dans le bassin haut, qui se vide d'abord par son raccourci, la 8, vers le milieu. Huit calibres de plus, sur trois conduites. |
| 84 – 113 min | La source 5 | 256 milliards de pouces : la route du milieu, au plus large à un milliard, ne suffit plus. On relie la route du haut, la 9, et la vanne 8 se ferme d'un quart. |
| 113 – 144 min | La source 6 | Relier la source 6 révèle la citerne (§ 2). Son raccourci, la 12, est vite au plus large ; la grande conduite, la 13, est reliée à 2 h 09, et la vanne 12 se ferme d'un quart. À 2 h 24, plus rien ne monte. |
| 144 – 149 min | Les cinq minutes | « Aucun goulot. », puis « Aucun goulot depuis 4 minutes. » Les jauges ne bougent plus. Le seuil tombe à 2 h 29. |

La boucle moyenne du §3, c'est **la source**. Cinq fois, une source se relie et monte pendant vingt-cinq minutes. Son eau bute de conduite en conduite, et chaque goulot réparé fait paraître le suivant, plus bas. Puis le réseau la porte, et la source suivante attend.

Le joueur naturel fait 52 achats, soit 5 sources, 6 routes et raccourcis et 41 calibres, et règle trois fois une vanne. Le réseau a un goulot à peu près la moitié du temps. Le joueur naturel en défait 41 avant le signal, et en laisse déborder 14.

### Une conduite au plus large

- Chaque tracé a son calibre le plus fort. Les sources 3, 5 et 6 dépassent ce que porte la route qu'elles trouveraient par les raccourcis : **il faut relier** celle de leur bassin.
- **Le raccourci est un choix.** Il coûte moins, et il se pose tout de suite. Mais il se remplit le premier, puisque l'eau se partage à parts égales : il verse dans le bassin voisin plus que celui-ci n'emporte, dès que sa route est au plus large. Il faut alors en fermer la vanne d'un quart, ou plus.
- **La route d'abord** : le joueur qui relie la route d'un bassin avant sa source n'a jamais besoin d'une vanne. En simulation, il fait 39 achats au lieu de 52, et finit à la même heure.

### Le seuil

- **Condition** : les six sources reliées et à plein, et **aucune source ni aucun bassin qui monte** : toute leur eau va à la ville. Cela pendant **cinq minutes**, en présence du joueur (§ 10).
- **Ce qu'il dit de la civilisation** : le réseau a tourné sans un goulot si longtemps qu'il n'y avait plus rien à réparer, et les jauges ne bougeaient plus.
- **Pas d'accumulation seule (I4).**
  - Une source plus forte ne rapporte rien tant que le réseau ne la porte pas.
  - Élargir en amont de ce qui monte ne change rien.
  - Chaque route a son calibre le plus fort : il faut en relier une autre.
  - Un raccourci posé trop tôt verse trop dans le bassin voisin, et seule une vanne le corrige.

  En simulation, le joueur réflexe élargit ce qui entre dans un bassin qui monte, et reste à 10 pouces. Celui qui fait l'achat le moins cher reste à 8 points. Celui qui ne touche jamais une vanne garde, dès la source 3, un petit goulot au bassin bas. Aucun des trois n'atteint le seuil en cinq heures.
- **Issues** : une seule.
- **L'objectif n'est jamais affiché comme tel.** Mais le carnet écrit « Aucun goulot. » quand plus rien ne monte. Les six sources à plein, il compte les minutes : « Aucun goulot depuis 4 minutes. ». Au seuil, il écrit « Aucun goulot depuis 5 minutes. ».
- **Une fois atteint**, le seuil le reste.
- **Avant le seuil**, « creuser » résiste, comme partout ([fiche de la surface](strate-1.md), § 4).

### Après le seuil

- Le réseau coule, et la ville reçoit toujours. Il n'y a plus rien à relier : rester rapporte un 22ᵉ point au bout de 21 minutes, ou de 7 avec les objets d'un jeu correct (§ 9).
- **Filet** : comme partout, si le joueur n'a pas creusé 5 minutes après le seuil, une fissure part de la ville, remonte la grande conduite et monte vers le bouton du bandeau (`src/noyau/logique/filet.ts`).

### En simulation

Neuf joueurs automatiques (`sim/joueurs/reseau.ts`), sans aucun artefact, puis avec les objets d'un jeu correct. Ils jouent le code du jeu à travers le noyau, geste par geste. Les objets s'y éveillent à la première source reliée (§ 8).
- Le joueur naturel passe toutes les 5 secondes. Il répare d'abord ce qui monte le plus près de la ville : il élargit une conduite d'aval pleine dont l'aval suit, ou relie une sortie neuve. Quand un bassin ne peut plus rien élargir ni relier, il ferme d'un quart la vanne qui l'alimente trop.
- Il ne relie la source suivante que lorsque toutes sont à plein et que plus rien ne monte.

| Profil | Jeu | Seuil | Avec les objets | Points |
|---|---|---|---|---|
| parfait | naturel ; passe toutes les 2 s | 2 h 29 | 2 h 10 | 21 |
| naturel | ci-dessus | 2 h 29 | 2 h 10 | 21 (2,04 × 10¹⁵) |
| prévoyant | naturel ; relie la route d'un bassin avant sa source, jamais un raccourci | 2 h 29 | 2 h 13 | 21 |
| apprend | réflexe pendant 10 minutes, puis naturel | 2 h 29 | 2 h 10 | 21 |
| distrait | naturel ; passe chaque minute | 2 h 36 | 2 h 17 | 21 |
| prudent | naturel ; ne dépense jamais plus de la moitié de sa provision | 3 h 09 | 2 h 19 | 21 |
| sans vannes | naturel, mais ne touche jamais une vanne | jamais | jamais | 12 après 5 h |
| moins cher | l'achat le moins cher, quel qu'il soit | jamais | — | 8 après 5 h |
| réflexe | relie dès qu'il peut ; quand un bassin monte, élargit ce qui y entre | jamais | jamais | 4 après 5 h |

- **La durée dépend peu de l'habileté** : de 2 h 29 à 2 h 36 pour les joueurs réguliers. Les sources fixent le rythme, avec leurs vingt-cinq minutes de montée chacune, et les prix fixent le retard des réparations.
- **Elle dépend de la dépense** : le joueur prudent finit à 3 h 09, sous les 3 h 15 d'I5.
- **Les points ne dépendent pas du jeu** : 21 pour tous ceux qui finissent (§ 9).
- **Le joueur qui apprend** finit à la même heure que le naturel : ses dix premières minutes ne lui coûtent rien, sinon une conduite élargie pour rien (§ 7).
- **Le joueur sans vannes** reste bloqué dès la source 3. Le raccourci 5 verse 100.000 pouces dans le bassin bas, dont la route, au plus large, n'en emporte pas davantage : le bassin bas reçoit 4 % de trop, et rien d'autre ne le soulage.

### L'équilibrage ([#99](https://github.com/DavidGiangiacomo/strates/issues/99))

*Tranché le 17 décembre 2026 : le prix du calibre 1 reste à 2,4 muids.*

Les neuf joueurs sont branchés sur le simulateur (`npm run simuler -- reseau tous --comparer`). Le rapport [`strate-4-mesures.md`](strate-4-mesures.md), tenu à jour par la CI, donne leurs parties : sans objet, avec ceux d'un jeu correct, levier par levier, et avec des absences.
- **Les cibles tiennent, sans rien changer aux règles.** Le naturel finit en 2 h 29, et la ville a reçu 2,04 × 10¹⁵ muids : 21 points. Avec les objets d'un jeu correct, × 3,23 (I2), il finit en 2 h 10. Sans aucun objet, tous ceux qui réparent en aval finissent sous les 3 h 15 d'I5 : le plus lent des réguliers, le distrait, à 2 h 36, et le prudent à 3 h 09.
- **La simulation de la fiche est retrouvée à la minute** : les tableaux du § 4 et du § 8, les achats, les vannes, les goulots défaits avant le signal, et le 22ᵉ point après le seuil.
- **La marge du prudent** n'est que de six minutes, et un prudent qui ne passe qu'une fois par minute finirait en 3 h 24. Le seul levier serait le prix des conduites : à 2,2 muids le calibre 1, le prudent finirait en 2 h 58, mais le naturel en 2 h 25, et les objets ne feraient plus gagner que 14 minutes. Comme dans la dette, I5 se juge sur les joueurs qui réparent : le prix est gardé.
- **Les absences** : parti une heure, une nuit, douze heures ou deux jours, le joueur retrouve ses sources montées et ses bassins débordés, répare, et finit avec ses 21 points. Parti au milieu des cinq minutes, il les retrouve où il les a laissées (§ 10) : le seuil vient une heure plus tard, au même temps de présence, et l'eau qui a coulé lui apporte le 22ᵉ point.

## 5. Le choc d'arrivée

Le joueur arrive de l'atelier. Trois strates lui ont appris trois réflexes :
- **acheter ce qui produit**, comme à la surface ;
- **garder une réserve**, comme dans les caves ;
- **relier ce qui doit tourner à ce qui tourne déjà**, comme dans l'atelier, où une pièce ne produisait que si elle touchait le rouage.

Le réseau garde le troisième et défait les deux autres. Relier ne suffit plus : il faut que l'eau passe.

### Ce qu'il fait

1. **Il cherche ce qui produit.** Il n'y a ni générateur ni pièce à acheter, rien que de l'eau qui coule. La seule chose qui ressemble à un achat, c'est la source 2. Il la relie, pour 2 muids.
2. **L'eau arrive, et le compteur ne bouge presque pas.** La source monte, le bassin bas aussi, et la jauge passe au-dessus du niveau de service.
3. **Il élargit la conduite de la source 2**, la nouvelle, celle qui « produit ». Le bassin bas monte plus vite.
4. **Le déversoir coule.** Le carnet écrit : « Bassin bas : déborde. Conduite 2 : goulot. »

En simulation, le joueur réflexe, qui élargit ce qui entre dans un bassin qui monte, reste à 10 pouces : toute l'eau de la source 2 se perd. Le joueur naturel en reçoit 68 au bout de dix minutes, 9.841 au bout d'une demi-heure, et quatre millions au bout d'une heure.

### Pourquoi ça échoue

Dans l'atelier, une pièce de plus produisait dès qu'elle touchait le rouage. Ici, **l'eau ne va pas plus vite que le plus étroit de son chemin**, et le plus étroit est en aval de ce qui monte. Une source plus forte ne rapporte rien tant que le réseau ne la porte pas. Un bassin plus grand non plus : il déborderait plus tard, c'est tout. La grammaire du réseau : **le maillon le plus faible, et il est plus bas**.

### Comment il le comprend

- **La jauge le montre.** Le bassin qui monte est le seul mouvement de l'écran, avec l'eau.
- **Le regard le dit.** La conduite 2 porte 10 pouces sur 10, et la conduite 3, 3 pouces 130 lignes sur 10.
- **Le carnet le nomme**, au premier signal : « Conduite 2 : goulot. ». Il élargit la conduite 2 : le bassin bas redescend, et le compteur double.
- **La montée continue**, et quelques minutes plus tard, la conduite 2 est de nouveau pleine. Il sait déjà quoi faire.

### Pourquoi c'est agréable, pas frustrant

- **Rien ne se perd, sinon de l'eau.** Le déversoir ne casse rien, et une conduite élargie pour rien reste à soi.
- **La première réparation est à deux minutes et demie**, le temps d'avoir les 24 muids du calibre 2. Elle est évidente une fois qu'on l'a vue : le carnet nomme la conduite.
- **La règle tient en une phrase** et elle se voit : l'eau s'arrête au plus étroit, en aval de ce qui monte.
- **La correction ne demande aucun retour en arrière.** Le profil qui joue en réflexe pendant dix minutes atteint le seuil en même temps que le joueur naturel.
- **La découverte continue** : chaque source repose le problème plus loin, sur une route plus longue, avec des raccourcis et des vannes.

## 6. Interface et direction artistique

Schéma, conduites, jauges (§5). Le design parlait de câbles : ici, ce sont des conduites ([bible](../bible.md), § 4). La réalisation est l'objet de [#83](https://github.com/DavidGiangiacomo/strates/issues/83) ; le son, de [#97](https://github.com/DavidGiangiacomo/strates/issues/97).

- **Disposition** :
  - **le plan**, au centre et au plus grand : les sources en haut, la ville en bas, les bassins entre les deux. Les conduites posées sont des traits d'autant plus épais que leur calibre est fort, où l'eau coule visiblement. Les tracés libres sont en pointillés ;
  - **les jauges**, sur chaque bassin : une colonne graduée, son niveau de service, son bord, et le déversoir qui coule au-dessus ;
  - **le regard**, au pied de la conduite qu'on choisit : son débit, son calibre, sa vanne, et les deux gestes, élargir et relier, avec leur prix ;
  - **le carnet de relevés**, à droite : ses dernières lignes, la plus récente en haut ;
  - **la ville**, en bas, avec son compteur, et la provision.
- **Palette** : la pierre claire d'un mur de bassin, un calcaire chaud ; le gris du plomb pour les conduites ; l'eau en bleu clair ; les jauges sur un émail blanc, en chiffres noirs ; l'écume blanche du déversoir. Pas de couleur d'alarme : un goulot se dit par l'écume et par le carnet. Ni le papier gris-vert, le graphite et le vermillon de l'atelier, ni l'argile et le rouge de la dette, ni le bleu nuit du chœur. Vérifié avec [#83](https://github.com/DavidGiangiacomo/strates/issues/83) contre la surface, l'autre strate claire : le calcaire est plus sombre et plus chaud que son fond.
- **Typographie** : une italique à la plume pour les légendes du plan et le carnet (Hoefler Text ou Garamond, sinon une italique à empattements ; le Palatino est aux caves). Les chiffres sont à chasse fixe, alignés en colonne, comme dans un carnet réglé. Les longs nombres doivent se lire d'un coup d'œil : le point des milliers y aide.
- **Mouvement** : l'eau coule le long des conduites, d'autant plus vite qu'elles sont chargées. Une jauge monte et descend en douceur. Rien d'autre ne bouge.
- **Sons** :
  - l'eau dans les conduites : un ruissellement continu, plus large à mesure que la ville reçoit ;
  - un bassin qui monte : l'eau qui s'agite ;
  - le déversoir : une chute ;
  - une vanne : un grincement de métal, d'un cran par quart ;
  - une conduite posée ou élargie : de la pierre et du plomb ;
  - le carnet : la mine de plomb sur la page réglée (la plume est aux caves) ;
  - la citerne en service : un bourdon grave, tenu, la voûte qui résonne. C'est le chœur dessous, et rien ne le dit.

  Pas de musique.
- **Jouable sans le son.** Le son ne dit rien que le plan ne montre.
- **Accessibilité** :
  - *clavier* : la tabulation passe de nœud en nœud, puis aux conduites ; Entrée ouvre le regard ; E élargit, R relie, et V ferme la vanne d'un quart, Maj+V l'ouvre ;
  - *couleurs* : aucune information ne tient à la teinte seule. Une conduite pleine est dessinée en double trait, et un bassin qui monte porte une flèche ;
  - *moins de mouvement* : l'eau ne coule plus, et des hachures fixes disent qu'elle passe ;
  - *lecteurs d'écran* : un nœud se lit en mots (« Bassin haut, monte, deux sorties pleines »), une conduite aussi (« Conduite 9, 256.000.000.000 pouces sur 1.000.000.000.000, vanne ouverte »). Chaque ligne du carnet s'annonce quand elle s'écrit.
- **Ce qui la distingue** : la seule strate où la production passe par un réseau, et où le plus faible décide de tout. C'est aussi la seule en pouces et en muids.
- **À l'écran de fouille** : l'eau reçue par la ville, en muids, en chiffres à chasse fixe sur la pierre claire (`apparenceValeur`).

### Dans le code ([#69](https://github.com/DavidGiangiacomo/strates/issues/69))

La vue est dans `vue/Vue.svelte`, et le dessin du plan dans `vue/plan.ts`. Elle était un schéma sobre ; la direction artistique l'a habillée depuis ([#83](https://github.com/DavidGiangiacomo/strates/issues/83), plus bas).
- **Sous le plan** : la provision, ce que reçoit la ville et le compteur.
- **Le plan** : les sources, les bassins et leurs jauges, et la ville.
  - Les conduites posées s'épaississent avec leur calibre, et une conduite pleine porte un double trait.
  - Les tracés libres sont en pointillés, avec leur numéro et leur prix. Un clic, ou Entrée, pose la conduite.
  - Un bassin qui monte porte une flèche et se dit aux lecteurs d'écran.
- **Le regard** d'une conduite donne son débit sur son calibre, « élargir » avec son prix, et sa vanne, en cinq positions.
- **Le carnet de relevés** met sa ligne la plus récente en haut, et les lecteurs d'écran l'entendent.
- **Sur un téléphone**, le plan garde une taille lisible et défile en largeur, sans élargir la page.
- **Le réseau était d'abord inscrit au registre en développement seulement**, comme l'atelier. Il est publié pour sa recette ([#111](https://github.com/DavidGiangiacomo/strates/issues/111)) : sans les strates 3 et 5, seul le lien de départ y mène (`?depart=reseau`), et au seuil, « creuser » dit que la suite arrive bientôt. Les outils de développement y sautent, ou juste avant la dernière source.

### Dans le code ([#83](https://github.com/DavidGiangiacomo/strates/issues/83))

*Choix tranchés le 17 décembre 2026 : un calcaire appareillé ; une italique Garamond ; le regard posé sur le plan ; le clavier et les lecteurs d'écran dans le même lot.*

- **La palette** (`vue/theme.ts`) :
  - un calcaire chaud, nettement plus sombre que le fond de la surface ;
  - l'encre presque noire, à 11,3:1 sur le calcaire, et la margelle des bassins, à 5,4:1 ;
  - le gris du plomb pour les conduites, et l'eau en bleu clair, sur un émail blanc pour les jauges ;
  - pas de rouge : un goulot se dit par l'écume et par le carnet. Les tests gardent les contrastes, et l'absence d'alarme.
- **La police** : une italique Garamond, Hoefler Text d'abord, sinon Garamond ou Cochin. Les chiffres sont tabulaires.
- **Le mur** : derrière le plan, un appareil de pierres de taille, aux joints tracés à peine, une pierre sur deux d'un ton plus clair.
- **La disposition** :
  - le plan, au plus large ;
  - dessous, sur une bande de pavés, ce que reçoit la ville, la provision, le compteur et l'aide ;
  - à droite, le carnet, une page réglée.

  Sur un téléphone, le carnet passe sous le plan, et le plan défile en largeur.
- **Les conduites** sont des tubes de plomb, d'autant plus épais que leur calibre est fort. L'eau y coule en un filet :
  - d'autant plus large que la conduite est chargée ;
  - d'autant plus vite aussi.

  Une conduite pleine porte un double trait ; un tracé libre reste en pointillés, avec son numéro et son prix.
- **Les jauges**, au bord de chaque bassin : une colonne d'émail, le niveau de service, trois graduations et le bord. L'eau du bassin monte avec elle. Un bassin qui monte porte une flèche ; s'il déborde, l'eau du déversoir coule en écume à sa gauche.
- **Les sources** sont des vasques : un disque plein d'eau à plein, un demi-disque pendant qu'elles montent.
- **La ville** est une arcade, sous son nom.
- **Le regard** est une plaque posée sur le plan, au pied de la conduite choisie :
  - il s'ouvre au clic, ou à Entrée, et non au survol, où il gênerait le tracé ;
  - il se retourne près du bord droit, et vers le haut dans le bas du plan ;
  - il se ferme par sa croix, par Échap, ou par un second clic ;
  - sur un téléphone, il passe sous le plan.
- **Le clavier** :
  - la tabulation passe de nœud en nœud, puis aux conduites ;
  - Entrée ou Espace ouvre le regard, ou pose un tracé libre ;
  - R relie un tracé libre ; E élargit une conduite, si la caisse le permet ;
  - V ferme la vanne d'un quart, Maj+V l'ouvre ;
  - Échap ferme l'aide, puis le regard.
- **Les lecteurs d'écran** :
  - un nœud se dit en mots : « Bassin haut, monte, deux sorties pleines », « Source 1, 10 pouces, une sortie pleine » ;
  - une conduite donne son débit sur son calibre, et sa vanne quand elle se lit.

  Les noms et les unités restent opaques tant qu'ils le sont à l'œil (§ 7).
- **Moins de mouvement** : le filet ne coule plus, ses hachures restent fixes et disent que l'eau passe. Les jauges changent d'un coup.
- **À l'écran de fouille** : l'eau reçue s'écrit dans l'italique du réseau, à l'encre, sur le calcaire (`apparenceValeur`).
- **Les textes** : 359 mots, avec ce que les lecteurs d'écran disent des nœuds (§ 11).
- **Écarts à la fiche** :
  - Garamond plutôt que Palatino, que les caves ont déjà ;
  - V ferme, et Maj+V ouvre : une touche pour chaque sens ;
  - le regard s'ouvre au clic, et non au survol.

### Dans le code ([#97](https://github.com/DavidGiangiacomo/strates/issues/97))

*Choix tranchés le 17 décembre 2026 : le carnet s'écrit à la mine de plomb, la plume étant aux caves ; la citerne est une voûte qui résonne, sans voyelle.*

Les sons sont calculés, sans fichier, dans `vue/sons.ts`. Aucun n'est commun avec une autre couche, et les tests le gardent. Pas de musique.

- **L'eau des conduites**, en boucle, suit ce que la ville reçoit, compté en ordres de grandeur :
  - à l'arrivée, un filet seul, au milieu : des bulles serrées dans un tube de plomb ;
  - puis le courant des conduites de pierre gagne toute la largeur. Il sonne creux, comme l'air d'un long tube, et le filet s'efface dessous.

  Rien ne coule, rien ne sonne.
- **Un bassin qui monte** : l'eau s'agite contre ses murs, par clapots sourds et glouglous. **Un déversoir qui coule** : une chute, claire et continue ; une source qui déborde chute aussi. Chacun sonne du côté du plan où il est, à gauche, au milieu ou à droite, et un peu plus fort s'ils sont plusieurs.
- **La citerne en service**, quand son eau passe : la voûte résonne. C'est une note grave, vers 62 hertz, faite de ses partiels :
  - elle respire en six secondes et gonfle en douze ;
  - elle vient de la droite, et la salle la renvoie partout, avec quelques gouttes en écho ;
  - elle s'éveille en huit secondes.

  Elle n'a pas de voyelle : la voix chantée reste au chœur, et à la conduite qui chante ([#118](https://github.com/DavidGiangiacomo/strates/issues/118)).
- **Une vanne** grince, un cran par quart, à trois dixièmes de seconde l'un de l'autre, du côté de sa conduite : du fer qui accroche et lâche, puis le cran qui tombe. Elle grince un peu plus haut quand elle s'ouvre.
- **Une conduite posée ou élargie** : la pierre qui glisse et se pose, puis le plomb qu'on serre. Plus le calibre est fort, plus c'est grave.
- **Le carnet** : la mine de plomb, trois traits doux, à droite, un quart de seconde après le geste. Une seule fois, même si plusieurs lignes s'écrivent à la fois.
- **Ce qui était là** au montage de la vue ne sonne pas : ni les conduites déjà posées, ni les lignes déjà écrites.
- **Jouable sans le son** : chaque son redit ce que le plan montre, la flèche, l'écume, la vanne ou la ligne du carnet.

## 7. Opacité et Compréhension

Au mieux, le joueur arrive avec κ = 38. Les joueurs automatiques de l'atelier y arrivent avec 28 s'ils ont gardé leurs objets, et 34 s'ils n'en ont jamais emporté ([`comprehension.md`](../comprehension.md), § 8). Le délai de levée vaut alors de 10 à 12 minutes. Le graphe de dépendances et les formules ne paraissent pas : il faut κ = 50 (plus bas).

- **Jamais caché** : l'eau, les conduites et leurs calibres, les jauges, les déversoirs, les nombres et les prix. Tout ce dont dépend le seuil se voit.
- **Jamais montré** sans un objet : le débit plein d'une source qui n'est pas reliée. Ce n'est pas une opacité, mais l'inconnu de la strate.

| Élément opaque | À l'arrivée | Levé par l'usage | Par un objet | Délai |
|---|---|---|---|---|
| les noms du plan : source, bassin, conduite, citerne, ville | des glyphes, sur le plan et dans le carnet | le premier goulot réparé : un bassin qui redescend | le regard qui grossit, le cahier à lignes | oui |
| les unités : le pouce, la ligne, le muid | les nombres, suivis d'une marque sans nom | le premier regard ouvert | le regard qui grossit, le cahier à lignes | oui |
| le rôle de la vanne | la vanne se dessine, sans légende ni ligne au carnet | la première vanne réglée | le regard qui grossit | oui |
| le goulot | au carnet, le mot en glyphes : la conduite est nommée, pas ce qu'elle a | le bassin du premier signal qui redescend | le regard qui grossit | oui |

**Les actes de compréhension propres**, 10 points sur les 17 du barème ([`comprehension.md`](../comprehension.md), § 2) :

| Acte | Définition | Poids |
|---|---|---|
| Le goulot avant le signal | une source ou un bassin qui montait cesse de monter juste après un geste du joueur, avant que son déversoir ne coule. Le geste peut être une conduite élargie ou reliée, ou une vanne réglée | 5 |
| La route avant la source | la route d'un bassin jusqu'à la ville (6, 9 ou 13) reliée avant la première source qui s'y jette (la 3, la 4 ou la 6) | 3 |
| Au plus juste | au seuil, aucune conduite ouverte ne porterait son eau avec un calibre de moins. Les conduites fermées ne comptent pas | 2 |

- S'y ajoutent les deux actes génériques, sans aide (4) et sans artefact (3).
- **Le goulot avant le signal** est le modèle de la famille ([`comprehension.md`](../comprehension.md), § 2) : trouver le goulot avant que le jeu ne le signale. Le joueur a deux à trois minutes pour le voir monter, et il doit chercher en aval.
- **La route avant la source** demande de savoir, avant l'eau, qu'une source nouvelle passera par sa propre route. C'est l'acte de qui a compris le calibre le plus fort.
- **Au plus juste**, « ni plus ni moins » ([bible](../bible.md), § 4) : le joueur n'a jamais élargi une conduite pour rien. Celui qui brute-force le manque, et le joueur qui apprend aussi, s'il a élargi la conduite de la source 1 pendant ses premières minutes.
- **En simulation**, le joueur naturel accomplit le goulot avant le signal et le seuil au plus juste. Le prévoyant accomplit les trois actes, et le joueur qui apprend, le premier seulement.

**Le graphe de dépendances** : les sources reliées alimentent leurs bassins, les bassins s'alimentent les uns les autres par les raccourcis, et les routes alimentent la ville. Il ne montre que ce qui est relié, ce que l'architecture demande d'une strate dont le jeu est un graphe ([`comprehension.md`](../comprehension.md), § 5) : les tracés libres n'y sont pas, et le graphe ne dit pas où l'eau bute. **Dans une vraie partie, il ne paraît jamais dans le réseau.** κ ne monte qu'à la descente, et vaut 38 au plus à l'arrivée ; le graphe paraîtra dans le chœur, au mieux. Les outils de développement le montrent.

**Les formules**, de la plus simple à la plus profonde :
1. la ville : un pouce verse un muid par minute ;
2. une conduite : le calibre n porte 10ⁿ pouces ;
3. une source : elle double toutes les deux minutes et demie, du mille vingt-quatrième jusqu'à son plein ;
4. un bassin : l'eau se partage à parts égales, et une conduite pleine laisse le reste aux autres ;
5. un bassin : une vanne ouverte d'un quart laisse passer le quart du calibre ;
6. un bassin : il tient deux minutes de ce que ses conduites emportent ;
7. la ville : le calibre n coûte 2,4 × 10ⁿ⁻¹ muids, trois fois plus sur les routes lointaines ;
8. la ville : la valeur convertible, toute l'eau reçue.

### Dans le code ([#98](https://github.com/DavidGiangiacomo/strates/issues/98))

*Choix tranchés le 10 décembre 2026 : la notice dit les règles avec les glyphes du plan, et l'ouvrir ne lève rien ; tant que le rôle de la vanne est opaque, ses cinq positions sont des quarts de disque, ○ ◔ ◑ ◕ ●, de fermée à ouverte, sans légende.*

- **Chaque mot opaque a son glyphe**, le même partout où la strate écrit : le plan, l'en-tête, le regard, le carnet, la notice et les lecteurs d'écran.

  | Mot | Glyphe | Mot | Glyphe |
  |---|---|---|---|
  | source | ◇ | pouce | △ |
  | ville | ◆ | ligne | ▽ |
  | bassin | □ | muid | ◁ |
  | citerne | ■ | conduite | ▷ |
  | goulot | ▲ | vanne | ◑ |

  Ainsi « Provision 10 ◁ », « La ◆ reçoit 10 △ » et « ◇ 1 : monte. ». Le mot se remplace entier, au singulier comme au pluriel.
- **Le nom d'un objet reste en clair** au carnet (« La vanne qui compte : en service. ») : l'inventaire le montre déjà.
- **Le rôle de la vanne** : tant qu'il est opaque, le regard ne dit pas l'ouverture, la vanne n'a pas de légende, et ses positions sont des quarts de disque. Ils sont dessinés, et le caractère reste, sans se voir, pour les lecteurs d'écran : bien des polices manquent ◔ ◑ ◕.
- **Les levées par l'usage** :
  - les noms, la première fois qu'une montée cesse après un geste : un bassin ou une source redescend ;
  - le goulot, si ce nœud avait été signalé ;
  - la vanne, à la première vanne réglée ;
  - les unités, au premier regard ouvert.
- **Les raccourcis** : le regard qui grossit lève les quatre, le cahier à lignes les noms et les unités. Ils s'éveillent dès l'arrivée : « Le regard qui grossit : en service. »
- **Le délai** vaut 10 min 29 s à κ = 34.
- **Au graphe**, les noms des nœuds sont des glyphes du noyau. L'alphabet de la strate est ◇◆□■△▽◁▷, sans disque : ● et ◐ marquent les sources sur le plan, et les quarts sont à la vanne.
- **Les actes se constatent** :
  - le goulot avant le signal, à l'instant où une montée cesse après un geste, si le nœud n'avait pas été signalé ;
  - la route avant la source, quand la source 3, 4 ou 6 est reliée alors que sa route est déjà posée ;
  - au plus juste, au seuil : chaque conduite ouverte est à son calibre de pose, ou porte plus que le calibre d'en dessous, à sa vanne.
- **Mesuré par les joueurs automatiques**, comme la fiche le prévoyait :
  - le naturel, le parfait, le distrait et le prudent accomplissent le goulot avant le signal et le seuil au plus juste ;
  - le prévoyant accomplit les trois actes ;
  - « apprend » n'accomplit que le premier : il a élargi le tracé 1, qui porte ses dix pouces au calibre 2 ;
  - « sans vannes », « moins cher » et le réflexe n'accomplissent que le premier, et n'atteignent pas le seuil.
- **Ce que gagne le joueur naturel** dans le réseau : 14 points sur 17 sans objet, et 11 avec ceux d'un jeu correct. Le prévoyant en gagne 17, ou 14.
- **Arrivé avec κ = 34**, le joueur naturel voit les noms se lever à 2 min 42 s, et le reste au délai : ces joueurs n'ouvrent jamais un regard. Avec les objets d'un jeu correct, tout est levé dès l'arrivée.
- **Le résumé d'une absence et le rappel** restent en clair, comme dans la dette. Le rappel ne vient qu'après une demi-heure d'absence, quand tout est levé. Le résumé paraît dès une minute : il peut nommer un bassin dont le nom est encore opaque. C'est accepté.

## 8. Artefacts reçus

Les objets de l'atelier sont **puissants**, ceux des caves **utiles**, ceux de la surface **décoratifs**. Les catalogues sont dans [`artefacts.md`](../artefacts.md), § 8 ([#57](https://github.com/DavidGiangiacomo/strates/issues/57)), et leurs effets sont codés par [#84](https://github.com/DavidGiangiacomo/strates/issues/84) (« Dans le code », plus bas). Ce sont des pièces du réseau, nommées par ce qu'elles font au flux ([bible](../bible.md), § 6) : « la vanne qui compte », « la roue qui retient ».

| Famille d'effet | Réception dans le réseau |
|---|---|
| multiplicateur | **levier principal `debit`** : le débit de toutes les sources × m. **Levier secondaire `pose`** : le prix des conduites ÷ m, pour les poser comme pour les élargir. Ils s'éveillent à la première source reliée : l'arrivée est la même avec ou sans objets |
| affichage | le débit plein des sources, écrit sur le plan avant qu'on les relie : de toutes pour un objet puissant, de la prochaine pour un objet utile. **Jamais un goulot** : un affichage ne dit rien de ce que le réseau portera |
| raccourci | les noms, les unités et les rôles levés à l'arrivée (§ 7) ; les noms et les unités seulement, pour un objet utile |
| unique | au seuil, une fois |

**Les objets de l'atelier, puissants, et ceux des caves, utiles :**

| Objet | Venu de | Effet dans le réseau |
|---|---|---|
| la roue qui retient | l'atelier | levier `debit` × 1,5 |
| le collier qui serre | l'atelier | levier `pose` : les conduites coûtent 1,5 fois moins cher |
| la vanne qui compte | l'atelier | le débit plein de chaque source, écrit sur le plan avant qu'on la relie |
| le regard qui grossit | l'atelier | les noms, les unités et les rôles, levés à l'arrivée |
| la conduite qui chante | l'atelier | au seuil, on entend une fois dans les conduites le bourdon du chœur, et la citerne le reprend |
| la roue de pierre | les caves | levier `debit` × 1,25 |
| la lame courbe | les caves | levier `debit` × 1,15 |
| la roue peinte | les caves | le débit plein de la prochaine source, écrit avant qu'on la relie |
| le cahier à lignes | les caves | les noms et les unités, levés à l'arrivée |
| le fil qui descend | les caves | au seuil, sous les bassins, la moitié d'un tracé paraît : une voûte |

**Pourquoi le débit des sources.** Plus d'eau ne sert que si le réseau la porte : sinon, elle déborde. Le levier aide qui répare, sans réparer à sa place. En simulation, il raccourcit peu la strate. C'est le prix des conduites qui fait gagner du temps.

| Multiplicateurs | aucun | débit × 1,25 | débit × 2,16 | jeu correct : débit × 2,16, pose ÷ 1,5 | au plafond : débit × 2,67, pose ÷ 1,5 |
|---|---|---|---|---|---|
| joueur naturel | 2 h 29 | 2 h 26 | 2 h 19 | 2 h 10 | 2 h 10 |
| joueur prudent | 3 h 09 | 3 h 01 | 2 h 56 | 2 h 19 | 2 h 18 |
| joueur prévoyant | 2 h 29 | 2 h 25 | 2 h 25 | 2 h 13 | 2 h 12 |

- **Durée** : avec les objets d'un jeu correct, le joueur naturel finit en 2 h 10 au lieu de 2 h 29.
- **Le débit seul** fait gagner peu de temps : dix minutes à × 2,16, et six au plafond tout entier sur lui, × 4, où le naturel finit en 2 h 23. Plus d'eau, c'est plus de goulots. Il rapporte de l'eau : 2,8 × 10¹⁵ muids au seuil, au lieu de 2,05. Le 22ᵉ point vient alors sept minutes après le seuil, au lieu de vingt et une (§ 9).
- **La pose seule**, au plafond (÷ 4), donne 2 h 10.
- **Les calibres les plus forts laissent de la marge** : même avec le débit au plafond, × 4, chaque bassin garde une route assez large pour ses sources. Avec × 2,16, la source 5 donne 5,5 × 10¹¹ pouces, et la route du haut en porte 10¹³.
- **I2** : 2,16 × 1,5 = × 3,23, sous le plafond. Le noyau plafonne le produit à × 4.
- **I5** : toute la simulation du § 4 est faite sans aucun artefact. Le réseau finit entre 2 h 29 et 3 h 09, sous les 3 h 15.
- **L'éveil** : un objet s'éveille la première fois qu'il agit, et le carnet le note sous son nom d'en bas : « La roue qui retient : en service. ». Les affichages et les raccourcis s'éveillent à l'arrivée, et les multiplicateurs à la première source reliée. L'objet étrange s'éveille au seuil.
- **Les objets de la surface** sont décoratifs : ils ne font rien ici, et le plan ne les montre pas. L'inventaire du noyau les montre déjà, sous le nom d'en bas que leur ont donné les caves.
- **Les noms d'en bas** sont ceux du catalogue, que donne le réseau (bible, § 6).

### Dans le code ([#84](https://github.com/DavidGiangiacomo/strates/issues/84))

*Choix tranchés le 10 décembre 2026 : la vanne qui compte écrit le débit plein de toutes les sources dès l'arrivée, même de celles qui n'ont pas encore paru ; les objets de la surface n'ont rien à faire sur le plan, puisque l'inventaire les montre.*

- **Les objets qui agissent ici** sont ceux de l'atelier, puissants, et ceux des caves, utiles : l'état les relit à chaque tick (`objets`, version 2 de l'état). Le réseau nomme ceux de l'atelier, que l'inventaire montre sous leur nom d'en bas.
- **Les multiplicateurs** sont relus à chaque tick, et n'agissent qu'à la première source que le joueur relie. Jusque-là, la source 1 donne ses dix pouces et les conduites coûtent leur prix, avec ou sans objets. Avec les quatre d'un jeu correct, le débit × 2,156 et la pose ÷ 1,5 font × 3,23, sous le plafond (I2).
- **Les affichages** écrivent le débit plein au-dessus des sources pas encore reliées :
  - la vanne qui compte, de toutes. Celles qui n'ont pas encore paru sont dessinées pâles, à leur place, avec leur nom ; leurs tracés et leurs bassins restent cachés ;
  - la roue peinte, de la prochaine seulement.

  Ce débit compte les multiplicateurs : relier la source les éveille, et c'est celui qu'elle atteindra. Le lecteur d'écran le lit : « Source 3, à plein : 1600000 pouces ». Rien ne dit ce que le réseau en portera.
- **L'éveil** : le carnet écrit « La vanne qui compte : en service. » à l'arrivée pour un affichage, à la première source reliée pour un multiplicateur, une fois par objet. Les raccourcis s'éveillent dès l'arrivée, depuis l'opacité qui les fait agir ([#98](https://github.com/DavidGiangiacomo/strates/issues/98), § 7). Les objets étranges s'éveilleront au seuil ([#118](https://github.com/DavidGiangiacomo/strates/issues/118)).
- **Les objets de la surface** et ceux d'au-dessus de l'atelier, décoratifs ou inertes, ne font rien : pas d'éveil, pas de multiplicateur.

## 9. Valeur convertible

- **Toute l'eau reçue par la ville**, en muids : le compteur, qui ne fait que monter. C'est le « total cumulé du Flux acheminé » de D-003. L'eau des déversoirs ne compte pas, et dépenser ne coûte rien.
- **21 points** pour le joueur naturel : ⌊log₁₀(2,05 × 10¹⁵) × 1,4⌋ = 21. Le 21ᵉ point demande 10¹⁵ muids, et le 22ᵉ, 5,2 × 10¹⁵ : 21 minutes de plus au débit plein, ou 7 avec les objets d'un jeu correct.
- **Les points ne dépendent presque pas du jeu.** La dernière source fixe ce que reçoit la ville à la fin, et la montée de vingt-cinq minutes fixe pendant combien de temps. Les 4 points d'un jeu parfait demanderaient 7 × 10¹⁷ muids, soit des dizaines d'heures après le seuil.
- **Le catalogue** : cinq objets, 26 points ([`artefacts.md`](../artefacts.md), § 8). Avec 21 points, la présélection prend le carnet de relevés, la jauge, la vanne maîtresse et la grande conduite (20 points), et le compteur reste en haut. Ces cinq noms d'en haut sont ceux du réseau : le joueur les reconnaît.

## 10. Hors-ligne

**Politique propre, presque standard : « le réseau coule, mais les cinq minutes attendent ».**

- **L'eau coule** pendant l'absence comme ailleurs : 80 % du temps, plafonné à 12 h, au rythme du réseau tel qu'il a été laissé. Les sources reliées continuent de monter. Les bassins débordent si un goulot les attend, et cette eau se perd.
- **La tenue ne compte pas.** Les cinq minutes ne s'écoulent qu'en présence du joueur. Elles ne repartent pas de zéro non plus : elles attendent, sauf si un goulot paraît pendant l'absence.
- **Au retour**, le noyau écrit la durée : « Absence : 8 h 12 min, comptée à 80 %. ». Le réseau ajoute son relevé : « La ville a reçu 1.234.567 muids. », puis, si un bassin a débordé, « Bassin haut : a débordé. ».

**Pourquoi.** Avec la politique standard, il suffirait de réparer le dernier goulot et de fermer l'onglet : le seuil tomberait en l'absence du joueur. Or ces cinq minutes sont la fin du réseau, celle des jauges qui ne bougent plus. Elles se regardent.

**Conséquences** :
- Un onglet caché est une absence pour le noyau : la tenue se joue la page ouverte. C'est la règle du chœur ([fiche](strate-5.md), § 10).
- **Implémentation** : `absence(etat, duree, ctx)` fait couler le réseau par pas d'une seconde, comme la politique standard, sans compter la tenue. Douze heures font 43.200 pas.
- [`architecture.md`](../architecture.md), § 8, hésitait entre une politique standard et une politique propre : sa ligne est corrigée.

## 11. Textes

**Budget : 600 mots** ([bible](../bible.md), § 9) : le carnet de relevés et la légende du plan. La voix est celle du carnet : la vanne, le bassin, le niveau, sans un mot de trop. Les propositions ci-dessous sont pour [#70](https://github.com/DavidGiangiacomo/strates/issues/70).

- **Le carnet** note ce qui change, une ligne par fait :

  | Quand | Ligne |
  |---|---|
  | Une source reliée, puis à plein | « Source 2 : reliée. », « Source 2 : à plein. 4.000 pouces. » |
  | Une conduite posée, ou élargie | « Conduite 5 : posée. », « Conduite 2 : élargie. 1.000 pouces. » |
  | Au calibre le plus fort | « Conduite 2 : au plus large. » |
  | Une vanne | « Vanne 5 : ouverte aux trois quarts. », « fermée », « ouverte d'un quart », « de moitié », « ouverte » |
  | Un bassin qui monte | « Bassin bas : monte. » |
  | Le signal | « Bassin bas : déborde. Conduite 2 : goulot. » |
  | Un bassin qui redescend | « Bassin bas : stable. » |
  | Plus rien ne monte | « Aucun goulot. » |
  | Les six sources à plein, chaque minute | « Aucun goulot depuis 4 minutes. » |
  | Le reste, à la première conduite posée au quatrième bassin | « Quatrième bassin : une salle voûtée. » |
  | La citerne en service | « Citerne qui chante : pleine. » |
  | La grande conduite | « Grande conduite : posée. » |
  | L'éveil d'un objet | « La roue qui retient : en service. » |
- **La légende du plan** : les noms des sources, des bassins, de la citerne et de la ville ; conduite, calibre, vanne, jauge, déversoir, regard ; pouces, lignes et muids.
- **Le regard** : « Conduite 6 : 1.600.000 pouces sur 10.000.000. Vanne ouverte. »
- **L'aide**, la « Notice du réseau » : comment l'eau va des sources à la ville, ce que porte un calibre, comment l'eau se partage, ce que fait une vanne, et ce qu'est un bassin qui monte. Rien sur la fin. Elle ne dit pas « vous ».
- **Le rappel de reprise** ([bible](../bible.md), § 10) : la dernière ligne du carnet, puis l'état du réseau dans sa voix, « Aucun goulot depuis 2 minutes. » ou « Bassin haut : monte. ».
- **Les traces pour le fond** (bible, § 5), trois lignes :
  - le dernier relevé, tel que le joueur l'a laissé : « Vanne 12 : ouverte aux trois quarts. » ;
  - « Aucun goulot depuis 12 minutes. », c'est-à-dire depuis le dernier goulot jusqu'à la descente ;
  - « Citerne qui chante : pleine. ».

  Elles changent avec le parcours : le dernier geste, et le temps que le joueur est resté après le seuil.
- **Les noms d'en bas** des objets de l'atelier sont ceux du catalogue : le regard qui grossit, la vanne qui compte, le collier qui serre, la roue qui retient, la conduite qui chante. Ils comptent dans le budget du réseau.
- **Ce qu'on en attend** : le carnet, la légende et le regard font environ 120 mots, l'aide 150, les noms des objets 20. Il reste de la marge pour la notice et pour les noms des tracés.

### Dans le code ([#70](https://github.com/DavidGiangiacomo/strates/issues/70))

*Choix tranché le 27 novembre 2026, avec les textes : la notice constate seulement. Elle dit qu'un bassin qui reçoit plus que ses conduites n'emportent monte, puis déborde ; elle ne dit pas que le goulot est en aval. Le joueur le tire lui-même, et l'acte du § 7 garde son sens.*

Les textes sont dans `src/strates/s4-reseau/textes.fr.ts`.
- **Le carnet** écrit les lignes du tableau, et le résumé de l'absence : « La ville a reçu 1.234.567 muids. », « Bassin bas : a débordé. ». La vanne y a cinq lignes, de « fermée » à « ouverte » ; la feuille qui annonce, dans l'atelier, en écrit le début (§ 13, Q9).
- **Le quatrième bassin** garde ce nom jusqu'à la première conduite qui le touche. Il s'appelle alors « Citerne », au plan, au carnet et au graphe.
- **La notice**, « Notice du réseau », s'ouvre par le lien « Aide », au bout du haut du plan, comme dans les autres strates. Elle a cinq entrées : l'eau, le calibre, le partage, le bassin, les mesures. Elle ne dit rien de la fin, ni de l'endroit où chercher. L'ouvrir est noté pour l'acte « sans aide » ; le focus va à la page, et Échap la referme.
- **Le rappel de reprise** : la dernière ligne du carnet, puis le nœud qui monte le plus près de la ville. Les six sources à plein, ce sont les minutes sans goulot ; sinon, « Aucun goulot. », s'il a été écrit. Le rappel ne redit pas une ligne : « Bassin bas : monte. » reste seul si le carnet vient de l'écrire. À l'arrivée, le carnet est vide, et le rappel ne dit que le lieu.
- **L'écran de fouille** nomme la valeur convertible « Eau reçue par la ville ».
- **Les traces** pour le fond : « Aucun goulot depuis 12 minutes. » et « Citerne qui chante : pleine. ». Le dernier relevé est une ligne du carnet. Elles comptent dans le budget du fond.
- **L'éveil d'un objet** a sa ligne, « La roue qui retient : en service. ». Le carnet l'écrit depuis [#84](https://github.com/DavidGiangiacomo/strates/issues/84) (§ 8).
- **Le budget** : 359 mots sur 600, noms d'en bas compris, hors formules et traces. Le carnet en écrit 92, la légende et l'interface 85 (dont le débit plein des objets, venu avec [#84](https://github.com/DavidGiangiacomo/strates/issues/84), et ce que les lecteurs d'écran disent des nœuds, venu avec [#83](https://github.com/DavidGiangiacomo/strates/issues/83)), le regard 8, la notice 154, les noms d'en bas 20. Les tests le gardent, avec les mots que la bible interdit, et ce que le réseau est seul à employer (I1) : les pouces, les muids et le point des milliers.

## 12. Critère R5

**Avis : le réseau tient comme jeu autonome de deux heures et demie. C'est l'incrémental du maillon le plus faible, à une condition : que le goulot se cherche, et ne se montre pas.**

Ce qui le fait tenir :
- **Un goulot qui se déplace.** Chaque réparation fait paraître le suivant, plus bas ou plus loin. C'est la boucle courte, et elle ne s'use pas, parce que l'eau monte toujours.
- **Une tension à chaque source** : vingt-cinq minutes de montée, où il faut rester devant l'eau.
- **Des choix de forme** : le raccourci, qui coûte moins tout de suite, ou la route, qui ne demande rien plus tard. Puis les vannes, pour corriger ce qu'on a relié trop vite.
- **Une lecture** : les jauges qui montent, le regard, le carnet. Le joueur qui lit trouve le goulot avant le signal.
- **Une fin qui se voit** : les six sources à plein, la grande conduite, les jauges immobiles, la citerne qui chante.
- **Rien de commun avec les autres strates (I1)** : ni générateur à acheter, ni case à remplir, ni saison, ni rapport ; des pouces et des muids.

**La condition** : le plan ne doit jamais désigner le goulot avant le carnet. Les jauges le laissent deviner, et le carnet le nomme, deux à trois minutes plus tard.

**Ce qui le ferait tomber** : un réseau qu'on répare en cliquant sur ce qui est marqué, sans le lire. Ou une attente entre deux sources, si les réparations venaient trop vite et laissaient le joueur sans rien à faire.

**Recommandation** : à la recette ([#111](https://github.com/DavidGiangiacomo/strates/issues/111)), observer si les joueurs cherchent le goulot en aval avant que le carnet ne le nomme, et s'ils comprennent la conduite au plus large et la vanne.

**Le protocole est écrit** ([`strate-4-recette.md`](strate-4-recette.md)) : quatre testeurs, chez eux, arrivés dans le réseau par un lien de départ, sans aucun objet, puis un entretien. Ses critères sont fixés d'avance : le bout, le goulot cherché en aval, la conduite au plus large, et les cinq minutes. Le relevé du journal compte désormais les goulots défaits avant le signal, que l'analyse compare à ceux que le carnet a nommés.

## 13. Questions ouvertes

1. **Le point des milliers** (§ 1) : se lit-il bien, sur quinze chiffres ? Les nombres en entier restent proches des boisseaux des caves ; le point, les pouces et les lignes les en distinguent.
2. **Le muid à la minute** est une convention du jeu, pas une mesure ancienne : le pouce des fontainiers versait bien moins. Faut-il le dire quelque part ? Non, sans doute : aucune couche n'explique ses mesures.
3. **La montée de vingt-cinq minutes** fixe le rythme de la strate. Plus courte, le joueur ne pourrait plus suivre l'eau ; plus longue, il attendrait.
4. **Les vannes** ne servent qu'après un raccourci : le joueur qui relie d'abord les routes n'y touche jamais. Faut-il une autre raison de régler une vanne ?
5. **Le signal nomme le goulot.** Après lui, la réparation est guidée. C'est voulu, et c'est l'acte du § 7 de faire mieux. Mais un joueur qui attend toujours le carnet joue moins bien sans le savoir.
6. **Au plus juste** (§ 7) est presque toujours accompli par qui atteint le seuil sans tâtonner. C'est un acte de 2 points, contre la force brute ; à revoir au playtest.
7. **Le graphe à κ = 50** ne paraît jamais dans le réseau (§ 7). La précaution du design doc reste écrite : le graphe ne montre que ce qui est relié.
8. **Les cinq minutes en présence** : longues, devant des jauges immobiles ? C'est la fin du réseau, et le joueur peut regarder la citerne. Si le playtest les trouve trop longues, le carnet pourrait en dire un peu plus pendant qu'elles passent.
9. **La feuille qui annonce** ([fiche de l'atelier](strate-3.md), § 8) écrit « Vanne 3 : ouverte d'un » : la vanne 3 est celle de la source 2. La ligne est plausible, puisqu'une vanne de source se règle aussi, mais sa source déborde alors. À fixer avec les objets étranges ([#118](https://github.com/DavidGiangiacomo/strates/issues/118)).
10. **La citerne** (§ 2) : le bourdon de la citerne en service, et celui de la conduite qui chante au seuil, doivent annoncer le chœur sans se confondre. Le son ([#97](https://github.com/DavidGiangiacomo/strates/issues/97)) a fait de la citerne une voûte qui résonne, sans voyelle : la voix chantée reste au chœur, et à la conduite qui chante, que codera [#118](https://github.com/DavidGiangiacomo/strates/issues/118).
11. **Le chœur** ([fiche](strate-5.md), § 5) supposait déjà les réflexes du réseau : chercher le maillon le plus faible, et relever ce qui est bas. Ils y sont, et sa révision ([#63](https://github.com/DavidGiangiacomo/strates/issues/63)) s'appuie sur cette fiche. Son bourdon chante à 92,6 Hz, une fois et demie la note de la voûte de la citerne : c'est la note que fera entendre la conduite qui chante ([#118](https://github.com/DavidGiangiacomo/strates/issues/118)).
12. **La remontée finale** (§11) : le plan à sec, les jauges à zéro, le carnet ouvert à sa dernière ligne. À décider avec [#128](https://github.com/DavidGiangiacomo/strates/issues/128).
13. **L'éveil des multiplicateurs** à la première source reliée (§ 8) : le code les éveille ainsi ([#69](https://github.com/DavidGiangiacomo/strates/issues/69)). La première simulation les faisait agir dès l'arrivée, où la source 1 débordait aussitôt : elle trouvait 2 h 13 avec les objets, au lieu de 2 h 10.
