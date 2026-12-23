import { describe, expect, it } from "vitest";
import { cents, deplacer, paire, RAPPORTS } from "../../strates/s5-choeur/logique/accords";
import {
  avancer,
  confondues,
  continuer,
  creerJouet,
  dejaChante,
  ecrireBilan,
  exerciceEnCours,
  EXERCICES_MUETS,
  faireBilan,
  jouerLibre,
  passer,
  reglerJouet,
  type EtatJouet,
} from "./jouet";

const attendre = (etat: EtatJouet, s: number) => {
  for (let t = 0; t < s; t += 0.1) avancer(etat, 0.1);
};

/** Un joueur qui vise un rapport libre à `erreur` cents près, puis affine. */
function jouer(etat: EtatJouet, erreur = 30): void {
  const e = exerciceEnCours(etat)!;
  avancer(etat, 2);
  if (e.genre === "nommer") {
    reglerJouet(etat, 1, deplacer(RAPPORTS[e.cible!]!, erreur), "lacher");
    return attendre(etat, 2);
  }
  // Un pupitre qui a détonné peut frôler le rapport de l'autre : il ne s'y pose pas.
  const autre = etat.voix[e.pupitre === 1 ? 2 : 1]?.hauteur ?? 1;
  const libres = RAPPORTS.filter((r) => Math.abs(cents(r / autre)) > 20);
  const distance = (r: number) => Math.abs(cents(r / etat.voix[e.pupitre]!.hauteur));
  const libre =
    e.genre === "affiner"
      ? libres.reduce((m, r) => (distance(r) < distance(m) ? r : m))
      : libres.find((r) => !etat.trouves.includes(RAPPORTS.indexOf(r)))!;
  if (e.genre === "viser") reglerJouet(etat, e.pupitre, deplacer(libre, erreur), "lacher");
  avancer(etat, 1);
  reglerJouet(etat, e.pupitre, deplacer(libre, 4), "cran");
  for (let t = 0; t < 6 && exerciceEnCours(etat) === e && !etat.pause; t += 0.1) avancer(etat, 0.1);
}

describe("le jouet du chœur", () => {
  it("commence comme la strate : un seul pupitre, un peu trop haut", () => {
    const etat = creerJouet(1);
    expect(etat.voix.map((v) => v.hauteur)).toEqual([1, deplacer(1.5, 32)]);
    attendre(etat, 10);
    expect(etat.exercices).toHaveLength(1);
  });

  it("fait jouer une vingtaine de réglages, puis neuf coups d'œil, jusqu'au bilan", () => {
    for (const graine of [1, 2, 3, 4, 5]) {
      const etat = creerJouet(graine);
      for (let i = 0; i < 60 && !etat.fini; i++) {
        if (etat.pause) continuer(etat);
        jouer(etat);
      }
      expect(etat.fini).toBe(true);
      expect(etat.trouves).toHaveLength(9);
      expect(etat.exercices.filter((e) => e.partie === "muet")).toHaveLength(EXERCICES_MUETS);
      expect(etat.exercices.length).toBeGreaterThanOrEqual(23);
      const bilan = faireBilan(etat);
      // Un pupitre qui a détonné peut trouver un rapport au passage : il y a alors une entrée de moins.
      const { nombre } = bilan.premiers;
      expect(nombre).toBeGreaterThanOrEqual(5);
      expect(bilan.premiers).toMatchObject({ justes: 0, battent: nombre, devines: nombre });
      expect(bilan.premiers.milieu).toBeCloseTo(30);
      expect(bilan.oeil.cents).toBeCloseTo(30);
      expect(bilan.oeil.part).toBeCloseTo(0.0175, 3);
      expect([bilan.joints.nombre, bilan.entre.nombre]).toEqual([3, 6]);
      expect(bilan.affiner.reste).toBeCloseTo(4);
      expect(bilan.viser.duree).toBeCloseTo(3.1, 1);
    }
  });

  it("un rapport déjà chanté ne suffit pas à un pupitre qui entre", () => {
    const etat = creerJouet(1);
    jouer(etat);
    const e = exerciceEnCours(etat)!;
    expect(e.genre).toBe("viser");
    // Le premier pupitre laisse sa place à l'autre : le même rapport, déjà chanté.
    reglerJouet(etat, 1, 2, "lacher");
    reglerJouet(etat, e.pupitre, 1.5, "lacher");
    expect(dejaChante(etat)).toBe(true);
    attendre(etat, 5);
    expect(exerciceEnCours(etat)).toBe(e);
  });

  it("un pupitre qui détonne bat toujours : on voit, et on entend, ce qui a glissé", () => {
    for (let graine = 1; graine <= 40; graine++) {
      const etat = creerJouet(graine);
      for (let i = 0; i < 12; i++) {
        const e = exerciceEnCours(etat)!;
        if (e.genre === "affiner") {
          expect(paire(1, etat.voix[e.pupitre]!.hauteur).etat).toBe("fausse");
        }
        jouer(etat);
      }
    }
  });

  it("deux voix à la même hauteur ne font pas un accord", () => {
    const etat = creerJouet(1);
    jouer(etat);
    reglerJouet(etat, 1, 2, "lacher");
    reglerJouet(etat, 2, 2, "lacher");
    expect(confondues(etat)).toBe(true);
    attendre(etat, 5);
    expect(etat.exercices).toHaveLength(2);
  });

  it("la suite attend que le joueur lâche", () => {
    const etat = creerJouet(1);
    reglerJouet(etat, 1, 1.5, "cran");
    for (let i = 0; i < 50; i++) avancer(etat, 0.1, true);
    expect(etat.exercices).toHaveLength(1);
    attendre(etat, 2);
    expect(etat.exercices).toHaveLength(2);
  });

  it("passer mène toujours à la suite", () => {
    for (let graine = 1; graine <= 20; graine++) {
      const etat = creerJouet(graine);
      for (let i = 0; i < 60 && !etat.fini; i++) {
        if (etat.pause) continuer(etat);
        const e = exerciceEnCours(etat)!;
        if (e.genre === "nommer") jouer(etat);
        else {
          passer(etat);
          attendre(etat, 5.5);
        }
      }
      expect(etat.fini, `graine ${graine}`).toBe(true);
      expect(faireBilan(etat)).toMatchObject({ viser: { nombre: 0, duree: null } });
    }
  });

  it("la partie libre ne finit pas, et ne compte pas au bilan", () => {
    const etat = creerJouet(3);
    for (let i = 0; i < 60 && !etat.fini; i++) {
      if (etat.pause) continuer(etat);
      jouer(etat);
    }
    const avant = faireBilan(etat);
    jouerLibre(etat);
    for (let i = 0; i < 20; i++) jouer(etat);
    expect(etat.fini).toBe(false);
    expect(etat.exercices.filter((e) => e.partie === "libre").length).toBeGreaterThan(8);
    expect(faireBilan(etat).affiner).toEqual(avant.affiner);
  });

  it("écrit un bilan à copier, même vide", () => {
    const etat = creerJouet(1);
    const vide = { geste: "", encore: "", son: "", remarque: "" };
    const texte = ecrireBilan(faireBilan(etat), vide, etat);
    expect(texte).toContain("Jouet du chœur");
    expect(texte).not.toMatch(/NaN|undefined|null/);
  });
});
