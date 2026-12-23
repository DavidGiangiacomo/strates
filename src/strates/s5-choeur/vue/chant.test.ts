import { describe, expect, it } from "vitest";
import { deplacer, paire, RAPPORTS, TERMES } from "../logique/accords";
import { NOTE_VOUTE } from "../../s4-reseau/vue/sons";
import {
  ampleur,
  BOURDON,
  chant,
  noteJuste,
  notesJustes,
  PART_FAUSSE,
  volumes,
  VOLUMES,
} from "./chant";

describe("le chant du chœur (fiche, § 6)", () => {
  it("le bourdon est dans un rapport juste avec la voûte du réseau", () => {
    expect(paire(NOTE_VOUTE, BOURDON)).toMatchObject({ etat: "juste", rapport: 7 });
    expect(BOURDON / NOTE_VOUTE).toBeCloseTo(3);
  });

  it("chaque pupitre chante sa hauteur, de gauche à droite, au même timbre", () => {
    const voix = chant([1, 1.5, 2], { genre: "ensemble" });
    expect(voix.map((v) => v.frequence)).toEqual([BOURDON, 1.5 * BOURDON, 2 * BOURDON]);
    expect(voix.map((v) => v.panoramique)).toEqual([-0.6, 0, 0.6]);
    expect(voix.every((v) => v.timbre === "flute")).toBe(true);
  });

  it("se tait au repos, et pendant qu'on tire une barre", () => {
    const h = [1, 1.5, 2];
    expect(volumes(h, { genre: "repos" })).toEqual([0, 0, 0]);
    expect(volumes(h, { genre: "reglage", barre: 2 }, 2)).toEqual([0, 0, 0]);
    // La barre qu'on tire se tait net ; au repos, tout s'éteint doucement.
    const net = chant(h, { genre: "reglage", barre: 2 }, { tiree: 2 })[2]!.glissement!;
    expect(net).toBeLessThan(chant(h, { genre: "repos" })[2]!.glissement!);
  });

  it("on n'entend que la barre qu'on règle, le bourdon, et ce qui bat contre elle", () => {
    const { reglee, dessous } = VOLUMES;
    const juste = volumes([1, 1.5, 2, 3], { genre: "reglage", barre: 2 });
    expect(juste).toEqual([dessous, 0, reglee, 0]);
    const h = [1, 1.5, deplacer(2, 25), 3];
    expect(volumes(h, { genre: "reglage", barre: 2 }).every((v) => v > 0)).toBe(true);
  });

  it("ce qui sonne faux chante plus bas que ce qui est juste", () => {
    const de = (h: number) => volumes([1, h], { genre: "reglage", barre: 1 })[1]!;
    expect(de(deplacer(2, 25))).toBeCloseTo(PART_FAUSSE * de(2));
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

  it("cette note ne siffle pas : trop aiguë, elle descend d'une octave", () => {
    const { frequence } = noteJuste(2.5, 0);
    expect(frequence).toBeCloseTo((BOURDON * 2.5 * 6) / 2);
    RAPPORTS.forEach((_, i) => expect(noteJuste(3.3, i).frequence).toBeLessThanOrEqual(1400));
  });

  it("chaque paire juste a sa note, sauf celles de la barre qu'on tire", () => {
    expect(notesJustes([1, 1.5, 2]).map((n) => n.cle)).toEqual(["0-1", "0-2", "1-2"]);
    expect(notesJustes([1, 1.5, 2], 2).map((n) => n.cle)).toEqual(["0-1"]);
    expect(notesJustes([1, deplacer(1.5, 20), 2]).map((n) => n.cle)).toEqual(["0-2"]);
    // La note vient du côté de la plus haute des deux.
    expect(notesJustes([1, 2, 1.5])[0]!.note.panoramique).toBeCloseTo(0);
  });
});
