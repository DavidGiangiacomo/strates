// Les sons du réseau (#97 ; fiche, § 6) : de l'eau enfermée dans la pierre et le plomb. Pas de
// musique.
// - L'eau dans les conduites, en boucle, plus large à mesure que la ville reçoit : un filet qui
//   bulle dans un tube de plomb, au milieu ; puis le courant creux des conduites de pierre, qui
//   gagne toute la largeur.
// - Un bassin qui monte : l'eau qui s'agite contre ses murs. Un déversoir : une chute. Chacun sonne
//   du côté du plan où il est, à gauche, au milieu ou à droite.
// - La citerne en service : la salle voûtée qui résonne, une note grave et tenue qui respire
//   lentement, sans voyelle, et quelques gouttes qui y font écho. C'est le chœur dessous, et rien ne
//   le dit ; la voix chantée lui reste, et à la conduite qui chante (#118).
// - Une vanne : un grincement de fer, un cran par quart. Une conduite posée ou élargie : la pierre
//   qui se pose, puis le plomb, d'autant plus grave que le calibre est fort.
// - Le carnet : la mine de plomb sur la page réglée, quelques traits secs.
// Ils sont calculés, sans fichier, et n'ont rien de commun avec ceux des autres couches (§ 12).
import { creerAlea, tirer, type EtatAlea } from "../../../noyau/logique/alea";
import type { ReglageEffet, SonCalcule, SourceSon } from "../../../noyau/logique/types";
import {
  ajouter,
  blanc,
  brun,
  finir,
  normaliserParEtapes,
  panoramique,
  passeBas,
  passeHaut,
  resonateur,
} from "../../../noyau/plateforme/synthese";
import { sortiesDe, type EtatReseau, type IdNoeud, type Ouverture } from "../logique";
import { BASSINS, trace, type IdBassin } from "../logique/regles";
import { bouts, LARGEUR, POSITIONS } from "./plan";

/** Les trois côtés du plan, d'où sonnent les bassins et les déversoirs. */
export const ZONES = ["gauche", "milieu", "droite"] as const;
export type Zone = (typeof ZONES)[number];

/** Les boucles : l'eau des conduites, celle des bassins et des déversoirs, la voûte. */
export type AmbianceReseau = "filet" | "courant" | `agite-${Zone}` | `chute-${Zone}` | "voute";
/** Les sons du réseau : les boucles, puis ce qui se joue une fois. */
export type SonReseau = AmbianceReseau | "grincement" | "plomb" | "mine";

export const AMBIANCES: readonly AmbianceReseau[] = [
  "filet",
  "courant",
  ...ZONES.map((z) => `agite-${z}` as const),
  ...ZONES.map((z) => `chute-${z}` as const),
  "voute",
];

/** Les durées des sons, en secondes. Les boucles en perdent leur raccord. */
export const DUREES_SONS: Readonly<Record<SonReseau, number>> = {
  filet: 6,
  courant: 8,
  "agite-gauche": 6,
  "agite-milieu": 6,
  "agite-droite": 6,
  "chute-gauche": 5,
  "chute-milieu": 5,
  "chute-droite": 5,
  voute: 15,
  grincement: 0.5,
  plomb: 0.9,
  mine: 0.55,
};

/** D'où sonne chaque côté du plan, de −1 (à gauche) à 1 (à droite). */
export const PLACES: Readonly<Record<Zone, number>> = { gauche: -0.6, milieu: 0, droite: 0.6 };
/** Le carnet est à droite du plan. */
export const PLACE_CARNET = 0.75;
/** La citerne, au bout du plan, à droite. */
export const PLACE_CITERNE = 0.6;

/** Le temps de rejoindre un nouveau volume, en secondes : la voûte s'éveille lentement. */
export const FONDUS: Readonly<Record<AmbianceReseau, number>> = {
  filet: 4,
  courant: 4,
  "agite-gauche": 2,
  "agite-milieu": 2,
  "agite-droite": 2,
  "chute-gauche": 1.5,
  "chute-milieu": 1.5,
  "chute-droite": 1.5,
  voute: 8,
};

/** Le plus fort de ce que la ville reçoit, en ordres de grandeur : 10¹⁴ pouces, à la fin. */
export const ORDRE_MAX = 14;

// ——— Ce que la vue fait entendre

/** Monte de 0 à 1 entre `de` et `a`, en douceur. */
const lisse = (t: number, de: number, a: number): number => {
  const u = Math.min(1, Math.max(0, (t - de) / (a - de)));
  return u * u * (3 - 2 * u);
};
const auCentieme = (x: number) => Math.round(x * 100) / 100;

/** De −1 à 1 : la place d'un point du plan, de son bord gauche à son bord droit. */
export function placeSur(x: number): number {
  return 0.8 * Math.max(-1, Math.min(1, (2 * x) / LARGEUR - 1));
}

/** Le côté du plan où est un nœud. */
export function zoneDe(n: IdNoeud): Zone {
  const { x } = POSITIONS[n];
  return x < 330 ? "gauche" : x < 700 ? "milieu" : "droite";
}

/** La place d'un tracé, en son milieu. */
export function placeDuTrace(numero: number): number {
  const t = trace(numero);
  if (!t) return 0;
  const b = bouts(t.de, t.vers);
  return placeSur((b.x1 + b.x2) / 2);
}

/**
 * L'eau des conduites, selon ce que la ville reçoit, en ordres de grandeur : d'abord un filet seul ;
 * puis le courant gagne, et le filet s'efface dessous. Rien ne coule, rien ne sonne. Les volumes vont
 * par trentièmes de l'échelle : ils ne changent pas à chaque instant d'une montée.
 */
export function eauDesConduites(recoit: number): { filet: number; courant: number } {
  if (!(recoit > 0)) return { filet: 0, courant: 0 };
  const p = Math.round(30 * Math.min(1, Math.max(0, Math.log10(recoit) / ORDRE_MAX))) / 30;
  return {
    filet: auCentieme(0.06 + 0.2 * (1 - lisse(p, 0.3, 0.75))),
    courant: auCentieme(0.5 * lisse(p, 0.1, 0.9)),
  };
}

const monte = (etat: Readonly<EtatReseau>, n: IdNoeud) => etat.montees[n] !== undefined;
const deborde = (etat: Readonly<EtatReseau>, n: IdNoeud) =>
  monte(etat, n) && etat.signales.includes(n);

/** Plus il y en a d'un même côté, plus fort, jusqu'à un plafond. */
const selonLeNombre = (k: number, seul: number, plafond: number) =>
  k === 0 ? 0 : auCentieme(Math.min(plafond, seul + 0.08 * (k - 1)));

/**
 * Le volume de chaque boucle, selon l'état du réseau :
 * - l'eau des conduites, selon ce que reçoit la ville ;
 * - l'eau qui s'agite, du côté de chaque bassin qui monte ;
 * - la chute, du côté de chaque source ou bassin dont le déversoir coule ;
 * - la voûte, quand la citerne est en service : son eau passe.
 */
export function volumesAmbiances(etat: Readonly<EtatReseau>): Record<AmbianceReseau, number> {
  const eau = eauDesConduites(etat.recoit);
  const volumes: Record<AmbianceReseau, number> = {
    filet: eau.filet,
    courant: eau.courant,
    "agite-gauche": 0,
    "agite-milieu": 0,
    "agite-droite": 0,
    "chute-gauche": 0,
    "chute-milieu": 0,
    "chute-droite": 0,
    voute: 0,
  };
  const noeuds = Object.keys(POSITIONS).filter((n) => n !== "ville") as IdNoeud[];
  for (const zone of ZONES) {
    const ici = noeuds.filter((n) => zoneDe(n) === zone);
    const agites = ici.filter((n) => BASSINS.includes(n as IdBassin) && monte(etat, n));
    volumes[`agite-${zone}`] = selonLeNombre(agites.length, 0.26, 0.4);
    volumes[`chute-${zone}`] = selonLeNombre(ici.filter((n) => deborde(etat, n)).length, 0.36, 0.5);
  }
  const passe = sortiesDe(etat, "citerne").some((c) => (etat.debits[c.trace] ?? 0) > 0);
  if (etat.chante && passe) volumes.voute = 0.32;
  return volumes;
}

/**
 * Une vanne qu'on tourne : un grincement par quart, à 0,3 s l'un de l'autre, du côté de sa conduite.
 * Elle grince un peu plus haut quand elle s'ouvre.
 */
export function crans(avant: Ouverture, apres: Ouverture, numero: number): ReglageEffet[] {
  const n = Math.round(Math.abs(apres - avant) * 4);
  const vitesse = apres > avant ? 1.06 : 0.94;
  return [...Array(n)].map((_, i) => ({
    volume: 0.55,
    vitesse: vitesse * (1 + 0.02 * Math.sin(2.1 * (i + 1))),
    panoramique: placeDuTrace(numero),
    dans: 0.3 * i,
  }));
}

/** Une conduite posée ou élargie : la pierre et le plomb, plus graves à mesure que le calibre monte. */
export function plomb(calibre: number, numero: number): ReglageEffet {
  return {
    volume: 0.6,
    vitesse: Math.max(0.6, 1.08 - 0.035 * calibre),
    panoramique: placeDuTrace(numero),
  };
}

/** Une ligne au carnet : la mine de plomb, à droite, jamais tout à fait au même pas, après le geste. */
export function mine(ecrites: number): ReglageEffet {
  return {
    volume: 0.4,
    vitesse: 1 + 0.06 * Math.sin(1.7 * ecrites),
    panoramique: PLACE_CARNET,
    dans: 0.25,
  };
}

// ——— La boîte à outils de l'eau enfermée

/** Une bulle : un son presque pur, bref, qui monte en s'éteignant. */
function bulle(
  canaux: Float32Array[],
  fe: number,
  o: {
    debut: number;
    frequence: number;
    duree: number;
    gain: number;
    position: number;
    pente: number;
  },
): void {
  const [g, d] = panoramique(o.position);
  const n = Math.round(5 * o.duree * fe);
  const depart = Math.round(o.debut * fe);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / fe;
    phase += (2 * Math.PI * o.frequence * (1 + o.pente * (t / (5 * o.duree)))) / fe;
    const x = o.gain * Math.sin(phase) * Math.exp(-t / o.duree) * Math.min(1, t / 0.001);
    ajouter(canaux, depart + i, x, g, d);
  }
}

/**
 * Un peigne : une ligne à retard qui se nourrit d'elle-même, et dont un passe-bas éteint les aigus.
 * Il fait sonner un bruit comme l'air d'un tube : creux, sur la note `frequence` et ses multiples.
 */
function peigne(frequence: number, retour: number, fe: number): (x: number) => number {
  const ligne = new Float32Array(Math.max(1, Math.round(fe / frequence)));
  const sourd = passeBas(2400, fe);
  let i = 0;
  return (x) => {
    const y = x + retour * sourd(ligne[i]!);
    ligne[i] = y;
    i = (i + 1) % ligne.length;
    return y;
  };
}

/** Un écho, une fois, `retard` secondes après : le mur d'en face. */
function echo(canaux: Float32Array[], fe: number, retard: number, gain: number): void {
  const k = Math.round(retard * fe);
  for (const canal of canaux) {
    for (let i = canal.length - 1; i >= k; i--) canal[i] = canal[i]! + gain * canal[i - k]!;
  }
}

/** Une houle, faite de sinus aux phases tirées : de moyenne 1, elle monte et descend de leurs amplitudes. */
function houle(alea: EtatAlea, periodes: readonly number[], amplitudes: readonly number[]) {
  const phases = periodes.map(() => 2 * Math.PI * tirer(alea));
  return (t: number) =>
    1 +
    periodes.reduce(
      (s, p, k) => s + amplitudes[k]! * Math.sin((2 * Math.PI * t) / p + phases[k]!),
      0,
    );
}

/** Un clapot : une vague brève, sourde, contre la pierre d'un bassin. */
function clapot(
  canaux: Float32Array[],
  fe: number,
  alea: EtatAlea,
  o: { debut: number; force: number; position: number },
): void {
  const [g, d] = panoramique(o.position);
  const depart = Math.round(o.debut * fe);
  const b1 = passeBas(650, fe);
  const b2 = passeBas(650, fe);
  const creux = resonateur(240 + 160 * tirer(alea), 2.2, fe);
  for (let i = 0; i < Math.round(0.5 * fe); i++) {
    const t = i / fe;
    const enveloppe = Math.min(1, t / 0.05) * Math.exp(-t / 0.12);
    const x = blanc(alea);
    ajouter(canaux, depart + i, o.force * enveloppe * (2.4 * b2(b1(x)) + 0.7 * creux(x)), g, d);
  }
}

/** L'eau qui s'agite dans un bassin qui monte : des clapots, des glouglous, et l'écho de ses murs. */
function agite(zone: Zone, graine: number): SonCalcule {
  const duree = DUREES_SONS[`agite-${zone}`];
  return {
    duree,
    stereo: true,
    frequence: 16000,
    raccord: 1.5,
    *calculer(canaux, fe) {
      const alea = creerAlea(graine);
      const centre = PLACES[zone];
      for (let t = 0.05; t < duree; t += 0.28 + 0.45 * tirer(alea)) {
        const position = centre + 0.25 * (tirer(alea) - 0.5);
        clapot(canaux, fe, alea, { debut: t, force: 0.6 + 0.4 * tirer(alea), position });
        yield;
      }
      for (let t = 0.1; t < duree; t += 0.15 + 0.5 * tirer(alea)) {
        bulle(canaux, fe, {
          debut: t,
          frequence: 170 + 260 * tirer(alea),
          duree: 0.025 + 0.03 * tirer(alea),
          gain: 0.25 + 0.2 * tirer(alea),
          position: centre + 0.2 * (tirer(alea) - 0.5),
          pente: 0.9,
        });
      }
      echo(canaux, fe, 0.023, 0.35);
      yield* normaliserParEtapes(canaux, 0.6);
    },
  };
}

/** Un déversoir : une chute d'eau, claire et dense, qui frémit, et le grondement de l'eau qu'elle frappe. */
function chute(zone: Zone, graine: number): SonCalcule {
  const duree = DUREES_SONS[`chute-${zone}`];
  return {
    duree,
    stereo: true,
    frequence: 16000,
    raccord: 1.25,
    *calculer(canaux, fe) {
      const alea = creerAlea(graine);
      const [g, d] = panoramique(PLACES[zone]);
      const clair = passeHaut(380, fe);
      const embrun = passeHaut(380, fe);
      const eclat = resonateur(2100, 0.7, fe);
      const grondement = brun(alea);
      const rond = passeBas(160, fe);
      const fremit = houle(alea, [0.137, 0.09, 0.238], [0.12, 0.08, 0.1]);
      const pas = Math.round(fe / 4);
      for (let i = 0; i < canaux[0]!.length; i++) {
        const x = blanc(alea);
        const m = fremit(i / fe) * (0.9 * clair(x) + 0.7 * eclat(x)) + 0.6 * rond(grondement());
        // Un peu de l'eau éclabousse de l'autre côté : la chute a de la largeur.
        ajouter(canaux, i, m, g, d);
        ajouter(canaux, i, 0.12 * embrun(blanc(alea)), d, g);
        if (i % pas === pas - 1) yield;
      }
      for (let t = 0; t < duree; t += -Math.log(1 - 0.999 * tirer(alea)) / 60) {
        bulle(canaux, fe, {
          debut: t,
          frequence: 1500 + 2500 * tirer(alea),
          duree: 0.001 + 0.002 * tirer(alea),
          gain: 0.2 + 0.3 * tirer(alea),
          position: PLACES[zone] + 0.3 * (tirer(alea) - 0.5),
          pente: 0.3,
        });
      }
      yield* normaliserParEtapes(canaux, 0.6);
    },
  };
}

// ——— La voûte

/** Le poids du plomb, face à la pierre, dans le son d'une conduite posée. */
const LEST = 0.45;

/** La boucle de la voûte, en secondes : sa durée moins son raccord. Tout ce qui y sonne y revient. */
const BOUCLE_VOUTE = 12;
/** La note de la voûte, en hertz : 741 cycles par boucle, grave, sous la voix. */
export const NOTE_VOUTE = 741 / BOUCLE_VOUTE;
/** Les partiels de la voûte, du grave à l'aigu : des multiples de la note, de plus en plus faibles. */
const PARTIELS = [
  { rang: 1, force: 1, periode: 12 },
  { rang: 2, force: 0.5, periode: 6 },
  { rang: 3, force: 0.32, periode: 4 },
  { rang: 4, force: 0.2, periode: 3 },
  { rang: 5, force: 0.1, periode: 12 },
  { rang: 6, force: 0.06, periode: 6 },
] as const;

/**
 * La salle voûtée qui résonne : une note grave et tenue, faite de ses partiels, qui respire en six
 * secondes. Une seconde fondamentale, d'un cycle de plus par boucle, la fait gonfler et retomber en
 * douze. Tout y revient au bout de la boucle : elle se raccorde sans couture. Sous elle, l'eau de la
 * citerne, et quelques gouttes que la voûte renvoie.
 */
function voute(): SonCalcule {
  const duree = DUREES_SONS.voute;
  return {
    duree,
    stereo: true,
    frequence: 11025,
    raccord: duree - BOUCLE_VOUTE,
    *calculer(canaux, fe) {
      const alea = creerAlea(431);
      const n = canaux[0]!.length;
      const note = new Float32Array(n);
      const phases = PARTIELS.map(() => 2 * Math.PI * tirer(alea));
      const balancements = PARTIELS.map(() => 2 * Math.PI * tirer(alea));
      const souffle = 2 * Math.PI * tirer(alea);
      const pas = Math.round(fe / 4);
      for (let i = 0; i < n; i++) {
        const t = i / fe;
        let x = 0.3 * Math.sin(2 * Math.PI * ((741 + 1) / BOUCLE_VOUTE) * t);
        PARTIELS.forEach((p, k) => {
          const balance = 1 + 0.2 * Math.sin((2 * Math.PI * t) / p.periode + balancements[k]!);
          x += p.force * balance * Math.sin(2 * Math.PI * NOTE_VOUTE * p.rang * t + phases[k]!);
        });
        note[i] = x * (0.85 + 0.15 * Math.sin((2 * Math.PI * t) / 6 + souffle));
        if (i % pas === pas - 1) yield;
      }
      // La note vient de la citerne, à droite ; la salle la renvoie, plus tard et plus bas, partout.
      const [g, d] = panoramique(PLACE_CITERNE);
      const salle = Math.round(0.031 * fe);
      const boucle = Math.round(BOUCLE_VOUTE * fe);
      const eau = brun(alea);
      const sourde = passeBas(200, fe);
      for (let i = 0; i < n; i++) {
        // Avant le début, le renvoi prend la fin de la boucle : la note y revient.
        const renvoi = 0.45 * note[i >= salle ? i - salle : i - salle + boucle]!;
        const fond = 0.12 * sourde(eau());
        ajouter(canaux, i, g * note[i]! + renvoi + fond, 1, 0);
        ajouter(canaux, i, d * note[i]! + 0.5 * renvoi + fond, 0, 1);
        if (i % pas === pas - 1) yield;
      }
      // Quelques gouttes tombent dans la citerne, et la voûte les renvoie, d'un côté puis de l'autre.
      for (let k = 0; k < 5; k++) {
        const debut = 0.5 + (BOUCLE_VOUTE - 1.5) * tirer(alea);
        const frequence = 600 + 500 * tirer(alea);
        [1, 0.4, 0.16].forEach((force, r) => {
          bulle(canaux, fe, {
            debut: debut + 0.37 * r,
            frequence,
            duree: 0.012,
            gain: 0.12 * force,
            position: r % 2 === 0 ? PLACE_CITERNE : -0.3,
            pente: 0.5,
          });
        });
      }
      yield* normaliserParEtapes(canaux, 0.55);
    },
  };
}

/**
 * Les sons du réseau, que la vue joue par `son` (fiche, § 6). Les gestes se calculent à 22 kHz ;
 * l'eau, à 16 kHz, et la voûte, qui n'a que du grave, à 11 kHz, par étapes, sans figer l'image.
 */
export const SONS_RESEAU: Readonly<Record<SonReseau, SourceSon>> = {
  // Le filet : de l'eau mince dans un tube de plomb. Des bulles serrées, claires, et le souffle du
  // tube, qui sonne sur deux notes. Au milieu, sans largeur.
  filet: {
    duree: DUREES_SONS.filet,
    frequence: 16000,
    raccord: 1.5,
    *calculer(canaux, fe) {
      const alea = creerAlea(401);
      const canal = canaux[0]!;
      const tube = resonateur(1150, 5, fe);
      const tube2 = resonateur(2350, 7, fe);
      const vague = houle(alea, [1.5, 0.9], [0.15, 0.1]);
      const pas = Math.round(fe / 4);
      for (let i = 0; i < canal.length; i++) {
        const x = blanc(alea);
        canal[i] = 0.12 * vague(i / fe) * (tube(x) + 0.5 * tube2(x));
        if (i % pas === pas - 1) yield;
      }
      for (let t = 0; t < DUREES_SONS.filet; t += -Math.log(1 - 0.999 * tirer(alea)) / 26) {
        bulle(canaux, fe, {
          debut: t,
          frequence: 900 + 1500 * tirer(alea),
          duree: 0.004 + 0.006 * tirer(alea),
          gain: 0.15 + 0.25 * tirer(alea),
          position: 0,
          pente: 0.6,
        });
      }
      yield* normaliserParEtapes(canaux, 0.6);
    },
  },
  // Le courant : l'eau pleine des conduites de pierre. Un bruit sourd qui sonne creux, comme l'air
  // d'un long tube, sur une note un peu différente à gauche et à droite, sur toute la largeur ; un
  // grondement dessous, et une houle lente.
  courant: {
    duree: DUREES_SONS.courant,
    stereo: true,
    frequence: 16000,
    raccord: 2,
    *calculer(canaux, fe) {
      const alea = creerAlea(409);
      const vague = houle(alea, [6, 3, 2], [0.12, 0.07, 0.03]);
      const pas = Math.round(fe / 4);
      for (const [c, canal] of canaux.entries()) {
        const b1 = passeBas(1600, fe);
        const b2 = passeBas(1600, fe);
        const conduit = peigne(c === 0 ? 91 : 94, 0.72, fe);
        const grondement = brun(alea);
        const rond = passeBas(140, fe);
        for (let i = 0; i < canal.length; i++) {
          const x = b2(b1(blanc(alea)));
          const y = 0.5 * x + 0.35 * conduit(x);
          canal[i] = vague(i / fe + 0.4 * c) * y + 0.5 * rond(grondement());
          if (i % pas === pas - 1) yield;
        }
      }
      yield* normaliserParEtapes(canaux, 0.6);
    },
  },
  "agite-gauche": agite("gauche", 411),
  "agite-milieu": agite("milieu", 419),
  "agite-droite": agite("droite", 421),
  "chute-gauche": chute("gauche", 423),
  "chute-milieu": chute("milieu", 427),
  "chute-droite": chute("droite", 429),
  voute: voute(),
  // Un cran de vanne : la roue de fer qui frotte et grince, de plus en plus lentement, sur trois
  // résonances de métal rouillé ; puis le cran tombe, sourd.
  grincement: {
    duree: DUREES_SONS.grincement,
    frequence: 22050,
    calculer(canaux, fe) {
      const alea = creerAlea(433);
      const canal = canaux[0]!;
      const metal = [resonateur(1040, 30, fe), resonateur(1630, 35, fe), resonateur(2870, 40, fe)];
      const roue = resonateur(410, 8, fe);
      let phase = 0;
      for (let i = 0; i < Math.round(0.34 * fe); i++) {
        const t = i / fe;
        // Le fer accroche et lâche, de 95 à 60 fois par seconde, jamais tout à fait régulièrement.
        phase += ((95 - 35 * (t / 0.34)) * (1 + 0.15 * blanc(alea))) / fe;
        const coup = phase >= 1 ? 1 : 0;
        if (coup) phase -= 1;
        const enveloppe = Math.min(1, t / 0.03) * (1 - lisse(t, 0.26, 0.34));
        const x = coup * enveloppe;
        canal[i] = 2.4 * metal[0]!(x) + 1.8 * metal[1]!(x) + 1 * metal[2]!(x) + 1.2 * roue(x);
      }
      const assise = resonateur(520, 12, fe);
      const corps = resonateur(180, 4, fe);
      const depart = Math.round(0.36 * fe);
      for (let i = 0; i < Math.round(0.12 * fe); i++) {
        const t = i / fe;
        const x = blanc(alea) * Math.min(1, t / 0.001) * Math.exp(-t / 0.006);
        const k = depart + i;
        if (k < canal.length) canal[k] = canal[k]! + 0.9 * assise(x) + 1.2 * corps(x);
      }
      finir(canaux, fe, 0.7);
    },
  },
  // La pierre et le plomb : un bloc qui glisse et se pose, lourd ; puis le plomb qu'on serre, mat,
  // deux fois, la seconde plus légère. Le plomb est mou : il sonne à peine.
  plomb: {
    duree: DUREES_SONS.plomb,
    frequence: 22050,
    calculer(canaux, fe) {
      const alea = creerAlea(439);
      const canal = canaux[0]!;
      const frottement = resonateur(900, 1.2, fe);
      for (let i = 0; i < Math.round(0.12 * fe); i++) {
        const t = i / fe;
        const x = blanc(alea) * lisse(t, 0, 0.1) * (0.6 + 0.4 * Math.abs(blanc(alea)));
        canal[i] = canal[i]! + 0.5 * frottement(x);
      }
      const sourd = passeBas(300, fe);
      const bloc = resonateur(95, 2.5, fe);
      const pose = Math.round(0.12 * fe);
      for (let i = 0; i < Math.round(0.3 * fe); i++) {
        const t = i / fe;
        const x = blanc(alea) * Math.min(1, t / 0.002) * Math.exp(-t / 0.03);
        canal[pose + i] = canal[pose + i]! + 2.6 * sourd(x) + 2 * bloc(x);
      }
      // Le plomb : trois partiels amortis, vite éteints, et le petit choc du collier.
      const PLOMB = [
        { frequence: 340, force: 1, tenue: 0.06 },
        { frequence: 870, force: 0.45, tenue: 0.035 },
        { frequence: 1490, force: 0.2, tenue: 0.02 },
      ];
      for (const [debut, force] of [
        [0.3, 1],
        [0.46, 0.5],
      ] as const) {
        const depart = Math.round(debut * fe);
        const choc = resonateur(2600, 2, fe);
        for (let i = 0; i < Math.round(0.3 * fe); i++) {
          const t = i / fe;
          const k = depart + i;
          if (k >= canal.length) break;
          let y = 0.4 * choc(blanc(alea) * Math.exp(-t / 0.0015));
          for (const p of PLOMB) {
            y += p.force * Math.exp(-t / p.tenue) * Math.sin(2 * Math.PI * p.frequence * t);
          }
          canal[k] = canal[k]! + LEST * force * y * Math.min(1, t / 0.0005);
        }
      }
      finir(canaux, fe, 0.7);
    },
  },
  // La mine de plomb : elle touche la page, puis trois traits secs et doux, de plus en plus légers,
  // avec le grain du papier.
  mine: {
    duree: DUREES_SONS.mine,
    frequence: 22050,
    calculer(canaux, fe) {
      const alea = creerAlea(443);
      const canal = canaux[0]!;
      const touche = resonateur(3200, 3, fe);
      for (let i = 0; i < Math.round(0.01 * fe); i++) {
        const t = i / fe;
        canal[i] = canal[i]! + 0.8 * touche(blanc(alea) * Math.exp(-t / 0.0008));
      }
      for (const [debut, fin, force] of [
        [0.01, 0.13, 1],
        [0.17, 0.27, 0.8],
        [0.32, 0.47, 0.65],
      ] as const) {
        const trait = resonateur(3600 + 500 * tirer(alea), 0.9, fe);
        const doux = passeBas(6000, fe);
        const grain = passeBas(150, fe);
        const depart = Math.round(debut * fe);
        const n = Math.round((fin - debut) * fe);
        for (let i = 0; i < n; i++) {
          const enveloppe = Math.sin((Math.PI * i) / n) ** 2;
          const papier = 0.6 + 8 * Math.abs(grain(blanc(alea)));
          const k = depart + i;
          canal[k] = canal[k]! + force * enveloppe * papier * doux(trait(blanc(alea)));
        }
      }
      finir(canaux, fe, 0.55);
    },
  },
};
