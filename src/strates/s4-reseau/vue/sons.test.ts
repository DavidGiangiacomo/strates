// Les sons du réseau (#97 ; fiche, § 6) : l'eau des conduites, un filet puis le courant ; l'eau qui
// s'agite dans un bassin qui monte, et la chute d'un déversoir, chacune de son côté du plan ; la voûte
// de la citerne en service ; le grincement d'une vanne, la pierre et le plomb d'une conduite posée,
// et la mine de plomb du carnet. Calculés, toujours les mêmes, et sans rien de commun avec ceux des
// autres couches (§ 12).
import { describe, expect, it } from "vitest";
import type { SonCalcule } from "../../../noyau/logique/types";
import { SONS_NOYAU } from "../../../noyau/ui/sons";
import { SONS_SURFACE } from "../../s1-surface/vue/sons";
import { SONS_CAVES } from "../../s2-caves/vue/sons";
import { SONS_ATELIER } from "../../s3-atelier/vue/sons";
import { SONS_DETTE } from "../../s6-dette/vue/sons";
import { SONS_LIT } from "../../s7-lit/vue/sons";
import { etatInitial } from "../logique/etat";
import {
  AMBIANCES,
  crans,
  DUREES_SONS,
  eauDesConduites,
  FONDUS,
  mine,
  NOTE_VOUTE,
  PLACE_CARNET,
  PLACES,
  placeDuTrace,
  plomb,
  SONS_RESEAU,
  volumesAmbiances,
  zoneDe,
  ZONES,
  type SonReseau,
} from "./sons";

const FE = 48000;
const source = (nom: SonReseau) => SONS_RESEAU[nom] as SonCalcule;
const frequence = (nom: SonReseau) => source(nom).frequence ?? FE;

/** Calcule un son, en menant ses étapes jusqu'au bout. */
function rendre(nom: SonReseau): Float32Array[] {
  const son = source(nom);
  const canaux = [...Array(son.stereo ? 2 : 1)].map(
    () => new Float32Array(Math.round(son.duree * frequence(nom))),
  );
  const retour = son.calculer(canaux, frequence(nom));
  if (retour) while (!retour.next().done);
  return canaux;
}
const RENDUS = new Map<SonReseau, Float32Array[]>();
const rendu = (nom: SonReseau) => {
  if (!RENDUS.has(nom)) RENDUS.set(nom, rendre(nom));
  return RENDUS.get(nom)!;
};
/** Les deux canaux mêlés, ou le seul. */
const mono = (canaux: Float32Array[]) => canaux[0]!.map((x, i) => x + (canaux[1]?.[i] ?? 0));
const efficace = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const tranche = (x: Float32Array, de: number, a: number, fe: number) =>
  x.subarray(Math.round(de * fe), Math.round(a * fe));
const crete = (canaux: Float32Array[]) =>
  Math.max(...canaux.map((c) => c.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
/** La corrélation des deux canaux : 1 s'ils sont les mêmes, 0 s'ils n'ont rien à voir. */
function correlation([g, d]: Float32Array[]): number {
  let gd = 0;
  let gg = 0;
  let dd = 0;
  for (let i = 0; i < g!.length; i++) {
    gd += g![i]! * d![i]!;
    gg += g![i]! ** 2;
    dd += d![i]! ** 2;
  }
  return gd / Math.sqrt(gg * dd);
}
/** La part de l'énergie sous `coupure` hertz, par un passe-bas à un pôle. */
function partGrave(x: Float32Array, coupure: number, fe: number): number {
  const a = 1 - Math.exp((-2 * Math.PI * coupure) / fe);
  let y = 0;
  let grave = 0;
  let tout = 0;
  for (const v of x) {
    y += a * (v - y);
    grave += y * y;
    tout += v * v;
  }
  return grave / tout;
}
/** L'énergie d'un son à une fréquence : la projection sur un sinus et un cosinus. */
function aLaFrequence(x: Float32Array, f: number, fe: number): number {
  let c = 0;
  let s = 0;
  for (let i = 0; i < x.length; i++) {
    c += x[i]! * Math.cos((2 * Math.PI * f * i) / fe);
    s += x[i]! * Math.sin((2 * Math.PI * f * i) / fe);
  }
  return Math.hypot(c, s) / x.length;
}

const NOMS = Object.keys(SONS_RESEAU) as SonReseau[];

describe("la banque du réseau", () => {
  it("n'a rien de commun avec les autres couches, ni avec le sol", () => {
    for (const autre of [
      SONS_NOYAU,
      SONS_SURFACE,
      SONS_CAVES,
      SONS_ATELIER,
      SONS_DETTE,
      SONS_LIT,
    ]) {
      for (const nom of NOMS) expect(Object.keys(autre)).not.toContain(nom);
    }
  });

  it("calcule chaque son à sa durée, sans silence ni dépassement, toujours le même", () => {
    for (const nom of NOMS) {
      const canaux = rendu(nom);
      expect(canaux[0]!.length, nom).toBe(Math.round(DUREES_SONS[nom] * frequence(nom)));
      expect(
        canaux.every((c) => c.every(Number.isFinite)),
        nom,
      ).toBe(true);
      expect(crete(canaux), nom).toBeGreaterThan(0.5);
      expect(crete(canaux), nom).toBeLessThanOrEqual(0.7 + 1e-6);
    }
    expect(rendre("plomb")).toEqual(rendu("plomb"));
  });

  it("fait des boucles de l'eau et de la voûte, calculées par étapes, sans figer l'image", () => {
    for (const nom of AMBIANCES) {
      const son = source(nom);
      expect(son.raccord, nom).toBeGreaterThan(0);
      const canaux = [...Array(son.stereo ? 2 : 1)].map(
        () => new Float32Array(Math.round(son.duree * frequence(nom))),
      );
      const etapes = son.calculer(canaux, frequence(nom));
      expect(etapes, nom).toBeDefined();
      let n = 0;
      while (!etapes!.next().done) n++;
      expect(n, nom).toBeGreaterThan(5);
      expect(FONDUS[nom], nom).toBeGreaterThan(0);
    }
    for (const nom of ["grincement", "plomb", "mine"] as const) {
      expect(source(nom).raccord, nom).toBeUndefined();
    }
  });
});

describe("l'eau des conduites", () => {
  it("est d'abord un filet, au milieu, qui bulle dans un tube de plomb", () => {
    expect(source("filet").stereo).toBeFalsy();
    const fe = frequence("filet");
    // Ses bulles et son tube sont clairs : peu de grave.
    expect(partGrave(rendu("filet")[0]!, 300, fe)).toBeLessThan(0.15);
  });

  it("puis le courant, creux, plus grave, sur toute la largeur", () => {
    const fe = frequence("courant");
    expect(correlation(rendu("courant"))).toBeLessThan(0.5);
    expect(partGrave(mono(rendu("courant")), 300, fe)).toBeGreaterThan(
      partGrave(rendu("filet")[0]!, 300, frequence("filet")),
    );
  });

  it("s'élargit à mesure que la ville reçoit : le courant gagne, le filet s'efface dessous", () => {
    expect(eauDesConduites(0)).toEqual({ filet: 0, courant: 0 });
    // À l'arrivée, dix pouces : le filet seul.
    const arrivee = eauDesConduites(10);
    expect(arrivee.filet).toBeGreaterThan(0.2);
    expect(arrivee.courant).toBe(0);
    const recus = [10, 4_000, 1_600_000, 640_000_000, 256e9, 150e12];
    const courants = recus.map((r) => eauDesConduites(r).courant);
    const filets = recus.map((r) => eauDesConduites(r).filet);
    for (let k = 1; k < recus.length; k++) {
      expect(courants[k]).toBeGreaterThanOrEqual(courants[k - 1]!);
      expect(filets[k]).toBeLessThanOrEqual(filets[k - 1]!);
    }
    expect(courants.at(-1)).toBeGreaterThan(0.45);
    expect(filets.at(-1)).toBeGreaterThan(0);
    expect(filets.at(-1)).toBeLessThan(0.1);
  });

  it("ne change pas à chaque instant d'une montée", () => {
    expect(eauDesConduites(1_600_000)).toEqual(eauDesConduites(1_650_000));
  });
});

describe("les bassins et les déversoirs", () => {
  it("sonnent de leur côté du plan", () => {
    expect(zoneDe("source1")).toBe("gauche");
    expect(zoneDe("bas")).toBe("gauche");
    expect(zoneDe("milieu")).toBe("milieu");
    expect(zoneDe("haut")).toBe("milieu");
    expect(zoneDe("citerne")).toBe("droite");
    expect(zoneDe("source6")).toBe("droite");
    for (const genre of ["agite", "chute"] as const) {
      const [g1, d1] = rendu(`${genre}-gauche`);
      const [g3, d3] = rendu(`${genre}-droite`);
      expect(efficace(g1!), genre).toBeGreaterThan(1.5 * efficace(d1!));
      expect(efficace(d3!), genre).toBeGreaterThan(1.5 * efficace(g3!));
      const [g2, d2] = rendu(`${genre}-milieu`);
      expect(efficace(g2!) / efficace(d2!), genre).toBeCloseTo(1, 0);
      // Les trois ne sont pas la même boucle déplacée.
      expect(mono(rendu(`${genre}-gauche`))).not.toEqual(mono(rendu(`${genre}-droite`)));
    }
    expect(PLACES.gauche).toBeLessThan(0);
    expect(PLACES.droite).toBeGreaterThan(0);
  });

  it("font entendre l'eau qui s'agite, sourde et par clapots, et la chute, claire et continue", () => {
    const fe = frequence("agite-milieu");
    const agitee = mono(rendu("agite-milieu"));
    const chute = mono(rendu("chute-milieu"));
    expect(partGrave(agitee, 500, fe)).toBeGreaterThan(partGrave(chute, 500, fe) + 0.2);
    // La chute ne s'arrête pas ; l'eau agitée va et vient.
    const parDixiemes = (x: Float32Array) =>
      [...Array(40)].map((_, k) => efficace(tranche(x, k / 10, (k + 1) / 10, fe)));
    const ecart = (x: Float32Array) => {
      const e = parDixiemes(x);
      return Math.min(...e) / Math.max(...e);
    };
    expect(ecart(chute)).toBeGreaterThan(0.5);
    expect(ecart(agitee)).toBeLessThan(ecart(chute));
  });

  it("se règlent sur l'état du réseau : un bassin qui monte s'agite, un déversoir qui coule chute", () => {
    const etat = etatInitial();
    const calme = volumesAmbiances(etat);
    for (const zone of ZONES) {
      expect(calme[`agite-${zone}`]).toBe(0);
      expect(calme[`chute-${zone}`]).toBe(0);
    }
    expect(calme.voute).toBe(0);
    // Le bassin bas monte : l'eau s'agite à gauche.
    etat.montees.bas = 10;
    expect(volumesAmbiances(etat)["agite-gauche"]).toBeGreaterThan(0);
    expect(volumesAmbiances(etat)["chute-gauche"]).toBe(0);
    // Son déversoir coule : la chute, à gauche, en plus.
    etat.signales.push("bas");
    expect(volumesAmbiances(etat)["chute-gauche"]).toBeGreaterThan(0);
    expect(volumesAmbiances(etat)["chute-milieu"]).toBe(0);
    // Une source qui déborde chute aussi, mais ne s'agite pas : elle n'a pas de bassin.
    etat.montees.source1 = 10;
    etat.signales.push("source1");
    const deux = volumesAmbiances(etat);
    expect(deux["chute-gauche"]).toBeGreaterThan(
      volumesAmbiances({ ...etat, signales: ["bas"] })["chute-gauche"],
    );
    expect(deux["agite-gauche"]).toBe(
      volumesAmbiances({ ...etat, montees: { bas: 10 } })["agite-gauche"],
    );
    expect(deux["chute-gauche"]).toBeLessThanOrEqual(0.5);
  });
});

describe("la voûte de la citerne", () => {
  it("résonne quand la citerne est en service, et son eau passe", () => {
    const etat = etatInitial();
    etat.citerne = true;
    etat.conduites.push({ trace: 13, calibre: 11, vanne: 1 });
    etat.debits[13] = 1e12;
    expect(volumesAmbiances(etat).voute).toBe(0);
    etat.chante = true;
    expect(volumesAmbiances(etat).voute).toBeGreaterThan(0);
    // Sa vanne fermée, rien ne passe : la voûte se tait.
    etat.debits[13] = 0;
    expect(volumesAmbiances(etat).voute).toBe(0);
    // Elle s'éveille lentement.
    expect(FONDUS.voute).toBeGreaterThan(FONDUS.filet);
  });

  it("tient une note grave, sous la voix, qui respire sans s'éteindre, à droite", () => {
    const fe = frequence("voute");
    const [g, d] = rendu("voute");
    const x = mono(rendu("voute"));
    expect(NOTE_VOUTE).toBeGreaterThan(50);
    expect(NOTE_VOUTE).toBeLessThan(80);
    expect(partGrave(x, 400, fe)).toBeGreaterThan(0.85);
    // La note domine : bien plus que ce qui l'entoure.
    const surLaNote = aLaFrequence(tranche(x, 0, 6, fe), NOTE_VOUTE, fe);
    const aCote = aLaFrequence(tranche(x, 0, 6, fe), NOTE_VOUTE * 1.5, fe);
    expect(surLaNote).toBeGreaterThan(5 * aCote);
    // Tenue : seconde après seconde, elle ne tombe jamais au silence.
    const parSeconde = [...Array(12)].map((_, k) => efficace(tranche(x, k, k + 1, fe)));
    expect(Math.min(...parSeconde) / Math.max(...parSeconde)).toBeGreaterThan(0.35);
    expect(efficace(d!)).toBeGreaterThan(efficace(g!));
  });

  it("revient sur elle-même au bout de sa boucle : elle se raccorde sans couture", () => {
    const fe = frequence("voute");
    const boucle = DUREES_SONS.voute - source("voute").raccord!;
    const x = mono(rendu("voute"));
    const debut = tranche(x, 1, 1.5, fe);
    const apres = tranche(x, 1 + boucle, 1.5 + boucle, fe);
    const ecart = efficace(debut.map((v, i) => v - apres[i]!));
    expect(ecart).toBeLessThan(0.35 * efficace(debut));
  });
});

describe("les gestes", () => {
  it("font grincer une vanne d'un cran par quart, du côté de sa conduite", () => {
    expect(crans(1, 0.75, 2)).toHaveLength(1);
    const fermee = crans(1, 0, 2);
    expect(fermee).toHaveLength(4);
    expect(fermee.map((r) => r.dans)).toEqual([0, 0.3, 0.6, 0.9].map((x) => expect.closeTo(x, 6)));
    expect(new Set(fermee.map((r) => r.vitesse)).size).toBe(4);
    // Elle grince un peu plus haut quand elle s'ouvre.
    expect(crans(0, 0.25, 2)[0]!.vitesse).toBeGreaterThan(crans(0.25, 0, 2)[0]!.vitesse!);
    // La conduite 2 descend du bassin bas, à gauche ; la grande conduite, de la citerne, à droite.
    expect(crans(1, 0.75, 2)[0]!.panoramique).toBeLessThan(0);
    expect(crans(1, 0.75, 13)[0]!.panoramique).toBeGreaterThan(0);
    expect(placeDuTrace(99)).toBe(0);
  });

  it("font sonner la vanne comme un fer qui frotte, puis un cran qui tombe", () => {
    const fe = frequence("grincement");
    const [x] = rendu("grincement");
    const frotte = efficace(tranche(x!, 0.05, 0.25, fe));
    expect(frotte).toBeGreaterThan(0.05);
    expect(efficace(tranche(x!, 0.36, 0.4, fe))).toBeGreaterThan(0.5 * frotte);
    expect(efficace(tranche(x!, 0.47, 0.5, fe))).toBeLessThan(0.3 * frotte);
  });

  it("posent la pierre puis le plomb, plus graves à mesure que le calibre monte", () => {
    const fe = frequence("plomb");
    const [x] = rendu("plomb");
    const pierre = tranche(x!, 0.12, 0.25, fe);
    const metal = tranche(x!, 0.3, 0.4, fe);
    expect(partGrave(pierre, 300, fe)).toBeGreaterThan(partGrave(metal, 300, fe));
    expect(efficace(metal)).toBeGreaterThan(0.05);
    expect(plomb(1, 2).vitesse).toBeGreaterThan(plomb(8, 2).vitesse!);
    expect(plomb(15, 13).vitesse).toBeGreaterThanOrEqual(0.6);
    expect(plomb(15, 13).panoramique).toBeGreaterThan(0);
  });

  it("écrivent au carnet à la mine de plomb : des traits doux, à droite, après le geste", () => {
    const fe = frequence("mine");
    const [x] = rendu("mine");
    expect(crete([x!])).toBeLessThan(0.6);
    // Trois traits, séparés de silences.
    expect(efficace(tranche(x!, 0.14, 0.16, fe))).toBeLessThan(
      0.2 * efficace(tranche(x!, 0.05, 0.09, fe)),
    );
    expect(partGrave(x!, 1000, fe)).toBeLessThan(0.2);
    expect(mine(3).panoramique).toBe(PLACE_CARNET);
    expect(mine(3).dans).toBeGreaterThan(0);
    expect(mine(3).vitesse).not.toBe(mine(4).vitesse);
  });
});
