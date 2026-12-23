// Le chœur : on accorde (docs/strates/strate-5.md). Un chœur juste attire des Voix ; on les place dans
// les pupitres, ce qui les fait détonner, et il faut réaccorder (§ 3). Dès que l'accord est plein, une
// lueur monte, et tout achat la fait retomber. Le seuil : le point d'orgue acquis, puis 90 secondes
// d'accord plein sans rien ajouter, en présence du joueur (§ 4). Les nombres d'ici ne paraissent
// jamais : la vue les montre en barres, en jauges et en éclat.
import { tirer } from "../../../noyau/logique/alea";
import { CATALOGUE } from "../../../noyau/logique/catalogue";
import { EFFETS_NEUTRES } from "../../../noyau/logique/effets";
import type {
  ContexteTick,
  EffetsActifs,
  ElementOpaque,
  GrapheDependances,
  LogiqueStrate,
} from "../../../noyau/logique/types";
import { textes } from "../textes.fr";
import { accordDe, bornerHauteur, cents, deplacer, paire, RAPPORTS, type Accord } from "./accords";
import { creerPupitre, etatInitial, type EtatChoeur, type Pupitre } from "./etat";
import {
  A_L_OEIL,
  ACCORD_RICHE,
  ACTES,
  AMPLEUR_RANG,
  DOIGT_QUI_MONTRE,
  ECOUTE_DES,
  ENTREE,
  GLISSEMENT,
  LUEUR,
  OPAQUES,
  PLAFOND_ABSENCE,
  PRIX_ECOUTES,
  PRIX_ORGUE,
  PRIX_PUPITRES,
  prixRang,
  PUPITRES,
  REGARD_QUI_GROSSIT,
  REPERES_POSES,
  RETOUR,
  TAUX_ABSENCE,
  TENUE_REPERE,
} from "./regles";

export type { EtatChoeur, Pupitre } from "./etat";

/** Régler ne coûte rien ; les quatre autres gestes placent des Voix. */
export type ActionChoeur =
  | { type: "regler"; pupitre: number; hauteur: number; geste: "lacher" | "cran" }
  | { type: "rang"; pupitre: number }
  | { type: "pupitre" }
  | { type: "ecoute"; pupitre: number }
  | { type: "orgue" };

/** Un temps plus court ne compte pas : les retours tombent juste, malgré les arrondis. */
const EPSILON = 1e-9;

// ——— Ce que la vue et les joueurs lisent

export const hauteurs = (etat: Readonly<EtatChoeur>): number[] =>
  etat.pupitres.map((p) => p.hauteur);

export const accord = (etat: Readonly<EtatChoeur>): Accord => accordDe(hauteurs(etat));

/** Les Voix qui viennent par seconde : l'ampleur de chaque pupitre × sa résonance (§ 3). */
export function production(etat: Readonly<EtatChoeur>, a: Accord = accord(etat)): number {
  return etat.pupitres.reduce((s, p, i) => {
    const ampleur = AMPLEUR_RANG ** p.rangs * (i === 0 ? etat.multiplicateurs.bourdon : 1);
    return s + ampleur * a.resonances[i]!;
  }, 0);
}

/** Du point d'orgue au seuil, la foule se presse au porche (§ 4). */
export const foule = (etat: Readonly<EtatChoeur>): boolean => etat.orgue && etat.seuilA === null;

/** Combien de pupitres s'écoutent. */
const ecoutes = (etat: Readonly<EtatChoeur>) => etat.pupitres.filter((p) => p.ecoute).length;

/** Ce pupitre peut-il apprendre à s'écouter ? Le bourdon n'en a pas besoin : il ne détonne pas. */
export const peutEcouter = (etat: Readonly<EtatChoeur>, i: number): boolean =>
  i > 0 && etat.pupitres.length >= ECOUTE_DES && etat.pupitres[i]?.ecoute === false;

/** Le prix d'un geste, en Voix ; null s'il ne se présente pas, ou plus. */
export function prixDe(
  etat: Readonly<EtatChoeur>,
  geste: Exclude<ActionChoeur, { type: "regler" }>,
): number | null {
  const n = etat.pupitres.length;
  switch (geste.type) {
    case "rang": {
      const p = etat.pupitres[geste.pupitre];
      return p ? prixRang(p.rangs, foule(etat)) : null;
    }
    case "pupitre":
      return n < PUPITRES ? PRIX_PUPITRES[n - 2]! : null;
    case "ecoute":
      return peutEcouter(etat, geste.pupitre) ? PRIX_ECOUTES[ecoutes(etat)]! : null;
    case "orgue":
      return n === PUPITRES && !etat.orgue ? PRIX_ORGUE : null;
  }
}

/** Les rapports que le joueur a tenus cinq secondes. */
const tenus = (etat: Readonly<EtatChoeur>): number[] =>
  RAPPORTS.map((_, r) => r).filter((r) => etat.tenues[r]! >= TENUE_REPERE - EPSILON);

/** Les rapports qui ont leur repère : ceux qu'on a tenus, et ceux qu'un objet pose d'avance (§ 8). */
export function reperes(etat: Readonly<EtatChoeur>): number[] {
  const poses = etat.objets.flatMap((id) => REPERES_POSES[id] ?? []);
  return [...new Set([...tenus(etat), ...poses])].sort((a, b) => a - b);
}

/**
 * Où revient un pupitre qui s'écoute : là où le joueur l'a posé. Si sa place est juste avec le bourdon,
 * il la trouve pure : c'est ce que l'écoute apporte de plus que la main.
 */
function foyer(p: Readonly<Pupitre>): number {
  const avec = paire(p.place, 1);
  return avec.etat === "juste" ? RAPPORTS[avec.rapport!]! : p.place;
}

/** Un pupitre qui s'écoute et n'est pas à sa place y revient, six secondes après le dernier geste. */
function sEcouter(p: Pupitre): void {
  p.retour = p.ecoute && p.hauteur !== foyer(p) ? RETOUR : null;
}

// ——— Le temps

/** La lueur retombe d'un coup (§ 4). Entre le point d'orgue et le seuil, l'état s'en souvient. */
function retomber(etat: EtatChoeur, ctx: ContexteTick): void {
  if (etat.lueur <= 0) return;
  etat.lueur = 0;
  etat.gestes.chutes += 1;
  if (!foule(etat)) return;
  etat.retombee = true;
  ctx.emettre({ type: "trace", cle: "lueur.retombe" });
}

/**
 * Ce qui ne passe qu'en présence du joueur (§ 10) : les repères, la lueur, et le seuil. Un rapport tenu
 * assez longtemps pour laisser son repère lève aussi la légende de l'arc et du battement (§ 7).
 */
function tenir(etat: EtatChoeur, a: Accord, dt: number, ctx: ContexteTick): void {
  const avant = tenus(etat).length;
  const justes = new Set(a.paires.filter((p) => p.etat === "juste").map((p) => p.rapport!));
  for (const r of justes) etat.tenues[r] = Math.min(TENUE_REPERE, etat.tenues[r]! + dt);
  const connus = tenus(etat);
  if (connus.length > avant) ctx.emettre({ type: "levee", element: OPAQUES.accord });
  for (const p of a.paires) {
    if (p.a === 0 && p.etat === "juste" && connus.includes(p.rapport!)) {
      etat.pupitres[p.b]!.aViser = true;
    }
  }
  if (!a.plein) {
    retomber(etat, ctx);
    return;
  }
  etat.lueur = Math.min(LUEUR, etat.lueur + dt);
  if (foule(etat) && etat.lueur >= LUEUR - EPSILON) {
    etat.seuilA = etat.temps;
    ctx.emettre({ type: "trace", cle: "seuil.atteint", valeurs: { justes: a.justes } });
    if (a.justes >= ACCORD_RICHE) ctx.emettre({ type: "acte", acte: ACTES.accordRiche });
    if (!etat.retombee) ctx.emettre({ type: "acte", acte: ACTES.retenue });
  }
}

/**
 * Le chœur chante pendant `duree` secondes : les Voix viennent, et les pupitres qui s'écoutent
 * reviennent à leur place. Entre deux gestes, la production ne change qu'à un retour : le temps est
 * coupé là. C'est ce qui rend l'absence directe.
 */
function chanter(etat: EtatChoeur, duree: number, presence: boolean, ctx: ContexteTick): void {
  let reste = duree;
  while (reste > EPSILON) {
    const pas = etat.pupitres.reduce((m, p) => Math.min(m, p.retour ?? m), reste);
    const a = accord(etat);
    const venues = production(etat, a) * pas;
    etat.attente += venues;
    etat.cumul += venues;
    etat.temps += pas;
    reste -= pas;
    if (presence) tenir(etat, a, pas, ctx);
    for (const p of etat.pupitres) {
      if (p.retour === null) continue;
      p.retour -= pas;
      if (p.retour > EPSILON) continue;
      p.retour = null;
      p.hauteur = foyer(p);
    }
  }
}

// ——— Les gestes

/**
 * Le premier lâcher d'un pupitre, à l'œil (§ 7) : il tombe près d'un rapport avec le bourdon, dont il
 * était loin, et que rien ne montrait encore. Trois rapports différents font l'acte.
 */
function aLoeil(etat: EtatChoeur, avant: number, apres: number, ctx: ContexteTick): void {
  const p = paire(apres, 1);
  if (p.rapport === null || p.ecart > A_L_OEIL.pres) return;
  if (Math.abs(cents(avant / RAPPORTS[p.rapport]!)) <= A_L_OEIL.loin) return;
  if (reperes(etat).includes(p.rapport) || etat.aLoeil.includes(p.rapport)) return;
  etat.aLoeil.push(p.rapport);
  if (etat.aLoeil.length >= A_L_OEIL.rapports) ctx.emettre({ type: "acte", acte: ACTES.aLoeil });
}

/** Régler un pupitre : c'est là qu'il reviendra. Le bourdon ne se règle pas. */
function regler(
  etat: EtatChoeur,
  { pupitre: i, hauteur, geste }: Extract<ActionChoeur, { type: "regler" }>,
  ctx: ContexteTick,
): void {
  const p = etat.pupitres[i];
  if (i === 0 || !p || !Number.isFinite(hauteur)) return;
  const avant = p.hauteur;
  p.hauteur = bornerHauteur(hauteur);
  p.place = p.hauteur;
  sEcouter(p);
  if (geste === "cran") {
    etat.gestes.crans += 1;
    return;
  }
  etat.gestes.lachers += 1;
  if (p.aViser) aLoeil(etat, avant, p.hauteur, ctx);
  p.aViser = false;
}

/** Un pupitre détonne : il glisse, d'un côté ou de l'autre (§ 3). S'il s'écoute, il reviendra. */
function detonner(etat: EtatChoeur, i: number): void {
  const p = etat.pupitres[i]!;
  const { min, max } = GLISSEMENT;
  const ecart = (min + (max - min) * tirer(etat.alea)) / etat.multiplicateurs.tenue;
  const sens = tirer(etat.alea) < 0.5 ? -1 : 1;
  p.hauteur = bornerHauteur(deplacer(p.hauteur, sens * ecart));
  sEcouter(p);
}

/** La hauteur d'un pupitre qui entre : fausse avec au moins un autre, juste avec aucun (§ 3). */
function hauteurDEntree(etat: EtatChoeur): number {
  const { min, max } = ENTREE;
  let h = min;
  // Une hauteur sur trois environ convient : la borne n'est là que pour ne jamais tourner sans fin.
  for (let essai = 0; essai < 1000; essai++) {
    h = min * (max / min) ** tirer(etat.alea);
    const etats = etat.pupitres.map((p) => paire(h, p.hauteur).etat);
    if (etats.includes("fausse") && !etats.includes("juste") && !etats.includes("confondue")) break;
  }
  return h;
}

/** Ce que le premier achat de chaque geste lève (§ 7) : son nom, et son rôle. */
function leveesPar(geste: Exclude<ActionChoeur, { type: "regler" }>): readonly string[] {
  switch (geste.type) {
    case "rang":
      return [OPAQUES.nomRang, geste.pupitre === 0 ? OPAQUES.roleBourdon : OPAQUES.roleRang];
    case "pupitre":
      return [OPAQUES.nomPupitre, OPAQUES.rolePupitre];
    case "ecoute":
      return [OPAQUES.nomEcoute, OPAQUES.roleEcoute];
    case "orgue":
      return [OPAQUES.nomOrgue, OPAQUES.roleOrgue];
  }
}

/** Placer des Voix. Un achat impossible, ou trop cher, est ignoré sans erreur. */
function placer(
  etat: EtatChoeur,
  geste: Exclude<ActionChoeur, { type: "regler" }>,
  ctx: ContexteTick,
): void {
  const prix = prixDe(etat, geste);
  if (prix === null || etat.attente < prix) return;
  etat.attente -= prix;
  etat.gestes.achats += 1;
  // Tout achat fait retomber la lueur, même celui d'une écoute, ou d'un rang du bourdon.
  retomber(etat, ctx);
  for (const element of leveesPar(geste)) ctx.emettre({ type: "levee", element });
  switch (geste.type) {
    case "rang":
      etat.pupitres[geste.pupitre]!.rangs += 1;
      if (geste.pupitre > 0) detonner(etat, geste.pupitre);
      break;
    case "pupitre": {
      const rangs = Math.min(...etat.pupitres.map((p) => p.rangs));
      etat.pupitres.push(creerPupitre(hauteurDEntree(etat), rangs));
      ctx.emettre({
        type: "trace",
        cle: "pupitre.entre",
        valeurs: { pupitres: etat.pupitres.length },
      });
      break;
    }
    case "ecoute": {
      const p = etat.pupitres[geste.pupitre]!;
      p.ecoute = true;
      sEcouter(p);
      break;
    }
    case "orgue":
      etat.orgue = true;
      ctx.emettre({ type: "trace", cle: "orgue.acquis" });
  }
}

/**
 * Les objets d'en haut qui peuvent agir ici : ceux du réseau, puissants, et ceux de l'atelier, utiles.
 * Ceux des caves ne sont plus que des ornements, que montre l'inventaire du noyau.
 */
const D_EN_HAUT = CATALOGUE.filter((a) => a.origine === 3 || a.origine === 4).map((a) => a.id);

/** Les objets du réseau, que le chœur nomme : un son ou un geste (§ 8 ; bible, § 6). */
const NOMMES = CATALOGUE.filter((a) => a.origine === 4).map((a) => a.id);

/**
 * Les objets d'en haut (§ 8) agissent dès l'arrivée : l'ampleur du bourdon × m, un glissement m fois
 * plus court, et la liste de ceux qui sont là, dont les repères se servent. Ce que lèvent les deux
 * raccourcis, c'est la couche d'opacité qui le lit (`OPACITE`). Les objets étranges viendront avec #118.
 */
function lireEffets(etat: EtatChoeur, effets: EffetsActifs): void {
  const objets = D_EN_HAUT.filter((id) => effets.niveau(id) !== null);
  // Une liste neuve à chaque tick redessinerait la nef pour rien.
  if (objets.join() !== etat.objets.join()) etat.objets = objets;
  etat.multiplicateurs.bourdon = effets.multiplicateur("bourdon");
  etat.multiplicateurs.tenue = effets.multiplicateur("tenue");
}

// ——— Ce que le noyau lit

/**
 * L'opacité (§ 7) : le nom et le rôle de chaque geste, et la légende de l'arc et du battement, dans
 * l'indication, dans l'aide et dans le graphe. Les noms des pupitres se lèvent avec celui de leur
 * geste. Les lecteurs d'écran, eux, ont toujours le nom et l'état de chaque barre : c'est tout ce qu'ils
 * ont de sa couleur et de son battement, qui ne se cachent jamais. Le délai L(κ) lève tout.
 */
const NOMS = { objets: [DOIGT_QUI_MONTRE, REGARD_QUI_GROSSIT] };
const ROLES = { objets: [DOIGT_QUI_MONTRE] };
const OPACITE: readonly ElementOpaque[] = [
  { id: OPAQUES.nomRang, cles: ["geste.rang", "noeud.rang"], ...NOMS },
  {
    id: OPAQUES.nomPupitre,
    cles: [
      "geste.pupitre",
      "noeud.pupitre",
      ...Array.from({ length: PUPITRES }, (_, i) => `pupitre.${i}`),
    ],
    ...NOMS,
  },
  { id: OPAQUES.nomEcoute, cles: ["geste.ecoute", "noeud.ecoute"], ...NOMS },
  { id: OPAQUES.nomOrgue, cles: ["geste.orgue", "noeud.orgue"], ...NOMS },
  { id: OPAQUES.roleRang, cles: ["note.rang", "aide.elargir"], ...ROLES },
  { id: OPAQUES.roleBourdon, cles: ["note.bourdon"], ...ROLES },
  { id: OPAQUES.rolePupitre, cles: ["note.pupitre"], ...ROLES },
  { id: OPAQUES.roleEcoute, cles: ["note.ecoute"], ...ROLES },
  { id: OPAQUES.roleOrgue, cles: ["note.orgue"], ...ROLES },
  {
    id: OPAQUES.accord,
    cles: [
      ...["juste", "presque", "faux", "seul", "tiree"].map((e) => `etat.${e}`),
      "aide.juste",
      "aide.presque",
      "noeud.paire",
    ],
    ...ROLES,
  },
];

/**
 * Le graphe de dépendances (§ 7), sans un nombre : la hauteur fait les paires, les paires l'éclat ;
 * l'éclat et les rangs font venir les Voix, qui paient tout ; et ce qu'elles paient dérange la hauteur.
 * L'écoute, le point d'orgue et la voûte n'y sont qu'une fois à portée.
 */
function graphe(etat: EtatChoeur): GrapheDependances {
  const n = etat.pupitres.length;
  const presents: Record<string, boolean> = {
    ecoute: n >= ECOUTE_DES,
    orgue: n === PUPITRES,
    voute: etat.orgue,
  };
  const la = (id: string) => presents[id] ?? true;
  const ids = [
    "hauteur",
    "paire",
    "eclat",
    "rang",
    "voix",
    "porche",
    "pupitre",
    "ecoute",
    "orgue",
    "lueur",
    "voute",
  ];
  const liens = [
    ["hauteur", "paire"],
    ["paire", "eclat"],
    ["eclat", "voix"],
    ["rang", "voix"],
    ["voix", "porche"],
    ["porche", "rang"],
    ["porche", "pupitre"],
    ["porche", "ecoute"],
    ["porche", "orgue"],
    ["rang", "hauteur"],
    ["pupitre", "hauteur"],
    ["ecoute", "hauteur"],
    ["paire", "lueur"],
    ["orgue", "lueur"],
    ["lueur", "voute"],
  ] as const;
  return {
    noeuds: ids.filter(la).map((id) => ({ id, cle: `noeud.${id}` })),
    liens: liens.filter(([de, vers]) => la(de) && la(vers)).map(([de, vers]) => ({ de, vers })),
  };
}

/** Le rappel de reprise (§ 11) : une seule indication. */
function rappel(etat: EtatChoeur): string[] {
  const a = accord(etat);
  const cle = a.fausses > 0 ? "accorder" : a.plein ? "tenir" : "entrer";
  return [textes[`rappel.${cle}`]!];
}

export const logique: LogiqueStrate<EtatChoeur, ActionChoeur> = {
  numero: 5,
  versionEtat: 2,
  migrations: {
    // Version 2 (#87) : les objets d'en haut qui agissent ici. Le premier tick les relit.
    1: (etat) => ({ ...(etat as object), objets: [] }),
  },
  pasMax: 1,
  leviers: { principal: "bourdon", secondaires: ["tenue"] },
  // Les Voix viennent pendant l'absence, mais la lueur attend (§ 10).
  horsLigne: { type: "propre" },

  etatInitial(ctx) {
    const etat = etatInitial(ctx.graine);
    lireEffets(etat, ctx.effets ?? EFFETS_NEUTRES);
    return etat;
  },

  tick(etat, dt, ctx) {
    lireEffets(etat, ctx.effets);
    chanter(etat, dt, true, ctx);
  },

  agir(etat, action, ctx) {
    lireEffets(etat, ctx.effets);
    if (action.type === "regler") regler(etat, action, ctx);
    else placer(etat, action, ctx);
  },

  /** L'absence (§ 10) : le chœur chante tel qu'on l'a laissé. Ni lueur, ni repères : ils attendent. */
  absence(etat, duree, ctx) {
    lireEffets(etat, ctx.effets);
    chanter(etat, Math.min(duree, PLAFOND_ABSENCE) * TAUX_ABSENCE, false, ctx);
    const lignes = [textes["absence.voix"]!];
    if (accord(etat).plein) lignes.unshift(textes["absence.tenu"]!);
    return { lignes };
  },

  seuil: (etat) => ({ atteint: etat.seuilA !== null }),
  valeurConvertible: (etat) => etat.cumul,

  opacite: OPACITE,
  // Pas de formules : le chœur n'écrit aucun nombre (§ 7).
  graphe,
  rappel,
  nommes: () => NOMMES,

  /** Pour la recette (#112) : quand cesse-t-on d'acheter pour accorder ? */
  releve(etat) {
    const a = accord(etat);
    return {
      pupitres: etat.pupitres.length,
      rangs: etat.pupitres.reduce((s, p) => s + p.rangs, 0),
      ecoutes: ecoutes(etat),
      justes: a.justes,
      fausses: a.fausses,
      plein: a.plein,
      rapportsTenus: tenus(etat).length,
      aLoeil: etat.aLoeil.length,
      lueur: Math.floor(etat.lueur),
      cumul: Math.floor(etat.cumul),
      ...etat.gestes,
    };
  },
};
