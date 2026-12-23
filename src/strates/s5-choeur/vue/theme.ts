// La palette et la police du chœur (docs/strates/strate-5.md, § 6) : la nuit dans une nef de pierre
// bleue, un verre de couleur par pupitre, serti de plomb, des arcs dorés, un pavé de tablettes d'argile
// et des flammes au porche. C'est la seule strate bleu nuit, et la seule aux couleurs saturées.
export const PALETTE = {
  /** La nuit, au fond des baies, et derrière tout ce qui s'écrit. */
  nuit: "#0a0e20",
  /** La pierre du mur, et ses pierres les plus claires. */
  pierre: "#131938",
  "pierre-claire": "#1c2449",
  /** Les moulures des baies : elles se devinent. */
  moulure: "#323e70",
  /** Les joints des assises, qui se lisent à l'œil : 3,3:1 sur la nuit. */
  "joint-vif": "#5667a3",
  /** Le plomb qui sertit le verre. */
  plomb: "#070a17",
  /** L'argile du pavé, dans l'ombre : ce sont les tablettes de la dette, face contre terre. */
  argile: "#4a4149",
  "argile-2": "#403945",
  mortier: "#1b1a2c",
  craie: "#eceaf5",
  "craie-pale": "#a9adcb",
  /** Les arcs, la lueur, et ce qui est prêt. */
  or: "#f2c552",
  flamme: "#ffe3a0",
} as const;

/** Le verre de chaque pupitre, le bourdon d'abord : c'est aussi son nom (`pupitre.1`, « la voix bleue »). */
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

/**
 * Les losanges de plomb de chaque vitrail, en largeur et en hauteur, pour une travée de cent pixels.
 * Aucun n'a le pas d'un autre : compter les losanges de deux barres ne donne pas leur rapport, qui se
 * lit à l'œil (§ 3).
 */
export const LOSANGES: readonly (readonly [number, number])[] = [
  [19, 28],
  [25, 36.5],
  [16.5, 24],
  [22, 32],
  [14.5, 21],
  [23.5, 34],
  [17.5, 26],
  [20.5, 30],
];

/**
 * Des petites capitales gravées, espacées comme les indications d'une partition : Copperplate, sinon
 * les petites capitales d'Android, Futura ou Century Gothic. Ni l'Optima du lit, ni les plumes et les
 * romains des autres couches.
 */
export const POLICE = `Copperplate, "Copperplate Gothic Light", sans-serif-smallcaps, "Carrois Gothic SC", Futura, "Century Gothic", "URW Gothic", sans-serif`;

const image = (l: number, h: number, dessin: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${l}' height='${h}'>${dessin}</svg>`,
  )}")`;

/** Les tablettes du pavé, rangée par rangée : leur largeur, et une teinte sur deux. */
const RANGEES = [
  [62, 48, 70, 54, 46],
  [40, 66, 52, 58, 64],
  [56, 60, 44, 68, 52],
] as const;
const TABLETTE = 38;

/** Le pavé : des tablettes d'argile de largeurs inégales, jointes au mortier. Un motif de 280 sur 114. */
export const PAVE = image(
  280,
  TABLETTE * RANGEES.length,
  `<path fill='${PALETTE.mortier}' d='M0 0H280V114H0Z'/>` +
    RANGEES.map((largeurs, r) => {
      let x = 0;
      return largeurs
        .map((l, i) => {
          const tablette = `<rect x='${x + 1.5}' y='${r * TABLETTE + 1.5}' width='${l - 3}' height='${TABLETTE - 3}' rx='4' fill='${PALETTE[(i * 2 + r) % 3 === 0 ? "argile" : "argile-2"]}'/>`;
          x += l;
          return tablette;
        })
        .join("");
    }).join(""),
);

/** Le mur du porche : deux assises, les joints décalés d'une demi-pierre. Un motif de 180 sur 128. */
export const MUR = image(
  180,
  128,
  `<path fill='${PALETTE.pierre}' d='M0 0H180V128H0Z'/>` +
    `<path fill='${PALETTE["pierre-claire"]}' opacity='.5' d='M90 0H180V64H90ZM0 64H45V128H0Z'/>` +
    `<path fill='none' stroke='${PALETTE.moulure}' opacity='.5' d='M0 .5H180M0 64.5H180M.5 0V64M90.5 0V64M45.5 64V128M135.5 64V128'/>`,
);

/** L'opacité de ce qui remplit une jauge : la craie s'y lit encore, sur les huit couleurs. */
export const REMPLI = 0.42;

/** Les variables CSS de la vue : `--nuit`, `--or`…, `--police`, `--rempli`, `--pave` et `--mur`. */
export const VARIABLES = [
  ...Object.entries(PALETTE).map(([nom, couleur]) => `--${nom}: ${couleur}`),
  `--police: ${POLICE}`,
  `--rempli: ${REMPLI}`,
  `--pave: ${PAVE}`,
  `--mur: ${MUR}`,
].join("; ");
