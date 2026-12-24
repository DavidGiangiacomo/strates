// Les sons du chœur (#100 ; fiche, § 6) : des corps dans une nef de pierre. Le chant est à part
// (chant.ts) : c'est lui, la musique ; ici, il n'y a que ceux qui viennent, et le lieu.
// - Un rang qui prend place : des pieds nus sur le pavement, qui sonne creux : sous la nef, de l'argile.
// - Un pupitre qui entre : plusieurs marcheurs, venus du porche, à droite.
// - Un pupitre qui s'écoute : une inspiration, retenue. La lueur qui retombe : un soupir.
// - Le point d'orgue : la pierre se met à sonner, sur la note du bourdon, et s'éteint lentement.
// - La foule au porche, en boucle : une rumeur sans voyelle, des étoffes et des pieds.
// - La voûte qui se ferme : la clé glisse, et tombe à sa place.
// Tout résonne dans la même salle. Ils sont calculés, sans fichier, et n'ont rien de commun avec ceux
// des autres couches (§ 12).
import { creerAlea, tirer, type EtatAlea } from "../../../noyau/logique/alea";
import type { ReglageEffet, SourceSon } from "../../../noyau/logique/types";
import {
  ajouter,
  bandeVariable,
  blanc,
  brun,
  finir,
  normaliserParEtapes,
  panoramique,
  passeBas,
  passeHaut,
  resonateur,
} from "../../../noyau/plateforme/synthese";
import type { EtatChoeur } from "../logique/etat";
import { LUEUR } from "../logique/regles";
import { BOURDON, placeDe } from "./chant";

export type SonChoeur =
  "foule" | "nef" | "pas" | "entree" | "inspiration" | "soupir" | "pierre" | "cle";

/** Les durées des sons, en secondes. */
export const DUREES_SONS: Readonly<Record<SonChoeur, number>> = {
  foule: 18,
  nef: 18,
  pas: 2.2,
  entree: 3.4,
  inspiration: 1.8,
  soupir: 2.6,
  pierre: 6,
  cle: 5,
};

/** Quand la clé tombe à sa place, après le début du son, en secondes : la voûte finit de se tracer. */
export const TOMBE = 2.3;
/** Ceux qu'on entend murmurer au porche ; la moitié écoute pendant que l'autre parle. */
const MURMURES = 14;

// ——— Ce qu'on entend, et quand

/** Les sons qui durent. */
export const AMBIANCES = ["nef", "foule"] as const;
export type AmbianceChoeur = (typeof AMBIANCES)[number];
/** Le temps qu'il leur faut pour changer de volume, en secondes. */
export const FONDUS: Readonly<Record<AmbianceChoeur, number>> = { nef: 2, foule: 2.5 };
/** La foule, quand elle attend, et quand elle se tait pour écouter l'accord. */
export const VOLUMES_FOULE = { attend: 0.24, ecoute: 0.09 } as const;
export const VOLUME_NEF = 0.16;

/** La foule vient avec le point d'orgue, et repart au seuil ; quand l'accord est plein, elle écoute. */
export function volumesAmbiances(
  presse: boolean,
  plein: boolean,
): Readonly<Record<AmbianceChoeur, number>> {
  return {
    nef: VOLUME_NEF,
    foule: !presse ? 0 : plein ? VOLUMES_FOULE.ecoute : VOLUMES_FOULE.attend,
  };
}

/** Un rang qui prend place : les pas du pupitre, de son côté de la nef, plus lourds s'il est large. */
export function pas(pupitre: number, pupitres: number, rangs: number): ReglageEffet {
  return {
    volume: 0.5,
    vitesse: Math.max(0.8, 1.06 - 0.012 * rangs) * (1 + 0.03 * Math.sin(2.3 * rangs)),
    panoramique: placeDe(pupitre, pupitres),
  };
}

/** La lueur retombe : un soupir, d'autant plus fort qu'elle était montée haut. À peine levée, rien. */
export function soupir(lueur: number): ReglageEffet | null {
  const part = Math.min(1, lueur / LUEUR);
  return part < 0.05 ? null : { volume: 0.1 + 0.24 * part, vitesse: 1.08 - 0.12 * part };
}

/** Ce que l'oreille retient de la nef, d'un instant au suivant. */
export interface Instant {
  rangs: readonly number[];
  ecoutes: readonly boolean[];
  lueur: number;
  orgue: boolean;
  fermee: boolean;
}
export const instantDe = (etat: Readonly<EtatChoeur>): Instant => ({
  rangs: etat.pupitres.map((p) => p.rangs),
  ecoutes: etat.pupitres.map((p) => p.ecoute),
  lueur: etat.lueur,
  orgue: etat.orgue,
  fermee: etat.seuilA !== null,
});

/** Les bruits de ce qui vient de changer : ceux qui viennent, ce qui retombe, la pierre qui répond. */
export function bruits(avant: Instant, apres: Instant): [SonChoeur, ReglageEffet][] {
  const n = apres.rangs.length;
  const entendus: [SonChoeur, ReglageEffet][] = [];
  if (n > avant.rangs.length) entendus.push(["entree", { volume: 0.45 }]);
  avant.rangs.forEach((rangs, i) => {
    if (apres.rangs[i]! > rangs) entendus.push(["pas", pas(i, n, apres.rangs[i]!)]);
    if (apres.ecoutes[i] && !avant.ecoutes[i]) {
      entendus.push(["inspiration", { volume: 0.2, panoramique: placeDe(i, n) }]);
    }
  });
  const orgue = apres.orgue && !avant.orgue;
  if (orgue) entendus.push(["pierre", { volume: 0.5 }]);
  // Sous le point d'orgue, le soupir se perdrait.
  const tombe = apres.lueur < avant.lueur && !orgue ? soupir(avant.lueur) : null;
  if (tombe) entendus.push(["soupir", tombe]);
  if (apres.fermee && !avant.fermee) entendus.push(["cle", { volume: 0.8 }]);
  return entendus;
}

// ——— La salle

/**
 * La nef : quatre lignes à retard par côté, qui se nourrissent d'elles-mêmes et s'assourdissent, puis
 * deux passe-tout qui brouillent l'écho. La pierre rend le son deux secondes, de tous les côtés.
 */
function salle(fe: number, tenue = 2): (x: number) => [gauche: number, droite: number] {
  const RETARDS = [
    [0.0297, 0.0371, 0.0411, 0.0437],
    [0.0311, 0.0359, 0.0423, 0.0449],
  ];
  const cotes = RETARDS.map((retards, cote) => ({
    lignes: retards.map((r) => ({
      ligne: new Float32Array(Math.round(r * fe)),
      retour: 10 ** ((-3 * r) / tenue),
      sourd: passeBas(2600, fe),
      i: 0,
    })),
    brouilles: [0.0051 + 0.0004 * cote, 0.0017 + 0.0002 * cote].map((r) => ({
      ligne: new Float32Array(Math.round(r * fe)),
      i: 0,
    })),
  }));
  const rendre = ({ lignes, brouilles }: (typeof cotes)[number], x: number): number => {
    let y = 0;
    for (const l of lignes) {
      const sortie = l.ligne[l.i]!;
      l.ligne[l.i] = x + l.retour * l.sourd(sortie);
      l.i = (l.i + 1) % l.ligne.length;
      y += sortie / 4;
    }
    for (const b of brouilles) {
      const retard = b.ligne[b.i]!;
      const entree = y + 0.6 * retard;
      b.ligne[b.i] = entree;
      b.i = (b.i + 1) % b.ligne.length;
      y = retard - 0.6 * entree;
    }
    return y;
  };
  return (x) => [rendre(cotes[0]!, x), rendre(cotes[1]!, x)];
}

/** Fait sonner dans la nef ce qui est déjà écrit, en cédant la main : `part` règle la distance. */
function* resonner(
  canaux: Float32Array[],
  fe: number,
  part: number,
  tenue?: number,
): Generator<void> {
  const nef = salle(fe, tenue);
  const [g, d] = canaux as [Float32Array, Float32Array];
  const pas = Math.round(fe / 4);
  for (let i = 0; i < g.length; i++) {
    const [eg, ed] = nef((g[i]! + d[i]!) / 2);
    g[i] = g[i]! + part * eg;
    d[i] = d[i]! + part * ed;
    if (i % pas === pas - 1) yield;
  }
}

// ——— Les corps

/** Monte de 0 à 1 entre `de` et `a`, en douceur. */
const lisse = (t: number, de: number, a: number): number => {
  const u = Math.min(1, Math.max(0, (t - de) / (a - de)));
  return u * u * (3 - 2 * u);
};

/**
 * Un pied nu qui se pose : le talon, sourd ; la plante, un bruit de peau ; et le carreau d'argile, qui
 * répond d'un petit coup creux.
 */
function pied(
  canaux: Float32Array[],
  fe: number,
  alea: EtatAlea,
  o: { debut: number; force: number; position: number },
): void {
  const [g, d] = panoramique(o.position);
  const depart = Math.round(o.debut * fe);
  const grave = 78 + 26 * tirer(alea);
  // Deux notes par carreau : creux dessous, il sonne comme un pot retourné.
  const note = 430 + 260 * tirer(alea);
  const argile = resonateur(note, 9, fe);
  const creux = resonateur(2.3 * note, 7, fe);
  const peau = passeBas(1500, fe);
  const sansGrave = passeHaut(220, fe);
  const plante = 0.035 + 0.02 * tirer(alea);
  let phase = 0;
  for (let i = 0; i < Math.round(0.28 * fe); i++) {
    const t = i / fe;
    phase += (2 * Math.PI * grave * (1 + 0.6 * Math.exp(-t / 0.015))) / fe;
    const talon = Math.sin(phase) * Math.exp(-t / 0.045) * Math.min(1, t / 0.003);
    const b = blanc(alea);
    const frotte = (t0: number, tau: number) =>
      t < t0 ? 0 : Math.min(1, (t - t0) / 0.004) * Math.exp(-(t - t0) / tau);
    const bruit = b * (0.6 * frotte(0, 0.012) + 0.45 * frotte(plante, 0.028));
    const x = 0.2 * talon + 0.9 * sansGrave(peau(bruit)) + 2.4 * argile(bruit) + creux(bruit);
    ajouter(canaux, depart + i, o.force * x, g, d);
  }
}

/** Un souffle de plusieurs poitrines : un bruit dont la hauteur glisse, sans jamais dire une voyelle. */
function* souffler(
  canaux: Float32Array[],
  fe: number,
  alea: EtatAlea,
  o: {
    bouches: number;
    volume: (t: number) => number;
    hauteur: (t: number) => number;
    largeur: number;
  },
): Generator<void> {
  for (let k = 0; k < o.bouches; k++) {
    const [g, d] = panoramique(o.largeur * ((2 * k) / Math.max(1, o.bouches - 1) - 1));
    const bande = bandeVariable(0.9, fe);
    const doux = passeBas(2600, fe);
    const ecart = 1 + 0.25 * (tirer(alea) - 0.5);
    const retard = 0.07 * tirer(alea);
    let f = 0;
    for (let i = 0; i < canaux[0]!.length; i++) {
      const t = i / fe - retard;
      if (i % 32 === 0) f = ecart * o.hauteur(Math.max(0, t));
      const v = o.volume(t);
      const x = doux(bande(blanc(alea), f));
      if (v > 0) ajouter(canaux, i, v * x, g, d);
    }
    yield;
  }
}

/** Les sons du chœur, que la vue joue par `son` (fiche, § 6). */
export const SONS_CHOEUR: Readonly<Record<SonChoeur, SourceSon>> = {
  // La foule : des gens qui attendent dehors. Ils murmurent, et l'on n'en entend que le souffle ; des
  // pieds changent d'appui. Rien ne s'y distingue, et aucune voix n'y est posée : la voix est au chœur.
  foule: {
    duree: DUREES_SONS.foule,
    stereo: true,
    frequence: 16000,
    raccord: 2,
    *calculer(canaux, fe) {
      const alea = creerAlea(521);
      const n = canaux[0]!.length;
      const pas = Math.round(fe / 4);
      for (let k = 0; k < MURMURES; k++) {
        const loin = tirer(alea);
        const [g, d] = panoramique(-0.2 + 1.1 * tirer(alea));
        const [bas, haut] = [bandeVariable(5, fe), bandeVariable(7, fe)];
        const siffle = passeHaut(3600, fe);
        const porte = passeBas(4200 - 2600 * loin, fe);
        const gain = 0.3 + 0.7 * (1 - loin);
        // Il parle par bribes, tout bas : quelques syllabes, puis il écoute. Chaque syllabe a sa forme,
        // et parfois une consonne qui siffle : c'est à cela qu'on reconnaît des gens, et non de l'eau.
        let parle = k % 2 === 0;
        let bascule = 2.5 * tirer(alea);
        let syllabe = 0;
        let duree = 0.2;
        let force = 0;
        let sifflante = 0;
        let [f1, f2] = [500, 1500];
        for (let i = 0; i < n; i++) {
          const t = i / fe;
          if (t >= syllabe + duree) {
            if (t >= bascule) {
              parle = !parle;
              bascule = t + (parle ? 0.9 + 1.6 * tirer(alea) : 0.8 + 2.6 * tirer(alea));
            }
            syllabe = t;
            duree = 0.13 + 0.14 * tirer(alea);
            force = parle ? 0.35 + 0.65 * tirer(alea) : 0;
            sifflante = tirer(alea) < 0.3 ? 0.35 : 0;
            f1 = 380 + 420 * tirer(alea);
            f2 = 1000 + 1300 * tirer(alea);
          }
          const u = (t - syllabe) / duree;
          const forme = force * Math.sin(Math.PI * u) ** 1.5;
          const attaque = force * sifflante * Math.max(0, 1 - u / 0.4);
          const b = blanc(alea);
          const x = forme * (bas(b, f1) + 0.7 * haut(b, f2)) + 0.5 * attaque * siffle(b);
          ajouter(canaux, i, gain * porte(x), g, d);
          if (i % pas === pas - 1) yield;
        }
      }
      // Les pieds et les étoffes, plus bas que les murmures.
      for (let t = 0.2; t < DUREES_SONS.foule; t += 0.25 + 0.9 * tirer(alea)) {
        pied(canaux, fe, alea, {
          debut: t,
          force: 0.15 + 0.2 * tirer(alea),
          position: -0.1 + tirer(alea),
        });
      }
      yield* resonner(canaux, fe, 0.5, 1.4);
      yield* normaliserParEtapes(canaux, 0.6);
    },
  },
  // L'air de la nef : la pierre qui respire, très bas, sans une note.
  nef: {
    duree: DUREES_SONS.nef,
    stereo: true,
    frequence: 11025,
    raccord: 2,
    *calculer(canaux, fe) {
      const alea = creerAlea(523);
      const pas = Math.round(fe / 4);
      for (const cote of [0, 1]) {
        const grave = brun(alea);
        const [sansSouffle, sombre] = [passeHaut(70, fe), passeBas(380, fe)];
        const [doux, plusDoux] = [passeBas(300, fe), passeBas(300, fe)];
        const [a, b] = [resonateur(196, 3, fe), resonateur(331, 3, fe)];
        const phase = 2 * Math.PI * tirer(alea);
        for (let i = 0; i < canaux[0]!.length; i++) {
          const t = i / fe;
          // Seize et huit secondes : la houle retombe juste à la fin de la boucle.
          const houle =
            0.7 +
            0.2 * Math.sin((2 * Math.PI * t) / 16 + phase) +
            0.1 * Math.sin((2 * Math.PI * t) / 8);
          const x = sombre(sansSouffle(grave()));
          const w = 0.2 * plusDoux(doux(blanc(alea)));
          ajouter(canaux, i, houle * (0.5 * x + w + 0.8 * a(w) + 0.5 * b(w)), 1 - cote, cote);
          if (i % pas === pas - 1) yield;
        }
      }
      yield* normaliserParEtapes(canaux, 0.6);
    },
  },
  // Un rang qui prend place : quatre pas, puis deux petits, pour s'aligner.
  pas: {
    duree: DUREES_SONS.pas,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(541);
      for (const [debut, force] of [
        [0.01, 0.8],
        [0.27, 1],
        [0.52, 0.85],
        [0.75, 0.95],
        [0.98, 0.5],
        [1.07, 0.4],
      ] as const) {
        pied(canaux, fe, alea, { debut, force, position: 0.3 * (tirer(alea) - 0.5) });
      }
      yield* resonner(canaux, fe, 0.45);
      finir(canaux, fe, 0.7);
    },
  },
  // Un pupitre qui entre : trois marcheurs, du porche à leur baie, et l'on s'arrête presque ensemble.
  entree: {
    duree: DUREES_SONS.entree,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(547);
      for (const [depart, cadence, force] of [
        [0.01, 0.3, 1],
        [0.13, 0.33, 0.7],
        [0.24, 0.29, 0.6],
      ] as const) {
        for (let k = 0; depart + k * cadence < 1.75; k++) {
          const debut = depart + k * cadence + 0.02 * (tirer(alea) - 0.5);
          pied(canaux, fe, alea, {
            debut,
            // Ils viennent de loin.
            force: force * (0.45 + 0.55 * lisse(debut, 0, 1)),
            position: 0.95 - 0.4 * lisse(debut, 0, 1.7),
          });
        }
        yield;
      }
      yield* resonner(canaux, fe, 0.6);
      finir(canaux, fe, 0.7);
    },
  },
  // Un pupitre apprend à s'écouter : tous inspirent, et retiennent leur souffle.
  inspiration: {
    duree: DUREES_SONS.inspiration,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(557);
      yield* souffler(canaux, fe, alea, {
        bouches: 5,
        volume: (t) => lisse(t, 0, 0.55) * (1 - lisse(t, 0.6, 0.74)),
        hauteur: (t) => 620 + 900 * lisse(t, 0, 0.7),
        largeur: 0.35,
      });
      yield* resonner(canaux, fe, 0.35, 1.4);
      finir(canaux, fe, 0.6);
    },
  },
  // La lueur retombe : un soupir, du haut vers le bas, qui se perd dans la nef.
  soupir: {
    duree: DUREES_SONS.soupir,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(563);
      yield* souffler(canaux, fe, alea, {
        bouches: 7,
        volume: (t) => lisse(t, 0, 0.16) * (1 - lisse(t, 0.25, 1.5)),
        hauteur: (t) => 1150 - 780 * lisse(t, 0, 1.3),
        largeur: 0.8,
      });
      yield* resonner(canaux, fe, 0.5);
      finir(canaux, fe, 0.6);
    },
  },
  // Le point d'orgue : la pierre prend la note du bourdon, une octave plus bas, et la garde.
  pierre: {
    duree: DUREES_SONS.pierre,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(569);
      const n = canaux[0]!.length;
      const coup = passeBas(300, fe);
      // Les partiels de la note, chacun un peu plus d'un côté que de l'autre, et le grave le plus long.
      const partiels = [
        [1, 0.7, 1.9],
        [2, 0.8, 1.7],
        [3, 0.4, 1.3],
        [4, 0.3, 1],
        [6, 0.14, 0.7],
        [8, 0.08, 0.5],
      ] as const;
      for (const [rang, force, tau] of partiels) {
        const f = (BOURDON / 2) * rang;
        const [g, d] = panoramique(0.5 * (tirer(alea) - 0.5));
        const phase = 2 * Math.PI * tirer(alea);
        for (let i = 0; i < n; i++) {
          const t = i / fe;
          const enveloppe = Math.min(1, t / 0.03) * Math.exp(-t / tau);
          ajouter(canaux, i, force * enveloppe * Math.sin(2 * Math.PI * f * t + phase), g, d);
        }
        yield;
      }
      for (let i = 0; i < Math.round(0.2 * fe); i++) {
        const t = i / fe;
        ajouter(canaux, i, 2 * coup(blanc(alea)) * Math.min(1, t / 0.002) * Math.exp(-t / 0.03));
      }
      yield* resonner(canaux, fe, 0.3, 2.6);
      finir(canaux, fe, 0.7);
    },
  },
  // La voûte se ferme : la clé glisse entre les pierres, puis tombe à sa place, et toute la nef répond.
  cle: {
    duree: DUREES_SONS.cle,
    stereo: true,
    frequence: 22050,
    *calculer(canaux, fe) {
      const alea = creerAlea(571);
      const n = canaux[0]!.length;
      const racle = resonateur(340, 1.4, fe);
      const clair = passeBas(1300, fe);
      let grain = 0;
      for (let i = 0; i < Math.round(TOMBE * fe); i++) {
        const t = i / fe;
        // La pierre accroche et lâche : le bruit vient par grains, de plus en plus serrés.
        if (i % Math.round(fe / 90) === 0) grain = 0.3 + 0.7 * tirer(alea) ** 2;
        const v = lisse(t, 0.05, 0.5) * (1 - lisse(t, TOMBE - 0.12, TOMBE)) * grain;
        const x = clair(blanc(alea));
        ajouter(canaux, i, 0.8 * v * (racle(x) + 0.4 * x));
      }
      yield;
      let phase = 0;
      const eclat = passeBas(900, fe);
      const depart = Math.round(TOMBE * fe);
      for (let i = 0; depart + i < n && i < Math.round(1.2 * fe); i++) {
        const t = i / fe;
        phase += (2 * Math.PI * (58 + 40 * Math.exp(-t / 0.03))) / fe;
        const sourd =
          (Math.sin(phase) + 0.5 * Math.sin(3.1 * phase)) * Math.exp(-t / 0.16) +
          0.35 * Math.sin(6.7 * phase) * Math.exp(-t / 0.06);
        const choc = eclat(blanc(alea)) * Math.exp(-t / 0.025);
        ajouter(canaux, depart + i, Math.min(1, t / 0.002) * (0.6 * sourd + 2.6 * choc));
      }
      yield* resonner(canaux, fe, 0.7, 2.8);
      finir(canaux, fe, 0.75);
    },
  },
};
