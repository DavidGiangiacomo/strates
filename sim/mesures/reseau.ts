// Mesures d'une partie du réseau jouée par un joueur automatique, pour l'équilibrage (#99). La partie
// se joue à l'horloge, comme dans le jeu : le joueur passe à son rythme, seconde après seconde, ou
// s'absente, et le noyau rattrape alors l'absence d'un coup, par la politique propre du réseau : l'eau
// coule, mais les cinq minutes attendent (docs/strates/strate-4.md, § 10).
import { pointsDeFouille, valeurPourPoints } from "../../src/noyau/logique/artefacts";
import { BAREME, gainDesActes, SANS_ARTEFACT } from "../../src/noyau/logique/comprehension";
import { creerEtatNoyau } from "../../src/noyau/logique/etat";
import { Noyau } from "../../src/noyau/logique/noyau";
import { Registre, type StrateQuelconque } from "../../src/noyau/logique/registre";
import { logique, type EtatReseau } from "../../src/strates/s4-reseau/logique";
import {
  IDS_SOURCES,
  trace,
  traceDeSource,
  type IdNoeud,
  type IdSource,
} from "../../src/strates/s4-reseau/logique/regles";
import { creerJoueur, type ProfilReseau } from "../joueurs/reseau";

/** Une absence : le joueur part `depart` secondes après son arrivée, et revient `duree` secondes plus tard. */
export interface Absence {
  depart: number;
  duree: number;
}

export interface MesuresReseau {
  /**
   * Le seuil, en secondes depuis l'arrivée, absences comprises en entier ; null s'il n'est pas venu.
   * L'horloge du réseau, elle, ne compte une absence qu'à 80 % (§ 10).
   */
  seuil: number | null;
  /** Ce que la ville a reçu au seuil (ou à la limite), en muids : la valeur convertible. */
  recu: number;
  points: number;
  /** Ce que la ville reçoit à la fin, en pouces : un pouce verse un muid par minute. */
  recoit: number;
  /** Le temps qu'il faut rester après le seuil pour le point suivant, au débit de la fin, en secondes. */
  pointSuivant: number | null;
  /**
   * L'instant où chaque source a été reliée, puis notée à plein. La source 1 coule dès l'arrivée. Ces
   * instants, comme les suivants, sont comptés depuis l'arrivée, absences comprises en entier.
   */
  reliees: Partial<Record<IdSource, number>>;
  aPlein: Partial<Record<IdSource, number>>;
  /** L'instant où plus rien ne monte, les six sources à plein : les cinq minutes partent de là. */
  sansGoulot: number | null;
  /** Les achats : les sources reliées, les routes et raccourcis, les calibres. */
  achats: { sources: number; routes: number; calibres: number };
  /** Les réglages de vanne, d'un quart chacun. */
  vannes: number;
  /** Les gestes faits. */
  gestes: number;
  /** Les goulots défaits avant le signal, et les bassins ou sources qui ont débordé. */
  avantSignal: number;
  debordes: number;
  /** La part du temps de présence, avant le seuil, où quelque chose monte. */
  partGoulot: number;
  /** L'eau perdue aux déversoirs, en muids. */
  perdu: number;
  /** Les multiplicateurs des objets, sur le débit et sur la pose. */
  multiplicateurs: { debit: number; pose: number };
  /** Le plafond × 4 des artefacts a-t-il agi ? */
  plafonne: boolean;
  /** Le temps où le joueur était là, jusqu'au seuil (ou la limite), en secondes. */
  presence: number;
  /**
   * Les actes de compréhension accomplis (fiche, § 7), dans l'ordre : ceux que le réseau signale,
   * « sans aide » au seuil, et « sans artefact » si aucun objet n'agissait ici, que le noyau constatera
   * à la descente.
   */
  actes: string[];
  /** Le κ que ces actes rapportent, au barème du noyau. */
  kappa: number;
}

/** Les tracés des sources : les relier, c'est relier une source. */
const TRACES_DES_SOURCES = new Set(IDS_SOURCES.map((k) => traceDeSource(k).numero));

/**
 * Joue une partie du réseau, avec les objets `artefacts` emportés d'en haut et les `absences` du
 * joueur, jusqu'au seuil (au plus `limite` secondes depuis l'arrivée), et la mesure.
 */
export async function mesurerReseau(
  profil: ProfilReseau,
  {
    limite = 5 * 3600,
    artefacts = [] as readonly string[],
    absences = [] as readonly Absence[],
  } = {},
): Promise<MesuresReseau> {
  const registre = new Registre();
  registre.enregistrer(4, async () => ({ logique, vue: null, textes: {} }) as StrateQuelconque);
  const etatNoyau = creerEtatNoyau(1, 0);
  etatNoyau.profondeur = 4;
  etatNoyau.artefacts = [...artefacts];
  const noyau = new Noyau(registre, etatNoyau);
  await noyau.demarrer(0);
  const etat = () => noyau.etatStrate as EtatReseau;
  const joueur = creerJoueur(noyau, profil);
  // Les absences à venir, dans l'ordre : chacune part à la première seconde qui atteint son départ.
  const parties = [...absences].sort((a, b) => a.depart - b.depart);

  const reliees: Partial<Record<IdSource, number>> = { 1: 0 };
  const aPlein: Partial<Record<IdSource, number>> = { 1: 0 };
  let sansGoulot: number | null = null;
  const achats = { sources: 0, routes: 0, calibres: 0 };
  let vannes = 0;
  let debordes = 0;
  let enMontee = 0;
  let presence = 0;
  let t = 0;
  // Ce que le dernier regard a vu : les conduites, et ce qui débordait.
  let conduites = new Map(etat().conduites.map((c) => [c.trace, { ...c }]));
  let signales = new Set<IdNoeud>();
  /** Note ce que la partie a fait depuis le dernier regard. */
  const regarder = () => {
    const e = etat();
    for (const c of e.conduites) {
      const avant = conduites.get(c.trace);
      if (!avant) {
        if (TRACES_DES_SOURCES.has(c.trace)) achats.sources++;
        else achats.routes++;
        achats.calibres += c.calibre - trace(c.trace)!.pose;
      } else {
        achats.calibres += c.calibre - avant.calibre;
        vannes += Math.round(Math.abs(c.vanne - avant.vanne) / 0.25);
      }
    }
    conduites = new Map(e.conduites.map((c) => [c.trace, { ...c }]));
    for (const n of e.signales) if (!signales.has(n)) debordes++;
    signales = new Set(e.signales);
    for (const k of IDS_SOURCES) if (e.reliees[k] !== undefined) reliees[k] ??= t;
    for (const k of e.aPlein) aPlein[k] ??= t;
    if (e.sansGoulotDepuis === null || e.aPlein.length < IDS_SOURCES.length) sansGoulot = null;
    else sansGoulot ??= t - (e.temps - e.sansGoulotDepuis);
  };
  while (t < limite && !noyau.seuil.atteint) {
    const absence =
      parties[0] !== undefined && parties[0].depart <= t ? parties.shift() : undefined;
    if (absence) {
      // Le noyau rattrape l'absence d'un coup, au retour.
      t += absence.duree;
      noyau.rattraper(t * 1000);
    } else {
      joueur.passer(t);
      regarder();
      if (Object.keys(etat().montees).length > 0) enMontee++;
      t += 1;
      presence += 1;
      noyau.avancerJusqua(t * 1000, 1);
    }
    regarder();
  }

  const e = etat();
  const actes = [...(noyau.etat.meta.journal.strates.find((x) => x.strate === 4)?.actes ?? [])];
  if (!noyau.etat.artefacts.some((id) => noyau.effets.niveau(id) !== null)) {
    actes.push(SANS_ARTEFACT);
  }
  const points = pointsDeFouille(e.recu);
  // Le seuil vient en présence du joueur, après sa dernière absence : l'écart entre l'horloge et
  // celle du réseau est alors fixé.
  const seuil = noyau.seuil.atteint && e.seuilA !== null ? e.seuilA + (t - e.temps) : null;
  return {
    seuil,
    recu: e.recu,
    points,
    recoit: e.recoit,
    pointSuivant:
      seuil === null || e.recoit <= 0
        ? null
        : ((valeurPourPoints(points + 1) - e.recu) / e.recoit) * 60,
    reliees,
    aPlein,
    sansGoulot: seuil === null ? null : sansGoulot,
    achats,
    vannes,
    gestes: joueur.gestes,
    avantSignal: e.avantSignal,
    debordes,
    partGoulot: presence > 0 ? enMontee / presence : 0,
    perdu: e.perdu,
    multiplicateurs: { ...e.multiplicateurs },
    plafonne: noyau.effets.plafonne,
    presence,
    actes,
    kappa: gainDesActes(BAREME, 4, actes),
  };
}
