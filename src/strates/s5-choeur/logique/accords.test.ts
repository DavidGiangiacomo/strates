import { describe, expect, it } from "vitest";
import {
  accordDe,
  cents,
  deplacer,
  esquisse,
  HAUTEUR_MAX,
  MARGE,
  paire,
  RAPPORTS,
  TERMES,
} from "./accords";

describe("les rapports justes", () => {
  it("sont tous ceux de deux entiers de 1 à 6, entre 1 et 4", () => {
    const tous = new Set<number>();
    for (let h = 1; h <= 6; h++) for (let b = 1; b < h; b++) if (h / b <= 4) tous.add(h / b);
    expect([...tous].sort((a, b) => a - b)).toEqual([...RAPPORTS]);
    expect(TERMES.map(([h, b]) => h / b)).toEqual([...RAPPORTS]);
  });

  it("aucun ne tombe au plus haut de la barre", () => {
    expect(paire(1, HAUTEUR_MAX).etat).toBe("etrangere");
  });
});

describe("une paire", () => {
  it("est juste dans la marge, de 2 quand elle est pure à 1 au bord", () => {
    for (const [i, r] of RAPPORTS.entries()) {
      expect(paire(1, r)).toMatchObject({ etat: "juste", rapport: i });
      expect(paire(1, r).facteur).toBeCloseTo(2);
      expect(paire(deplacer(r, MARGE - 0.01), 1).etat).toBe("juste");
      expect(paire(deplacer(r, MARGE - 0.01), 1).facteur).toBeCloseTo(1, 2);
    }
  });

  it("est fausse au-delà, au pire à deux marges, puis étrangère", () => {
    const a = (c: number) => paire(1, deplacer(2, c));
    expect(a(16).etat).toBe("fausse");
    expect(a(30).facteur).toBeCloseTo(0.5);
    expect(a(-30).facteur).toBeCloseTo(0.5);
    expect(a(44.9).facteur).toBeCloseTo(1, 1);
    expect(a(46)).toMatchObject({ etat: "etrangere", facteur: 1 });
  });

  it("est confondue à l'unisson, et bat juste à côté", () => {
    expect(paire(1.5, 1.5)).toMatchObject({ etat: "confondue", rapport: null, facteur: 1 });
    expect(paire(1, deplacer(1, 30)).etat).toBe("fausse");
  });

  it("ne dépend pas de l'ordre", () => {
    expect(paire(1.7, 3.1)).toEqual(paire(3.1, 1.7));
  });
});

describe("l'accord", () => {
  it("le meilleur a 21 paires justes sur 28, le plus naturel 19 (fiche, § 4)", () => {
    const meilleur = accordDe([1, 6 / 5, 5 / 4, 3 / 2, 5 / 3, 2, 5 / 2, 3]);
    const naturel = accordDe([1, 5 / 4, 4 / 3, 3 / 2, 2, 5 / 2, 3, 4]);
    expect([meilleur.justes, naturel.justes]).toEqual([21, 19]);
    expect(meilleur.plein && naturel.plein).toBe(true);
  });

  it("n'est pas plein si une paire est fausse, confondue, ou si un pupitre n'est pas lié", () => {
    expect(accordDe([1, 2]).plein).toBe(true);
    expect(accordDe([1, 2, deplacer(3, 25)]).plein).toBe(false);
    expect(accordDe([1, 2, 2]).plein).toBe(false);
    expect(accordDe([1, 2, 3.5]).plein).toBe(false);
    expect(accordDe([1]).plein).toBe(false);
  });

  it("suffit d'être lié de proche en proche", () => {
    // 9:4 n'est pas juste avec le bourdon, mais il l'est avec 3:2.
    expect(paire(1, 9 / 4).etat).toBe("etrangere");
    expect(accordDe([1, 3 / 2, 9 / 4]).plein).toBe(true);
  });

  it("la comma fait battre qui accorde de proche en proche (fiche, § 4)", () => {
    expect(cents(27 / 8 / (10 / 3))).toBeCloseTo(21.5, 1);
    expect(paire(27 / 8, 10 / 3).etat).toBe("fausse");
  });

  it("la résonance d'un pupitre est le produit de ses paires", () => {
    const { resonances } = accordDe([1, 2, 3]);
    expect(resonances).toEqual([4, 4, 4].map((x) => expect.closeTo(x)));
  });
});

describe("l'esquisse", () => {
  it("dit qu'un rapport est tout près, sans battre", () => {
    expect(esquisse(1, deplacer(2, 60))).toBe(true);
    expect(esquisse(1, deplacer(2, 99))).toBe(true);
    expect(esquisse(1, deplacer(2, 101))).toBe(false);
    expect(esquisse(1, deplacer(2, 40))).toBe(false);
    expect(esquisse(1, 2)).toBe(false);
  });

  it("ne parle pas de l'unisson", () => {
    expect(esquisse(1, deplacer(1, 60))).toBe(false);
  });
});
