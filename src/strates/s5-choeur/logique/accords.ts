// Les accords du chœur (docs/strates/strate-5.md, § 3) : les neuf rapports justes, l'état d'une paire
// de pupitres, et ce qu'il fait de leur résonance. Une hauteur se compte en hauteurs de bourdon, un
// écart en cents (un centième de demi-ton ; une octave en vaut 1 200). Le joueur ne voit ni l'un ni
// l'autre.

/** Les neuf rapports justes entre 1 et 4, faits de deux entiers de 1 à 6, du plus petit au plus grand. */
export const RAPPORTS = [6 / 5, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 2, 5 / 2, 3, 4] as const;

/** Les deux entiers de chaque rapport : la voix haute, puis la voix basse. */
export const TERMES: readonly (readonly [haut: number, bas: number])[] = [
  [6, 5],
  [5, 4],
  [4, 3],
  [3, 2],
  [5, 3],
  [2, 1],
  [5, 2],
  [3, 1],
  [4, 1],
];

/** La marge, en cents : en deçà, la paire est juste. */
export const MARGE = 15;
/** Au-delà de trois marges, la paire est étrangère : elle ne bat plus. */
export const BATTEMENT = 3;
/** L'esquisse, en cents : au lâcher, un rapport juste est tout près. */
export const ESQUISSE = 100;
/** Le bourdon vaut 1 ; les autres se règlent entre 1 et 4,2, où aucun rapport ne tombe. */
export const HAUTEUR_MIN = 1;
export const HAUTEUR_MAX = 4.2;
/** Le facteur d'une paire pure, et celui de la paire la plus fausse. */
const PUR = 2;
const FAUX = 0.5;

export type EtatPaire = "juste" | "fausse" | "etrangere" | "confondue";

export interface Paire {
  etat: EtatPaire;
  /** Le rapport juste le plus proche, de 0 à 8 dans `RAPPORTS` ; null si l'unisson est plus proche. */
  rapport: number | null;
  /** La distance à ce rapport, ou à l'unisson, en cents. */
  ecart: number;
  /** L'écart en marges : 1 au bord de la marge, 3 là où la paire cesse de battre. */
  x: number;
  /** Ce que la paire fait de la résonance de ses deux pupitres : de 0,5 à 2. */
  facteur: number;
}

export const cents = (rapport: number): number => 1200 * Math.log2(rapport);
/** La hauteur, déplacée de `c` cents. */
export const deplacer = (hauteur: number, c: number): number => hauteur * 2 ** (c / 1200);
export const bornerHauteur = (hauteur: number): number =>
  Math.min(HAUTEUR_MAX, Math.max(HAUTEUR_MIN, hauteur));

const CENTS = RAPPORTS.map(cents);

/** L'état de la paire que forment deux hauteurs, dans un ordre ou dans l'autre. */
export function paire(a: number, b: number, marge = MARGE): Paire {
  const distance = Math.abs(cents(a / b));
  let ecart = distance;
  let rapport: number | null = null;
  CENTS.forEach((c, i) => {
    const e = Math.abs(distance - c);
    if (e < ecart) {
      ecart = e;
      rapport = i;
    }
  });
  const x = ecart / marge;
  if (x <= 1) {
    return rapport === null
      ? { etat: "confondue", rapport, ecart, x, facteur: 1 }
      : { etat: "juste", rapport, ecart, x, facteur: PUR - x };
  }
  if (x <= BATTEMENT) {
    // Le plus faux est à deux marges ; de part et d'autre, on revient à 1.
    const facteur = 1 - (1 - FAUX) * (1 - Math.abs(x - 2));
    return { etat: "fausse", rapport, ecart, x, facteur };
  }
  return { etat: "etrangere", rapport, ecart, x, facteur: 1 };
}

/** Une paire du chœur, et ses deux pupitres, par leur place dans la liste. */
export interface PaireDuChoeur extends Paire {
  a: number;
  b: number;
}

export interface Accord {
  paires: PaireDuChoeur[];
  /** La résonance de chaque pupitre : le produit des facteurs de ses paires. C'est son éclat. */
  resonances: number[];
  justes: number;
  fausses: number;
  /** Rien n'est faux ni confondu, et tous sont liés par des paires justes, de proche en proche. */
  plein: boolean;
}

/** L'accord de tout le chœur. */
export function accordDe(hauteurs: readonly number[], marge = MARGE): Accord {
  const paires: PaireDuChoeur[] = [];
  const resonances = hauteurs.map(() => 1);
  const groupes = hauteurs.map((_, i) => i);
  let justes = 0;
  let fausses = 0;
  let confondues = 0;
  for (let a = 0; a < hauteurs.length; a++) {
    for (let b = a + 1; b < hauteurs.length; b++) {
      const p = paire(hauteurs[a]!, hauteurs[b]!, marge);
      paires.push({ ...p, a, b });
      resonances[a]! *= p.facteur;
      resonances[b]! *= p.facteur;
      if (p.etat === "fausse") fausses++;
      if (p.etat === "confondue") confondues++;
      if (p.etat === "juste") {
        justes++;
        const [garde, rejoint] = [groupes[a]!, groupes[b]!];
        groupes.forEach((g, i) => {
          if (g === rejoint) groupes[i] = garde;
        });
      }
    }
  }
  const lies = groupes.every((g) => g === groupes[0]);
  const plein = hauteurs.length > 1 && fausses === 0 && confondues === 0 && lies;
  return { paires, resonances, justes, fausses, plein };
}

/** Au lâcher : la paire ne bat pas, mais un rapport juste est tout près (fiche, § 3). */
export function esquisse(a: number, b: number, marge = MARGE): boolean {
  const p = paire(a, b, marge);
  return p.etat === "etrangere" && p.rapport !== null && p.ecart <= ESQUISSE;
}
