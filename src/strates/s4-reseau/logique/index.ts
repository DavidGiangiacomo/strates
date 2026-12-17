// Le réseau : on relie (docs/strates/strate-4.md). Rien ne produit seul : l'eau des sources ne rapporte
// que si elle atteint la ville, et elle n'y arrive que par où le réseau la laisse passer (§ 3). On
// relie les sources une à une ; chacune monte, double toutes les deux minutes et demie, et son eau
// bute de conduite en conduite. Un bassin qui reçoit plus que ses conduites n'emportent monte, puis
// déborde : c'est le signal, et le carnet nomme le goulot. Le seuil : les six sources à plein, et cinq
// minutes sans une source ni un bassin qui monte, en présence du joueur (§ 4). L'absence se calcule
// ici : l'eau coule à 80 %, douze heures au plus, mais les cinq minutes attendent (§ 10).
import { artefact } from "../../../noyau/logique/artefacts";
import { CATALOGUE } from "../../../noyau/logique/catalogue";
import { EFFETS_NEUTRES } from "../../../noyau/logique/effets";
import type {
  ContexteTick,
  EffetsActifs,
  ElementOpaque,
  Formule,
  GrapheDependances,
  LogiqueStrate,
} from "../../../noyau/logique/types";
import { textes } from "../textes.fr";
import { etatInitial, type Conduite, type EtatReseau, type LigneCarnet } from "./etat";
import { formaterMuids, formaterPouces, remplir } from "./notation";
import {
  ACTES,
  CAHIER_A_LIGNES,
  capacite,
  CONTENANCE,
  DOUBLEMENT,
  DOUBLEMENTS,
  EPSILON,
  GRANDE_CONDUITE,
  IDS_SOURCES,
  MONTEE,
  OPAQUES,
  ORDRE,
  OUVERTURES,
  partager,
  PLAFOND_ABSENCE,
  prix,
  REGARD_QUI_GROSSIT,
  ROUTE_AVANT,
  sourceDe,
  SOURCE_DU_BASSIN,
  SOURCES,
  TAUX_ABSENCE,
  TENUE,
  trace,
  type IdBassin,
  type IdNoeud,
  type IdSource,
  type Ouverture,
} from "./regles";

export type { Conduite, EtatReseau, LigneCarnet } from "./etat";
export type { IdBassin, IdNoeud, IdSource, Ouverture, Trace } from "./regles";

/**
 * Les trois gestes : relier un tracé, élargir une conduite d'un calibre, régler une vanne. Ouvrir un
 * regard n'en est pas un : la vue le dit, la première fois, pour lever les unités (§ 7).
 */
export type ActionReseau =
  | { type: "relier"; trace: number }
  | { type: "elargir"; trace: number }
  | { type: "vanne"; trace: number; ouverture: Ouverture }
  | { type: "regarder" };

/** Les lignes du carnet que la vue garde. */
export const CARNET_MAX = 12;

/** Le rang d'un nœud dans le carnet : la vue le nomme par `noeud.<id>`. */
export const NOEUDS: readonly IdNoeud[] = [...ORDRE];

// ——— Ce que la vue et les joueurs lisent

/** Une source au moins est reliée, après la première : les multiplicateurs agissent (§ 8). */
const multiplicateursEveilles = (etat: Readonly<EtatReseau>) =>
  IDS_SOURCES.some((k) => k > 1 && etat.reliees[k] !== undefined);

/** Ce qu'un levier multiplie à cet instant : 1 tant que ses objets dorment. */
const enVigueur = (etat: Readonly<EtatReseau>, levier: "debit" | "pose") =>
  multiplicateursEveilles(etat) ? etat.multiplicateurs[levier] : 1;

/** Le débit d'une source à cet instant, en pouces : 0 si elle n'est pas reliée. */
export function debitSource(etat: Readonly<EtatReseau>, k: IdSource): number {
  const t0 = etat.reliees[k];
  if (t0 === undefined) return 0;
  const x = (etat.temps - t0) / DOUBLEMENT - DOUBLEMENTS;
  return SOURCES[k] * enVigueur(etat, "debit") * 2 ** Math.min(0, x);
}

/**
 * Le débit plein d'une source après la première, objets d'en haut compris : la relier les éveille,
 * le débit écrit d'avance est donc celui qu'elle atteindra.
 */
export function debitPlein(etat: Readonly<EtatReseau>, k: IdSource): number {
  return SOURCES[k] * etat.multiplicateurs.debit;
}

/**
 * Les sources dont le plan écrit le débit plein avant qu'on les relie (§ 8) : toutes, avec la vanne
 * qui compte, même celles qui n'ont pas encore paru ; la prochaine, avec la roue peinte. Sans objet,
 * aucune : le débit plein d'une source ne s'écrit qu'au carnet, quand elle l'atteint. Jamais un
 * goulot : rien ne dit ce que le réseau portera.
 */
export function pleinsEcrits(etat: Readonly<EtatReseau>): IdSource[] {
  const libres = IDS_SOURCES.filter((k) => etat.reliees[k] === undefined);
  if (etat.objets.includes(VANNE_QUI_COMPTE)) return libres;
  if (etat.objets.includes(ROUE_PEINTE)) return libres.slice(0, 1);
  return [];
}

/** La source est-elle à plein : reliée depuis vingt-cinq minutes ? */
export function aPlein(etat: Readonly<EtatReseau>, k: IdSource): boolean {
  const t0 = etat.reliees[k];
  return t0 !== undefined && etat.temps - t0 >= MONTEE - EPSILON;
}

export function conduite(etat: Readonly<EtatReseau>, numero: number): Conduite | undefined {
  return etat.conduites.find((c) => c.trace === numero);
}

/** Les conduites posées qui partent d'un nœud. */
export function sortiesDe(etat: Readonly<EtatReseau>, noeud: IdNoeud): Conduite[] {
  return etat.conduites.filter((c) => trace(c.trace)!.de === noeud);
}

/** Ce qu'une conduite peut porter, vanne comprise, en pouces. */
export function porte(c: Readonly<Conduite>): number {
  return capacite(c.calibre) * c.vanne;
}

/** Ce que les conduites d'un nœud peuvent emporter, en pouces. */
export function emporte(etat: Readonly<EtatReseau>, noeud: IdNoeud): number {
  return sortiesDe(etat, noeud).reduce((s, c) => s + porte(c), 0);
}

/** Ce qu'un nœud tient au-dessus de son niveau de service, en muids : deux minutes de ses conduites. */
export function contenance(etat: Readonly<EtatReseau>, noeud: IdNoeud): number {
  return CONTENANCE * emporte(etat, noeud);
}

/**
 * Le nœud a-t-il paru sur le plan ? La source k paraît quand la précédente est reliée ; un bassin,
 * avec la première source qui s'y jette ; la ville est toujours là.
 */
export function paru(etat: Readonly<EtatReseau>, noeud: IdNoeud): boolean {
  if (noeud === "ville") return true;
  const k = sourceDe(noeud) ?? SOURCE_DU_BASSIN[noeud as IdBassin];
  return k === 1 || etat.reliees[(k - 1) as IdSource] !== undefined;
}

/** Peut-on relier ce tracé ? Il n'est pas posé, et ses deux bouts ont paru. Le prix vient à part. */
export function reliable(etat: Readonly<EtatReseau>, numero: number): boolean {
  const t = trace(numero);
  return !!t && !conduite(etat, numero) && paru(etat, t.de) && paru(etat, t.vers);
}

/** Le prix de la prochaine opération sur ce tracé : le poser, ou l'élargir ; null s'il n'y en a plus. */
export function prixDe(etat: Readonly<EtatReseau>, numero: number): number | null {
  const t = trace(numero);
  if (!t) return null;
  const c = conduite(etat, numero);
  if (!c) return prix(t, t.pose, enVigueur(etat, "pose"));
  return c.calibre < t.max ? prix(t, c.calibre + 1, enVigueur(etat, "pose")) : null;
}

/** Un bassin est en service quand une conduite posée le touche. */
export function enService(etat: Readonly<EtatReseau>, noeud: IdNoeud): boolean {
  if (noeud === "ville") return true;
  const k = sourceDe(noeud);
  if (k !== null) return etat.reliees[k] !== undefined;
  return etat.conduites.some((c) => {
    const t = trace(c.trace)!;
    return t.de === noeud || t.vers === noeud;
  });
}

/** Les sources et bassins qui montent : chacun est en amont d'un goulot. */
export function goulots(etat: Readonly<EtatReseau>): IdNoeud[] {
  return NOEUDS.filter((n) => etat.montees[n] !== undefined);
}

// ——— Le carnet

/** Écrit une ligne au carnet, qui ne garde que les dernières. */
function ecrire(
  etat: EtatReseau,
  cle: string,
  valeurs: Record<string, number> = {},
  objet?: string,
): void {
  etat.carnet.push(objet === undefined ? { cle, valeurs } : { cle, valeurs, objet });
  etat.ecrites += 1;
  if (etat.carnet.length > CARNET_MAX) etat.carnet.splice(0, etat.carnet.length - CARNET_MAX);
}

const rang = (n: IdNoeud) => NOEUDS.indexOf(n);

/**
 * Les objets d'en haut qui peuvent agir ici : ceux de l'atelier, puissants, et ceux des caves, utiles.
 * Ceux de la surface ne sont plus que des ornements, que montre l'inventaire du noyau.
 */
const D_EN_HAUT = CATALOGUE.filter((a) => a.origine === 2 || a.origine === 3);

/** Les objets de l'atelier, que le réseau nomme : des pièces du réseau (§ 8 ; bible, § 6). */
const NOMMES = CATALOGUE.filter((a) => a.origine === 3).map((a) => a.id);

/** Les deux affichages (§ 8) : le débit plein de chaque source, ou de la prochaine. */
const VANNE_QUI_COMPTE = "s3-compte-tours";
const ROUE_PEINTE = "s2-calendrier";

/**
 * Les objets d'en haut (§ 8) : ceux qui agissent ici, et leurs multiplicateurs, le débit de toutes
 * les sources × m et le prix des conduites ÷ m. Les multiplicateurs n'agissent qu'à la première
 * source reliée (`enVigueur`) : l'arrivée est la même avec ou sans objets.
 */
function lireEffets(etat: EtatReseau, effets: EffetsActifs): void {
  const objets = D_EN_HAUT.filter((a) => effets.niveau(a.id) !== null).map((a) => a.id);
  // Une liste neuve à chaque tick redessinerait la vue pour rien.
  if (objets.join() !== etat.objets.join()) etat.objets = objets;
  etat.multiplicateurs.debit = effets.multiplicateur("debit");
  etat.multiplicateurs.pose = effets.multiplicateur("pose");
}

/**
 * Un objet s'éveille la première fois qu'il agit, et le carnet le note sous son nom d'en bas (§ 8) :
 * un affichage ou un raccourci dès l'arrivée, un multiplicateur à la première source reliée. Les
 * objets étranges s'éveilleront au seuil (#118).
 */
function eveiller(etat: EtatReseau, ctx: ContexteTick): void {
  for (const id of etat.objets) {
    if (etat.eveilles.includes(id)) continue;
    const famille = artefact(id)?.famille;
    const agit =
      famille === "affichage" ||
      famille === "raccourci" ||
      (famille === "multiplicateur" && multiplicateursEveilles(etat));
    if (!agit) continue;
    etat.eveilles.push(id);
    ecrire(etat, "carnet.eveil", {}, id);
    ctx.emettre({ type: "trace", cle: "objet.eveil", objet: id });
  }
}

/**
 * Le signal (§ 3) : le déversoir coule. Le carnet le note, puis nomme les conduites pleines sous le
 * nœud, « au plus large » si elles ne s'élargissent plus. Un nœud sans conduite déborde sans goulot
 * à nommer : il lui manque une sortie.
 */
function signaler(etat: EtatReseau, n: IdNoeud, ctx: ContexteTick): void {
  etat.signales.push(n);
  ecrire(etat, "carnet.deborde", { noeud: rang(n) });
  for (const c of sortiesDe(etat, n)) {
    const auPlusLarge = c.calibre >= trace(c.trace)!.max;
    ecrire(etat, auPlusLarge ? "carnet.goulotAuPlusLarge" : "carnet.goulot", {
      conduite: c.trace,
    });
  }
  ctx.emettre({ type: "trace", cle: "goulot.signale", valeurs: { noeud: rang(n) } });
}

/**
 * La montée d'un nœud, d'un instant au suivant : elle commence, déborde, ou cesse. Seul un geste du
 * joueur fait cesser une montée : sans lui, les sources ne font que croître, et ce qui monte monte
 * encore. Le nœud redescend : un goulot est réparé, et les noms du plan se lèvent (§ 7). Avant le
 * signal, c'est l'acte du goulot trouvé à temps ; après, le goulot que le carnet a nommé se lève.
 */
function suivreMontee(
  etat: EtatReseau,
  n: IdNoeud,
  monte: boolean,
  deborde: boolean,
  ctx: ContexteTick,
): void {
  if (monte) {
    if (etat.montees[n] === undefined) {
      etat.montees[n] = etat.temps;
      etat.redescendent = etat.redescendent.filter((x) => x !== n);
      ecrire(etat, "carnet.monte", { noeud: rang(n) });
    }
    if (deborde && !etat.signales.includes(n)) signaler(etat, n, ctx);
    return;
  }
  if (etat.montees[n] === undefined) return;
  ctx.emettre({ type: "levee", element: OPAQUES.noms });
  if (etat.signales.includes(n)) {
    ctx.emettre({ type: "levee", element: OPAQUES.goulot });
  } else {
    etat.avantSignal += 1;
    ctx.emettre({ type: "acte", acte: ACTES.goulotAvantLeSignal });
  }
  delete etat.montees[n];
  etat.signales = etat.signales.filter((x) => x !== n);
  etat.redescendent.push(n);
}

/** Ce qu'une absence a vu, pour le résumé du retour. */
interface Vu {
  debordes: Set<IdNoeud>;
}

/**
 * L'eau, pendant `dt` secondes, d'amont en aval (§ 3). Chaque nœud reçoit ce qui lui vient, y ajoute
 * ce qui l'attend, et le partage à parts égales entre ses conduites, sans dépasser ce qu'elles
 * portent. Ce qui reste attend au-dessus du niveau de service, jusqu'à deux minutes de ses conduites ;
 * au-delà, le déversoir coule. La ville reçoit, et la caisse avec elle. En présence du joueur, les
 * minutes sans goulot se comptent ; pendant l'absence, elles attendent, sauf si un goulot paraît.
 */
function couler(
  etat: EtatReseau,
  dt: number,
  ctx: ContexteTick,
  presence: boolean,
  vu: Vu | null,
): void {
  etat.temps += dt;
  const avaitUnGoulot = goulots(etat).length > 0;
  const minutes = dt / 60;
  const recus: Partial<Record<IdNoeud, number>> = {};
  for (const k of IDS_SOURCES) recus[`source${k}`] = debitSource(etat, k);
  const debits: Record<number, number> = {};
  let goulot = false;
  for (const n of ORDRE) {
    const recoit = recus[n] ?? 0;
    if (n === "ville") {
      etat.recu += recoit * minutes;
      etat.caisse += recoit * minutes;
      etat.recoit = recoit;
      continue;
    }
    const sorties = sortiesDe(etat, n);
    const capacites = sorties.map(porte);
    const total = capacites.reduce((s, c) => s + c, 0);
    const dispo = (etat.attente[n] ?? 0) + recoit * minutes;
    const part = Math.min(total * minutes, dispo);
    const parts = partager(capacites, part / minutes);
    sorties.forEach((c, i) => {
      debits[c.trace] = parts[i]!;
      const vers = trace(c.trace)!.vers;
      recus[vers] = (recus[vers] ?? 0) + parts[i]!;
    });
    let reste = dispo - part;
    const contient = CONTENANCE * total;
    let deborde = false;
    if (reste > contient * (1 + EPSILON) + EPSILON) {
      etat.perdu += reste - contient;
      reste = contient;
      deborde = true;
    }
    if (reste > EPSILON * Math.max(1, contient)) etat.attente[n] = reste;
    else delete etat.attente[n];
    const monte = recoit > total * (1 + EPSILON) + EPSILON;
    suivreMontee(etat, n, monte, deborde, ctx);
    if (monte) goulot = true;
    if (deborde && vu) vu.debordes.add(n);
    // Redescendu à son niveau de service : stable.
    if (!monte && etat.attente[n] === undefined && etat.redescendent.includes(n)) {
      etat.redescendent = etat.redescendent.filter((x) => x !== n);
      ecrire(etat, "carnet.stable", { noeud: rang(n) });
    }
  }
  etat.debits = debits;

  // Les sources à plein, une fois.
  for (const k of IDS_SOURCES) {
    if (!etat.aPlein.includes(k) && aPlein(etat, k)) {
      etat.aPlein.push(k);
      ecrire(etat, "carnet.aPlein", { source: k, debit: debitSource(etat, k) });
      ctx.emettre({ type: "trace", cle: "source.aPlein", valeurs: { source: k } });
    }
  }

  // La citerne en service : son eau passe. Pleine, elle bourdonne.
  if (etat.citerne && !etat.chante) {
    const passe = sortiesDe(etat, "citerne").some((c) => (etat.debits[c.trace] ?? 0) > 0);
    if (passe) {
      etat.chante = true;
      ecrire(etat, "carnet.citerne");
      ctx.emettre({ type: "trace", cle: "citerne.pleine" });
    }
  }

  // Plus rien ne monte : « Aucun goulot. »
  if (goulot) {
    etat.sansGoulotDepuis = null;
    etat.tenue = 0;
  } else if (avaitUnGoulot) {
    etat.sansGoulotDepuis = etat.temps;
    ecrire(etat, "carnet.aucun");
  }

  // Les cinq minutes du seuil : en présence du joueur, les six sources à plein, sans un goulot.
  if (!goulot && presence && IDS_SOURCES.every((k) => aPlein(etat, k))) {
    const avant = etat.tenue;
    etat.tenue = Math.min(TENUE, etat.tenue + dt);
    for (let m = Math.floor(avant / 60) + 1; m <= Math.floor(etat.tenue / 60 + EPSILON); m++) {
      ecrire(etat, m === 1 ? "carnet.depuisUne" : "carnet.depuis", { minutes: m });
    }
    if (etat.seuilA === null && etat.tenue >= TENUE - EPSILON) {
      etat.seuilA = etat.temps;
      ctx.emettre({ type: "trace", cle: "seuil.atteint" });
      if (auPlusJuste(etat)) ctx.emettre({ type: "acte", acte: ACTES.auPlusJuste });
    }
  } else if (!goulot && !IDS_SOURCES.every((k) => aPlein(etat, k))) {
    etat.tenue = 0;
  }
}

/**
 * Relier (§ 3, « Les gestes ») : poser la conduite d'un tracé dont les deux bouts ont paru, à son
 * calibre de pose. Pour une source, c'est la relier : sa montée commence. Le quatrième bassin se
 * révèle à la première conduite qu'on y pose : c'est une salle voûtée, la citerne.
 */
function relier(etat: EtatReseau, numero: number, ctx: ContexteTick): void {
  if (!reliable(etat, numero)) return;
  const t = trace(numero)!;
  const p = prix(t, t.pose, enVigueur(etat, "pose"));
  if (etat.caisse + EPSILON < p) return;
  etat.caisse = Math.max(0, etat.caisse - p);
  etat.conduites.push({ trace: numero, calibre: t.pose, vanne: 1 });
  etat.conduites.sort((a, b) => a.trace - b.trace);
  const k = sourceDe(t.de);
  if (k !== null) {
    etat.reliees[k] = etat.temps;
    ecrire(etat, "carnet.reliee", { source: k });
    ctx.emettre({ type: "trace", cle: "source.reliee", valeurs: { source: k } });
    // La route de son bassin jusqu'à la ville, déjà posée : l'acte de qui a compris le calibre (§ 7).
    const route = ROUTE_AVANT[k];
    if (route !== undefined && conduite(etat, route)) {
      ctx.emettre({ type: "acte", acte: ACTES.routeAvantLaSource });
    }
  } else {
    ecrire(etat, numero === GRANDE_CONDUITE ? "carnet.grandeConduite" : "carnet.posee", {
      conduite: numero,
    });
    ctx.emettre({ type: "trace", cle: "conduite.posee", valeurs: { conduite: numero } });
  }
  if (!etat.citerne && (t.de === "citerne" || t.vers === "citerne")) {
    etat.citerne = true;
    ecrire(etat, "carnet.voutee");
    ctx.emettre({ type: "trace", cle: "citerne.trouvee" });
  }
}

/** Élargir une conduite d'un calibre, jusqu'au plus fort de son tracé. */
function elargir(etat: EtatReseau, numero: number): void {
  const c = conduite(etat, numero);
  const t = trace(numero);
  if (!c || !t || c.calibre >= t.max) return;
  const p = prix(t, c.calibre + 1, enVigueur(etat, "pose"));
  if (etat.caisse + EPSILON < p) return;
  etat.caisse = Math.max(0, etat.caisse - p);
  c.calibre += 1;
  ecrire(etat, c.calibre >= t.max ? "carnet.auPlusLarge" : "carnet.elargie", {
    conduite: numero,
    debit: capacite(c.calibre),
  });
}

/** Régler une vanne, au quart. Cela ne coûte rien. */
function regler(etat: EtatReseau, numero: number, ouverture: Ouverture, ctx: ContexteTick): void {
  const c = conduite(etat, numero);
  if (!c || !OUVERTURES.includes(ouverture) || c.vanne === ouverture) return;
  c.vanne = ouverture;
  // La première vanne réglée lève son rôle, avant que le carnet n'en écrive la ligne (§ 7).
  ctx.emettre({ type: "levee", element: OPAQUES.vanne });
  ecrire(etat, "carnet.vanne", { conduite: numero, quarts: ouverture * 4 });
}

/**
 * L'opacité (§ 7) : les noms du plan, les unités, le rôle de la vanne et le goulot. La vue les
 * demande (`lisible`) et change leurs mots en glyphes (`masquer`, `logique/opacite.ts`) ; les nœuds
 * du graphe, eux, passent par la couche du noyau. Le regard qui grossit lève tout dès l'arrivée, le
 * cahier à lignes les noms et les unités. Le délai L(κ) les lève tous.
 */
const OPACITE: readonly ElementOpaque[] = [
  {
    id: OPAQUES.noms,
    cles: [...NOEUDS.map((n) => `noeud.${n}`), "noeud.quatrieme"],
    objets: [REGARD_QUI_GROSSIT, CAHIER_A_LIGNES],
  },
  { id: OPAQUES.unites, objets: [REGARD_QUI_GROSSIT, CAHIER_A_LIGNES] },
  { id: OPAQUES.vanne, objets: [REGARD_QUI_GROSSIT] },
  { id: OPAQUES.goulot, objets: [REGARD_QUI_GROSSIT] },
];

/**
 * Au plus juste (§ 7) : aucune conduite ouverte ne porterait son eau avec un calibre de moins. Une
 * conduite à son calibre de pose ne peut pas en avoir moins ; une conduite fermée ne compte pas.
 */
export function auPlusJuste(etat: Readonly<EtatReseau>): boolean {
  return etat.conduites.every((c) => {
    if (c.vanne === 0 || c.calibre <= trace(c.trace)!.pose) return true;
    const moins = capacite(c.calibre - 1) * c.vanne;
    return (etat.debits[c.trace] ?? 0) > moins * (1 + 1e-9);
  });
}

/**
 * Le graphe de dépendances (§ 7) : il ne montre que ce qui est relié. Les sources reliées alimentent
 * leurs bassins, les raccourcis les bassins voisins, et les routes la ville. Les tracés libres n'y
 * sont pas, et rien n'y dit où l'eau bute : le graphe ne résout pas le réseau.
 */
function graphe(etat: EtatReseau): GrapheDependances {
  const noeuds = NOEUDS.filter((n) => enService(etat, n));
  return {
    noeuds: noeuds.map((id) => ({ id, cle: `noeud.${id}` })),
    liens: etat.conduites.map((c) => {
      const t = trace(c.trace)!;
      return { de: t.de, vers: t.vers };
    }),
  };
}

/** Les formules réelles (§ 7), de la plus simple à la plus profonde, chacune sur son nœud. */
function formules(): Formule[] {
  const attaches: [string, string][] = [
    ["pouce", "ville"],
    ["calibre", "bas"],
    ["montee", "source2"],
    ["partage", "bas"],
    ["vanne", "bas"],
    ["contenance", "bas"],
    ["prix", "ville"],
    ["valeur", "ville"],
  ];
  return attaches.map(([cle, noeud]) => ({ noeud, expression: textes[`formule.${cle}`] ?? "" }));
}

/** Le résumé du retour (§ 10) : ce que la ville a reçu, et les bassins qui ont débordé. */
function resumeAbsence(etat: EtatReseau, recuAvant: number, vu: Vu): string[] {
  const lignes: string[] = [];
  const recu = etat.recu - recuAvant;
  if (recu >= 1) lignes.push(remplir(textes["absence.recu"]!, { muids: formaterMuids(recu) }));
  for (const n of NOEUDS.filter((x) => vu.debordes.has(x))) {
    lignes.push(remplir(textes["absence.deborde"]!, { noeud: nomDe(etat, n) }));
  }
  return lignes;
}

/** La clé de texte d'une ligne du carnet : une vanne a la sienne pour chaque ouverture. */
export function cleDeLigne(l: LigneCarnet): string {
  return l.cle === "carnet.vanne" ? `carnet.vanne.${l.valeurs.quarts}` : l.cle;
}

/**
 * Une ligne du carnet, écrite avec ce modèle : ses nœuds par leur nom, ses débits en pouces. `masque`
 * change en glyphes les mots encore opaques (§ 7) : ceux du modèle, des noms et des unités, jamais
 * ceux du nom d'un objet, que l'inventaire écrit en clair.
 */
export function ecrireLigne(
  etat: Readonly<EtatReseau>,
  l: LigneCarnet,
  modele: string,
  masque: (texte: string) => string = (texte) => texte,
): string {
  const v = l.valeurs;
  const valeurs: Record<string, string> = {};
  if (v.noeud !== undefined) valeurs.noeud = masque(nomDe(etat, NOEUDS[v.noeud]!));
  if (v.source !== undefined) valeurs.source = String(v.source);
  if (v.conduite !== undefined) valeurs.conduite = String(v.conduite);
  if (v.debit !== undefined) valeurs.debit = masque(formaterPouces(v.debit));
  if (v.minutes !== undefined) valeurs.minutes = String(v.minutes);
  // L'objet, sous son nom d'en bas, en tête de ligne : « La roue qui retient : en service. »
  const enBas = l.objet === undefined ? undefined : artefact(l.objet)?.nomDEnBas;
  if (enBas) valeurs.objet = enBas.charAt(0).toUpperCase() + enBas.slice(1);
  return remplir(masque(modele), valeurs);
}

/**
 * Où en est le réseau, dans les mots que le carnet a déjà écrits : le nœud qui monte, le plus près de
 * la ville ; les six sources à plein, les minutes sans goulot ; sinon, « Aucun goulot. » s'il a été
 * écrit. Rien d'autre : le carnet ne parle de son seuil qu'en comptant ces minutes.
 */
function ligneEtat(etat: EtatReseau): string | null {
  const montent = goulots(etat);
  if (montent.length > 0) {
    return remplir(textes["carnet.monte"]!, { noeud: nomDe(etat, montent.at(-1)!) });
  }
  if (IDS_SOURCES.every((k) => aPlein(etat, k))) {
    const m = Math.floor(etat.tenue / 60);
    if (m === 1) return textes["carnet.depuisUne"]!;
    if (m > 1) return remplir(textes["carnet.depuis"]!, { minutes: String(m) });
  }
  return etat.sansGoulotDepuis !== null ? textes["carnet.aucun"]! : null;
}

/**
 * Le rappel de reprise (bible, § 10) : la dernière ligne du carnet, puis où en est le réseau, sauf si
 * cette ligne vient de le dire. Rien que le joueur n'ait déjà lu, et pas de « vous ».
 */
function rappel(etat: EtatReseau): string[] {
  const derniere = etat.carnet.at(-1);
  const lignes = derniere ? [ecrireLigne(etat, derniere, textes[cleDeLigne(derniere)] ?? "")] : [];
  const ou = ligneEtat(etat);
  if (ou && !lignes.includes(ou)) lignes.push(ou);
  return lignes;
}

/** Le nom d'un nœud, tel que le carnet l'écrit : le quatrième bassin se nomme citerne une fois révélé. */
export function nomDe(etat: Readonly<EtatReseau>, n: IdNoeud): string {
  if (n === "citerne" && !etat.citerne) return textes["noeud.quatrieme"]!;
  return textes[`noeud.${n}`]!;
}

export const logique: LogiqueStrate<EtatReseau, ActionReseau> = {
  numero: 4,
  versionEtat: 2,
  migrations: {
    // Version 2 (#84) : les objets d'en haut qui agissent ici, et leur éveil. Le premier tick les relit.
    1: (etat) => ({ ...(etat as object), objets: [], eveilles: [] }),
  },
  pasMax: 1,
  // Le débit des sources, et le prix des conduites (§ 8).
  leviers: { principal: "debit", secondaires: ["pose"] },
  // L'eau coule pendant l'absence, mais les cinq minutes attendent (§ 10).
  horsLigne: { type: "propre" },

  etatInitial(ctx) {
    const etat = etatInitial();
    lireEffets(etat, ctx.effets ?? EFFETS_NEUTRES);
    return etat;
  },

  tick(etat, dt, ctx) {
    lireEffets(etat, ctx.effets);
    if (dt > 0) {
      couler(etat, dt, ctx, true, null);
      eveiller(etat, ctx);
    }
  },

  agir(etat, action, ctx) {
    lireEffets(etat, ctx.effets);
    // Un geste impossible est ignoré sans erreur : un tracé inconnu, déjà posé, ou trop cher.
    if (action.type === "relier") relier(etat, action.trace, ctx);
    else if (action.type === "elargir") elargir(etat, action.trace);
    else if (action.type === "vanne") regler(etat, action.trace, action.ouverture, ctx);
    else if (action.type === "regarder") ctx.emettre({ type: "levee", element: OPAQUES.unites });
    eveiller(etat, ctx);
  },

  /**
   * L'absence (§ 10) : l'eau coule sur 80 % de l'absence, douze heures au plus, par pas d'une
   * seconde. Les sources reliées montent, les bassins débordent si un goulot les attend. La tenue ne
   * s'écoule pas : elle attend le retour, sauf si un goulot paraît.
   */
  absence(etat, duree, ctx) {
    lireEffets(etat, ctx.effets);
    const recuAvant = etat.recu;
    const vu: Vu = { debordes: new Set() };
    let reste = Math.min(duree, PLAFOND_ABSENCE) * TAUX_ABSENCE;
    while (reste > EPSILON) {
      const dt = Math.min(1, reste);
      couler(etat, dt, ctx, false, vu);
      reste -= dt;
    }
    eveiller(etat, ctx);
    return { lignes: resumeAbsence(etat, recuAvant, vu) };
  },

  seuil: (etat) => ({ atteint: etat.seuilA !== null }),
  valeurConvertible: (etat) => etat.recu,
  nommes: () => NOMMES,
  opacite: OPACITE,

  graphe,
  formules,
  rappel,

  /**
   * Pour le journal de session : la caisse, ce que reçoit la ville, les sources, les goulots, et ceux
   * défaits avant le signal, que la recette compare aux goulots nommés par le carnet (#111).
   */
  releve(etat) {
    return {
      caisse: Math.floor(etat.caisse),
      recoit: Math.floor(etat.recoit),
      recu: Math.floor(etat.recu),
      perdu: Math.floor(etat.perdu),
      sources: IDS_SOURCES.filter((k) => etat.reliees[k] !== undefined).length,
      conduites: etat.conduites.length,
      goulots: goulots(etat).length,
      tenue: Math.floor(etat.tenue),
      avantSignal: etat.avantSignal,
    };
  },
};
