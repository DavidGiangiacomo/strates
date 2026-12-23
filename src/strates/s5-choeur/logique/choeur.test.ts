// La boucle du chœur (fiche, § 3, § 4, § 7 et § 10) : ce qu'il attire, placer, détonner, revenir, la
// lueur, le point d'orgue, la foule et le seuil.
import { describe, expect, it } from "vitest";
import { pointsDeFouille, valeurPourPoints } from "../../../noyau/logique/artefacts";
import { problemesGraphe } from "../../../noyau/logique/graphe";
import type { ContexteTick, EvenementStrate } from "../../../noyau/logique/types";
import { accordDe, cents, deplacer, MARGE, RAPPORTS } from "./accords";
import { creerPupitre, etatInitial } from "./etat";
import {
  accord,
  foule,
  hauteurs,
  logique,
  prixDe,
  production,
  reperes,
  type ActionChoeur,
  type EtatChoeur,
} from ".";
import { CASES, enBarre } from "./notation";
import { FOULE, LUEUR, PRIX_ORGUE, RETOUR } from "./regles";

function partie(
  modifs: (etat: EtatChoeur) => void = () => {},
  leviers: Record<string, number> = {},
) {
  const etat = etatInitial(7);
  modifs(etat);
  const evenements: EvenementStrate[] = [];
  const ctx: ContexteTick = {
    effets: { multiplicateur: (l) => leviers[l] ?? 1, niveau: () => null },
    emettre: (e) => evenements.push(e),
  };
  return {
    etat,
    evenements,
    agir: (action: ActionChoeur) => logique.agir(etat, action, ctx),
    avancer: (s: number, dt = 1) => {
      for (let t = 0; t < s - 1e-9; t += dt) logique.tick(etat, dt, ctx);
    },
    absence: (s: number) => logique.absence!(etat, s, ctx),
  };
}

const ACCORD = [1, 3 / 2, 2, 3, 4, 5 / 2, 5 / 4, 4 / 3];
/** Un chœur accordé, de `n` pupitres, avec de quoi tout acheter. */
const accorde =
  (n: number, rangs = 0) =>
  (etat: EtatChoeur) => {
    etat.pupitres = ACCORD.slice(0, n).map((h) => ({ ...creerPupitre(h, rangs), aViser: false }));
    etat.attente = 1e12;
  };

describe("l'arrivée", () => {
  it("fait chanter le bourdon et un deuxième pupitre, presque justes", () => {
    const { etat } = partie();
    expect(etat.pupitres).toHaveLength(2);
    const a = accord(etat);
    expect(a.paires[0]).toMatchObject({ etat: "fausse", rapport: 3 });
    expect(a.paires[0]!.ecart).toBeCloseTo(32);
    expect(a.plein).toBe(false);
  });

  it("neuf crans vers le bas rendent la paire juste, seize la rendent pure", () => {
    const { etat, agir } = partie();
    const cran = () =>
      agir({
        type: "regler",
        pupitre: 1,
        hauteur: deplacer(etat.pupitres[1]!.hauteur, -2),
        geste: "cran",
      });
    for (let i = 0; i < 8; i++) cran();
    expect(accord(etat).plein).toBe(false);
    cran();
    expect(accord(etat).plein).toBe(true);
    for (let i = 0; i < 7; i++) cran();
    expect(accord(etat).paires[0]!.ecart).toBeCloseTo(0);
    expect(etat.gestes.crans).toBe(16);
  });

  it("remplit la première jauge en neuf secondes environ", () => {
    const { etat, avancer } = partie();
    const prix = prixDe(etat, { type: "rang", pupitre: 0 })!;
    avancer(8);
    expect(etat.attente).toBeLessThan(prix);
    avancer(2);
    expect(etat.attente).toBeGreaterThanOrEqual(prix);
  });
});

describe("ce que le chœur attire", () => {
  it("l'ampleur × la résonance de chaque pupitre : deux voix pures attirent deux fois plus que deux étrangères", () => {
    const { etat } = partie((e) => (e.pupitres[1]!.hauteur = 1.5));
    expect(production(etat)).toBeCloseTo(4);
    etat.pupitres[1]!.hauteur = 1.42;
    expect(accord(etat).paires[0]!.etat).toBe("etrangere");
    expect(production(etat)).toBeCloseTo(2);
    etat.pupitres[0]!.rangs = 2;
    expect(production(etat)).toBeCloseTo(1.5 ** 2 + 1);
  });

  it("s'ajoute à ce qui attend et au cumul ; placer ne diminue pas le cumul", () => {
    const { etat, avancer, agir } = partie((e) => (e.pupitres[1]!.hauteur = 1.5));
    avancer(10);
    expect(etat.attente).toBeCloseTo(40);
    expect(logique.valeurConvertible(etat)).toBeCloseTo(40);
    agir({ type: "rang", pupitre: 0 });
    expect(etat.attente).toBeCloseTo(30);
    expect(etat.cumul).toBeCloseTo(40);
  });

  it("ne dépend pas du pas de temps, même quand un pupitre revient entre deux", () => {
    const depart = (e: EtatChoeur) => {
      accorde(4)(e);
      e.pupitres[2]!.ecoute = true;
    };
    const [gros, fin] = [partie(depart), partie(depart)];
    for (const p of [gros, fin]) p.agir({ type: "rang", pupitre: 2 });
    gros.avancer(12, 1);
    fin.avancer(12, 0.05);
    expect(gros.etat.cumul).toBeCloseTo(fin.etat.cumul, 4);
    expect(gros.etat.lueur).toBeCloseTo(fin.etat.lueur, 4);
  });
});

describe("placer", () => {
  it("un rang élargit le pupitre et le fait détonner : sa paire juste devient fausse, à coup sûr", () => {
    for (let graine = 1; graine <= 60; graine++) {
      const { etat, agir } = partie((e) => {
        accorde(2)(e);
        e.alea.s = graine;
      });
      agir({ type: "rang", pupitre: 1 });
      const glisse = Math.abs(cents(etat.pupitres[1]!.hauteur / 1.5));
      expect(glisse).toBeGreaterThanOrEqual(25 - 1e-9);
      expect(glisse).toBeLessThanOrEqual(40 + 1e-9);
      // Il bat encore : on voit lequel a glissé.
      expect(accord(etat).paires[0]!.etat).toBe("fausse");
      expect(etat.pupitres[1]!.rangs).toBe(1);
    }
  });

  it("le bourdon s'élargit sans détonner", () => {
    const { etat, agir } = partie(accorde(2));
    agir({ type: "rang", pupitre: 0 });
    expect(etat.pupitres[0]).toMatchObject({ rangs: 1, hauteur: 1 });
  });

  it("un pupitre entre faux avec un autre, juste avec aucun, aussi large que le plus mince", () => {
    for (let graine = 1; graine <= 60; graine++) {
      const { etat, agir } = partie((e) => {
        accorde(3, 4)(e);
        e.pupitres[1]!.rangs = 2;
        e.alea.s = graine;
      });
      agir({ type: "pupitre" });
      expect(etat.pupitres).toHaveLength(4);
      const p = etat.pupitres[3]!;
      expect(p).toMatchObject({ rangs: 2, ecoute: false, aViser: true, place: p.hauteur });
      const siennes = accord(etat).paires.filter((x) => x.b === 3);
      expect(siennes.some((x) => x.etat === "fausse")).toBe(true);
      expect(siennes.some((x) => x.etat === "juste" || x.etat === "confondue")).toBe(false);
    }
  });

  it("ignore un geste impossible ou trop cher", () => {
    const { etat, agir } = partie((e) => (e.attente = 5));
    const avant = structuredClone(etat);
    agir({ type: "rang", pupitre: 0 });
    agir({ type: "rang", pupitre: 9 });
    agir({ type: "pupitre" });
    agir({ type: "ecoute", pupitre: 1 });
    agir({ type: "orgue" });
    expect(etat).toEqual(avant);
  });

  it("s'arrête à huit pupitres, et n'offre le point d'orgue qu'alors", () => {
    const { etat, agir } = partie(accorde(7));
    expect(prixDe(etat, { type: "orgue" })).toBeNull();
    agir({ type: "pupitre" });
    expect(etat.pupitres).toHaveLength(8);
    expect(prixDe(etat, { type: "pupitre" })).toBeNull();
    expect(prixDe(etat, { type: "orgue" })).toBe(PRIX_ORGUE);
    agir({ type: "orgue" });
    expect(etat.orgue).toBe(true);
    expect(prixDe(etat, { type: "orgue" })).toBeNull();
  });
});

describe("l'écoute", () => {
  it("paraît avec le quatrième pupitre, jamais pour le bourdon, et une fois par pupitre", () => {
    expect(prixDe(partie(accorde(3)).etat, { type: "ecoute", pupitre: 1 })).toBeNull();
    const { etat, agir } = partie(accorde(4));
    expect(prixDe(etat, { type: "ecoute", pupitre: 0 })).toBeNull();
    const premiere = prixDe(etat, { type: "ecoute", pupitre: 1 })!;
    agir({ type: "ecoute", pupitre: 1 });
    expect(etat.pupitres[1]!.ecoute).toBe(true);
    expect(prixDe(etat, { type: "ecoute", pupitre: 1 })).toBeNull();
    expect(prixDe(etat, { type: "ecoute", pupitre: 2 })!).toBeGreaterThan(premiere);
  });

  it("ramène un pupitre qui détonne là où le joueur l'avait posé, en six secondes", () => {
    const { etat, agir, avancer } = partie(accorde(4));
    agir({ type: "ecoute", pupitre: 2 });
    agir({ type: "rang", pupitre: 2 });
    expect(etat.pupitres[2]!.retour).toBe(RETOUR);
    avancer(RETOUR - 1);
    expect(accord(etat).fausses).toBeGreaterThan(0);
    avancer(1);
    expect(etat.pupitres[2]).toMatchObject({ hauteur: 2, retour: null });
    expect(accord(etat).plein).toBe(true);
  });

  it("achetée pour un pupitre déjà faux, elle le ramène aussi ; régler entre-temps garde la main", () => {
    const { etat, agir, avancer } = partie(accorde(4));
    agir({ type: "rang", pupitre: 1 });
    agir({ type: "ecoute", pupitre: 1 });
    agir({ type: "regler", pupitre: 1, hauteur: 5 / 3, geste: "lacher" });
    avancer(RETOUR + 1);
    expect(etat.pupitres[1]).toMatchObject({ hauteur: 5 / 3, place: 5 / 3, retour: null });
  });
});

describe("régler", () => {
  it("borne la hauteur, et laisse le bourdon où il est", () => {
    const { etat, agir } = partie();
    agir({ type: "regler", pupitre: 1, hauteur: 9, geste: "lacher" });
    expect(etat.pupitres[1]!.hauteur).toBe(4.2);
    agir({ type: "regler", pupitre: 1, hauteur: 0, geste: "lacher" });
    expect(etat.pupitres[1]!.hauteur).toBe(1);
    agir({ type: "regler", pupitre: 0, hauteur: 2, geste: "lacher" });
    agir({ type: "regler", pupitre: 1, hauteur: NaN, geste: "cran" });
    expect(hauteurs(etat)).toEqual([1, 1]);
  });

  it("un rapport juste tenu cinq secondes laisse son repère, et le garde", () => {
    const { etat, agir, avancer } = partie(accorde(2));
    avancer(4);
    expect(reperes(etat)).toEqual([]);
    avancer(1);
    expect(reperes(etat)).toEqual([3]);
    agir({ type: "regler", pupitre: 1, hauteur: 2.2, geste: "lacher" });
    avancer(1);
    expect(reperes(etat)).toEqual([3]);
  });

  it("compte ce qu'on trouve à l'œil : de loin, du premier lâcher, sans repère", () => {
    const { etat, agir, avancer } = partie();
    const lacher = (hauteur: number) =>
      agir({ type: "regler", pupitre: 1, hauteur, geste: "lacher" });
    // De 32 cents à une fois et demie : il y était déjà.
    lacher(1.5);
    expect(etat.aLoeil).toEqual([]);
    // Il n'a pas encore tenu : son premier lâcher est passé.
    lacher(2);
    expect(etat.aLoeil).toEqual([]);
    avancer(5);
    lacher(deplacer(3, 40));
    expect(etat.aLoeil).toEqual([7]);
    // Le repère du double est posé : y revenir ne compte plus.
    lacher(3);
    avancer(5);
    lacher(2);
    expect(etat.aLoeil).toEqual([7]);
  });
});

describe("la lueur", () => {
  it("monte dès que l'accord est plein, à deux pupitres aussi, et retombe à tout achat", () => {
    const achats: ActionChoeur[] = [
      { type: "rang", pupitre: 0 },
      { type: "rang", pupitre: 1 },
      { type: "ecoute", pupitre: 1 },
      { type: "pupitre" },
    ];
    for (const achat of achats) {
      const { etat, agir, avancer } = partie(accorde(4));
      avancer(30);
      expect(etat.lueur).toBeCloseTo(30);
      agir(achat);
      expect(etat.lueur, achat.type).toBe(0);
      expect(etat.gestes.chutes).toBe(1);
    }
  });

  it("retombe à la première paire fausse, et reste au plus haut sans rien donner d'autre", () => {
    const { etat, agir, avancer } = partie(accorde(3));
    avancer(200);
    expect(etat.lueur).toBe(LUEUR);
    expect(logique.seuil(etat).atteint).toBe(false);
    agir({ type: "regler", pupitre: 2, hauteur: deplacer(2, 30), geste: "cran" });
    avancer(1);
    expect(etat.lueur).toBe(0);
    // Sans le point d'orgue, ce n'est pas une retenue manquée.
    expect(etat.retombee).toBe(false);
  });

  it("régler dans la marge ne la fait pas retomber", () => {
    const { etat, agir, avancer } = partie(accorde(3));
    avancer(20);
    agir({ type: "regler", pupitre: 2, hauteur: deplacer(2, 10), geste: "cran" });
    avancer(20);
    expect(etat.lueur).toBeCloseTo(40);
  });
});

describe("le point d'orgue et le seuil", () => {
  const plein = () => {
    const p = partie(accorde(8));
    p.avancer(60);
    p.agir({ type: "orgue" });
    return p;
  };

  it("fait repartir la lueur du sol, et amène la foule : un rang coûte dix fois moins", () => {
    const p = partie(accorde(8, 3));
    const avant = prixDe(p.etat, { type: "rang", pupitre: 1 })!;
    p.avancer(60);
    p.agir({ type: "orgue" });
    expect(p.etat.lueur).toBe(0);
    expect(p.etat.retombee).toBe(false);
    expect(foule(p.etat)).toBe(true);
    expect(prixDe(p.etat, { type: "rang", pupitre: 1 })).toBeCloseTo(avant * FOULE);
  });

  it("est atteint à quatre-vingt-dix secondes d'accord plein, pas avant ; il le reste, et la foule s'en va", () => {
    const { etat, avancer, agir, evenements } = plein();
    avancer(LUEUR - 1);
    expect(logique.seuil(etat).atteint).toBe(false);
    avancer(1);
    expect(logique.seuil(etat).atteint).toBe(true);
    expect(etat.seuilA).toBeCloseTo(60 + LUEUR);
    expect(evenements).toContainEqual({
      type: "trace",
      cle: "seuil.atteint",
      valeurs: { justes: 19 },
    });
    expect(foule(etat)).toBe(false);
    agir({ type: "rang", pupitre: 1 });
    avancer(5);
    expect(logique.seuil(etat).atteint).toBe(true);
    expect(etat.retombee).toBe(false);
  });

  it("un seul rang de trop, à la dernière seconde, et tout est à refaire", () => {
    const { etat, avancer, agir, evenements } = plein();
    avancer(LUEUR - 1);
    agir({ type: "rang", pupitre: 0 });
    avancer(LUEUR - 1);
    expect(logique.seuil(etat).atteint).toBe(false);
    expect(etat.retombee).toBe(true);
    expect(evenements).toContainEqual({ type: "trace", cle: "lueur.retombe" });
    avancer(1);
    expect(logique.seuil(etat).atteint).toBe(true);
  });

  it("tient au bord de la marge, et casse juste au-delà", () => {
    for (const [ecart, atteint] of [
      [MARGE - 0.1, true],
      [MARGE + 0.1, false],
    ] as const) {
      const { etat, avancer, agir } = plein();
      // Le quadruple n'est juste qu'avec des hauteurs simples : on le pousse au bord.
      agir({ type: "regler", pupitre: 4, hauteur: deplacer(4, ecart), geste: "cran" });
      expect(accordDe(hauteurs(etat)).plein).toBe(atteint);
      avancer(LUEUR);
      expect(logique.seuil(etat).atteint).toBe(atteint);
    }
  });
});

describe("l'absence", () => {
  it("fait venir les Voix à 80 %, douze heures au plus, sans faire monter la lueur ni les repères", () => {
    const { etat, absence, avancer } = partie(accorde(3));
    avancer(3);
    const [cumul, debit] = [etat.cumul, production(etat)];
    const { lignes } = absence(3600);
    expect(etat.cumul - cumul).toBeCloseTo(0.8 * 3600 * debit);
    expect(etat.lueur).toBeCloseTo(3);
    expect(reperes(etat)).toEqual([]);
    expect(lignes).toEqual(["Tenu.", "Des voix, au porche."]);
    const avant = etat.cumul;
    absence(48 * 3600);
    expect(etat.cumul - avant).toBeCloseTo(0.8 * 12 * 3600 * debit, 0);
  });

  it("ne ferme jamais la voûte en l'absence du joueur", () => {
    const { etat, absence, agir, avancer } = partie(accorde(8));
    agir({ type: "orgue" });
    avancer(80);
    absence(10 * 3600);
    expect(logique.seuil(etat).atteint).toBe(false);
    avancer(10);
    expect(logique.seuil(etat).atteint).toBe(true);
  });

  it("termine les retours en cours, et ne dit pas « tenu » d'un chœur faux", () => {
    const { etat, absence, agir } = partie(accorde(4));
    agir({ type: "ecoute", pupitre: 1 });
    agir({ type: "rang", pupitre: 1 });
    expect(absence(60).lignes).toContain("Tenu.");
    expect(etat.pupitres[1]).toMatchObject({ hauteur: 1.5, retour: null });
    agir({ type: "rang", pupitre: 2 });
    expect(absence(60).lignes).toEqual(["Des voix, au porche."]);
  });
});

describe("les objets d'en haut", () => {
  it("élargissent le bourdon, et raccourcissent les glissements", () => {
    const { etat, avancer, agir } = partie(accorde(2), { bourdon: 1.75, tenue: 1.875 });
    avancer(1);
    expect(production(etat)).toBeCloseTo(2 * 1.75 + 2);
    agir({ type: "rang", pupitre: 1 });
    const glisse = Math.abs(cents(etat.pupitres[1]!.hauteur / 1.5));
    expect(glisse).toBeGreaterThanOrEqual(25 / 1.875 - 1e-9);
    expect(glisse).toBeLessThanOrEqual(40 / 1.875 + 1e-9);
  });
});

describe("ce que le noyau lit", () => {
  it("un graphe bien formé, qui ne montre l'écoute, le point d'orgue et la voûte qu'à leur heure", () => {
    const ids = (n: number, orgue = false) => {
      const { etat } = partie((e) => {
        accorde(n)(e);
        e.orgue = orgue;
      });
      const g = logique.graphe!(etat);
      expect(problemesGraphe(g)).toEqual([]);
      return g.noeuds.map((x) => x.id);
    };
    expect(ids(2)).not.toContain("ecoute");
    expect(ids(4)).toContain("ecoute");
    expect(ids(7)).not.toContain("orgue");
    expect(ids(8)).toContain("orgue");
    expect(ids(8)).not.toContain("voute");
    expect(ids(8, true)).toContain("voute");
    expect(logique.formules).toBeUndefined();
  });

  it("un rappel d'une seule indication", () => {
    const { etat, agir } = partie();
    expect(logique.rappel!(etat)).toEqual(["Accorder."]);
    agir({ type: "regler", pupitre: 1, hauteur: 1.5, geste: "lacher" });
    expect(logique.rappel!(etat)).toEqual(["Tenir."]);
    agir({ type: "regler", pupitre: 1, hauteur: 1.42, geste: "lacher" });
    expect(logique.rappel!(etat)).toEqual(["Faire entrer."]);
  });

  it("un état qui se sauve et se relit tel quel", () => {
    const { etat, agir, avancer } = partie(accorde(5));
    agir({ type: "pupitre" });
    avancer(20);
    expect(JSON.parse(JSON.stringify(etat))).toEqual(etat);
  });

  it("une valeur en barre : pleine au point suivant, à l'échelle en deçà", () => {
    const valeur = 1.5e10;
    const suivant = valeurPourPoints(pointsDeFouille(valeur) + 1);
    expect(enBarre(suivant)).toHaveLength(CASES);
    expect(enBarre(valeur)).toHaveLength(Math.round((CASES * valeur) / suivant));
    expect(enBarre(0)).toHaveLength(1);
    for (const r of RAPPORTS) expect(enBarre(r * 1e6)).not.toMatch(/\d/);
  });
});
