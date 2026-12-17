// Les mots opaques du réseau (#98 ; fiche, § 7) : un glyphe par mot, le même partout, et les nombres
// qui restent.
import { describe, expect, it } from "vitest";
import { textes } from "../textes.fr";
import { formaterMuids, formaterPouces, remplir } from "./notation";
import { masquer, MOTS_OPAQUES, QUARTS } from "./opacite";
import { OPAQUES } from "./regles";

const TOUS = new Set(Object.values(OPAQUES));

describe("les mots opaques", () => {
  it("ont chacun leur glyphe, distinct des disques du plan et des quarts de la vanne", () => {
    const glyphes = MOTS_OPAQUES.map((m) => m.glyphe);
    expect(new Set(glyphes).size).toBe(glyphes.length);
    // Sur le plan, ● et ◐ disent qu'une source est à plein ou monte encore.
    for (const g of glyphes) expect(["●", "◐"]).not.toContain(g);
    // Le nom de la vanne est sa moitié ; les autres mots n'empruntent pas ses quarts.
    const autres = MOTS_OPAQUES.filter((m) => m.element !== OPAQUES.vanne).map((m) => m.glyphe);
    for (const q of QUARTS) expect(autres).not.toContain(q);
    expect(MOTS_OPAQUES.find((m) => m.mot === "vanne")!.glyphe).toBe(QUARTS[2]);
  });

  it("changent les noms du plan en glyphes, et gardent les numéros", () => {
    const noms = new Set([OPAQUES.noms]);
    expect(masquer("Source 2 : reliée.", noms)).toBe("◇ 2 : reliée.");
    expect(masquer("Conduite 3 : posée.", noms)).toBe("▷ 3 : posée.");
    expect(masquer("Bassin du milieu", noms)).toBe("□ du milieu");
    expect(masquer("Quatrième bassin : une salle voûtée.", noms)).toBe(
      "Quatrième □ : une salle voûtée.",
    );
    expect(masquer("Citerne qui chante : pleine.", noms)).toBe("■ qui chante : pleine.");
    expect(masquer("La ville reçoit 10 pouces.", noms)).toBe("La ◆ reçoit 10 pouces.");
    // Au pluriel comme au singulier.
    expect(masquer(textes["aide.eau"]!, noms)).toMatch(
      /^L'eau va des ◇ à la ◆, de □ en □, par les ▷\./,
    );
  });

  it("changent les unités en marques sans nom, et gardent les nombres", () => {
    const unites = new Set([OPAQUES.unites]);
    expect(masquer(formaterPouces(4_000), unites)).toBe("4.000 △");
    expect(masquer(formaterPouces(3 + 130 / 144), unites)).toBe("3 △ 130 ▽");
    expect(masquer(formaterMuids(1), unites)).toBe("1 ◁");
    expect(masquer(formaterMuids(2_050_000), unites)).toBe("2.050.000 ◁");
  });

  it("taisent ce qu'a la conduite que le carnet nomme : le goulot", () => {
    const goulot = new Set([OPAQUES.goulot]);
    expect(masquer(textes["carnet.goulot"]!, goulot)).toBe("Conduite {conduite} : ▲.");
    expect(masquer(textes["carnet.aucun"]!, goulot)).toBe("Aucun ▲.");
  });

  it("laissent les modèles à remplir, et le texte entier quand tout est levé", () => {
    const modele = masquer(textes["plan.libre"]!, TOUS);
    expect(modele).toBe("Tracé {conduite}, de {de} à {vers} : relier, {prix}.");
    expect(remplir(modele, { conduite: "6", de: "□ du milieu", vers: "◆", prix: "2.400 ◁" })).toBe(
      "Tracé 6, de □ du milieu à ◆ : relier, 2.400 ◁.",
    );
    for (const texte of Object.values(textes)) expect(masquer(texte, new Set())).toBe(texte);
  });

  it("ne touchent que les mots entiers", () => {
    expect(masquer("Les sourcils, le villageois, la muidière.", TOUS)).toBe(
      "Les sourcils, le villageois, la muidière.",
    );
  });
});
