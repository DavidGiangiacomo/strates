// La palette et la police du réseau (fiche, § 6) : la pierre claire d'un mur de bassin, un calcaire
// chaud appareillé, plus soutenu que le blanc de la surface ; le gris du plomb pour les conduites ;
// l'eau en bleu clair ; les jauges sur un émail blanc, graduées de noir ; l'écume blanche du
// déversoir. Pas de couleur d'alarme : un goulot se dit par l'écume et par le carnet. Ni le papier
// gris-vert, le graphite et le vermillon de l'atelier, ni l'argile et le rouge de la dette, ni le bleu
// nuit du chœur.
export const PALETTE = {
  /** Le calcaire du mur, et une pierre sur deux un peu plus sombre. */
  calcaire: "#e2d6bf",
  "calcaire-2": "#ded2ba",
  /** Les joints des pierres de taille. */
  joint: "#d3c6ab",
  /** Le fond d'un bassin, sous l'eau. */
  fond: "#cfc2a6",
  /** La margelle d'un bassin ou d'une vasque, et ce qui s'écrit en second : 5,4:1 sur le calcaire. */
  margelle: "#5a5143",
  /** L'encre à la plume : 11,3:1 sur le calcaire. */
  encre: "#24201b",
  /** Le plomb des conduites : 3,4:1 sur le calcaire. */
  plomb: "#6c7175",
  /** L'eau, en bleu clair, et sa surface, plus sombre : 3,2:1 sur le calcaire. */
  eau: "#8dbedd",
  "eau-sombre": "#3c7aa3",
  /** L'émail blanc des jauges. */
  email: "#f9f8f4",
  /** L'écume du déversoir. */
  ecume: "#ffffff",
  /** Le pavé de la ville. */
  pave: "#c8b898",
  /** La page réglée du carnet, et ses lignes. */
  page: "#f1ebde",
  reglure: "#c3d0d6",
  /** La plaque du regard, posée sur le plan. */
  plaque: "#f5f1e8",
} as const;

/**
 * Une italique à la plume, de la famille des Garamond : Hoefler Text, sinon Garamond, Cochin ou
 * Cambria. Ni le Palatino des caves, ni le Baskerville de la dette, ni la linéale du lit. Les chiffres
 * sont à chasse fixe, comme dans un carnet réglé.
 */
export const POLICE = `"Hoefler Text", Garamond, "EB Garamond", "Cormorant Garamond", Cochin, "URW Garamond", Cambria, serif`;

/**
 * Le mur : des pierres de taille en deux assises, les joints décalés d'une demi-pierre, une pierre sur
 * deux un peu plus sombre. Un motif de 240 sur 96, en image de fond.
 */
const MUR = [
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='96'>`,
  `<path fill='${PALETTE["calcaire-2"]}' d='M120 0H240V48H120ZM0 48H60V96H0ZM180 48H240V96H180Z'/>`,
  `<path fill='none' stroke='${PALETTE.joint}' stroke-width='1.5' d='M0 .75H240M0 48.75H240M.75 0V48M120.75 0V48M60.75 48V96M180.75 48V96'/>`,
  `</svg>`,
].join("");
export const APPAREIL = `url("data:image/svg+xml,${encodeURIComponent(MUR)}")`;

/** Les variables CSS de la vue : `--calcaire`, `--plomb`…, `--police` et `--appareil`. */
export const VARIABLES = [
  ...Object.entries(PALETTE).map(([nom, couleur]) => `--${nom}: ${couleur}`),
  `--police: ${POLICE}`,
  `--appareil: ${APPAREIL}`,
].join("; ");
