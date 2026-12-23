// La palette du chœur (docs/strates/strate-5.md, § 6), provisoire jusqu'à sa direction artistique
// (#86) : une pierre bleu nuit, une couleur de vitrail par pupitre, des arcs dorés.
export const PALETTE = {
  pierre: "#0f1530",
  "pierre-claire": "#1b2448",
  joint: "#2c3763",
  /** Les joints des assises, qui se lisent : 3,1:1 sur la pierre. */
  "joint-vif": "#5667a3",
  craie: "#e6e4f0",
  "craie-pale": "#a9adcb",
  or: "#f2c552",
} as const;

/** Une teinte par pupitre, le bourdon d'abord. */
export const VITRAUX = [
  "#d1384f",
  "#4c86ec",
  "#35b07d",
  "#a066dd",
  "#ef8038",
  "#35b4c6",
  "#e2649c",
  "#c9cf4f",
] as const;

/** Une linéale gravée, sans rien des plumes et des romains des autres couches. */
export const POLICE = `Optima, "Optima Nova", Candara, "Gill Sans", "Gill Sans MT", "Noto Sans", sans-serif`;

export const VARIABLES = [
  ...Object.entries(PALETTE).map(([nom, couleur]) => `--${nom}: ${couleur}`),
  `--police: ${POLICE}`,
].join("; ");
