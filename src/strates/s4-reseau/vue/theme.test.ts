// La palette du réseau (fiche, § 6) : l'encre à la plume, lisible sur le calcaire, la page du carnet
// et la plaque du regard ; un calcaire chaud, qui ne se confond pas avec le blanc de la surface. Les
// contrastes suivent les WCAG : 4,5:1 au moins pour un texte, 3:1 pour un trait qui dit quelque chose.
import { describe, expect, it } from "vitest";
import { strate } from "..";
import { PALETTE as SURFACE } from "../../s1-surface/vue/theme";
import { APPAREIL, PALETTE, POLICE, VARIABLES } from "./theme";

/** La luminance relative d'une couleur « #rrggbb ». */
function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const canal = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(n >> 16) + 0.7152 * canal((n >> 8) & 255) + 0.0722 * canal(n & 255);
}

/** Le contraste entre deux couleurs, de 1 à 21. */
function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair! + 0.05) / (sombre! + 0.05);
}

describe("la palette du réseau", () => {
  it("écrit l'encre lisiblement partout où elle se pose, et la margelle en second", () => {
    for (const fond of ["calcaire", "calcaire-2", "page", "plaque", "pave", "eau"] as const) {
      expect(contraste(PALETTE.encre, PALETTE[fond]), fond).toBeGreaterThan(7);
    }
    for (const fond of ["calcaire", "calcaire-2", "page", "plaque"] as const) {
      expect(contraste(PALETTE.margelle, PALETTE[fond]), fond).toBeGreaterThan(4.5);
    }
  });

  it("trace le plomb des conduites et la surface de l'eau à 3:1 au moins sur le calcaire", () => {
    expect(contraste(PALETTE.plomb, PALETTE.calcaire)).toBeGreaterThan(3);
    expect(contraste(PALETTE["eau-sombre"], PALETTE.calcaire)).toBeGreaterThan(3);
  });

  it("a un calcaire chaud, plus soutenu que le blanc de la surface, l'autre strate claire", () => {
    expect(luminance(SURFACE.fond) - luminance(PALETTE.calcaire)).toBeGreaterThan(0.15);
    const n = Number.parseInt(PALETTE.calcaire.slice(1), 16);
    // Chaud : plus de rouge que de bleu, nettement.
    expect((n >> 16) - (n & 255)).toBeGreaterThan(25);
  });

  it("n'a pas de couleur d'alarme : ni rouge, ni vermillon", () => {
    for (const [nom, couleur] of Object.entries(PALETTE)) {
      const n = Number.parseInt(couleur.slice(1), 16);
      const [r, v, b] = [n >> 16, (n >> 8) & 255, n & 255];
      expect(r - Math.max(v, b), nom).toBeLessThan(60);
    }
  });

  it("a une italique de la famille des Garamond, ni le Palatino des caves, ni le Baskerville de la dette", () => {
    expect(POLICE.startsWith('"Hoefler Text",')).toBe(true);
    expect(POLICE).toMatch(/Garamond/);
    expect(POLICE).not.toMatch(/Palatino|Iowan|Book Antiqua|Baskerville|Optima|Georgia/);
  });

  it("dessine le mur en pierres de taille, et donne tout à la vue par ses variables", () => {
    const mur = decodeURIComponent(APPAREIL);
    expect(mur).toContain(PALETTE.joint);
    expect(mur).toContain(PALETTE["calcaire-2"]);
    expect(VARIABLES).toContain(`--calcaire: ${PALETTE.calcaire}`);
    expect(VARIABLES).toContain(`--police: ${POLICE}`);
    expect(VARIABLES).toContain(`--appareil: ${APPAREIL}`);
  });

  it("donne à l'écran de fouille l'eau reçue, à l'encre sur le calcaire", () => {
    expect(strate.apparenceValeur).toEqual({
      police: POLICE,
      couleur: PALETTE.encre,
      fond: PALETTE.calcaire,
    });
  });
});
