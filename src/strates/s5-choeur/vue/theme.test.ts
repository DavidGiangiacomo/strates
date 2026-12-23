// La palette du chœur (fiche, § 6) : la nuit, un verre par pupitre, des arcs dorés. Les contrastes
// suivent les WCAG : 4,5:1 au moins pour un texte, 3:1 pour un trait qui dit quelque chose.
import { describe, expect, it } from "vitest";
import { POLICE as SURFACE } from "../../s1-surface/vue/theme";
import { PALETTE as CAVES } from "../../s2-caves/vue/theme";
import { PALETTE as ATELIER, POLICE as POLICE_ATELIER } from "../../s3-atelier/vue/theme";
import { PALETTE as RESEAU, POLICE as POLICE_RESEAU } from "../../s4-reseau/vue/theme";
import { PALETTE as DETTE, POLICE as POLICE_DETTE } from "../../s6-dette/vue/theme";
import { PALETTE as LIT, POLICE as POLICE_LIT } from "../../s7-lit/vue/theme";
import { LOSANGES, MUR, PALETTE, PAVE, POLICE, REMPLI, VARIABLES, VITRAUX } from "./theme";

const canaux = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

/** La luminance relative d'une couleur « #rrggbb ». */
function luminance(hex: string): number {
  const [r, v, b] = canaux(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

/** Le contraste entre deux couleurs, de 1 à 21. */
function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair! + 0.05) / (sombre! + 0.05);
}

/** Une couleur posée sur une autre, à demi transparente. */
const poser = (dessus: string, dessous: string, part: number): string =>
  `#${canaux(dessus)
    .map((c, i) => Math.round(part * c + (1 - part) * canaux(dessous)[i]!))
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;

/** La teinte, de 0 à 360, et la saturation, de 0 à 1. */
function teinte(hex: string): { h: number; s: number } {
  const [r, v, b] = canaux(hex).map((c) => c / 255) as [number, number, number];
  const max = Math.max(r, v, b);
  const d = max - Math.min(r, v, b);
  const h = max === r ? ((v - b) / d + 6) % 6 : max === v ? (b - r) / d + 2 : (r - v) / d + 4;
  return { h: 60 * h, s: d / max };
}

describe("la palette du chœur", () => {
  it("écrit la craie lisiblement partout où elle se pose, jusque sur une jauge pleine", () => {
    for (const fond of ["nuit", "pierre", "pierre-claire"] as const) {
      expect(contraste(PALETTE.craie, PALETTE[fond]), fond).toBeGreaterThan(7);
      expect(contraste(PALETTE["craie-pale"], PALETTE[fond]), fond).toBeGreaterThan(4.5);
    }
    for (const verre of [...VITRAUX, PALETTE.or]) {
      expect(contraste(PALETTE.craie, poser(verre, PALETTE.nuit, REMPLI)), verre).toBeGreaterThan(
        4.5,
      );
    }
  });

  it("trace les joints, les arcs, les sommets et la clé à 3:1 au moins", () => {
    // Les joints passent devant la nuit des baies et la pierre du mur.
    expect(contraste(PALETTE["joint-vif"], PALETTE.nuit)).toBeGreaterThan(3);
    expect(contraste(PALETTE["joint-vif"], PALETTE.pierre)).toBeGreaterThan(3);
    expect(contraste(PALETTE.or, PALETTE.nuit)).toBeGreaterThan(7);
    expect(contraste(PALETTE.flamme, PALETTE.nuit)).toBeGreaterThan(7);
    for (const verre of VITRAUX) {
      expect(contraste(verre, PALETTE.nuit), verre).toBeGreaterThan(3);
      expect(contraste(verre, PALETTE.plomb), verre).toBeGreaterThan(3);
    }
  });

  it("montre les objets sur l'argile, éteints ou éclairés", () => {
    for (const argile of [PALETTE.argile, PALETTE["argile-2"]]) {
      expect(contraste(poser(PALETTE["craie-pale"], argile, 0.75), argile)).toBeGreaterThan(3);
      expect(contraste(PALETTE.or, argile)).toBeGreaterThan(4.5);
    }
  });

  it("a une couleur saturée par pupitre, et chacune se distingue des autres", () => {
    expect(new Set(VITRAUX).size).toBe(8);
    for (const verre of VITRAUX) expect(teinte(verre).s, verre).toBeGreaterThan(0.5);
    const teintes = VITRAUX.map((v) => teinte(v).h).sort((a, b) => a - b);
    teintes.forEach((h, i) => {
      const suivante = teintes[(i + 1) % teintes.length]!;
      expect((suivante - h + 360) % 360, `${h}`).toBeGreaterThan(14);
    });
  });

  it("est la seule strate bleu nuit", () => {
    const bleuNuit = (hex: string) => {
      const [r, , b] = canaux(hex);
      return luminance(hex) < 0.03 && b - r > 20;
    };
    expect([PALETTE.nuit, PALETTE.pierre, PALETTE["pierre-claire"]].every(bleuNuit)).toBe(true);
    for (const autre of [CAVES, ATELIER, RESEAU, DETTE, LIT]) {
      const couleurs = Object.values(autre).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
      expect(couleurs.filter(bleuNuit)).toEqual([]);
    }
  });

  it("a des petites capitales à elle, d'aucune autre strate", () => {
    const noms = (police: string) => police.split(",").map((n) => n.trim().replaceAll('"', ""));
    const autres = [SURFACE, POLICE_ATELIER, POLICE_RESEAU, POLICE_DETTE, POLICE_LIT].flatMap(noms);
    expect(noms(POLICE)[0]).toBe("Copperplate");
    expect(noms(POLICE).filter((n) => n !== "sans-serif" && autres.includes(n))).toEqual([]);
  });

  it("sertit chaque vitrail à son pas : compter les losanges ne donne pas le rapport", () => {
    expect(LOSANGES).toHaveLength(VITRAUX.length);
    expect(new Set(LOSANGES.map(([, h]) => h)).size).toBe(LOSANGES.length);
  });

  it("pave le sol d'argile, bâtit le mur du porche, et donne tout à la vue par ses variables", () => {
    const pave = decodeURIComponent(PAVE);
    expect(pave).toContain(PALETTE.argile);
    expect(pave).toContain(PALETTE.mortier);
    // Des tablettes face contre terre : rien n'y est écrit, et rien n'y brille.
    expect(pave).not.toMatch(/<text|<path[^>]*stroke/);
    expect(contraste(PALETTE.argile, PALETTE["argile-2"])).toBeLessThan(1.3);
    expect(decodeURIComponent(MUR)).toContain(PALETTE["pierre-claire"]);
    expect(VARIABLES).toContain(`--nuit: ${PALETTE.nuit}`);
    expect(VARIABLES).toContain(`--police: ${POLICE}`);
    expect(VARIABLES).toContain(`--pave: ${PAVE}`);
  });
});
