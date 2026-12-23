// La Compréhension du chœur (fiche, § 7) : ce qui est opaque à l'arrivée, ce qui le lève, et ses trois
// actes propres.
import { describe, expect, it } from "vitest";
import {
  BAREME,
  delaiLevee,
  PROGRESSION,
  SANS_AIDE,
  SANS_ARTEFACT,
} from "../../../noyau/logique/comprehension";
import { elementsOpaques, glyphes, type ContexteOpacite } from "../../../noyau/logique/opacite";
import type { ContexteTick, EvenementStrate } from "../../../noyau/logique/types";
import { strate } from "..";
import { accord, logique, type ActionChoeur, type EtatChoeur } from ".";
import { deplacer, RAPPORTS } from "./accords";
import { creerPupitre } from "./etat";
import {
  A_L_OEIL,
  ACCORD_RICHE,
  ACTES,
  DOIGT_QUI_MONTRE,
  LUEUR,
  OPAQUES,
  REGARD_QUI_GROSSIT,
  TENUE_REPERE,
} from "./regles";

/** L'accord du joueur naturel : 19 paires justes. Celui du parfait en a 21 (fiche, § 4). */
const NATUREL = [1, 3 / 2, 2, 3, 4, 5 / 2, 5 / 4, 4 / 3];
const PARFAIT = [1, 3 / 2, 2, 3, 5 / 2, 6 / 5, 5 / 4, 5 / 3];

/** Une partie du chœur, et ce qu'elle signale au noyau. */
function partie(hauteurs?: readonly number[]) {
  const etat: EtatChoeur = logique.etatInitial({ graine: 1, journal: { strates: [] } });
  if (hauteurs) {
    etat.pupitres = hauteurs.map((h) => ({ ...creerPupitre(h), aViser: false }));
    etat.attente = 1e12;
  }
  const evenements: EvenementStrate[] = [];
  const ctx: ContexteTick = {
    effets: { multiplicateur: () => 1, niveau: () => null },
    emettre: (e) => evenements.push(e),
  };
  return {
    etat,
    avancer(secondes: number) {
      for (let s = 0; s < secondes; s++) logique.tick(etat, 1, ctx);
    },
    agir: (action: ActionChoeur) => logique.agir(etat, action, ctx),
    lacher(pupitre: number, hauteur: number) {
      logique.agir(etat, { type: "regler", pupitre, hauteur, geste: "lacher" }, ctx);
    },
    absence: (duree: number) => logique.absence!(etat, duree, ctx),
    actes: () => evenements.flatMap((e) => (e.type === "acte" ? [e.acte] : [])),
    levees: () => [...new Set(evenements.flatMap((e) => (e.type === "levee" ? [e.element] : [])))],
  };
}

describe("le barème du chœur", () => {
  it("donne ses 15 points : à l'œil 4, l'accord riche 2, la retenue 2", () => {
    expect(BAREME[5]).toEqual({
      [SANS_AIDE]: 4,
      [SANS_ARTEFACT]: 3,
      [ACTES.aLoeil]: 4,
      [ACTES.accordRiche]: 2,
      [ACTES.retenue]: 2,
    });
    expect(Object.values(BAREME[5]).reduce((a, n) => a + n, 0)).toBe(PROGRESSION[5]);
  });
});

describe("l'opacité du chœur", () => {
  const elements = logique.opacite!;
  const contexte = (c: Partial<ContexteOpacite> = {}): ContexteOpacite => ({
    leves: [],
    kappa: 55,
    tempsStrate: 0,
    effets: { niveau: () => null },
    ...c,
  });
  const objet = (id: string) => ({
    niveau: (autre: string) => (autre === id ? ("puissant" as const) : null),
  });
  const cles = elements.flatMap((e) => e.cles ?? []);

  it("cache à l'arrivée les noms, les rôles, et la légende de l'arc et du battement", () => {
    expect([...elementsOpaques(elements, contexte())]).toEqual(Object.values(OPAQUES));
    // Chaque clé existe, et un seul élément la couvre.
    expect(new Set(cles).size).toBe(cles.length);
    for (const cle of cles) expect(strate.textes[cle], cle).toBeTruthy();
  });

  it("ne cache ni la lueur, ni l'éclat, ni une jauge, ni ce qui se dit au retour", () => {
    // La lueur n'a pas de légende : rien ne la dit opaque, rien ne la lève (§ 7).
    for (const cle of ["noeud.lueur", "noeud.eclat", "noeud.voute", "aide.terne", "aide.regler"]) {
      expect(cles).not.toContain(cle);
    }
    expect(
      cles.filter((c) => /^(jauge|regler|absence|rappel|fouille|valeur|trace)\b/.test(c)),
    ).toEqual([]);
  });

  it("lève tout par le doigt qui montre, et les seuls noms par le regard qui grossit", () => {
    expect(elementsOpaques(elements, contexte({ effets: objet(DOIGT_QUI_MONTRE) })).size).toBe(0);
    const restent = [...elementsOpaques(elements, contexte({ effets: objet(REGARD_QUI_GROSSIT) }))];
    expect(restent).toEqual(Object.values(OPAQUES).filter((id) => !id.startsWith("nom.")));
  });

  it("lève tout au délai : sept minutes à κ = 55, huit à κ = 48, neuf et demie à κ = 39", () => {
    for (const [kappa, minutes] of [
      [55, 7],
      [48, 8],
      [39, 9.5],
    ] as const) {
      const delai = delaiLevee(kappa);
      expect(delai / 60).toBeCloseTo(minutes, 0);
      const opaques = (t: number) => elementsOpaques(elements, contexte({ kappa, tempsStrate: t }));
      expect(opaques(delai - 1).size).toBe(elements.length);
      expect(opaques(delai).size).toBe(0);
    }
  });

  it("écrit en éclats de verre : ni triangle ni rond, et un signe par état d'une barre", () => {
    const signe = (cle: string) => glyphes(cle, strate.textes[cle]!, strate.glyphes);
    expect(strate.glyphes).not.toMatch(/[△▽▲▼◁▷○●◯]/);
    const etats = ["juste", "presque", "faux", "seul", "tiree"].map((e) => signe(`etat.${e}`));
    expect(new Set(etats).size).toBe(5);
    const pupitres = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => signe(`pupitre.${i}`));
    expect(new Set(pupitres).size).toBe(8);
  });
});

describe("les levées par l'usage", () => {
  it("lèvent la légende de l'arc au premier rapport tenu cinq secondes, en présence du joueur", () => {
    const p = partie([1, 3 / 2]);
    p.absence(600);
    p.avancer(TENUE_REPERE - 1);
    expect(p.levees()).toEqual([]);
    p.avancer(1);
    expect(p.levees()).toEqual([OPAQUES.accord]);
  });

  it("lèvent le nom et le rôle de chaque geste à son premier achat, et rien d'autre", () => {
    const attendus: [ActionChoeur, string[]][] = [
      [{ type: "rang", pupitre: 0 }, [OPAQUES.nomRang, OPAQUES.roleBourdon]],
      [{ type: "rang", pupitre: 1 }, [OPAQUES.nomRang, OPAQUES.roleRang]],
      [{ type: "pupitre" }, [OPAQUES.nomPupitre, OPAQUES.rolePupitre]],
      [{ type: "ecoute", pupitre: 1 }, [OPAQUES.nomEcoute, OPAQUES.roleEcoute]],
    ];
    for (const [action, elements] of attendus) {
      const p = partie(NATUREL.slice(0, 4));
      p.agir(action);
      expect(p.levees(), action.type).toEqual(elements);
    }
    const p = partie(NATUREL);
    p.agir({ type: "orgue" });
    expect(p.levees()).toEqual([OPAQUES.nomOrgue, OPAQUES.roleOrgue]);
  });

  it("ne lèvent rien pour un achat trop cher", () => {
    const p = partie([1, 3 / 2]);
    p.etat.attente = 0;
    p.agir({ type: "rang", pupitre: 1 });
    expect(p.levees()).toEqual([]);
  });
});

describe("à l'œil", () => {
  /** Un pupitre tout juste entré, loin de tout, qu'on lâche une première fois à `cents` du rapport `r`. */
  function viser(p: ReturnType<typeof partie>, r: number, cents = 20) {
    p.etat.pupitres[1] = creerPupitre(deplacer(RAPPORTS[r]!, r > 0 ? -150 : 150));
    p.lacher(1, deplacer(RAPPORTS[r]!, cents));
  }

  it("vient au troisième rapport approché du premier lâcher", () => {
    const p = partie([1, 3 / 2]);
    viser(p, 3);
    viser(p, 5);
    expect(p.actes()).toEqual([]);
    viser(p, 7);
    expect(p.etat.aLoeil).toHaveLength(A_L_OEIL.rapports);
    expect(p.actes()).toEqual([ACTES.aLoeil]);
  });

  it("ne compte ni le même rapport deux fois, ni un lâcher trop loin, ni un rapport qui a son repère", () => {
    const p = partie([1, 3 / 2]);
    viser(p, 3);
    viser(p, 3);
    viser(p, 5, A_L_OEIL.pres + 5);
    p.etat.tenues[7] = TENUE_REPERE;
    viser(p, 7);
    viser(p, 5);
    expect(p.etat.aLoeil).toEqual([3, 5]);
    expect(p.actes()).toEqual([]);
  });
});

describe("au seuil", () => {
  /** Le point d'orgue acquis, puis la tenue ; au milieu, un achat de trop, si on le veut. */
  function tenir(hauteurs: readonly number[], achatDeTrop = false) {
    const p = partie(hauteurs);
    p.agir({ type: "orgue" });
    p.avancer(LUEUR / 2);
    // Le bourdon ne détonne pas : la lueur retombe, et l'accord reste plein.
    if (achatDeTrop) p.agir({ type: "rang", pupitre: 0 });
    p.avancer(LUEUR);
    expect(logique.seuil(p.etat).atteint).toBe(true);
    return p;
  }

  it("la retenue vient si la lueur n'est pas retombée depuis le point d'orgue", () => {
    expect(tenir(NATUREL).actes()).toEqual([ACTES.retenue]);
    expect(tenir(NATUREL, true).actes()).toEqual([]);
  });

  it("l'accord riche vient à vingt paires justes ; l'accord naturel en a dix-neuf", () => {
    const naturel = tenir(NATUREL);
    expect(accord(naturel.etat).justes).toBe(ACCORD_RICHE - 1);
    const parfait = tenir(PARFAIT);
    expect(accord(parfait.etat).justes).toBeGreaterThanOrEqual(ACCORD_RICHE);
    expect(parfait.actes()).toEqual([ACTES.accordRiche, ACTES.retenue]);
    expect(tenir(PARFAIT, true).actes()).toEqual([ACTES.accordRiche]);
  });
});
