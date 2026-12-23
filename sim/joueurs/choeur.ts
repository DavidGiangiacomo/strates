// Des joueurs automatiques pour le chœur, branchés sur le noyau. Ils jouent les profils de la fiche
// (docs/strates/strate-5.md, § 4) :
// - tous accordent un pupitre faux avant d'acheter autre chose, sauf le joueur réflexe ;
// - le naturel cherche le double, le triple et le quadruple, puis les autres. Le parfait joue le
//   meilleur accord ; le bon, le rapport le plus juste avec les autres à chaque entrée ;
// - celui qui apprend achète tout pendant huit minutes, puis joue comme le naturel ; le distrait, le
//   prudent, l'impatient et l'obstiné aussi, chacun avec sa façon d'acheter ;
// - le hasard prend un rapport juste au hasard ; deux autres reviennent ensuite sur un accord pauvre ;
// - le réflexe achète tout, et ne règle rien.
// Un réglage prend son temps, viser et affiner compris, et s'arrête à quelques cents du rapport pur.
import { creerAlea, tirer, type EtatAlea } from "../../src/noyau/logique/alea";
import type { Noyau } from "../../src/noyau/logique/noyau";
import {
  accord,
  foule,
  peutEcouter,
  prixDe,
  type ActionChoeur,
  type EtatChoeur,
} from "../../src/strates/s5-choeur/logique";
import {
  BATTEMENT,
  cents,
  deplacer,
  MARGE,
  paire,
  RAPPORTS,
} from "../../src/strates/s5-choeur/logique/accords";
import { PUPITRES } from "../../src/strates/s5-choeur/logique/regles";

export interface ProfilChoeur {
  /** Ce qui le caractérise, pour les rapports. */
  description: string;
  /** Secondes entre deux passages. */
  attention: number;
  /** Ce que prend un réglage, en secondes, et où il s'arrête, en cents. */
  reglage: number;
  erreur: number;
  /** Il n'achète un rang que s'il coûte au plus cette part de ce qui attend. */
  part: number;
  /** Combien d'achats il fait à la suite, au plus. */
  lot?: number;
  /**
   * Les hauteurs qu'il donne aux pupitres, dans l'ordre de leur entrée ; sinon, il prend le rapport
   * le plus juste avec les autres, ou un rapport au hasard.
   */
  ordre?: readonly number[];
  auHasard?: boolean;
  /** Il achète tout et ne règle rien, jusqu'à cet instant. */
  reflexeJusqua?: number;
  /** Après le point d'orgue, il achète encore, jusqu'à la énième chute de la lueur. */
  comprendApres?: number;
  /** Il déplace le pupitre le plus terne quand rien ne s'achète depuis `apres`, à partir de `des`. */
  revoit?: { apres: number; des: number };
}

/** Le double, le triple et le quadruple d'abord, puis les rapports moins évidents. */
const ORDRE = [3 / 2, 2, 3, 4, 5 / 2, 5 / 4, 4 / 3];

export const NATUREL: ProfilChoeur = {
  description: "le double, le triple, le quadruple, puis les autres ; passe toutes les 5 s",
  attention: 5,
  reglage: 12,
  erreur: 5,
  part: 0.3,
  ordre: ORDRE,
};
export const PARFAIT: ProfilChoeur = {
  description: "le meilleur accord ; règle en 6 s, à 1 cent ; passe toutes les 2 s",
  attention: 2,
  reglage: 6,
  erreur: 1,
  part: 0.5,
  ordre: [3 / 2, 2, 3, 5 / 2, 6 / 5, 5 / 4, 5 / 3],
};
export const BON: ProfilChoeur = {
  ...NATUREL,
  description: "le rapport le plus juste avec les autres, à chaque entrée",
  ordre: undefined,
};
export const APPREND: ProfilChoeur = {
  ...NATUREL,
  description: "réflexe jusqu'à 8 min, puis naturel",
  reflexeJusqua: 480,
};
export const DISTRAIT: ProfilChoeur = {
  ...NATUREL,
  description: "naturel ; passe chaque minute, et achète alors par lots",
  attention: 60,
  reglage: 15,
  erreur: 6,
  part: 0.5,
  lot: 6,
};
export const PRUDENT: ProfilChoeur = {
  ...NATUREL,
  description: "naturel ; ne dépense jamais plus du dixième de ce qui attend",
  attention: 20,
  reglage: 15,
  erreur: 4,
  part: 0.1,
};
export const IMPATIENT: ProfilChoeur = {
  ...NATUREL,
  description: "naturel ; achète dès qu'il peut, et comprend la foule à la troisième chute",
  part: 1,
  comprendApres: 3,
};
export const OBSTINE: ProfilChoeur = {
  ...IMPATIENT,
  description: "impatient, et ne comprend jamais",
  comprendApres: Infinity,
};
export const HASARD: ProfilChoeur = {
  ...BON,
  description: "un rapport juste au hasard à chaque entrée, jamais revu",
  auHasard: true,
};
export const REVOIT: ProfilChoeur = {
  ...HASARD,
  description: "au hasard, puis revoit son accord dès qu'il attend deux minutes",
  revoit: { apres: 120, des: 0 },
};
export const REVOIT_TARD: ProfilChoeur = {
  ...HASARD,
  description: "au hasard, puis revoit son accord après une heure et demie",
  revoit: { apres: 180, des: 5400 },
};
export const REFLEXE: ProfilChoeur = {
  ...NATUREL,
  description: "achète tout dès qu'il peut, ne règle rien",
  reflexeJusqua: Infinity,
};

/** Les douze profils de la fiche (§ 4), du parfait au réflexe. */
export const JOUEURS: Readonly<Record<string, ProfilChoeur>> = {
  parfait: PARFAIT,
  bon: BON,
  naturel: NATUREL,
  apprend: APPREND,
  distrait: DISTRAIT,
  prudent: PRUDENT,
  impatient: IMPATIENT,
  obstine: OBSTINE,
  hasard: HASARD,
  revoit: REVOIT,
  "revoit-tard": REVOIT_TARD,
  reflexe: REFLEXE,
};

const parRangs = (etat: EtatChoeur) =>
  etat.pupitres.map((p, i) => ({ p, i })).sort((a, b) => a.p.rangs - b.p.rangs || a.i - b.i);

/** L'achat du moment, ou null : le point d'orgue, un pupitre, une écoute, puis le rang le moins cher. */
function achat(etat: EtatChoeur, part: number): ActionChoeur | null {
  const possible = (action: Exclude<ActionChoeur, { type: "regler" }>, dans = 1) => {
    const prix = prixDe(etat, action);
    return prix !== null && prix <= dans * etat.attente ? action : null;
  };
  const rangs = parRangs(etat);
  // L'écoute va au pupitre le plus large : c'est lui dont les rangs dérangent le plus.
  const aEcouter = [...rangs].reverse().find(({ i }) => peutEcouter(etat, i));
  return (
    possible({ type: "orgue" }) ??
    possible({ type: "pupitre" }) ??
    (aEcouter ? possible({ type: "ecoute", pupitre: aEcouter.i }) : null) ??
    possible({ type: "rang", pupitre: rangs[0]!.i }, part)
  );
}

/**
 * Un joueur branché sur un noyau démarré dans le chœur. `seconde(t)` joue la seconde t : un geste, s'il
 * est l'heure et qu'aucun réglage n'est en cours, puis une seconde de temps.
 */
export function creerJoueur(noyau: Noyau, profil: ProfilChoeur, graine = 1) {
  const alea: EtatAlea = creerAlea(graine);
  /** Où il veut chaque pupitre ; rien, tant qu'il ne l'a pas accordé une première fois. */
  const cibles: (number | undefined)[] = [1];
  let libreA = 0;
  let enCours: ActionChoeur | null = null;
  let dernier = 0;
  const etat = () => noyau.etatStrate as EtatChoeur;
  const place = (j: number) => cibles[j] ?? etat().pupitres[j]!.place;

  /** Les rapports que le pupitre `i` peut prendre sans rien fausser, et ses paires justes alors. */
  function libres(i: number): { h: number; justes: number }[] {
    const autres = etat()
      .pupitres.map((_, j) => j)
      .filter((j) => j !== i)
      .map(place);
    return RAPPORTS.filter((h) =>
      autres.every((a) => Math.abs(cents(a / h)) >= BATTEMENT * MARGE),
    ).flatMap((h) => {
      const etats = autres.map((a) => paire(a, h).etat);
      return etats.includes("fausse")
        ? []
        : [{ h, justes: etats.filter((e) => e === "juste").length }];
    });
  }

  function choisir(i: number): number {
    if (profil.ordre) return profil.ordre[i - 1]!;
    const choix = libres(i);
    if (profil.auHasard) return choix[Math.floor(tirer(alea) * choix.length)]!.h;
    return choix.reduce((a, b) => (b.justes > a.justes ? b : a)).h;
  }

  /** Il se met à régler le pupitre `i` : le chœur l'entendra dans quelques secondes. */
  function accorder(i: number, t: number): void {
    cibles[i] ??= choisir(i);
    const sens = tirer(alea) < 0.5 ? -1 : 1;
    enCours = {
      type: "regler",
      pupitre: i,
      hauteur: deplacer(cibles[i]!, sens * profil.erreur),
      geste: "lacher",
    };
    libreA = t + profil.reglage;
    joueur.reglages++;
  }

  /** Le pupitre le plus terne, s'il gagne deux paires à chanter ailleurs. */
  function revoir(): number | null {
    const { resonances } = accord(etat());
    const i = resonances.reduce((m, r, j) => (j > 0 && (m < 1 || r < resonances[m]!) ? j : m), 0);
    const ici = etat().pupitres.filter(
      (_, j) => j !== i && paire(place(j), place(i)).etat === "juste",
    ).length;
    const mieux = libres(i).reduce((a, b) => (b.justes > a.justes ? b : a), { h: 0, justes: ici });
    if (mieux.justes <= ici) return null;
    cibles[i] = mieux.h;
    return i;
  }

  function acheter(t: number, part: number, lot: number): void {
    for (let k = 0; k < lot; k++) {
      const action = achat(etat(), part);
      if (!action) return;
      noyau.agir(action);
      noyau.tick(0);
      dernier = t;
      joueur.achats++;
    }
  }

  function passer(t: number): void {
    if (t < libreA) return;
    if (enCours) {
      noyau.agir(enCours);
      noyau.tick(0);
      enCours = null;
    }
    if (t < (profil.reflexeJusqua ?? 0)) {
      acheter(t, 1, 1);
      return;
    }
    if (t % profil.attention !== 0) return;
    const { pupitres, gestes } = etat();
    const faux = pupitres.findIndex(
      (p, i) =>
        i > 0 &&
        p.retour === null &&
        (cibles[i] === undefined || Math.abs(cents(p.hauteur / cibles[i]!)) > profil.erreur + 0.01),
    );
    if (faux > 0) {
      accorder(faux, t);
      return;
    }
    // Un pupitre qui s'écoute revient seul : il attend.
    if (pupitres.some((p) => p.retour !== null)) return;
    if (profil.revoit && t >= profil.revoit.des && t - dernier >= profil.revoit.apres) {
      dernier = t;
      const i = pupitres.length > 3 ? revoir() : null;
      if (i !== null) {
        accorder(i, t);
        return;
      }
    }
    if (foule(etat())) {
      chutesAvant ??= gestes.chutes;
      if (gestes.chutes - chutesAvant >= (profil.comprendApres ?? 0)) return;
    }
    acheter(t, profil.part, profil.lot ?? 1);
  }
  /** Les chutes de la lueur au point d'orgue : celles d'après sont des ruptures. */
  let chutesAvant: number | null = null;

  const joueur = {
    achats: 0,
    reglages: 0,
    /** Combien de fois la lueur est retombée entre le point d'orgue et le seuil. */
    ruptures: () => (chutesAvant === null ? 0 : etat().gestes.chutes - chutesAvant),
    seconde(t: number): void {
      passer(t);
      noyau.tick(1);
    },
  };
  return joueur;
}

/** Le chœur est au complet. */
export const complet = (etat: EtatChoeur): boolean => etat.pupitres.length === PUPITRES;
