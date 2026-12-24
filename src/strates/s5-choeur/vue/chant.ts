// Le chant du chœur (docs/strates/strate-5.md, § 6) : une voix tenue par pupitre, à sa vraie hauteur.
// Le battement n'est pas simulé : deux voix presque justes battent d'elles-mêmes, par leurs harmoniques
// communes. Tous ont le timbre d'une flûte, choisi à l'oreille entre cinq (#71) ; les voix se distinguent
// par leur place, de gauche à droite.
// Le chœur ne chante pas sans cesse : deux heures de notes tenues fatiguent (#71, le jouet). Au repos,
// il se tait. Quand on règle une barre, on l'entend quelques secondes, avec le bourdon et les barres
// qui battent contre elle ; quand l'accord se fait plein, tous chantent une fois.
import type { ReglageNote, ReglageVoix, Timbre } from "../../../noyau/logique/types";
import { accordDe, MARGE, RAPPORTS, TERMES } from "../logique/accords";

/** Le bourdon, en hertz : trois fois la note de la voûte du réseau (61,75 Hz). */
export const BOURDON = 185.25;
export const TIMBRE: Timbre = "flute";
/** Au-dessus, la note qui salue une paire juste descend d'une octave : plus haut, elle siffle. */
const NOTE_MAX = 1400;

/**
 * Le volume de chaque voix : à huit, quand tous chantent ; celle qu'on règle ; le bourdon et celles
 * qui battent contre elle, dessous, pour que le battement s'entende sans secouer.
 */
export const VOLUMES = { ensemble: 0.25, reglee: 0.42, dessous: 0.26 } as const;
/** Ce qui sonne faux chante plus bas : c'est l'accord qui emplit la nef. */
export const PART_FAUSSE = 0.6;
/** Moins de voix, chacune plus forte : à deux ou à huit, le chœur s'entend autant. */
export const ampleur = (n: number): number => Math.min(2, Math.sqrt(8 / Math.max(1, n)));

/** Les places vont de −0,6 à 0,6, de gauche à droite. */
const LARGEUR = 0.6;
/** Le temps d'une voix pour naître, pour se taire quand on la tire, et pour s'éteindre au repos. */
const NAISSANCE = 0.12;
const SILENCE = 0.05;
const EXTINCTION = 0.9;

/** Qui chante : personne, la barre `barre` et celles qui lui répondent, ou tout le chœur. */
export type Ecoute =
  { genre: "repos" } | { genre: "reglage"; barre: number } | { genre: "ensemble" };

/** Combien de temps on entend une barre après le dernier geste, un pupitre qui bouge, un accord. */
export const DUREES_ECOUTE = { geste: 3, arrivee: 2.2, ensemble: 2.6 } as const;

/** La place du pupitre `i` sur `n`, de gauche à droite. */
export const placeDe = (i: number, n: number): number =>
  n < 2 ? 0 : LARGEUR * ((2 * i) / (n - 1) - 1);

/** Le volume de chaque voix, le bourdon d'abord. */
export function volumes(
  hauteurs: readonly number[],
  ecoute: Ecoute,
  tiree: number | null = null,
  marge = MARGE,
): number[] {
  // La barre qu'on tire se tait, et rien ne lui répond.
  if (tiree !== null || ecoute.genre === "repos") return hauteurs.map(() => 0);
  if (ecoute.genre === "ensemble") {
    return hauteurs.map(() => VOLUMES.ensemble * ampleur(hauteurs.length));
  }
  const { barre } = ecoute;
  const battent = accordDe(hauteurs, marge)
    .paires.filter((p) => p.etat === "fausse" && (p.a === barre || p.b === barre))
    .map((p) => (p.a === barre ? p.b : p.a));
  const part = battent.length > 0 ? PART_FAUSSE : 1;
  return hauteurs.map((_, i) =>
    i === barre
      ? VOLUMES.reglee * part
      : i === 0 || battent.includes(i)
        ? VOLUMES.dessous * part
        : 0,
  );
}

/** Le réglage de la voix de chaque pupitre, le bourdon d'abord. */
export function chant(
  hauteurs: readonly number[],
  ecoute: Ecoute,
  {
    tiree = null,
    marge = MARGE,
    timbre = TIMBRE,
  }: {
    tiree?: number | null;
    marge?: number;
    timbre?: Timbre;
  } = {},
): ReglageVoix[] {
  return volumes(hauteurs, ecoute, tiree, marge).map((volume, i) => ({
    frequence: BOURDON * hauteurs[i]!,
    volume,
    timbre,
    souffle: 0.3,
    panoramique: placeDe(i, hauteurs.length),
    glissement: volume > 0 ? NAISSANCE : tiree === null ? EXTINCTION : SILENCE,
  }));
}

/**
 * Le renfort : les rapports difficiles ne battent presque pas, tant l'harmonique que leurs deux voix ont
 * en commun est faible dans une flûte. Quand une telle paire est fausse, deux sinus la redoublent, un
 * par voix, chacun à sa vraie hauteur : ils battent d'eux-mêmes, au même pas que les voix. Dès que la
 * paire est juste, ils se taisent, et le son se pose.
 */
export const RENFORT = 0.09;
/** Le double, le triple, le quadruple, et une fois et demie : une flûte y bat assez. */
const BATTENT_SEULS: readonly number[] = [3 / 2, 2, 3, 4].map((r) => RAPPORTS.indexOf(r as 2));

/** Les deux voix du renfort, pour la barre qu'on règle ; avec le bourdon, s'il est de la paire. */
export function renfort(
  hauteurs: readonly number[],
  ecoute: Ecoute,
  {
    tiree = null,
    marge = MARGE,
    volume = RENFORT,
  }: { tiree?: number | null; marge?: number; volume?: number } = {},
): [ReglageVoix, ReglageVoix] {
  const rien: ReglageVoix = { frequence: BOURDON, volume: 0, glissement: SILENCE };
  if (tiree !== null || ecoute.genre !== "reglage") return [rien, rien];
  const { barre } = ecoute;
  const candidates = accordDe(hauteurs, marge)
    .paires.filter((p) => p.etat === "fausse" && (p.a === barre || p.b === barre))
    .filter((p) => p.rapport !== null && !BATTENT_SEULS.includes(p.rapport))
    .map((p) => {
      const [haut, bas] = TERMES[p.rapport!]!;
      const [ha, hb] = [hauteurs[p.a]!, hauteurs[p.b]!];
      // L'harmonique commune, telle que chacune des deux voix la chante.
      return [Math.min(ha, hb) * haut, Math.max(ha, hb) * bas].map((h) => BOURDON * h);
    })
    .filter(([f]) => f! <= NOTE_MAX);
  // La première paire est celle du bourdon, si elle y est : c'est sur lui qu'on s'accorde.
  const [paire] = candidates;
  if (!paire) return [rien, rien];
  const voix = {
    volume: volume * PART_FAUSSE,
    timbre: "sinus",
    panoramique: placeDe(barre, hauteurs.length),
    glissement: NAISSANCE,
  } as const;
  return [
    { ...voix, frequence: paire[0]! },
    { ...voix, frequence: paire[1]! },
  ];
}

/**
 * Une paire devient juste : une note légère, sur l'harmonique que ses deux voix ont en commun, ou une
 * octave plus bas si elle est trop aiguë.
 */
export function noteJuste(basse: number, rapport: number, place = 0): ReglageNote {
  let frequence = BOURDON * basse * TERMES[rapport]![0];
  while (frequence > NOTE_MAX) frequence /= 2;
  return {
    frequence,
    duree: 1,
    volume: 0.08,
    attaque: 0.03,
    panoramique: place,
  };
}

/**
 * Les paires justes du moment, chacune avec la note qui la salue : une paire qui n'y était pas sonne
 * une fois. La barre qu'on tire n'en a pas.
 */
export function notesJustes(
  hauteurs: readonly number[],
  tiree: number | null = null,
  marge = MARGE,
  id: (i: number) => number = (i) => i,
): { cle: string; note: ReglageNote }[] {
  return accordDe(hauteurs, marge)
    .paires.filter((p) => p.etat === "juste" && p.a !== tiree && p.b !== tiree)
    .map((p) => {
      const [ha, hb] = [hauteurs[p.a]!, hauteurs[p.b]!];
      const place = placeDe(ha > hb ? p.a : p.b, hauteurs.length);
      return {
        cle: `${id(p.a)}-${id(p.b)}`,
        note: noteJuste(Math.min(ha, hb), p.rapport!, place),
      };
    });
}
