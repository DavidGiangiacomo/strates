// Les sons du chœur (#100 ; fiche, § 6) : des pas sur le pavement, une inspiration, un soupir, la pierre
// au point d'orgue, la foule au porche, l'air de la nef, et la clé de voûte. Calculés, toujours les
// mêmes, et sans rien de commun avec ceux des autres couches (§ 12).
import { describe, expect, it } from "vitest";
import type { SonCalcule } from "../../../noyau/logique/types";
import { SONS_NOYAU } from "../../../noyau/ui/sons";
import { SONS_SURFACE } from "../../s1-surface/vue/sons";
import { SONS_CAVES } from "../../s2-caves/vue/sons";
import { SONS_ATELIER } from "../../s3-atelier/vue/sons";
import { SONS_RESEAU } from "../../s4-reseau/vue/sons";
import { SONS_DETTE } from "../../s6-dette/vue/sons";
import { SONS_LIT } from "../../s7-lit/vue/sons";
import { creerPupitre, etatInitial } from "../logique/etat";
import { LUEUR } from "../logique/regles";
import { BOURDON } from "./chant";
import {
  AMBIANCES,
  bruits,
  DUREES_SONS,
  FONDUS,
  instantDe,
  pas,
  SONS_CHOEUR,
  soupir,
  TOMBE,
  volumesAmbiances,
  type SonChoeur,
} from "./sons";

const source = (nom: SonChoeur) => SONS_CHOEUR[nom] as SonCalcule;
const frequence = (nom: SonChoeur) => source(nom).frequence!;

/** Calcule un son, en menant ses étapes jusqu'au bout ; dit combien il y en a. */
function rendre(nom: SonChoeur): { canaux: Float32Array[]; etapes: number } {
  const son = source(nom);
  const canaux = [...Array(son.stereo ? 2 : 1)].map(
    () => new Float32Array(Math.round(son.duree * frequence(nom))),
  );
  const retour = son.calculer(canaux, frequence(nom));
  let etapes = 0;
  if (retour) while (!retour.next().done) etapes++;
  return { canaux, etapes };
}
const RENDUS = new Map<SonChoeur, ReturnType<typeof rendre>>();
function rendu(nom: SonChoeur): Float32Array[] {
  if (!RENDUS.has(nom)) RENDUS.set(nom, rendre(nom));
  return RENDUS.get(nom)!.canaux;
}
const mono = (canaux: Float32Array[]) => canaux[0]!.map((x, i) => x + (canaux[1]?.[i] ?? 0));
const efficace = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
/** Le volume efficace d'un son entre deux instants. */
const entre = (nom: SonChoeur, de: number, a: number) => {
  const fe = frequence(nom);
  return efficace(mono(rendu(nom)).subarray(Math.round(de * fe), Math.round(a * fe)));
};
const crete = (canaux: Float32Array[]) =>
  Math.max(...canaux.map((c) => c.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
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

const NOMS = Object.keys(SONS_CHOEUR) as SonChoeur[];

describe("la banque du chœur", () => {
  it("n'a rien de commun avec les autres couches, ni avec le sol", () => {
    for (const autre of [
      SONS_NOYAU,
      SONS_SURFACE,
      SONS_CAVES,
      SONS_ATELIER,
      SONS_RESEAU,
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
      expect(crete(canaux), nom).toBeLessThanOrEqual(0.75 + 1e-6);
    }
    expect(rendre("pas").canaux).toEqual(rendu("pas"));
  });

  it("finit sur le silence, sauf les ambiances, qui bouclent, et se calculent par étapes", () => {
    for (const nom of NOMS) {
      rendu(nom);
      const boucle = AMBIANCES.includes(nom as "nef");
      if (boucle) {
        expect(source(nom).raccord, nom).toBeGreaterThan(0);
        expect(FONDUS[nom as "nef"], nom).toBeGreaterThan(0);
        expect(RENDUS.get(nom)!.etapes, nom).toBeGreaterThan(50);
      } else {
        expect(source(nom).raccord, nom).toBeUndefined();
        expect(Math.abs(mono(rendu(nom)).at(-1)!), nom).toBeLessThan(1e-3);
      }
    }
  });
});

describe("la nef et ceux qui viennent", () => {
  it("les pas s'arrêtent, et la pierre les garde un moment", () => {
    expect(entre("pas", 0, 1.1)).toBeGreaterThan(8 * entre("pas", 1.5, 1.8));
    expect(entre("pas", 1.5, 1.8)).toBeGreaterThan(0);
  });

  it("un pupitre entre par le porche, à droite, et de loin", () => {
    const [g, d] = rendu("entree");
    const fe = frequence("entree");
    const tranche = (x: Float32Array, de: number, a: number) =>
      efficace(x.subarray(Math.round(de * fe), Math.round(a * fe)));
    expect(tranche(d!, 0, 1)).toBeGreaterThan(1.5 * tranche(g!, 0, 1));
    expect(entre("entree", 0.9, 1.7)).toBeGreaterThan(entre("entree", 0, 0.8));
  });

  it("on inspire en montant, et l'on soupire en retombant", () => {
    expect(entre("inspiration", 0.45, 0.6)).toBeGreaterThan(2 * entre("inspiration", 0, 0.15));
    expect(entre("inspiration", 0.45, 0.6)).toBeGreaterThan(3 * entre("inspiration", 0.9, 1.1));
    expect(entre("soupir", 0.2, 0.4)).toBeGreaterThan(2 * entre("soupir", 1.1, 1.3));
  });

  it("la pierre prend la note du bourdon, une octave plus bas : elle est juste avec le chœur", () => {
    const x = mono(rendu("pierre"));
    const fe = frequence("pierre");
    for (const rang of [1, 2, 3]) {
      const note = aLaFrequence(x, (BOURDON / 2) * rang, fe);
      expect(note).toBeGreaterThan(8 * aLaFrequence(x, (BOURDON / 2) * (rang + 0.4), fe));
    }
  });

  it("la clé glisse, puis tombe à sa place", () => {
    expect(entre("cle", TOMBE, TOMBE + 0.1)).toBeGreaterThan(2 * entre("cle", 1, 2));
    expect(entre("cle", 1, 2)).toBeGreaterThan(entre("cle", 4.5, 4.9));
  });
});

describe("ce qui s'entend, et quand", () => {
  const nef = (n = 3) => {
    const etat = etatInitial(1);
    etat.pupitres = [...Array(n)].map((_, i) => creerPupitre(1 + i, 2));
    return etat;
  };
  const noms = (avant: ReturnType<typeof nef>, change: (e: ReturnType<typeof nef>) => void) => {
    const de = instantDe(avant);
    change(avant);
    return bruits(de, instantDe(avant)).map(([nom]) => nom);
  };

  it("rien quand rien ne change, ni quand la lueur monte", () => {
    expect(noms(nef(), () => {})).toEqual([]);
    expect(noms(nef(), (e) => void (e.lueur = 40))).toEqual([]);
  });

  it("chaque geste a son bruit, du côté de son pupitre", () => {
    expect(noms(nef(), (e) => void (e.pupitres[0]!.rangs += 1))).toEqual(["pas"]);
    expect(noms(nef(), (e) => void (e.pupitres[2]!.ecoute = true))).toEqual(["inspiration"]);
    expect(noms(nef(), (e) => void e.pupitres.push(creerPupitre(2.2, 2)))).toEqual(["entree"]);
    expect(pas(0, 3, 1).panoramique).toBeLessThan(0);
    expect(pas(2, 3, 1).panoramique).toBeGreaterThan(0);
    // Un pupitre large marche plus lourdement.
    expect(pas(1, 3, 20).vitesse).toBeLessThan(pas(1, 3, 1).vitesse!);
  });

  it("la lueur retombe dans un soupir, plus fort de plus haut ; à peine levée, sans rien dire", () => {
    expect(soupir(1)).toBeNull();
    expect(soupir(LUEUR)!.volume).toBeGreaterThan(soupir(10)!.volume!);
    const levee = nef();
    levee.lueur = 60;
    expect(noms(levee, (e) => void (e.lueur = 0))).toEqual(["soupir"]);
  });

  it("le point d'orgue couvre le soupir, et la clé vient au seuil", () => {
    const levee = nef();
    levee.lueur = LUEUR;
    expect(noms(levee, (e) => void Object.assign(e, { lueur: 0, orgue: true }))).toEqual([
      "pierre",
    ]);
    expect(noms(levee, (e) => void Object.assign(e, { lueur: LUEUR, seuilA: 100 }))).toEqual([
      "cle",
    ]);
  });

  it("la foule n'est là que du point d'orgue au seuil, et se tait pour écouter l'accord", () => {
    expect(volumesAmbiances(false, false).foule).toBe(0);
    expect(volumesAmbiances(false, true).foule).toBe(0);
    const attend = volumesAmbiances(true, false).foule;
    const ecoute = volumesAmbiances(true, true).foule;
    expect(ecoute).toBeGreaterThan(0);
    expect(ecoute).toBeLessThan(attend / 2);
  });
});
