// Les objets d'en haut dans le réseau (fiche, § 8) : ceux de l'atelier, puissants, et ceux des caves,
// utiles, reçus par la table des artefacts du noyau. Les multiplicateurs, le débit plein écrit avant
// qu'on relie une source, l'éveil au carnet sous le nom d'en bas, et les noms que le réseau donne.
import { describe, expect, it } from "vitest";
import { effetsActifs } from "../../../noyau/logique/artefacts";
import type { ContexteTick, EvenementStrate } from "../../../noyau/logique/types";
import { textes } from "../textes.fr";
import {
  cleDeLigne,
  debitPlein,
  debitSource,
  ecrireLigne,
  logique,
  pleinsEcrits,
  prixDe,
  type ActionReseau,
  type EtatReseau,
} from ".";
import { etatInitial } from "./etat";
import { MONTEE, SOURCES } from "./regles";

/** Une partie du réseau avec ces objets, reçus à la profondeur 4 : usure et plafond par le noyau. */
function partie(objets: string[]) {
  const effets = effetsActifs(objets, 4, logique.leviers);
  const evenements: EvenementStrate[] = [];
  const ctx: ContexteTick = { effets, emettre: (e) => evenements.push(e) };
  const etat = logique.etatInitial({ graine: 1, journal: { strates: [] }, effets });
  return {
    etat,
    evenements,
    plafonne: effets.plafonne,
    avancer(secondes: number) {
      for (let s = 0; s < secondes; s++) logique.tick(etat, 1, ctx);
    },
    agir: (action: ActionReseau) => logique.agir(etat, action, ctx),
  };
}

/** Relie la source 2 : les multiplicateurs s'éveillent. */
function relierLaSource2(p: ReturnType<typeof partie>): void {
  p.etat.caisse = 2;
  p.agir({ type: "relier", trace: 3 });
  p.avancer(1);
}

/** Le carnet tel qu'il s'écrit. */
const carnet = (etat: EtatReseau) =>
  etat.carnet.map((l) => ecrireLigne(etat, l, textes[cleDeLigne(l)] ?? ""));
/** Les éveils que le carnet a écrits. */
const eveils = (etat: EtatReseau) => carnet(etat).filter((l) => l.endsWith(" : en service."));

describe("les multiplicateurs", () => {
  it.each([
    ["s3-volant", 1.5],
    ["s2-meule", 1.25],
    ["s2-faucille", 1.15],
  ])("%s multiplie le débit de toutes les sources, dès la première source reliée", (id, m) => {
    const p = partie([id]);
    p.avancer(1);
    // L'arrivée est la même avec ou sans objets : la source 1 donne ses dix pouces.
    expect(debitSource(p.etat, 1)).toBe(10);
    relierLaSource2(p);
    expect(p.etat.multiplicateurs.debit).toBeCloseTo(m, 9);
    expect(debitSource(p.etat, 1)).toBeCloseTo(10 * m, 6);
    expect(debitPlein(p.etat, 6)).toBeCloseTo(SOURCES[6] * m, -3);
  });

  it("le collier qui serre rend les conduites 1,5 fois moins chères, à poser comme à élargir", () => {
    const p = partie(["s3-etau"]);
    p.avancer(1);
    expect(prixDe(p.etat, 2)).toBe(24);
    relierLaSource2(p);
    expect(p.etat.multiplicateurs.pose).toBeCloseTo(1.5, 9);
    // Élargir la conduite 2 au calibre 2, poser le raccourci 5 au calibre 4.
    expect(prixDe(p.etat, 2)).toBe(16);
    expect(prixDe(p.etat, 5)).toBe(1_600);
  });

  it("tous ensemble font × 3,23, sous le plafond × 4 (I2) : le débit × 2,16, la pose ÷ 1,5", () => {
    const p = partie(["s3-volant", "s3-etau", "s2-meule", "s2-faucille"]);
    relierLaSource2(p);
    expect(p.plafonne).toBe(false);
    expect(p.etat.multiplicateurs.debit).toBeCloseTo(1.5 * 1.25 * 1.15, 9);
    expect(p.etat.multiplicateurs.pose).toBeCloseTo(1.5, 9);
    expect(p.etat.multiplicateurs.debit * p.etat.multiplicateurs.pose).toBeLessThan(4);
  });
});

describe("le débit plein, écrit avant qu'on relie une source", () => {
  it("de toutes, dès l'arrivée, avec la vanne qui compte, même celles qui n'ont pas paru", () => {
    const p = partie(["s3-compte-tours"]);
    p.avancer(1);
    expect(pleinsEcrits(p.etat)).toEqual([2, 3, 4, 5, 6]);
    relierLaSource2(p);
    expect(pleinsEcrits(p.etat)).toEqual([3, 4, 5, 6]);
  });

  it("de la prochaine seulement, avec la roue peinte", () => {
    const p = partie(["s2-calendrier"]);
    p.avancer(1);
    expect(pleinsEcrits(p.etat)).toEqual([2]);
    relierLaSource2(p);
    expect(pleinsEcrits(p.etat)).toEqual([3]);
  });

  it("d'aucune sans objet : il ne s'écrit qu'au carnet, quand la source l'atteint", () => {
    const p = partie([]);
    p.avancer(1);
    expect(pleinsEcrits(p.etat)).toEqual([]);
  });

  it("avec le débit des objets, qu'elle éveille : celui qu'elle atteindra une fois reliée", () => {
    const p = partie(["s2-calendrier", "s3-volant"]);
    p.avancer(1);
    expect(debitSource(p.etat, 1)).toBe(10);
    expect(debitPlein(p.etat, 2)).toBeCloseTo(SOURCES[2] * 1.5, 9);
    relierLaSource2(p);
    p.avancer(MONTEE);
    expect(debitSource(p.etat, 2)).toBeCloseTo(debitPlein(p.etat, 2), 9);
  });
});

describe("l'éveil, au carnet", () => {
  it("note chaque objet sous son nom d'en bas, la première fois qu'il agit, une fois", () => {
    const p = partie(["s3-compte-tours", "s3-volant", "s2-calendrier"]);
    p.avancer(1);
    // Les affichages agissent dès l'arrivée.
    expect(carnet(p.etat)).toEqual([
      "La roue peinte : en service.",
      "La vanne qui compte : en service.",
    ]);
    // Les multiplicateurs, à la première source reliée.
    p.etat.caisse = 2;
    p.agir({ type: "relier", trace: 3 });
    expect(carnet(p.etat).slice(-2)).toEqual([
      "Source 2 : reliée.",
      "La roue qui retient : en service.",
    ]);
    // Le carnet ne garde que ses dernières lignes : l'éveil se compte à ce qu'il a noté.
    p.avancer(600);
    expect(p.etat.eveilles).toEqual(["s2-calendrier", "s3-compte-tours", "s3-volant"]);
    expect(p.evenements.filter((e) => e.type === "trace" && e.cle === "objet.eveil")).toEqual([
      { type: "trace", cle: "objet.eveil", objet: "s2-calendrier" },
      { type: "trace", cle: "objet.eveil", objet: "s3-compte-tours" },
      { type: "trace", cle: "objet.eveil", objet: "s3-volant" },
    ]);
  });

  it("vient dès l'arrivée pour les raccourcis, qui lèvent l'opacité (#98)", () => {
    const p = partie(["s3-loupe", "s2-registre"]);
    p.avancer(1);
    expect(p.etat.eveilles).toEqual(["s2-registre", "s3-loupe"]);
    expect(eveils(p.etat)).toEqual([
      "Le cahier à lignes : en service.",
      "Le regard qui grossit : en service.",
    ]);
  });

  it("attend le seuil pour les objets étranges (#118)", () => {
    const p = partie(["s3-boite-a-musique", "s2-corde"]);
    p.avancer(1);
    relierLaSource2(p);
    expect(p.etat.objets).toHaveLength(2);
    expect(p.etat.eveilles).toEqual([]);
    expect(eveils(p.etat)).toEqual([]);
  });

  it("ne vient pas pour les objets de la surface, décoratifs ici : ils ne font rien", () => {
    const p = partie(["s1-serveur", "s1-turbine", "s1-plan"]);
    relierLaSource2(p);
    expect(p.etat.objets).toEqual([]);
    expect(p.etat.multiplicateurs).toEqual({ debit: 1, pose: 1 });
    expect(pleinsEcrits(p.etat)).toEqual([]);
    expect(eveils(p.etat)).toEqual([]);
  });
});

describe("ce que le réseau dit au noyau des objets", () => {
  it("nomme les objets de l'atelier, des pièces du réseau", () => {
    expect(logique.nommes!(etatInitial())).toEqual([
      "s3-loupe",
      "s3-compte-tours",
      "s3-etau",
      "s3-volant",
      "s3-boite-a-musique",
    ]);
  });

  it("migre un état de la version 1 : le premier tick relit les objets et les éveille", () => {
    const v1: Record<string, unknown> = { ...etatInitial() };
    delete v1.objets;
    delete v1.eveilles;
    expect(logique.versionEtat).toBe(2);
    const etat = logique.migrations[1]!(v1) as EtatReseau;
    expect(etat.objets).toEqual([]);
    expect(etat.eveilles).toEqual([]);
    const effets = effetsActifs(["s3-compte-tours"], 4, logique.leviers);
    logique.tick(etat, 1, { effets, emettre: () => {} });
    expect(etat.objets).toEqual(["s3-compte-tours"]);
    expect(carnet(etat)).toEqual(["La vanne qui compte : en service."]);
  });
});
