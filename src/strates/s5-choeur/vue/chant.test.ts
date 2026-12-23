import { describe, expect, it } from "vitest";
import { paire, RAPPORTS, TERMES } from "../logique/accords";
import { NOTE_VOUTE } from "../../s4-reseau/vue/sons";
import { ampleur, BOURDON, chant, noteJuste, VOLUMES } from "./chant";

describe("le chant du chœur (fiche, § 6)", () => {
  it("le bourdon est dans un rapport juste avec la voûte du réseau", () => {
    expect(paire(NOTE_VOUTE, BOURDON)).toMatchObject({ etat: "juste", rapport: 3 });
    expect(BOURDON / NOTE_VOUTE).toBeCloseTo(1.5);
  });

  it("chaque pupitre chante sa hauteur, de gauche à droite", () => {
    const voix = chant([1, 1.5, 2]);
    expect(voix.map((v) => v.frequence)).toEqual([BOURDON, 1.5 * BOURDON, 2 * BOURDON]);
    expect(voix.map((v) => v.panoramique)).toEqual([-0.6, 0, 0.6]);
    expect(new Set(voix.map((v) => v.timbre))).toEqual(new Set(["a"]));
  });

  it("la barre qu'on tire se tait, celle qu'on affine passe devant avec le bourdon", () => {
    const huit = [1, 1.2, 1.25, 1.5, 2, 2.5, 3, 4];
    expect(chant(huit).map((v) => v.volume)).toEqual(huit.map(() => VOLUMES.repos));
    expect(chant(huit, { tiree: 2 })[2]!.volume).toBe(0);
    const { devant, derriere } = VOLUMES;
    expect(chant(huit, { affinee: 3 }).map((v) => v.volume)).toEqual([
      devant,
      derriere,
      derriere,
      devant,
      derriere,
      derriere,
      derriere,
      derriere,
    ]);
  });

  it("s'entend autant à deux voix qu'à huit", () => {
    expect(ampleur(8)).toBe(1);
    for (const n of [2, 3, 5]) expect(n * ampleur(n) ** 2).toBeCloseTo(8);
  });

  it("une paire juste sonne sur l'harmonique que ses deux voix ont en commun", () => {
    RAPPORTS.forEach((r, i) => {
      const [haut, bas] = TERMES[i]!;
      const { frequence } = noteJuste(1.2, i);
      expect(frequence).toBeCloseTo(BOURDON * 1.2 * haut);
      expect(frequence).toBeCloseTo(BOURDON * 1.2 * r * bas);
    });
  });
});
