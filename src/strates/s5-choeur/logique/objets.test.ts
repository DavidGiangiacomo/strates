// Les objets d'en haut dans le chœur (fiche, § 8) : ceux qui agissent ici, ce que fait chacun, et ceux
// que le chœur nomme. Les noms qu'ils lèvent sont avec l'opacité (comprehension.test.ts), leurs effets
// uniques viendront avec #118.
import { describe, expect, it } from "vitest";
import { CATALOGUE } from "../../../noyau/logique/catalogue";
import {
  effetsActifs,
  inventaire,
  PLAFOND_MULTIPLICATEURS,
  preselection,
} from "../../../noyau/logique/artefacts";
import type { ContexteTick } from "../../../noyau/logique/types";
import { cents, RAPPORTS } from "./accords";
import { creerPupitre } from "./etat";
import { logique, production, reperes, type EtatChoeur } from ".";
import { REPERES_POSES } from "./regles";

/** Ce qu'emporte un jeu correct de l'atelier (16 points) et du réseau (21 points) : docs/artefacts.md, § 8. */
const JEU_CORRECT = [...preselection(16, 3), ...preselection(21, 4)];
const DEUX_CATALOGUES = CATALOGUE.filter((a) => a.origine === 3 || a.origine === 4).map(
  (a) => a.id,
);

/** Le contexte du chœur avec ces objets, tel que le noyau le calcule : usure, familles et leviers. */
const avec = (...possedes: string[]): ContexteTick => ({
  effets: effetsActifs(possedes, 5, logique.leviers),
  emettre: () => {},
});

const nouveau = (ctx: ContexteTick): EtatChoeur =>
  logique.etatInitial({ graine: 7, journal: { strates: [] }, effets: ctx.effets });

/** Le chœur à l'arrivée, son deuxième pupitre accordé d'une fois et demie. */
function juste(ctx: ContexteTick): EtatChoeur {
  const etat = nouveau(ctx);
  etat.pupitres = [1, 3 / 2].map((h) => ({ ...creerPupitre(h), aViser: false }));
  etat.attente = 1e12;
  return etat;
}

const sur = (id: string) => {
  const ctx = avec(id);
  const etat = juste(ctx);
  logique.tick(etat, 1, ctx);
  return { ctx, etat };
};

/** De combien le deuxième pupitre glisse, en cents, quand il gagne un rang. */
function glissement(ctx: ContexteTick): number {
  const etat = juste(ctx);
  logique.agir(etat, { type: "rang", pupitre: 1 }, ctx);
  return Math.abs(cents(etat.pupitres[1]!.hauteur / 1.5));
}

describe("les objets qui agissent dans le chœur", () => {
  it("sont ceux de l'atelier et du réseau, relus dès l'arrivée et à chaque tick", () => {
    const ctx = avec("s4-jauge", "s3-volant");
    expect(nouveau(ctx).objets).toEqual(["s3-volant", "s4-jauge"]);
    const sans = nouveau(avec());
    expect(sans.objets).toEqual([]);
    logique.tick(sans, 0.1, ctx);
    expect(sans.objets).toEqual(["s3-volant", "s4-jauge"]);
    // Rien ne change si rien ne change : la même liste.
    const objets = sans.objets;
    logique.tick(sans, 0.1, ctx);
    expect(sans.objets).toBe(objets);
  });

  it("sont les huit d'un jeu correct ; ceux des caves et de la surface n'y sont plus que des ornements", () => {
    expect(JEU_CORRECT).toHaveLength(8);
    expect(nouveau(avec(...JEU_CORRECT)).objets).toEqual(JEU_CORRECT);
    for (const origine of [1, 2]) {
      const ornements = CATALOGUE.filter((a) => a.origine === origine).map((a) => a.id);
      const etat = nouveau(avec(...ornements));
      expect(etat.objets).toEqual([]);
      expect(etat.multiplicateurs).toEqual({ bourdon: 1, tenue: 1 });
    }
  });

  it("ne changent rien à l'accord de l'arrivée : ils n'accordent personne", () => {
    const [sans, tout] = [nouveau(avec()), nouveau(avec(...DEUX_CATALOGUES))];
    expect(tout.pupitres).toEqual(sans.pupitres);
    expect(tout).toMatchObject({ attente: 0, cumul: 0, lueur: 0, aLoeil: [] });
  });
});

describe("les multiplicateurs (§ 8)", () => {
  it.each([
    ["s4-conduite", 1.4],
    ["s3-volant", 1.25],
  ])("%s élargit le bourdon × %s, dès l'arrivée, et lui seul", (id, m) => {
    const { etat } = sur(id);
    // Deux pupitres justes attirent deux fois : le bourdon × m, et l'autre pupitre comme avant.
    expect(production(etat)).toBeCloseTo(2 * m + 2, 9);
    expect(etat.multiplicateurs).toEqual({ bourdon: m, tenue: 1 });
    expect(reperes(etat)).toEqual([]);
  });

  it.each([
    ["s4-vanne", 1.5],
    ["s3-etau", 1.25],
  ])("%s raccourcit les glissements, divisés par %s, dès l'arrivée", (id, m) => {
    const sans = glissement(avec());
    expect(glissement(avec(id))).toBeCloseTo(sans / m, 9);
    expect(sur(id).etat.multiplicateurs).toEqual({ bourdon: 1, tenue: m });
    expect(production(sur(id).etat)).toBeCloseTo(4, 9);
  });

  it("d'un jeu correct : le bourdon × 1,75, la tenue × 1,875", () => {
    const ctx = avec(...JEU_CORRECT);
    const etat = juste(ctx);
    logique.tick(etat, 1, ctx);
    expect(etat.multiplicateurs.bourdon).toBeCloseTo(1.75, 9);
    expect(etat.multiplicateurs.tenue).toBeCloseTo(1.875, 9);
  });

  it("restent sous le plafond × 4 (I2), les deux catalogues entiers compris", () => {
    const { effets } = avec(...DEUX_CATALOGUES);
    const total = effets.multiplicateur("bourdon") * effets.multiplicateur("tenue");
    expect(total).toBeCloseTo(1.75 * 1.875, 9);
    expect(total).toBeLessThan(PLAFOND_MULTIPLICATEURS);
  });
});

describe("les repères posés d'avance (§ 8)", () => {
  const rapports = (ctx: ContexteTick) => reperes(nouveau(ctx)).map((r) => RAPPORTS[r]);

  it("la vanne qui compte pose une fois et demie ; ce qui monte, un quart de plus et deux fois et demie", () => {
    expect(rapports(avec())).toEqual([]);
    expect(rapports(avec("s3-compte-tours"))).toEqual([3 / 2]);
    expect(rapports(avec("s4-jauge"))).toEqual([5 / 4, 5 / 2]);
    expect(rapports(avec(...JEU_CORRECT))).toEqual([5 / 4, 3 / 2, 5 / 2]);
  });

  it("aucun n'est à la hauteur d'un joint, aucun ne se répète, et il en reste à trouver", () => {
    const poses = Object.values(REPERES_POSES).flat();
    expect(new Set(poses).size).toBe(poses.length);
    for (const r of poses) expect(Number.isInteger(RAPPORTS[r])).toBe(false);
    // « À l'œil » en demande trois.
    expect(RAPPORTS.length - poses.length).toBe(6);
  });

  it("s'ajoutent à ceux qu'on a tenus, et partent avec l'objet", () => {
    const { ctx, etat } = sur("s4-jauge");
    logique.tick(etat, 1, ctx);
    expect(reperes(etat)).toEqual([1, 6]);
    for (let i = 0; i < 3; i++) logique.tick(etat, 1, ctx);
    expect(reperes(etat)).toEqual([1, 3, 6]);
    // Un repère gagné en jouant reste à qui l'a tenu.
    logique.tick(etat, 1, avec());
    expect(reperes(etat)).toEqual([3]);
  });

  it("ce qu'ils montrent ne compte plus comme trouvé « à l'œil » ; le reste, si", () => {
    const viser = (hauteur: number, ctx: ContexteTick) => {
      const etat = nouveau(ctx);
      etat.pupitres[1] = creerPupitre(3.5);
      logique.agir(etat, { type: "regler", pupitre: 1, hauteur, geste: "lacher" }, ctx);
      return etat.aLoeil;
    };
    expect(viser(5 / 2, avec())).toEqual([6]);
    expect(viser(5 / 2, avec("s4-jauge"))).toEqual([]);
    expect(viser(4 / 3, avec("s4-jauge"))).toEqual([2]);
  });

  it("n'accordent personne : la barre reste où elle est", () => {
    const etat = nouveau(avec("s3-compte-tours"));
    expect(cents(etat.pupitres[1]!.hauteur / 1.5)).toBeCloseTo(32, 6);
  });
});

describe("ce que le noyau montre (§ 8)", () => {
  it("le chœur nomme les objets du réseau ; ceux de l'atelier ont déjà leur nom d'en bas", () => {
    const nommes = logique.nommes!(nouveau(avec()));
    expect(nommes).toEqual(CATALOGUE.filter((a) => a.origine === 4).map((a) => a.id));
    const [conduite] = inventaire(["s4-conduite"], 5, nommes);
    expect(conduite).toMatchObject({ nom: "le grave qui dure" });
  });

  it("chaque objet de ces deux catalogues a son effet : un levier, un repère, un nom, ou un moment", () => {
    for (const id of DEUX_CATALOGUES) {
      const def = CATALOGUE.find((a) => a.id === id)!;
      if (def.famille === "affichage") expect(REPERES_POSES[id]?.length).toBeGreaterThan(0);
      else expect(REPERES_POSES[id]).toBeUndefined();
    }
  });
});

describe("l'état", () => {
  it("passe en version 2 : la liste des objets, vide, que le premier tick relit", () => {
    expect(logique.versionEtat).toBeGreaterThanOrEqual(2);
    const v1: Partial<EtatChoeur> = nouveau(avec());
    delete v1.objets;
    expect(logique.migrations[1]!(v1)).toEqual({ ...v1, objets: [] });
  });
});
