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
  RENFORT,
  renfort,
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

describe("le renfort des rapports difficiles (fiche, § 6)", () => {
  const regle = { genre: "reglage", barre: 1 } as const;
  const DIFFICILES = [6 / 5, 5 / 4, 4 / 3, 5 / 3, 5 / 2];
  const allume = (h: readonly number[], barre = 1) =>
    renfort(h, { genre: "reglage", barre }).every((v) => v.volume > 0);

  it("redouble l'harmonique commune, à la vraie hauteur de chaque voix : il bat au pas des voix", () => {
    for (const rapport of DIFFICILES) {
      const h = deplacer(rapport, 25);
      const [grave, aigue] = renfort([1, h], regle);
      const [haut, bas] = TERMES[RAPPORTS.indexOf(rapport as 2)]!;
      expect(grave.frequence).toBeCloseTo(BOURDON * haut);
      expect(aigue.frequence).toBeCloseTo(BOURDON * h * bas);
      expect(aigue.frequence).toBeGreaterThan(grave.frequence);
      expect(grave.volume).toBeCloseTo(RENFORT * PART_FAUSSE);
      expect(aigue.volume).toBe(grave.volume);
      expect(grave.timbre).toBe("sinus");
    }
  });

  it("se tait dès que la paire est juste, et quand elle ne bat plus", () => {
    for (const rapport of DIFFICILES) {
      expect(allume([1, deplacer(rapport, 20)])).toBe(true);
      expect(allume([1, deplacer(rapport, 10)])).toBe(false);
    }
    expect(allume([1, deplacer(4 / 3, 60)])).toBe(false);
  });

  it("laisse battre seuls le double, le triple, le quadruple, et une fois et demie", () => {
    for (const rapport of [3 / 2, 2, 3, 4]) expect(allume([1, deplacer(rapport, 25)])).toBe(false);
  });

  it("va d'abord à la paire du bourdon, et ne siffle jamais", () => {
    // Un quart de plus que le bourdon, et un quart de moins que la troisième barre : les deux battent.
    const h = [1, deplacer(5 / 4, 25), 25 / 16];
    expect(renfort(h, regle)[0].frequence).toBeCloseTo(BOURDON * 5);
    for (const v of renfort([1, 4, deplacer(16 / 3, 25) / 4, deplacer(10 / 3, 25)], {
      genre: "reglage",
      barre: 3,
    })) {
      expect(v.frequence).toBeLessThanOrEqual(1400 * 1.03);
    }
  });

  it("se tait avec le chœur : au repos, à l'accord entier, et pendant qu'on tire", () => {
    const h = [1, deplacer(5 / 4, 25)];
    const muet = (voix: { volume: number }[]) => voix.every((v) => v.volume === 0);
    expect(muet(renfort(h, { genre: "repos" }))).toBe(true);
    expect(muet(renfort(h, { genre: "ensemble" }))).toBe(true);
    expect(muet(renfort(h, regle, { tiree: 1 }))).toBe(true);
  });
});
