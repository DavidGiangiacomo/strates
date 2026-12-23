// Les règles du chœur (docs/strates/strate-5.md, § 3 et § 4) : ce que coûte ce qu'on fait des Voix, et
// ce que durent les choses. Les rapports et les paires sont à part (accords.ts). Tous les prix sont à
// régler à l'équilibrage (#102).

/** Le chœur compte huit pupitres au plus, le bourdon compris. */
export const PUPITRES = 8;

/** Un rang de plus : l'ampleur du pupitre × 1,5, pour `10 × 2,05^rangs` Voix. */
export const AMPLEUR_RANG = 1.5;
const PRIX_RANG = 10;
const HAUSSE_RANG = 2.05;
/** La foule au porche, du point d'orgue au seuil : les rangs coûtent dix fois moins. */
export const FOULE = 0.1;

export const prixRang = (rangs: number, foule: boolean): number =>
  PRIX_RANG * HAUSSE_RANG ** rangs * (foule ? FOULE : 1);

/** Ce que coûte l'entrée d'un pupitre, du troisième au huitième. */
export const PRIX_PUPITRES = [7_100, 230_000, 3.3e6, 2.9e7, 2.4e8, 1e9] as const;
/** Ce que coûte une écoute, de la première à la septième. */
export const PRIX_ECOUTES = [81_000, 1.2e6, 1e7, 8.4e7, 3.5e8, 1.1e9, 3.2e9] as const;
/** L'écoute paraît avec le quatrième pupitre. */
export const ECOUTE_DES = 4;
export const PRIX_ORGUE = 2.3e9;

/**
 * Un pupitre qui reçoit un rang glisse de 25 à 40 cents : assez pour sortir de la marge, et pas au
 * point que la paire cesse de battre (45 cents). On voit donc toujours lequel a glissé.
 */
export const GLISSEMENT = { min: 25, max: 40 } as const;
/** Un pupitre qui s'écoute revient seul à sa place, au bout de six secondes. */
export const RETOUR = 6;
/** Les hauteurs d'entrée d'un pupitre : ni collé au bourdon, ni au-delà du quadruple. */
export const ENTREE = { min: 1.1, max: 4 } as const;
/** Le deuxième pupitre chante à l'arrivée, 32 cents au-dessus d'une fois et demie le bourdon. */
export const ARRIVEE = { rapport: 3 / 2, ecart: 32 } as const;

/** La lueur monte en 90 secondes d'accord plein. */
export const LUEUR = 90;
/** Un rapport juste tenu cinq secondes laisse son repère. */
export const TENUE_REPERE = 5;
/**
 * Les repères que deux objets d'en haut posent d'avance (§ 8), par rapport, de 0 à 8. Aucun n'est à la
 * hauteur d'un joint, qui montre déjà le double, le triple et le quadruple ; et aucun ne se répète.
 */
export const REPERES_POSES: Readonly<Record<string, readonly number[]>> = {
  // La vanne qui compte, utile : une fois et demie.
  "s3-compte-tours": [3],
  // Ce qui monte, puissant : un quart de plus, et deux fois et demie.
  "s4-jauge": [1, 6],
};
/** « À l'œil » (§ 7) : le premier lâcher tombe à moins de 45 cents d'un rapport dont on était à plus de 100. */
export const A_L_OEIL = { pres: 45, loin: 100, rapports: 3 } as const;
/** « L'accord riche » (§ 7) : vingt paires justes au seuil, sur vingt-huit. */
export const ACCORD_RICHE = 20;
/** Les actes de compréhension propres (§ 7), que le barème du noyau connaît. */
export const ACTES = {
  aLoeil: "a-l-oeil",
  accordRiche: "accord-riche",
  retenue: "retenue",
} as const;

/**
 * Les éléments opaques à l'arrivée (§ 7) : le nom et le rôle de chaque geste, et la légende de l'arc et
 * du battement. Le rang du bourdon a son rôle à lui : il ne détonne pas. Le battement, les arcs,
 * l'éclat, la lueur et les jauges ne se cachent jamais ; la lueur n'a pas de légende, même levée.
 */
export const OPAQUES = {
  nomRang: "nom.rang",
  nomPupitre: "nom.pupitre",
  nomEcoute: "nom.ecoute",
  nomOrgue: "nom.orgue",
  roleRang: "role.rang",
  roleBourdon: "role.bourdon",
  rolePupitre: "role.pupitre",
  roleEcoute: "role.ecoute",
  roleOrgue: "role.orgue",
  accord: "accord",
} as const;
/** Les raccourcis (§ 8) : le doigt qui montre lève tout ; le regard qui grossit, les noms. */
export const DOIGT_QUI_MONTRE = "s4-carnet";
export const REGARD_QUI_GROSSIT = "s3-loupe";

/** Hors-ligne (§ 10) : 80 % de l'absence, douze heures au plus. */
export const TAUX_ABSENCE = 0.8;
export const PLAFOND_ABSENCE = 12 * 3600;
