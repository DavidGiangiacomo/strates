// Le dessin du plan (fiche, § 6) : le plomb des conduites, l'eau qui y coule, les jauges des bassins,
// l'arcade de la ville et la place du regard.
import { describe, expect, it } from "vitest";
import {
  ARCADE,
  duree,
  epaisseur,
  filet,
  GRADUATIONS,
  HAUTEUR,
  LARGEUR,
  niveau,
  placeRegard,
  SERVICE,
  VILLE,
} from "./plan";

describe("les conduites", () => {
  it("s'épaississent avec leur calibre", () => {
    for (let c = 1; c < 15; c++) expect(epaisseur(c + 1)).toBeGreaterThan(epaisseur(c));
  });

  it("portent un filet d'eau qui s'élargit avec leur charge, et les remplit pleines, entre deux traits de plomb", () => {
    expect(filet(5, 0)).toBe(0);
    expect(filet(5, 0.2)).toBeLessThan(filet(5, 0.8));
    expect(filet(5, 1)).toBeCloseTo(epaisseur(5) - 2);
    // Même au calibre 1, un filet se voit.
    expect(filet(1, 0.01)).toBeGreaterThanOrEqual(1.2);
  });

  it("font couler l'eau d'autant plus vite qu'elles sont chargées", () => {
    expect(duree(1)).toBeLessThan(duree(0.5));
    expect(duree(0.5)).toBeLessThan(duree(0.05));
    expect(duree(1)).toBeGreaterThan(0);
  });
});

describe("les jauges", () => {
  it("montrent l'eau à son niveau de service, puis jusqu'au bord ; vide, un bassin hors service", () => {
    expect(niveau(0, true)).toBe(SERVICE);
    expect(niveau(1, true)).toBe(1);
    expect(niveau(0.5, true)).toBeGreaterThan(SERVICE);
    expect(niveau(0.5, false)).toBe(0);
  });

  it("sont graduées entre le niveau de service et le bord", () => {
    expect(GRADUATIONS).toHaveLength(3);
    for (const g of GRADUATIONS) {
      expect(g).toBeGreaterThan(SERVICE);
      expect(g).toBeLessThan(1);
    }
  });
});

describe("la ville", () => {
  it("porte une arcade basse, sous son nom, dans sa bande", () => {
    // Chaque arche : ses pieds (V), et sa clé, un rayon plus haut (A). Le nom s'écrit à VILLE.y + 29.
    const pieds = [...ARCADE.matchAll(/V ([\d.]+)/g)].map((m) => Number(m[1]));
    const rayons = [...ARCADE.matchAll(/A ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(rayons).toHaveLength(VILLE.largeur / 50);
    const cle = Math.min(...pieds) - Math.max(...rayons);
    expect(cle).toBeGreaterThan(VILLE.y + 30);
    expect(Math.max(...pieds)).toBeLessThanOrEqual(VILLE.y + VILLE.hauteur);
  });
});

describe("le regard", () => {
  it("se pose au milieu du tracé, en centièmes de la largeur du plan", () => {
    const p = placeRegard({ x: LARGEUR / 2, y: HAUTEUR / 4 });
    expect(p.x).toBe(50);
    expect(p.y).toBeCloseTo((HAUTEUR / 4 / LARGEUR) * 100);
    expect(p.aGauche).toBe(false);
    expect(p.auDessus).toBe(false);
  });

  it("passe à gauche près du bord droit, et au-dessus près du bas", () => {
    expect(placeRegard({ x: 905, y: 182 }).aGauche).toBe(true);
    expect(placeRegard({ x: 165, y: 440 }).auDessus).toBe(true);
  });
});
