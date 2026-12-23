// La foule au porche (fiche, § 6) : peu ou beaucoup, jamais un compte.
import { describe, expect, it } from "vitest";
import { FLAMMES, flammes, PLACES, PRESSE } from "./flammes";

describe("les flammes du porche", () => {
  it("vont de rien au porche plein, sans jamais diminuer quand il vient du monde", () => {
    expect(flammes([0], false)).toBe(0);
    expect(flammes([1], false)).toBe(FLAMMES);
    const montee = Array.from({ length: 101 }, (_, k) => flammes([k / 100], false));
    expect(montee.every((n, k) => k === 0 || n >= montee[k - 1]!)).toBe(true);
    // Les premières venues se voient : une seule personne suffit à une flamme.
    expect(flammes([1e-9], false)).toBe(1);
    expect(montee[1]).toBeGreaterThan(3);
  });

  it("suivent la jauge qui demande le plus de monde", () => {
    expect(flammes([1, 0.1, 0.5], false)).toBe(flammes([0.1], false));
  });

  it("se pressent du point d'orgue au seuil", () => {
    expect(flammes([0], true)).toBe(Math.ceil(FLAMMES * PRESSE));
    expect(flammes([1], true)).toBe(FLAMMES);
  });

  it("gardent leur place, dans le porche, sans se marcher dessus, les premières devant", () => {
    expect(PLACES).toHaveLength(FLAMMES);
    expect(PLACES.every(({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1)).toBe(true);
    const ecarts = PLACES.flatMap((p, i) =>
      PLACES.slice(i + 1).map((q) => Math.hypot(p.x - q.x, 1.6 * (p.y - q.y))),
    );
    expect(Math.min(...ecarts)).toBeGreaterThan(0.03);
    expect(PLACES.every((p, i) => i === 0 || p.y <= PLACES[i - 1]!.y)).toBe(true);
  });
});
