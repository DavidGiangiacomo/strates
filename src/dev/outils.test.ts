import { describe, expect, it } from "vitest";
import { creerEtatNoyau, type EtatNoyau } from "../noyau/logique/etat";
import type { EntreeJournal, NumeroStrate } from "../noyau/logique/types";
import { logique as logiqueAtelier } from "../strates/s3-atelier/logique";
import { assemblageAcheve } from "../strates/s3-atelier/logique/regles";
import type { EtatAtelier } from "../strates/s3-atelier/logique/etat";
import { goulots, logique as logiqueReseau, type EtatReseau } from "../strates/s4-reseau/logique";
import { foule, logique as logiqueChoeur, type EtatChoeur } from "../strates/s5-choeur/logique";
import { logique as logiqueDette, type EtatDette } from "../strates/s6-dette/logique";
import { CRUE, toutDu } from "../strates/s6-dette/logique/regles";
import { CASE_DERNIERE } from "./atelier";
import {
  atelierAvantLeSeuil,
  choeurAvantLePointDOrgue,
  copierEtat,
  detteAvantLaDernierePromesse,
  entreeCourante,
  lireArtefacts,
  modifierEtat,
  recaler,
  reseauAvantLaDerniereSource,
  sauterA,
  simulerAbsence,
  simulerRecul,
} from "./outils";

const entree = (strate: NumeroStrate, arrivee: number): EntreeJournal => ({
  strate,
  arrivee,
  tempsDeJeu: 0,
  tempsHorsLigne: 0,
  aideConsultee: false,
  actes: [],
  leves: [],
  nommes: [],
  perturbations: [],
});

/** Une partie à la strate 2, avec l'état de la strate 1 gardé. */
function partie(): EtatNoyau {
  const etat = creerEtatNoyau(7, 1_000);
  etat.profondeur = 2;
  etat.reference = 50_000;
  etat.strates[1] = { version: 1, etat: { credits: 5 } };
  etat.strates[2] = { version: 3, etat: { grain: 9 } };
  etat.meta.journal.strates.push(
    { ...entree(1, 1_000), seuil: { le: 20_000 }, perturbations: [{ le: 10_000, recul: 400 }] },
    entree(2, 30_000),
  );
  return etat;
}

describe("les outils de développement", () => {
  it("copient l'état à travers le format de sauvegarde, sans lien avec l'original", () => {
    const etat = partie();
    const copie = copierEtat(etat, "0.0.0");
    expect(copie).toEqual(etat);
    copie.artefacts.push("s1-turbine");
    (copie.strates[1]!.etat as { credits: number }).credits = 99;
    expect(etat.artefacts).toEqual([]);
    expect(etat.strates[1]!.etat).toEqual({ credits: 5 });
  });

  it("sautent à une strate plus profonde, qui repart de zéro", () => {
    const etat = sauterA(partie(), 3);
    expect(etat.profondeur).toBe(3);
    expect(Object.keys(etat.strates)).toEqual(["1", "2"]);
    expect(etat.meta.journal.strates.map((e) => e.strate)).toEqual([1, 2]);
  });

  it("recommencent une strate, ou reviennent à une strate moins profonde en oubliant les autres", () => {
    expect(Object.keys(sauterA(partie(), 2).strates)).toEqual(["1"]);
    const etat = sauterA(partie(), 1);
    expect(etat).toMatchObject({ profondeur: 1, strates: {} });
    expect(etat.meta.journal.strates).toEqual([]);
  });

  it("recalent une sauvegarde sur l'heure courante, en décalant tous les horodatages", () => {
    const etat = recaler(partie(), 1_050_000);
    expect(etat.reference).toBe(1_050_000);
    expect(etat.partieCreeeLe).toBe(1_001_000);
    const [s1, s2] = etat.meta.journal.strates;
    expect(s1).toMatchObject({ arrivee: 1_001_000, seuil: { le: 1_020_000 } });
    expect(s1!.perturbations).toEqual([{ le: 1_010_000, recul: 400 }]);
    expect(s2!.arrivee).toBe(1_030_000);
  });

  it("remplacent l'état de la strate courante, les artefacts et κ, ramené entre 0 et 100", () => {
    const etat = modifierEtat(partie(), {
      strate: { grain: 1e6 },
      artefacts: ["a", "b"],
      kappa: 140,
    });
    expect(etat.strates[2]!.etat).toEqual({ grain: 1e6 });
    expect(etat.strates[1]!.etat).toEqual({ credits: 5 });
    expect(etat).toMatchObject({ artefacts: ["a", "b"], kappa: 100 });
    expect(modifierEtat(partie(), { kappa: -3 }).kappa).toBe(0);
    expect(() => modifierEtat(partie(), { kappa: NaN })).toThrow(/κ/);
  });

  it("lisent une liste d'artefacts saisie à la main", () => {
    expect(lireArtefacts(" s1-turbine, s1-contrat  s1-turbine;s2-silo ")).toEqual([
      "s1-turbine",
      "s1-contrat",
      "s2-silo",
    ]);
    expect(lireArtefacts("  ")).toEqual([]);
  });

  it("simulent une absence et un recul d'horloge en déplaçant la référence", () => {
    const etat = partie();
    simulerAbsence(etat, 3_600);
    expect(etat.reference).toBe(50_000 - 3_600_000);
    simulerRecul(etat, 7_200);
    expect(etat.reference).toBe(50_000 + 3_600_000);
  });

  it("trouvent l'entrée de journal de la strate courante", () => {
    expect(entreeCourante(partie())?.arrivee).toBe(30_000);
    expect(entreeCourante(creerEtatNoyau(1, 0))).toBeUndefined();
  });
});

describe("l'atelier avant le seuil", () => {
  it("saute à l'atelier achevé, la dernière pièce sur l'établi", () => {
    const etat = atelierAvantLeSeuil(partie());
    expect(etat.profondeur).toBe(3);
    expect(etat.meta.journal.strates.map((e) => e.strate)).toEqual([1, 2]);
    const atelier = etat.strates[3]!.etat as EtatAtelier;
    expect(etat.strates[3]!.version).toBe(logiqueAtelier.versionEtat);
    expect(atelier.pieces.filter((p) => !p.case)).toHaveLength(1);
    expect(assemblageAcheve(atelier)).toBe(false);
    const derniere = atelier.pieces.find((p) => !p.case)!;
    derniere.case = CASE_DERNIERE;
    expect(assemblageAcheve(atelier)).toBe(true);
  });
});

describe("la dette avant la dernière promesse", () => {
  const ctx = { effets: { multiplicateur: () => 1, niveau: () => null }, emettre: () => {} };
  const promettre = (etat: EtatDette) =>
    logiqueDette.agir(etat, { type: "promettre", promesse: "toutesLesCrues", terme: 2 }, ctx);

  it("saute à la dernière tablette, toute promise sauf une, la grande crue à fixer", () => {
    const etat = detteAvantLaDernierePromesse(partie());
    expect(etat.profondeur).toBe(6);
    expect(etat.meta.journal.strates.map((e) => e.strate)).toEqual([1, 2]);
    expect(etat.strates[6]!.version).toBe(logiqueDette.versionEtat);
    const dette = etat.strates[6]!.etat as EtatDette;
    expect(dette.tablette).toBe(5);
    expect(dette.brisees).toBe(4);
    expect(dette.echeances).toHaveLength(23);
    expect(dette.grandeCrue).toBeNull();
  });

  it("tombe en défaut si la dernière promesse vient trop tôt, et se solde deux crues plus tard", () => {
    const tot = structuredClone(
      detteAvantLaDernierePromesse(partie()).strates[6]!.etat,
    ) as EtatDette;
    promettre(tot);
    logiqueDette.tick(tot, 12 * CRUE, ctx);
    expect(tot.issue).toBe("defaut");

    const patient = structuredClone(
      detteAvantLaDernierePromesse(partie()).strates[6]!.etat,
    ) as EtatDette;
    logiqueDette.tick(patient, 3 * CRUE, ctx);
    promettre(patient);
    expect(patient.grandeCrue).not.toBeNull();
    const total = toutDu(patient);
    logiqueDette.tick(patient, 12 * CRUE, ctx);
    expect(patient.issue).toBe("soldee");
    expect(total).toBeGreaterThan(0);
  });
});

describe("le réseau avant la dernière source", () => {
  const ctx = { effets: { multiplicateur: () => 1, niveau: () => null }, emettre: () => {} };

  it("saute au réseau, les cinq premières sources à plein, sans un goulot", () => {
    const etat = reseauAvantLaDerniereSource(partie());
    expect(etat.profondeur).toBe(4);
    expect(etat.meta.journal.strates.map((e) => e.strate)).toEqual([1, 2]);
    expect(etat.strates[4]!.version).toBe(logiqueReseau.versionEtat);
    const reseau = structuredClone(etat.strates[4]!.etat) as EtatReseau;
    for (let s = 0; s < 120; s++) logiqueReseau.tick(reseau, 1, ctx);
    expect(goulots(reseau)).toEqual([]);
    expect(reseau.recoit).toBeCloseTo(10 + 4_000 + 1_600_000 + 640_000_000 + 256_000_000_000, -3);
  });

  it("relie la source 6 avec sa provision, et trouve la citerne", () => {
    const reseau = structuredClone(
      reseauAvantLaDerniereSource(partie()).strates[4]!.etat,
    ) as EtatReseau;
    logiqueReseau.agir(reseau, { type: "relier", trace: 11 }, ctx);
    expect(reseau.reliees[6]).toBe(reseau.temps);
    expect(reseau.citerne).toBe(true);
    expect(reseau.carnet.map((l) => l.cle).slice(-2)).toEqual(["carnet.reliee", "carnet.voutee"]);
  });
});

describe("le chœur avant le point d'orgue", () => {
  const ctx = { effets: { multiplicateur: () => 1, niveau: () => null }, emettre: () => {} };

  it("se paie en moins d'une minute, amène la foule, et se tient jusqu'au seuil", () => {
    const etat = choeurAvantLePointDOrgue(partie());
    expect(etat.profondeur).toBe(5);
    expect(etat.strates[5]!.version).toBe(logiqueChoeur.versionEtat);
    const choeur = structuredClone(etat.strates[5]!.etat) as EtatChoeur;
    logiqueChoeur.agir(choeur, { type: "orgue" }, ctx);
    expect(choeur.orgue).toBe(false);
    for (let s = 0; s < 60; s++) logiqueChoeur.tick(choeur, 1, ctx);
    logiqueChoeur.agir(choeur, { type: "orgue" }, ctx);
    expect(foule(choeur)).toBe(true);
    for (let s = 0; s < 90; s++) logiqueChoeur.tick(choeur, 1, ctx);
    expect(logiqueChoeur.seuil(choeur).atteint).toBe(true);
  });
});
