// La Compréhension dans le réseau (#98 ; fiche, § 7) : les noms du plan, les unités, le rôle de la
// vanne et le goulot, qui se lèvent à l'usage, par un objet dès l'arrivée ou au délai ; et les trois
// actes propres de la strate : le goulot avant le signal, la route avant la source, au plus juste.
import { describe, expect, it } from "vitest";
import {
  BAREME,
  delaiLevee,
  PROGRESSION,
  SANS_AIDE,
  SANS_ARTEFACT,
} from "../../../noyau/logique/comprehension";
import { elementsOpaques, type ContexteOpacite } from "../../../noyau/logique/opacite";
import type { ContexteTick, EvenementStrate } from "../../../noyau/logique/types";
import { auPlusJuste, goulots, logique, type ActionReseau, type EtatReseau } from ".";
import { etatInitial } from "./etat";
import {
  ACTES,
  CAHIER_A_LIGNES,
  MONTEE,
  OPAQUES,
  REGARD_QUI_GROSSIT,
  ROUTE_AVANT,
  TENUE,
} from "./regles";

/** Une partie du réseau, et ce qu'elle signale au noyau. */
function partie(etat: EtatReseau = logique.etatInitial({ graine: 1, journal: { strates: [] } })) {
  const evenements: EvenementStrate[] = [];
  const ctx: ContexteTick = {
    effets: { multiplicateur: () => 1, niveau: () => null },
    emettre: (e) => evenements.push(e),
  };
  return {
    etat,
    /** Fait passer `secondes`, en ticks d'une seconde, en présence du joueur. */
    avancer(secondes: number) {
      for (let s = 0; s < secondes; s++) logique.tick(etat, 1, ctx);
    },
    agir: (action: ActionReseau) => logique.agir(etat, action, ctx),
    actes: () => evenements.flatMap((e) => (e.type === "acte" ? [e.acte] : [])),
    levees: () => [...new Set(evenements.flatMap((e) => (e.type === "levee" ? [e.element] : [])))],
  };
}

/** La source 2 reliée : son eau fait aussitôt monter le bassin bas, que la conduite 2 ne vide plus. */
function bassinBasQuiMonte() {
  const p = partie();
  p.etat.caisse = 1_000;
  p.agir({ type: "relier", trace: 3 });
  p.avancer(10);
  expect(goulots(p.etat)).toEqual(["bas"]);
  return p;
}

/**
 * Le réseau du joueur naturel à la fin : les six sources à plein, et des conduites qui portent tout,
 * les raccourcis aux trois quarts (fiche, § 4).
 */
function reseauComplet(): EtatReseau {
  const etat = etatInitial();
  etat.temps = 9000;
  const calibres: [number, number, number][] = [
    [1, 1, 1],
    [2, 5, 1],
    [3, 4, 1],
    [4, 7, 1],
    [5, 5, 0.75],
    [6, 9, 1],
    [7, 9, 1],
    [8, 9, 0.75],
    [9, 13, 1],
    [10, 12, 1],
    [11, 15, 1],
    [12, 13, 0.75],
    [13, 15, 1],
  ];
  etat.conduites = calibres.map(([t, calibre, vanne]) => ({
    trace: t,
    calibre,
    vanne: vanne as 1 | 0.75,
  }));
  etat.reliees = { 1: -MONTEE, 2: 15, 3: 1515, 4: 3310, 5: 5050, 6: 6805 };
  etat.aPlein = [1, 2, 3, 4, 5, 6];
  etat.citerne = true;
  etat.chante = true;
  return etat;
}

describe("le barème du réseau", () => {
  it("donne ses 17 points : le goulot avant le signal 5, la route avant la source 3, au plus juste 2", () => {
    expect(BAREME[4]).toEqual({
      [SANS_AIDE]: 4,
      [SANS_ARTEFACT]: 3,
      [ACTES.goulotAvantLeSignal]: 5,
      [ACTES.routeAvantLaSource]: 3,
      [ACTES.auPlusJuste]: 2,
    });
    expect(Object.values(BAREME[4]).reduce((a, n) => a + n, 0)).toBe(PROGRESSION[4]);
  });
});

describe("l'opacité du réseau", () => {
  const elements = logique.opacite!;
  const contexte = (c: Partial<ContexteOpacite> = {}): ContexteOpacite => ({
    leves: [],
    kappa: 34,
    tempsStrate: 0,
    effets: { niveau: () => null },
    ...c,
  });
  const objet = (...ids: string[]) => ({
    niveau: (id: string) => (ids.includes(id) ? ("puissant" as const) : null),
  });

  it("cache à l'arrivée les noms du plan, les unités, le rôle de la vanne et le goulot", () => {
    expect([...elementsOpaques(elements, contexte())]).toEqual([
      OPAQUES.noms,
      OPAQUES.unites,
      OPAQUES.vanne,
      OPAQUES.goulot,
    ]);
    // Le graphe lit ses nœuds à travers la couche : leurs noms en sont.
    expect(elements.find((e) => e.id === OPAQUES.noms)!.cles).toContain("noeud.citerne");
  });

  it("lève tout par le regard qui grossit, les noms et les unités par le cahier à lignes", () => {
    expect(elementsOpaques(elements, contexte({ effets: objet(REGARD_QUI_GROSSIT) })).size).toBe(0);
    expect([...elementsOpaques(elements, contexte({ effets: objet(CAHIER_A_LIGNES) }))]).toEqual([
      OPAQUES.vanne,
      OPAQUES.goulot,
    ]);
  });

  it("lève tout au délai : dix minutes et demie à κ = 34", () => {
    const delai = delaiLevee(34);
    expect(delai / 60).toBeCloseTo(10.5, 1);
    expect(elementsOpaques(elements, contexte({ tempsStrate: delai - 1 })).size).toBe(4);
    expect(elementsOpaques(elements, contexte({ tempsStrate: delai })).size).toBe(0);
  });
});

describe("les levées par l'usage", () => {
  it("lèvent les noms au premier goulot réparé : un bassin qui redescend", () => {
    const p = bassinBasQuiMonte();
    expect(p.levees()).toEqual([]);
    p.agir({ type: "elargir", trace: 2 });
    p.avancer(1);
    expect(goulots(p.etat)).toEqual([]);
    expect(p.levees()).toEqual([OPAQUES.noms]);
  });

  it("lèvent le goulot quand redescend le bassin dont le carnet l'a nommé", () => {
    const p = bassinBasQuiMonte();
    for (let i = 0; i < 3600 && !p.etat.signales.includes("bas"); i++) p.avancer(1);
    expect(p.etat.signales).toEqual(["bas"]);
    expect(p.levees()).toEqual([]);
    p.agir({ type: "elargir", trace: 2 });
    p.avancer(1);
    expect(p.levees()).toEqual([OPAQUES.noms, OPAQUES.goulot]);
  });

  it("lèvent le rôle de la vanne à la première vanne réglée, et les unités au premier regard", () => {
    const p = partie();
    p.agir({ type: "vanne", trace: 1, ouverture: 1 });
    expect(p.levees()).toEqual([]);
    p.agir({ type: "vanne", trace: 1, ouverture: 0.5 });
    expect(p.levees()).toEqual([OPAQUES.vanne]);
    // La ligne du carnet vient avec : le rôle est levé quand elle s'écrit.
    expect(p.etat.carnet.at(-1)).toMatchObject({ cle: "carnet.vanne" });
    p.agir({ type: "regarder" });
    expect(p.levees()).toEqual([OPAQUES.vanne, OPAQUES.unites]);
  });
});

describe("le goulot avant le signal", () => {
  it("vient quand ce qui monte cesse de monter après un geste, avant que son déversoir ne coule", () => {
    const p = bassinBasQuiMonte();
    p.agir({ type: "elargir", trace: 2 });
    p.avancer(1);
    expect(p.actes()).toEqual([ACTES.goulotAvantLeSignal]);
  });

  it("ne vient pas pour un goulot que le carnet a déjà nommé", () => {
    const p = bassinBasQuiMonte();
    for (let i = 0; i < 3600 && !p.etat.signales.includes("bas"); i++) p.avancer(1);
    p.agir({ type: "elargir", trace: 2 });
    p.avancer(1);
    expect(p.actes()).toEqual([]);
  });

  it("ne vient pas sans geste : rien ne cesse de monter tout seul", () => {
    const p = bassinBasQuiMonte();
    p.avancer(3600);
    expect(goulots(p.etat)).toContain("bas");
    expect(p.actes()).toEqual([]);
  });
});

describe("la route avant la source", () => {
  it("relie la route d'un bassin jusqu'à la ville (6, 9, 13) avant sa première source (3, 4, 6)", () => {
    expect(ROUTE_AVANT).toEqual({ 3: 6, 4: 9, 6: 13 });
  });

  /** Le réseau complet, sans la source 3 ni, au choix, la route du milieu. */
  function avantLaSource3(avecLaRoute: boolean) {
    const etat = reseauComplet();
    etat.conduites = etat.conduites.filter((c) => c.trace !== 4 && (avecLaRoute || c.trace !== 6));
    delete etat.reliees[3];
    etat.caisse = 1e12;
    const p = partie(etat);
    p.agir({ type: "relier", trace: 4 });
    expect(p.etat.reliees[3]).toBeDefined();
    return p;
  }

  it("vient si la route est posée quand la source est reliée", () => {
    expect(avantLaSource3(true).actes()).toEqual([ACTES.routeAvantLaSource]);
  });

  it("ne vient pas si la source passe la première", () => {
    expect(avantLaSource3(false).actes()).toEqual([]);
  });

  it("ne vient pas pour la source 5, qui n'est pas la première de son bassin", () => {
    const etat = reseauComplet();
    etat.conduites = etat.conduites.filter((c) => c.trace !== 10);
    delete etat.reliees[5];
    etat.caisse = 1e12;
    const p = partie(etat);
    p.agir({ type: "relier", trace: 10 });
    expect(p.actes()).toEqual([]);
  });
});

describe("au plus juste", () => {
  it("vient au seuil si aucune conduite ouverte ne porterait son eau avec un calibre de moins", () => {
    const p = partie(reseauComplet());
    p.avancer(TENUE);
    expect(logique.seuil(p.etat).atteint).toBe(true);
    expect(auPlusJuste(p.etat)).toBe(true);
    expect(p.actes()).toEqual([ACTES.auPlusJuste]);
  });

  it("ne vient pas avec une conduite élargie pour rien : la source 1 au calibre 2", () => {
    const etat = reseauComplet();
    etat.conduites.find((c) => c.trace === 1)!.calibre = 2;
    const p = partie(etat);
    p.avancer(TENUE);
    expect(logique.seuil(p.etat).atteint).toBe(true);
    expect(auPlusJuste(p.etat)).toBe(false);
    expect(p.actes()).toEqual([]);
  });

  it("ne compte pas les conduites fermées", () => {
    const p = partie(reseauComplet());
    p.avancer(1);
    const source1 = p.etat.conduites.find((c) => c.trace === 1)!;
    source1.calibre = 2;
    expect(auPlusJuste(p.etat)).toBe(false);
    source1.vanne = 0;
    expect(auPlusJuste(p.etat)).toBe(true);
  });
});
