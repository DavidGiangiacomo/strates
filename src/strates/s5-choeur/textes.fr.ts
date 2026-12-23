// Les textes du chœur (docs/strates/strate-5.md, § 11 ; bible, § 4), provisoires jusqu'à leur rédaction
// (#72) : des indications qu'on donne à un chœur, des infinitifs et des adverbes, jamais une phrase.
// Aucun chiffre, ni quinte, ni quarte, ni octave : ce sont des chiffres déguisés.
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

  // ——— Régler, et l'état d'une barre pour les lecteurs d'écran : jamais de quel côté
  "regler.haut": "plus haut",
  "regler.bas": "plus bas",
  "etat.juste": "juste",
  "etat.presque": "presque",
  "etat.faux": "faux",
  "etat.seul": "loin",
  "etat.tiree": "en silence",
  "etat.plein": "ensemble, juste",
  "etat.voute": "la voûte, fermée",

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
};
