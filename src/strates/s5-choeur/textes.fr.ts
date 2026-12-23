// Les textes du chœur (#72 ; docs/strates/strate-5.md, § 11 ; bible, § 4) : des indications qu'on donne à
// un chœur, des infinitifs et des adverbes, jamais une phrase. Aucun chiffre, ni quinte, ni quarte, ni
// octave : ce sont des chiffres déguisés. Les noms d'en bas des objets du réseau sont au catalogue
// (noyau/logique/catalogue.ts) : le chœur ne les écrit pas, mais ils comptent dans son budget.
export const textes: Record<string, string> = {
  // ——— Les pupitres : le bourdon, puis chacun par la couleur de son vitrail
  "pupitre.0": "le bourdon",
  "pupitre.1": "la voix bleue",
  "pupitre.2": "la voix verte",
  "pupitre.3": "la voix violette",
  "pupitre.4": "la voix orange",
  "pupitre.5": "la voix turquoise",
  "pupitre.6": "la voix rose",
  "pupitre.7": "la voix jaune",

  // ——— Ce qu'on fait des Voix : une jauge par geste
  nef: "la nef",
  porche: "le porche",
  "geste.rang": "élargir",
  "geste.pupitre": "faire entrer",
  "geste.ecoute": "s'écouter",
  "geste.orgue": "le point d'orgue",
  "jauge.pleine": "prêt",
  "jauge.monte": "attendre",
  // Ce que fait chaque geste. L'indication, au pied de la nef, le dit de la jauge qu'on touche. Le
  // bourdon ne bouge pas : l'élargir ne dérange personne.
  "note.rang": "attirer davantage, et détonner",
  "note.bourdon": "attirer davantage, sans détonner",
  "note.pupitre": "une voix de plus, à accorder",
  "note.ecoute": "revenir à sa place, de soi-même",
  "note.orgue": "tenir, sans presser",

  // ——— Régler, et l'état de la barre qu'on règle, que l'indication dit aussi : jamais de quel côté
  "regler.haut": "plus haut",
  "regler.bas": "plus bas",
  "etat.juste": "juste",
  "etat.presque": "presque",
  "etat.faux": "faux",
  "etat.seul": "loin",
  "etat.tiree": "en silence",
  "etat.plein": "ensemble, juste",
  "etat.voute": "la voûte, fermée",

  // ——— L'aide : cinq dessins, chacun sur une indication (vue/Aide.svelte). Elle ne nomme aucun rapport,
  // et ne dit rien de la lueur, ni de la foule.
  aide: "aide",
  "aide.titre": "avant de chanter",
  "aide.fermer": "refermer",
  "aide.regler": "régler, plus haut, plus bas",
  "aide.juste": "ensemble, juste : attirer des voix",
  "aide.presque": "presque : affiner, sans presser",
  "aide.elargir": "élargir, détonner, accorder encore",
  "aide.terne": "terne : chanter ailleurs",

  // ——— Les nœuds du graphe
  "noeud.hauteur": "la hauteur",
  "noeud.paire": "ensemble, juste ou faux",
  "noeud.eclat": "l'éclat",
  "noeud.rang": "les rangs",
  "noeud.voix": "les Voix qui viennent",
  "noeud.porche": "le porche",
  "noeud.pupitre": "faire entrer",
  "noeud.ecoute": "s'écouter",
  "noeud.orgue": "le point d'orgue",
  "noeud.lueur": "la lueur",
  "noeud.voute": "la voûte",

  // ——— Le retour, et la reprise
  "absence.tenu": "Tenu.",
  "absence.voix": "Des voix, au porche.",
  "rappel.accorder": "Accorder.",
  "rappel.tenir": "Tenir.",
  "rappel.entrer": "Faire entrer.",

  // ——— L'écran de fouille
  "fouille.valeur": "Voix venues",
  // Ce que les deux barres disent à un lecteur d'écran.
  "valeur.presque": "presque aussi haut",
  "valeur.loin": "bien plus bas",
  "valeur.visee": "plus haut",

  // ——— La trace pour le fond (bible, § 5) : le dernier accord se dessine, et n'a que ce mot. Elle
  // compte dans le budget du fond.
  "trace.tenir": "tenir",
};
