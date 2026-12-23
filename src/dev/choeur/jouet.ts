// Le jouet du chœur (docs/strates/strate-5.md, § 12) : trois barres, le son, le battement, les arcs et
// l'esquisse, sans économie. Il fait jouer une vingtaine de réglages, et mesure ce que le papier ne
// peut pas dire : si l'œil tombe assez près, combien dure un réglage, et si le geste lasse.
// - Le chœur : on cherche les neuf rapports justes avec le bourdon. Un pupitre entre, faux ; accordé,
//   un rang de plus fait détonner l'autre ; et ainsi de suite. C'est la boucle de la strate, sans prix.
// - Sans le son : quatre pupitres détonnent, à réaccorder à l'œil seul.
// - À l'œil : neuf rapports demandés par leur nom, un seul lâcher chacun. C'est la mesure de l'œil.
// - Libre : la même boucle sans fin, pour essayer un autre toucher.
// Il ne fait pas partie du jeu : ni le registre ni l'application ne le chargent.
import { tirer, creerAlea, type EtatAlea } from "../../noyau/logique/alea";
import {
  accordDe,
  bornerHauteur,
  cents,
  deplacer,
  MARGE,
  paire,
  RAPPORTS,
} from "../../strates/s5-choeur/logique/accords";

export type Partie = "choeur" | "muet" | "oeil" | "libre";
export const PARTIES: readonly Partie[] = ["choeur", "muet", "oeil"];

export interface VoixJouet {
  id: number;
  hauteur: number;
  rangs: number;
}

/** Un réglage demandé au joueur, et ce qu'il en a fait. */
export interface Exercice {
  partie: Partie;
  /** `viser` : le pupitre vient d'entrer ; `affiner` : il a détonné ; `nommer` : un rapport demandé. */
  genre: "viser" | "affiner" | "nommer";
  /** La place du pupitre à régler. */
  pupitre: number;
  /** Le rapport demandé (`nommer`), de 0 à 8. */
  cible: number | null;
  debut: number;
  /** Le premier lâcher : sa hauteur, et son écart signé au rapport le plus proche, ou demandé, en cents. */
  premier: { hauteur: number; ecart: number; rapport: number } | null;
  lachers: number;
  crans: number;
  /** Quand l'accord est devenu plein ; null s'il ne l'est pas. */
  juste: number | null;
  /** L'écart au rapport pur, à la fin, en cents. */
  reste: number | null;
  passe: boolean;
}

export interface EtatJouet {
  temps: number;
  partie: Partie;
  /** Entre deux parties : le jouet attend qu'on continue. */
  pause: boolean;
  fini: boolean;
  voix: VoixJouet[];
  prochainId: number;
  /** Les rapports déjà chantés avec le bourdon. */
  trouves: number[];
  /** Les rapports encore à demander, dans l'ordre. */
  demandes: number[];
  exercices: Exercice[];
  /** Le temps depuis lequel l'accord est plein, ou depuis le lâcher (`nommer`). */
  tenu: number;
  /** Le toucher à l'essai, en partie libre. */
  marge: number;
  alea: EtatAlea;
}

/** L'accord se tient un peu avant que la suite n'arrive : on l'entend se poser. */
export const TENUE = 2;
export const TENUE_FINALE = 5;
export const EXERCICES_MUETS = 4;
/** Un pupitre qui entre ou qu'on demande part loin de son but, en cents. */
const LOIN = 150;

export const NOMS_RAPPORTS = [
  "un cinquième de plus",
  "un quart de plus",
  "un tiers de plus",
  "une fois et demie",
  "deux tiers de plus",
  "le double",
  "deux fois et demie",
  "le triple",
  "le quadruple",
] as const;

/** Les mêmes, dans la consigne : « Posez la barre … la rouge ». */
export const DEMANDES = [
  "un cinquième plus haut que",
  "un quart plus haut que",
  "un tiers plus haut que",
  "à une fois et demie",
  "deux tiers plus haut que",
  "à deux fois",
  "à deux fois et demie",
  "à trois fois",
  "à quatre fois",
] as const;

export function creerJouet(graine: number): EtatJouet {
  const etat: EtatJouet = {
    temps: 0,
    partie: "choeur",
    pause: false,
    fini: false,
    // L'arrivée de la fiche (§ 3) : le deuxième pupitre est 32 cents trop haut.
    voix: [
      { id: 0, hauteur: 1, rangs: 1 },
      { id: 1, hauteur: deplacer(3 / 2, 32), rangs: 0 },
    ],
    prochainId: 2,
    trouves: [],
    demandes: [],
    exercices: [],
    tenu: 0,
    marge: MARGE,
    alea: creerAlea(graine),
  };
  demander(etat, "affiner", 1);
  return etat;
}

export const exerciceEnCours = (etat: Readonly<EtatJouet>): Exercice | null =>
  etat.exercices.at(-1) ?? null;
export const hauteursDe = (etat: Readonly<EtatJouet>) => etat.voix.map((v) => v.hauteur);

function demander(
  etat: EtatJouet,
  genre: Exercice["genre"],
  pupitre: number,
  cible: number | null = null,
): void {
  etat.tenu = 0;
  etat.exercices.push({
    partie: etat.partie,
    genre,
    pupitre,
    cible,
    debut: etat.temps,
    premier: null,
    lachers: 0,
    crans: 0,
    juste: null,
    reste: null,
    passe: false,
  });
}

/**
 * Un rang de plus : le pupitre glisse de 25 à 40 cents, vers le haut ou vers le bas (fiche, § 3).
 * Toujours assez pour sortir de la marge, jamais au point de ne plus battre.
 */
function detonner(etat: EtatJouet, i: number): void {
  const v = etat.voix[i]!;
  const c = (25 + 15 * tirer(etat.alea)) * (tirer(etat.alea) < 0.5 ? -1 : 1);
  v.hauteur = bornerHauteur(deplacer(v.hauteur, c));
  v.rangs = Math.min(6, v.rangs + 1);
}

/** Une hauteur d'entrée : fausse avec au moins un autre, juste avec aucun (fiche, § 3). */
function entree(etat: EtatJouet, autres: readonly number[]): number {
  for (let essai = 0; essai < 10_000; essai++) {
    const h = 1.1 * (4 / 1.1) ** tirer(etat.alea);
    const etats = autres.map((a) => paire(a, h).etat);
    if (etats.includes("fausse") && !etats.includes("juste")) return h;
  }
  return deplacer(2, 30);
}

/** Un nouveau pupitre entre, à la place du plus ancien s'il y en a déjà trois. */
function entrer(etat: EtatJouet): number {
  let place = etat.voix.length;
  if (place >= 3) place = etat.voix[1]!.id < etat.voix[2]!.id ? 1 : 2;
  const autres = etat.voix.filter((_, i) => i !== place).map((v) => v.hauteur);
  etat.voix[place] = { id: etat.prochainId++, hauteur: entree(etat, autres), rangs: 0 };
  return place;
}

function commencer(etat: EtatJouet, partie: Partie): void {
  etat.partie = partie;
  if (partie === "muet") reaccorder(etat);
  if (partie === "oeil") {
    etat.demandes = melanger(etat, [...RAPPORTS.keys()]);
    etat.voix = [etat.voix[0]!, { id: etat.prochainId++, hauteur: 2.2, rangs: 2 }];
    nommer(etat);
  }
  if (partie === "libre") {
    etat.voix = [
      etat.voix[0]!,
      { id: etat.prochainId++, hauteur: 2, rangs: 1 },
      { id: etat.prochainId++, hauteur: 3, rangs: 1 },
    ];
    etat.trouves = [];
    reaccorder(etat);
  }
}

/** Le pupitre qui n'a pas été réglé en dernier détonne. */
function reaccorder(etat: EtatJouet): void {
  const dernier = exerciceEnCours(etat)?.pupitre ?? 1;
  const i = etat.voix.length < 3 ? 1 : dernier === 1 ? 2 : 1;
  detonner(etat, i);
  demander(etat, "affiner", i);
}

function melanger(etat: EtatJouet, liste: number[]): number[] {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(tirer(etat.alea) * (i + 1));
    [liste[i], liste[j]] = [liste[j]!, liste[i]!];
  }
  return liste;
}

/** Demande le rapport suivant, la barre posée loin de lui. */
function nommer(etat: EtatJouet): void {
  const cible = etat.demandes.shift()!;
  const but = cents(RAPPORTS[cible]!);
  let depart = 100 + 2300 * tirer(etat.alea);
  while (Math.abs(depart - but) < LOIN) depart = 100 + 2300 * tirer(etat.alea);
  etat.voix[1]!.hauteur = deplacer(1, depart);
  demander(etat, "nommer", 1, cible);
}

/** Le joueur règle un pupitre : un lâcher, un cran, ou une barre qui répond pendant qu'on la tire. */
export function reglerJouet(
  etat: EtatJouet,
  i: number,
  hauteur: number,
  geste: "lacher" | "cran" | "tirer",
): void {
  const v = etat.voix[i];
  const e = exerciceEnCours(etat);
  if (!v || i === 0 || !e || etat.pause || etat.fini) return;
  if (e.genre === "nommer" && e.premier) return;
  v.hauteur = bornerHauteur(hauteur);
  if (geste === "tirer" || i !== e.pupitre) return;
  if (geste === "cran") {
    e.crans++;
    return;
  }
  e.lachers++;
  if (e.premier) return;
  const position = cents(v.hauteur);
  const rapport = e.cible ?? plusProche(position);
  e.premier = { hauteur: v.hauteur, ecart: position - cents(RAPPORTS[rapport]!), rapport };
  if (e.genre === "nommer") etat.tenu = 0;
}

function plusProche(position: number): number {
  let meilleur = 0;
  RAPPORTS.forEach((r, i) => {
    if (Math.abs(position - cents(r)) < Math.abs(position - cents(RAPPORTS[meilleur]!))) {
      meilleur = i;
    }
  });
  return meilleur;
}

/** Le rapport juste que tient le pupitre `i` avec le bourdon, ou null. */
export function rapportTenu(etat: Readonly<EtatJouet>, i: number): number | null {
  const v = etat.voix[i];
  if (!v) return null;
  const p = paire(etat.voix[0]!.hauteur, v.hauteur, etat.marge);
  return p.etat === "juste" ? p.rapport : null;
}

/** Le pupitre tient un rapport déjà chanté : il faut en chercher un autre. */
export function dejaChante(etat: Readonly<EtatJouet>): boolean {
  const e = exerciceEnCours(etat);
  if (!e || e.partie !== "choeur" || e.genre !== "viser") return false;
  const r = rapportTenu(etat, e.pupitre);
  return r !== null && etat.trouves.includes(r);
}

/** Deux voix ont la même hauteur : elles n'en font plus qu'une. */
export const confondues = (etat: Readonly<EtatJouet>): boolean =>
  accordDe(hauteursDe(etat), etat.marge).paires.some((p) => p.etat === "confondue");

/** L'exercice est réussi : l'accord est plein, sur un rapport nouveau si le pupitre vient d'entrer. */
function reussi(etat: Readonly<EtatJouet>, e: Readonly<Exercice>): boolean {
  if (!accordDe(hauteursDe(etat), etat.marge).plein) return false;
  if (e.partie === "choeur" && e.genre === "viser") {
    const r = rapportTenu(etat, e.pupitre);
    return r !== null && !etat.trouves.includes(r);
  }
  return true;
}

/** Le temps passe. `occupe` : le joueur tient une barre, ou un bouton ; la suite attend. */
export function avancer(etat: EtatJouet, dt: number, occupe = false): void {
  const e = exerciceEnCours(etat);
  if (!e || etat.pause || etat.fini) return;
  etat.temps += dt;
  if (e.genre === "nommer") {
    if (!e.premier) return;
    etat.tenu += dt;
    if (etat.tenu >= TENUE) suivant(etat);
    return;
  }
  if (occupe || !reussi(etat, e)) {
    if (!occupe) e.juste = null;
    etat.tenu = 0;
    return;
  }
  e.juste ??= etat.temps;
  etat.tenu += dt;
  const dernier = etat.partie === "choeur" && etat.trouves.length === RAPPORTS.length - 1;
  if (etat.tenu >= (dernier && e.genre === "viser" ? TENUE_FINALE : TENUE)) suivant(etat);
}

/** La part de la tenue déjà faite, de 0 à 1 : la lueur du jouet. */
export function lueurDe(etat: Readonly<EtatJouet>): number {
  const e = exerciceEnCours(etat);
  return e && e.genre !== "nommer" && !etat.fini ? Math.min(1, etat.tenu / TENUE) : 0;
}

/** Le joueur renonce : le pupitre va de lui-même à un rapport qui reste. */
export function passer(etat: EtatJouet): void {
  const e = exerciceEnCours(etat);
  if (!e || etat.pause || etat.fini || e.genre === "nommer" || reussi(etat, e)) return;
  e.passe = true;
  const v = etat.voix[e.pupitre]!;
  const autres = etat.voix.filter((_, i) => i !== e.pupitre).map((a) => a.hauteur);
  const convient = (r: number) => accordDe([...autres, r], etat.marge).plein;
  const nouveau = etat.partie === "choeur" && e.genre === "viser";
  const libres = RAPPORTS.filter(
    (r, i) => convient(r) && !(nouveau && etat.trouves.includes(i)),
  ).sort((a, b) => Math.abs(cents(a / v.hauteur)) - Math.abs(cents(b / v.hauteur)));
  // L'autre pupitre est faux, ou rien ne convient : les deux se remettent d'accord.
  if (libres.length === 0) {
    const autre = etat.voix.length < 3 ? null : etat.voix[e.pupitre === 1 ? 2 : 1]!;
    if (autre) autre.hauteur = RAPPORTS[plusProche(cents(autre.hauteur))]!;
    const reste = RAPPORTS.filter(
      (r, i) =>
        accordDe([1, ...(autre ? [autre.hauteur] : []), r], etat.marge).plein &&
        !(nouveau && etat.trouves.includes(i)),
    );
    v.hauteur = reste[0] ?? 2;
  } else {
    v.hauteur = libres[0]!;
  }
  etat.tenu = 0;
}

function suivant(etat: EtatJouet): void {
  const e = exerciceEnCours(etat)!;
  if (e.genre !== "nommer") {
    const p = paire(etat.voix[0]!.hauteur, etat.voix[e.pupitre]!.hauteur, etat.marge);
    e.reste = p.rapport === null ? null : p.ecart;
  }
  for (let i = 1; i < etat.voix.length; i++) {
    const r = rapportTenu(etat, i);
    if (e.genre !== "nommer" && r !== null && !etat.trouves.includes(r)) etat.trouves.push(r);
  }
  const faits = etat.exercices.filter((x) => x.partie === etat.partie).length;
  if (etat.partie === "choeur") {
    if (etat.trouves.length === RAPPORTS.length) return arreterPartie(etat);
    if (e.genre === "viser") return reaccorder(etat);
    return demander(etat, "viser", entrer(etat));
  }
  if (etat.partie === "muet") {
    return faits >= EXERCICES_MUETS ? arreterPartie(etat) : reaccorder(etat);
  }
  if (etat.partie === "oeil") {
    return etat.demandes.length === 0 ? arreterPartie(etat) : nommer(etat);
  }
  if (faits % 3 === 0) return demander(etat, "viser", entrer(etat));
  return reaccorder(etat);
}

function arreterPartie(etat: EtatJouet): void {
  if (etat.partie === PARTIES.at(-1)) etat.fini = true;
  else etat.pause = true;
}

/** Passe à la partie suivante. */
export function continuer(etat: EtatJouet): void {
  if (!etat.pause) return;
  etat.pause = false;
  commencer(etat, PARTIES[PARTIES.indexOf(etat.partie) + 1]!);
}

/** La partie libre, après le bilan. */
export function jouerLibre(etat: EtatJouet): void {
  etat.fini = false;
  etat.pause = false;
  commencer(etat, "libre");
}

// ——— Le bilan

export interface MesuresReglages {
  nombre: number;
  /** La durée du milieu, en secondes. */
  duree: number | null;
  /** L'écart du milieu au rapport pur, en cents. */
  reste: number | null;
  passes: number;
}

export interface MesureOeil {
  nombre: number;
  cents: number | null;
  part: number | null;
}

export interface Bilan {
  /** Les premiers lâchers des pupitres qui entrent : la distance au rapport le plus proche. */
  premiers: {
    nombre: number;
    milieu: number | null;
    justes: number;
    battent: number;
    devines: number;
  };
  viser: MesuresReglages;
  affiner: MesuresReglages;
  muet: MesuresReglages;
  /** Le premier tiers des réglages au son, puis le dernier : le geste s'apprend, ou il lasse. */
  debut: number | null;
  fin: number | null;
  /** L'erreur de l'œil : la racine de la moyenne des carrés, en cents et en part de la hauteur. */
  oeil: MesureOeil;
  /** La même, pour les rapports qui tombent sur un joint du mur, et pour ceux qui tombent entre deux. */
  joints: MesureOeil;
  entre: MesureOeil;
  duree: number;
}

function milieu(valeurs: readonly number[]): number | null {
  if (valeurs.length === 0) return null;
  const v = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2;
}

const dureeDe = (e: Exercice) => e.juste! - e.debut;

function reglages(exercices: readonly Exercice[]): MesuresReglages {
  const finis = exercices.filter((e) => e.reste !== null && !e.passe && e.juste !== null);
  return {
    nombre: finis.length,
    duree: milieu(finis.map(dureeDe)),
    reste: milieu(finis.map((e) => e.reste!)),
    passes: exercices.filter((e) => e.passe).length,
  };
}

function mesurerOeil(nommes: readonly Exercice[]): MesureOeil {
  if (nommes.length === 0) return { nombre: 0, cents: null, part: null };
  const erreur = Math.sqrt(nommes.reduce((s, e) => s + e.premier!.ecart ** 2, 0) / nommes.length);
  return { nombre: nommes.length, cents: erreur, part: 2 ** (erreur / 1200) - 1 };
}

/** Ce qu'on a mesuré, hors partie libre. */
export function faireBilan(etat: Readonly<EtatJouet>): Bilan {
  const de = (partie: Partie, genre: Exercice["genre"]) =>
    etat.exercices.filter((e) => e.partie === partie && e.genre === genre);
  const visees = de("choeur", "viser");
  const premiers = visees.filter((e) => e.premier).map((e) => Math.abs(e.premier!.ecart));
  const auSon = de("choeur", "affiner").filter((e) => e.juste !== null && !e.passe);
  const tiers = Math.max(1, Math.floor(auSon.length / 3));
  const nommes = de("oeil", "nommer").filter((e) => e.premier);
  const surJoint = (e: Exercice) => Number.isInteger(RAPPORTS[e.cible!]);
  return {
    premiers: {
      nombre: premiers.length,
      milieu: milieu(premiers),
      justes: premiers.filter((e) => e <= MARGE).length,
      battent: premiers.filter((e) => e <= 3 * MARGE).length,
      devines: premiers.filter((e) => e <= 100).length,
    },
    viser: reglages(visees),
    affiner: reglages(de("choeur", "affiner")),
    muet: reglages(de("muet", "affiner")),
    debut: milieu(auSon.slice(0, tiers).map(dureeDe)),
    fin: milieu(auSon.slice(-tiers).map(dureeDe)),
    oeil: mesurerOeil(nommes),
    joints: mesurerOeil(nommes.filter(surJoint)),
    entre: mesurerOeil(nommes.filter((e) => !surJoint(e))),
    duree: etat.exercices.at(-1)?.partie === "libre" ? 0 : etat.temps,
  };
}

export interface Reponses {
  geste: string;
  encore: string;
  son: string;
  remarque: string;
}

const nombre = (x: number | null, chiffres = 0) =>
  x === null ? "—" : x.toLocaleString("fr-FR", { maximumFractionDigits: chiffres });

/** Le bilan en texte, à copier. */
export function ecrireBilan(
  bilan: Bilan,
  reponses: Reponses,
  etat: Readonly<EtatJouet>,
  essai = "",
): string {
  const r = (nom: string, m: MesuresReglages) =>
    `${nom} : ${m.nombre} réglages, ${nombre(m.duree, 1)} s au milieu, à ${nombre(m.reste, 1)} cents du pur, ${m.passes} passés`;
  const signe = (x: number) => `${x > 0 ? "+" : ""}${nombre(x)}`;
  const o = (m: MesureOeil) =>
    `${nombre(m.cents)} cents, soit ${nombre(m.part === null ? null : 100 * m.part, 1)} %`;
  const p = bilan.premiers;
  const nommes = etat.exercices.filter((e) => e.genre === "nommer" && e.premier);
  return [
    `Jouet du chœur, troisième version, ${nombre(bilan.duree / 60, 1)} min`,
    `Premiers lâchers : ${p.nombre}, ${nombre(p.milieu)} cents au milieu ; justes ${p.justes}, à moins de 45 cents ${p.battent}, à moins de 100 cents ${p.devines}`,
    `Lâchés à ${etat.exercices
      .filter((e) => e.genre === "viser" && e.partie === "choeur" && e.premier)
      .map((e) => `${nombre(e.premier!.hauteur, 2)} (${signe(e.premier!.ecart)})`)
      .join(", ")}`,
    r("Viser puis affiner", bilan.viser),
    r("Affiner au son", bilan.affiner),
    r("Affiner sans le son", bilan.muet),
    `Affiner au son, au début ${nombre(bilan.debut, 1)} s, à la fin ${nombre(bilan.fin, 1)} s`,
    `Œil : ${o(bilan.oeil)} ; sur un joint ${o(bilan.joints)}, entre deux ${o(bilan.entre)} (${nommes
      .map((e) => `${NOMS_RAPPORTS[e.cible!]} ${signe(e.premier!.ecart)}`)
      .join(", ")})`,
    `Le geste : ${reponses.geste || "—"}. En refaire trente : ${reponses.encore || "—"}. Le son : ${reponses.son || "—"}.`,
    ...(essai ? [`Toucher préféré : ${essai}`] : []),
    ...(reponses.remarque.trim() ? [`Remarque : ${reponses.remarque.trim()}`] : []),
  ].join("\n");
}
