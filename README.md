# Strates

Jeu incrémental long (18–25 h) en huit strates. Chaque strate est un incrémental complet et différent ; le prestige est une descente d'un étage, qui change les règles au lieu de les remettre à zéro.

## Version de playtest

**<https://davidgiangiacomo.github.io/strates/>**

Chaque push sur `main` qui passe la CI y est publié automatiquement (job `publier` de `.github/workflows/ci.yml`). Le menu, au bout du bandeau, affiche la version et le commit du build (« Strates 0.0.0 · 07eede8 ») : c'est ce qu'il faut noter avec chaque retour de playtest.

Les sauvegardes des testeurs restent dans leur navigateur, propres à ce site.

Réglage unique du dépôt, déjà nécessaire au premier déploiement : *Settings → Pages → Build and deployment → Source : GitHub Actions*.

## Documents

| Fichier | Contenu |
|---|---|
| [`docs/design-doc.md`](docs/design-doc.md) | Le design doc, référence du projet |
| [`docs/roadmap.md`](docs/roadmap.md) | Phases, points de décision et graphe des dépendances |
| [`docs/decisions.md`](docs/decisions.md) | Journal des décisions prises |
| [`docs/strates/modele-fiche.md`](docs/strates/modele-fiche.md) | Modèle de fiche de design, à suivre pour chaque strate |
| [`docs/strates/strate-1.md`](docs/strates/strate-1.md) | Fiche de design de la strate 1, la surface |
| [`docs/strates/strate-1-mesures.md`](docs/strates/strate-1-mesures.md) | Mesures d'équilibrage de la surface, générées par la CI |
| [`docs/strates/strate-2.md`](docs/strates/strate-2.md) | Fiche de design de la strate 2, les caves |
| [`docs/strates/strate-2-mesures.md`](docs/strates/strate-2-mesures.md) | Mesures d'équilibrage des caves, générées par la CI |
| [`docs/strates/strate-3.md`](docs/strates/strate-3.md) | Fiche de design de la strate 3, l'atelier |
| [`docs/strates/strate-3-mesures.md`](docs/strates/strate-3-mesures.md) | Mesures d'équilibrage de l'atelier, générées par la CI |
| [`docs/strates/strate-4.md`](docs/strates/strate-4.md) | Fiche de design de la strate 4, le réseau |
| [`docs/strates/strate-4-mesures.md`](docs/strates/strate-4-mesures.md) | Mesures d'équilibrage du réseau, générées par la CI |
| [`docs/strates/strate-5.md`](docs/strates/strate-5.md) | Fiche de design de la strate 5, le chœur |
| [`docs/strates/strate-6.md`](docs/strates/strate-6.md) | Fiche de design de la strate 6, la dette |
| [`docs/strates/strate-7.md`](docs/strates/strate-7.md) | Fiche de design de la strate 7, le lit |
| [`docs/strates/strate-6-mesures.md`](docs/strates/strate-6-mesures.md) | Mesures d'équilibrage de la dette, générées par la CI |
| [`docs/strates/strate-7-mesures.md`](docs/strates/strate-7-mesures.md) | Mesures d'équilibrage du lit, générées par la CI |
| [`docs/strates/strate-4-recette.md`](docs/strates/strate-4-recette.md) | Protocole et critères de la recette R5 du réseau, écrits avant la recette ; puis son compte rendu |
| [`docs/strates/strate-6-recette.md`](docs/strates/strate-6-recette.md) | Protocole et critères de la recette R5 de la dette, écrits avant la recette ; puis son compte rendu |
| [`docs/strates/strate-7-recette.md`](docs/strates/strate-7-recette.md) | Protocole et critères de la recette R5 du lit, écrits avant la recette ; puis son compte rendu |
| [`docs/strates/descente-1-2.md`](docs/strates/descente-1-2.md) | Storyboard du passage de la surface aux caves : fouille, choix des objets, descente, arrivée |
| [`docs/playtest-mvp.md`](docs/playtest-mvp.md) | Protocole et critères du test du MVP (§14), écrits avant le test ; puis son compte rendu |
| [`docs/architecture.md`](docs/architecture.md) | Contrat entre le noyau et les strates (types, boucle, descente, journal) |
| [`docs/artefacts.md`](docs/artefacts.md) | Modèle des artefacts (points de fouille, usure, plafond, écran de choix) et catalogue |
| [`docs/comprehension.md`](docs/comprehension.md) | Design de la Compréhension : actes, paliers, levée de l'opacité, graphe, formules, aide |
| [`docs/bible.md`](docs/bible.md) | Bible narrative : le ton, les huit couches, les restes, les traces, les noms d'en bas, la répartition des mots |

## Développement

Prérequis : Node 22.18 ou plus (voir `.nvmrc`). La stack est décrite dans la décision D-004.

```sh
npm install          # dépendances
npm run dev          # serveur de développement
npm run build        # build de production dans dist/
npm test             # tests (Vitest)
npm run lint         # ESLint, dont les règles d'architecture
npm run check        # types : application, puis logique sans DOM
npm run format       # Prettier
npm run sauvegardes  # régénère les sauvegardes nommées (sauvegardes-nommees/)
npm run mesures      # régénère les mesures d'équilibrage (docs/strates/strate-*-mesures.md)
npm run analyse -- journal.json …  # analyse des journaux de session exportés (docs/playtest-mvp.md, § 9)
npm run simuler -- caves correct --comparer  # le simulateur d'équilibrage (sim/README.md)
```

### Outils de développement

Avec `npm run dev`, un bouton « dev » en bas à droite ouvre le panneau des outils (#28). Il n'existe pas dans le build de production.

- **Temps** : vitesse ×1, ×10, ×100 ou ×1000 ; avance immédiate de 1 min, 10 min ou 1 h.
- **Horloge** : absence simulée (1 min à 3 jours) et recul d'horloge (2 min à 2 h), pour tester le hors-ligne et les perturbations du journal.
- **Parties** : les [sauvegardes nommées](sauvegardes-nommees/README.md), l'atelier juste avant son seuil (la dernière pièce sur l'établi), le réseau juste avant sa dernière source, la dette juste avant sa dernière promesse, le saut direct à une strate, une nouvelle partie, le téléchargement et l'import d'une sauvegarde.
- **État** : l'état de la strate courante en JSON, les artefacts et κ, à modifier à la main.
- **Son** : le volume et le son coupé ; les trois sons du sol ; deux voix, un bourdon et sa quinte, à désaccorder pour entendre leurs battements ; un accord.

Tout ce qui change la partie passe par une sauvegarde, puis un rechargement : le vrai chemin de chargement, migrations comprises. La partie repart alors de l'heure courante.

### Journal de session

Pour les playtests (#26 ; [protocole](docs/playtest-mvp.md), § 3 et § 9). L'observateur ouvre le jeu avec le code du testeur dans l'adresse : `…/strates/?journal=T3`.
- Le journal note ce que fait le testeur, horodaté, sans rien de personnel. Il reste dans le navigateur et reprend seul après un rechargement.
- Un bouton « journal T3 », en bas à gauche, ouvre son panneau : « Exporter » (un fichier JSON), « Analyser » (les gestes du protocole) et « Arrêter le journal ».
- `?journal=non` l'arrête. `npm run analyse` lit les fichiers exportés.

Pour les recettes, un lien de départ commence une partie neuve dans une strate profonde :
- le réseau ([protocole](docs/strates/strate-4-recette.md), § 3), sans aucun objet : `…/strates/?depart=reseau&journal=R1` ;
- la dette ([protocole](docs/strates/strate-6-recette.md), § 3), avec les objets et la Compréhension d'un jeu correct : `…/strates/?depart=dette&journal=D1` ;
- le lit ([protocole](docs/strates/strate-7-recette.md), § 3), de même, après une dette soldée ou en défaut : `…/strates/?depart=lit-soldee&journal=T1`, ou `?depart=lit-defaut`.

Il ne remplace jamais une partie en cours, et l'adresse l'oublie aussitôt.

La CI (GitHub Actions) lance le lint, le formatage, les types, les tests et le build à chaque push et à chaque pull request. Sur `main`, elle publie ensuite la version de playtest.

## Organisation des tâches

Les tâches sont des **issues GitHub**. Chaque phase est une issue « épopée » ; les strates 3 à 8 ont aussi leur propre épopée. Les tâches sont rattachées à leur épopée comme sous-issues.

### Dépendances

Chaque issue a une section **Dépendances** qui liste les issues qui la bloquent (« Bloquée par : #12 »). Une tâche peut démarrer quand toutes ses issues bloquantes sont fermées. Seules les dépendances directes sont listées : si A bloque B et B bloque C, C ne liste que B.

Le graphe complet est dans [`docs/roadmap.md`](docs/roadmap.md).

### Labels

| Famille | Labels | Usage |
|---|---|---|
| Phase | `phase-0` … `phase-5` | Phase du projet (voir la roadmap) |
| Zone | `noyau`, `strate-1` … `strate-8`, `fins` | Partie du jeu concernée |
| Discipline | `design`, `code`, `infra`, `DA`, `audio`, `écriture`, `équilibrage`, `playtest` | Type de travail |
| Type | `épopée`, `décision` | Issue parente ; décision à prendre et à consigner dans `docs/decisions.md` |

### Critères communs à toute strate

Une strate est terminée quand elle passe sa **recette R5** : elle tient seule comme jeu de 2 h. Elle respecte aussi les invariants I1 à I5 du design doc (§9) :

- **I1** : ressource, unité et notation propres, partagées avec aucune autre strate ;
- **I2** : cumul des multiplicateurs d'artefacts ≤ ×4 ;
- **I3** : ordre de grandeur local non monotone d'une strate à l'autre ;
- **I4** : seuil de fouille impossible à franchir par simple accumulation ;
- **I5** : strate terminable en moins de 3 h 15 sans aucun artefact.
