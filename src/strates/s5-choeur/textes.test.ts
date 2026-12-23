// Les textes du chœur (fiche, § 11 ; bible, §§ 2, 4 et 6), provisoires jusqu'à #72 : ce que la strate
// s'interdit, dès maintenant.
import { describe, expect, it } from "vitest";
import { logique } from "./logique";
import { creerPupitre, etatInitial } from "./logique/etat";
import { PUPITRES } from "./logique/regles";
import { textes } from "./textes.fr";

// Les mots que la bible interdit partout, et « artefact », réservé au bandeau (docs/bible.md, § 2).
const interdits =
  /ancien|ancêtre|civilisation|prophétie|mystère|secret|(?<!\p{L})destins?(?!\p{L})|magie|bravo|félicitation|artefact/iu;

describe("les textes du chœur", () => {
  it("nomment chaque pupitre, et chaque nœud du graphe quand tout est là", () => {
    for (let i = 0; i < PUPITRES; i++) expect(textes[`pupitre.${i}`], `${i}`).toBeTruthy();
    const etat = etatInitial(1);
    while (etat.pupitres.length < PUPITRES) etat.pupitres.push(creerPupitre(2, 0));
    etat.orgue = true;
    for (const { cle } of logique.graphe!(etat).noeuds) expect(textes[cle], cle).toBeTruthy();
  });

  it("ne donnent aucun nombre, ni chiffre, ni intervalle : ce sont des chiffres déguisés", () => {
    for (const [cle, texte] of Object.entries(textes)) {
      expect(texte, cle).not.toMatch(/\d|%/);
      expect(texte, cle).not.toMatch(/quintes?\b|quartes?\b|tierces?\b|sixtes?\b|octaves?\b/i);
      expect(texte, cle).not.toMatch(/\b(deux|trois|quatre|cinq|six|sept|huit|double|moitié)\b/i);
      expect(texte, cle).not.toMatch(/\{/);
    }
  });

  it("ne disent pas de quel côté une barre est fausse", () => {
    for (const [cle, texte] of Object.entries(textes)) {
      if (cle.startsWith("etat.")) expect(texte, cle).not.toMatch(/haut|bas|trop|grave|aigu/i);
    }
  });

  it("restent des indications, sans s'adresser au joueur ni s'exclamer", () => {
    for (const [cle, texte] of Object.entries(textes)) {
      expect(texte, cle).not.toMatch(/\bvous\b|\bvotre\b|\bvos\b|!/i);
      expect(texte, cle).not.toMatch(interdits);
      expect(texte, cle).not.toMatch(/creus|fouill/i);
      expect(texte.split(/\s+/).length, cle).toBeLessThanOrEqual(5);
    }
  });
});
