// Les textes du chœur (fiche, § 11 ; bible, §§ 2, 4, 5, 6 et 9) : des indications, et pas une phrase.
import { describe, expect, it } from "vitest";
import { CATALOGUE } from "../../noyau/logique/catalogue";
import { logique } from "./logique";
import { creerPupitre, etatInitial } from "./logique/etat";
import { PUPITRES } from "./logique/regles";
import { textes } from "./textes.fr";

// Les mots que la bible interdit partout, et « artefact », réservé au bandeau (docs/bible.md, § 2).
const interdits =
  /ancien|ancêtre|civilisation|prophétie|mystère|secret|(?<!\p{L})destins?(?!\p{L})|magie|bravo|félicitation|artefact/iu;

const mots = (texte: string) => texte.split(/\s+/).filter((m) => /\p{L}/u.test(m)).length;
/** Les objets du réseau, que le chœur nomme : leurs noms d'en bas comptent dans son budget. */
const NOMMES = CATALOGUE.filter((a) => a.origine === 4);
const aide = Object.keys(textes).filter((cle) => cle.startsWith("aide."));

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
      expect(mots(texte), cle).toBeLessThanOrEqual(6);
    }
  });

  it("n'ont ni sujet ni verbe conjugué : jamais une phrase", () => {
    for (const [cle, texte] of Object.entries(textes)) {
      expect(texte, cle).not.toMatch(
        /(?<!\p{L})(il|elle|ils|elles|on|je|est|sont|a|ont|fait|font|vient|faut|peut|doit)(?!\p{L})/iu,
      );
    }
    // La seule relative nomme un nœud du graphe : ces Voix-là n'ont pas d'autre nom.
    expect(Object.keys(textes).filter((cle) => /\bqu[ie]\b/.test(textes[cle]!))).toEqual([
      "noeud.voix",
    ]);
  });

  it("ont une note pour chaque jauge, à l'infinitif, et le bourdon ne détonne pas", () => {
    for (const geste of ["rang", "pupitre", "ecoute", "orgue"]) {
      expect(textes[`geste.${geste}`], geste).toBeTruthy();
      expect(textes[`note.${geste}`], geste).toMatch(/\p{L}(er|ir)(?!\p{L})/u);
    }
    expect(textes["note.rang"]).toMatch(/et détonner$/);
    expect(textes["note.bourdon"]).toMatch(/sans détonner$/);
  });

  it("aident sans nommer un rapport, ni dire à quoi sert la lueur, ni ce que veut la foule", () => {
    expect(aide.length).toBeGreaterThan(5);
    const tout = [...aide, ...Object.keys(textes).filter((cle) => cle.startsWith("note."))]
      .map((cle) => textes[cle])
      .join(" ");
    expect(tout).not.toMatch(/lueur|voûte|foule|porche|joint|repère|encoche|demi|quart|mur/i);
  });

  it("laissent au fond une seule trace, un mot sous le dernier accord", () => {
    expect(Object.keys(textes).filter((cle) => cle.startsWith("trace."))).toEqual(["trace.tenir"]);
    expect(textes["trace.tenir"]).toBe("tenir");
  });

  it("nomment les objets du réseau par un son ou un geste, sans jamais les écrire dans la nef", () => {
    expect(NOMMES.map((a) => a.nomDEnBas)).toEqual([
      "le doigt qui montre",
      "ce qui monte",
      "ce qui tient",
      "le grave qui dure",
      "le battement sec",
    ]);
    const tout = Object.values(textes).join(" ");
    for (const { nomDEnBas } of NOMMES) {
      expect(mots(nomDEnBas), nomDEnBas).toBeLessThanOrEqual(5);
      expect(tout).not.toContain(nomDEnBas);
    }
  });

  it("tiennent dans leur budget, 300 mots, noms d'en bas compris, hors trace", () => {
    const total =
      Object.entries(textes)
        .filter(([cle]) => !cle.startsWith("trace."))
        .reduce((n, [, t]) => n + mots(t), 0) + NOMMES.reduce((n, a) => n + mots(a.nomDEnBas), 0);
    expect(total).toBeLessThanOrEqual(300);
    // Ce qui est écrit, pour la fiche et la bible.
    expect(total).toBe(161);
  });
});
