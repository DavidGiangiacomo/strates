// @vitest-environment happy-dom
// La vue du chœur (fiche, § 3 et § 6) : les barres qu'on règle, les jauges, le porche, et ce
// qu'on entend. Aucun nombre n'y paraît.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strate } from "..";
import type {
  CommandesNoyau,
  ContexteTick,
  ReglageNote,
  ReglageVoix,
  SonStrate,
} from "../../../noyau/logique/types";
import { effetsActifs, valeurPourPoints } from "../../../noyau/logique/artefacts";
import { CATALOGUE } from "../../../noyau/logique/catalogue";
import { elementsParCle, glyphes } from "../../../noyau/logique/opacite";
import { logique, type ActionChoeur, type EtatChoeur } from "../logique";
import { deplacer } from "../logique/accords";
import { creerPupitre, etatInitial } from "../logique/etat";
import { LUEUR, OPAQUES } from "../logique/regles";
import { DUREES_ECOUTE } from "./chant";
import { FLAMMES, PRESSE } from "./flammes";
import { DESSINS, roleDe, SIGNES } from "./objets";
import Valeur from "./Valeur.svelte";
import Vue from "./Vue.svelte";

/** Combien de fois l'aide a été ouverte, telles que le noyau les note. */
let aides = 0;
const commandes: CommandesNoyau = {
  demanderFouille() {},
  ouvrirAide: () => void (aides += 1),
  terminer() {},
};
/** Les objets d'en haut du test, que la strate relit à chaque geste et à chaque tick. */
let possedes: string[] = [];
const CTX: ContexteTick = {
  effets: {
    multiplicateur: (levier) => effetsActifs(possedes, 5, logique.leviers).multiplicateur(levier),
    niveau: (id) => effetsActifs(possedes, 5, logique.leviers).niveau(id),
  },
  emettre: () => {},
};

/** Les éléments encore opaques : la vue les lit à travers la couche, comme dans le jeu (§ 7). */
const opaques = $state<{ liste: string[] }>({ liste: [] });
const elementDe = elementsParCle(logique.opacite!);
const lisible = (element: string) => !opaques.liste.includes(element);
const o = (cle: string) => {
  const [texte, element] = [strate.textes[cle] ?? `?${cle}`, elementDe.get(cle)];
  return element && !lisible(element) ? glyphes(cle, texte, strate.glyphes) : texte;
};

let composant: ReturnType<typeof mount> | null = null;
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  if (composant) unmount(composant);
  composant = null;
  possedes = [];
  opaques.liste = [];
  aides = 0;
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const ACCORD = [1, 3 / 2, 2, 3, 4, 5 / 2, 5 / 4, 4 / 3];
const accorde = (n: number) => (etat: EtatChoeur) => {
  etat.pupitres = ACCORD.slice(0, n).map((h) => creerPupitre(h, 0));
  etat.attente = 1e12;
};

function monter(modifs: (etat: EtatChoeur) => void = () => {}, mode: "jeu" | "remontee" = "jeu") {
  const etat = $state(etatInitial(1));
  modifs(etat);
  const actions: ActionChoeur[] = [];
  const voix: Record<string, ReglageVoix> = {};
  const notes: ReglageNote[] = [];
  const joues: string[] = [];
  const ambiances: Record<string, number> = {};
  const son: SonStrate = {
    jouer: (nom) => void joues.push(nom),
    ambiance: (nom, reglage) => void (ambiances[nom] = reglage?.volume ?? 1),
    voix: (id, reglage) => {
      if (reglage) voix[id] = reglage;
      else delete voix[id];
    },
    note: (n) => void notes.push(n),
  };
  composant = mount(Vue, {
    target: document.body,
    props: {
      etat,
      agir: (action: ActionChoeur) => actions.push(action),
      noyau: commandes,
      o,
      lisible,
      mode,
      son,
    },
  });
  flushSync();
  const avancer = (secondes: number) => {
    for (let s = 0; s < secondes; s++) logique.tick(etat, 1, CTX);
    flushSync();
  };
  const appliquer = () => {
    for (const action of actions.splice(0)) logique.agir(etat, action, CTX);
    flushSync();
  };
  /** Laisse passer le temps de l'horloge, sans faire avancer la strate. */
  const attendre = (secondes: number) => {
    vi.advanceTimersByTime(secondes * 1000);
    flushSync();
  };
  const chantent = () =>
    Object.keys(voix)
      .filter((id) => id.startsWith("pupitre-") && voix[id]!.volume! > 0)
      .map((id) => Number(id.split("-")[1]))
      .sort((a, b) => a - b);
  /** Le renfort bat-il sous la barre qu'on règle ? */
  const renforce = () => (voix["renfort-0"]?.volume ?? 0) > 0;
  return {
    etat,
    actions,
    avancer,
    appliquer,
    attendre,
    chantent,
    notes,
    joues,
    ambiances,
    renforce,
  };
}

const barre = (i: number) => document.querySelectorAll<HTMLElement>('[role="slider"]')[i - 1]!;
const jauges = (geste: string) => [
  ...document.querySelectorAll<HTMLButtonElement>(`[data-geste="${geste}"]`),
];
const cliquer = (e: Element) => {
  e.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  flushSync();
};
const touche = (e: Element, key: string, shiftKey = false) => {
  e.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true }));
  window.dispatchEvent(new KeyboardEvent("keyup", { key }));
  flushSync();
};

describe("la nef", () => {
  it("a une barre à régler par pupitre, sauf le bourdon, et dit son état en un mot", () => {
    monter(accorde(4));
    const barres = [...document.querySelectorAll('[role="slider"]')];
    expect(barres.map((b) => b.getAttribute("aria-label"))).toEqual([
      "la voix bleue",
      "la voix verte",
      "la voix violette",
    ]);
    expect(barres.every((b) => b.getAttribute("aria-valuetext") === "juste")).toBe(true);
  });

  it("n'écrit aucun nombre, à l'arrivée, au complet, ni pour un lecteur d'écran", () => {
    for (const n of [2, 5, 8]) {
      monter(accorde(n));
      const dits = [...document.querySelectorAll("[aria-label], [aria-valuetext], [title]")]
        .flatMap((e) => ["aria-label", "aria-valuetext", "title"].map((a) => e.getAttribute(a)))
        .join(" ");
      const lu = [...document.querySelectorAll(".choeur *")]
        .filter((e) => !e.closest("style"))
        .flatMap((e) => [...e.childNodes])
        .filter((e) => e.nodeType === Node.TEXT_NODE)
        .map((e) => e.textContent)
        .join(" ");
      expect(`${dits} ${lu}`).not.toMatch(/\d|\?/);
      unmount(composant!);
      composant = null;
      document.body.innerHTML = "";
    }
  });

  it("affine au clavier, deux cents par cran, dix avec la majuscule, et garde sa place d'ici au tick", () => {
    const { etat, actions, appliquer, avancer } = monter(accorde(3));
    touche(barre(1), "ArrowUp");
    touche(barre(1), "ArrowUp", true);
    const [un, deux] = actions as Extract<ActionChoeur, { type: "regler" }>[];
    expect(un).toMatchObject({ type: "regler", pupitre: 1, geste: "cran" });
    expect(un!.hauteur).toBeCloseTo(deplacer(1.5, 2));
    // Le second cran part de là où le premier a mené, avant même que la strate l'ait reçu.
    expect(deux!.hauteur).toBeCloseTo(deplacer(1.5, 12));
    expect(etat.pupitres[1]!.hauteur).toBe(1.5);
    appliquer();
    avancer(1);
    expect(etat.pupitres[1]!.hauteur).toBeCloseTo(deplacer(1.5, 12));
    touche(barre(1), "ArrowUp", true);
    expect(barre(1).getAttribute("aria-valuetext")).toBe("presque");
  });
});

describe("les jauges", () => {
  it("une par pupitre, bourdon compris ; une jauge qui monte n'achète rien, une pleine achète", () => {
    const { actions, avancer } = monter();
    const rangs = jauges("rang");
    expect(rangs).toHaveLength(2);
    expect(rangs[0]!.getAttribute("aria-label")).toBe("élargir, le bourdon, attendre");
    expect(rangs[0]!.getAttribute("aria-disabled")).toBe("true");
    cliquer(rangs[0]!);
    expect(actions).toEqual([]);
    avancer(60);
    expect(rangs[0]!.getAttribute("aria-label")).toBe("élargir, le bourdon, prêt");
    cliquer(rangs[0]!);
    expect(actions).toEqual([{ type: "rang", pupitre: 0 }]);
  });

  it("le porche n'offre l'écoute et le point d'orgue qu'à leur heure", () => {
    const { etat, appliquer } = monter(accorde(3));
    expect([jauges("pupitre").length, jauges("ecoute").length]).toEqual([1, 0]);
    cliquer(jauges("pupitre")[0]!);
    appliquer();
    expect(etat.pupitres).toHaveLength(4);
    // Le nouveau venu est choisi : c'est à lui que l'écoute s'offre.
    expect(jauges("ecoute")[0]!.dataset.pupitre).toBe("3");
    expect(jauges("orgue")).toHaveLength(0);
    while (etat.pupitres.length < 8) {
      cliquer(jauges("pupitre")[0]!);
      appliquer();
    }
    expect(jauges("pupitre")).toHaveLength(0);
    expect(jauges("orgue")).toHaveLength(1);
  });

  it("l'écoute va au pupitre choisi, et sinon au plus large qui ne s'écoute pas encore", () => {
    const { appliquer, etat } = monter((e) => {
      accorde(5)(e);
      e.pupitres[3]!.rangs = 4;
    });
    expect(jauges("ecoute")[0]!.dataset.pupitre).toBe("1");
    cliquer(jauges("ecoute")[0]!);
    appliquer();
    expect(etat.pupitres[1]!.ecoute).toBe(true);
    expect(document.querySelectorAll("circle.ecoute")).toHaveLength(1);
    expect(jauges("ecoute")[0]!.dataset.pupitre).toBe("3");
  });
});

describe("la voûte", () => {
  const clef = () => document.querySelector(".cle");
  const voutes = () => document.querySelectorAll(".voute").length;

  it("reçoit sa clé au point d'orgue, se ferme au seuil, et le reste quoi qu'on ajoute", () => {
    const { appliquer, avancer } = monter(accorde(8));
    const dit = document.querySelector("[role=status]")!;
    expect(clef()).toBeNull();
    cliquer(jauges("orgue")[0]!);
    appliquer();
    avancer(LUEUR - 1);
    expect(clef()?.classList.contains("fermee")).toBe(false);
    // L'accord plein se dit aussi à qui ne voit pas la lueur.
    expect([voutes(), dit.textContent!.trim()]).toEqual([0, strate.textes["etat.plein"]]);
    avancer(1);
    expect(clef()?.classList.contains("fermee")).toBe(true);
    expect([voutes(), dit.textContent!.trim()]).toEqual([8, strate.textes["etat.voute"]]);
    cliquer(jauges("rang")[3]!);
    appliquer();
    avancer(1);
    expect(document.querySelector(".double")).not.toBeNull();
    expect(voutes()).toBe(8);
  });

  // Le critère de #85 : ce joueur ne sait que ce que l'écran dessine, et le son ne lui dit rien.
  it.each([false, true])(
    "se ferme à l'œil seul, son coupé (moins de mouvement : %s)",
    (moinsDeMouvement) => {
      const LARGEUR = 800;
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(LARGEUR);
      vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(500);
      vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: moinsDeMouvement,
        addEventListener() {},
        removeEventListener() {},
      } as unknown as MediaQueryList);
      const { appliquer, avancer } = monter((e) => {
        accorde(8)(e);
        e.pupitres[3]!.hauteur = deplacer(3, 38);
        e.pupitres[6]!.hauteur = deplacer(5 / 4, 30);
      });
      const signe = moinsDeMouvement ? ".hachure" : ".double";

      /** Les barres qui tremblent, ou qui sont hachurées, sans le bourdon. */
      const fausses = () =>
        [...document.querySelectorAll(".mur g[style]")].flatMap((g, i) =>
          i > 0 && g.querySelector(signe) ? [i] : [],
        );
      /** Les arcs qui partent d'une barre : une barre fausse n'en a presque plus. */
      const arcs = (i: number) => {
        const x = (LARGEUR / 8) * (i + 0.5);
        return [...document.querySelectorAll(".arc:not(.flou)")].filter((a) =>
          [...a.getAttribute("d")!.matchAll(/[M ]([\d.]+) [\d.]+(?=C|$)/g)].some(
            (m) => Math.abs(Number(m[1]) - x) < 1,
          ),
        ).length;
      };
      const cran = (i: number, sens: string) => {
        touche(barre(i), sens);
        appliquer();
        avancer(1);
      };

      /** Une barre est posée quand elle ne tremble plus et porte un arc. */
      const posee = (i: number) => !fausses().includes(i) && arcs(i) > 0;

      expect(fausses().length).toBeGreaterThan(1);
      for (let tour = 0; tour < 4 && fausses().length > 0; tour++) {
        const [pire] = fausses().sort((a, b) => arcs(a) - arcs(b));
        // D'un côté ; si elle ne se pose pas, de l'autre.
        for (let k = 0; k < 20 && !posee(pire!); k++) cran(pire!, "ArrowUp");
        for (let k = 0; k < 45 && !posee(pire!); k++) cran(pire!, "ArrowDown");
      }
      expect(fausses()).toEqual([]);

      const lueur = () => Number(document.querySelector(".lueur")?.getAttribute("height") ?? 0);
      cliquer(jauges("orgue")[0]!);
      appliquer();
      // Les jauges de la foule sont pleines : il les laisse, et regarde monter la lueur.
      expect(jauges("rang").every((j) => j.classList.contains("pleine"))).toBe(true);
      let [secondes, vue] = [0, -1];
      while (voutes() === 0 && secondes < 200) {
        avancer(1);
        secondes++;
        expect(lueur()).toBeGreaterThan(vue);
        vue = lueur();
      }
      expect(secondes).toBe(LUEUR);
    },
  );
});

describe("les Voix venues, à l'écran de fouille", () => {
  const dessiner = (valeur: number, points: number, visee: boolean) => {
    if (composant) unmount(composant);
    composant = mount(Valeur, {
      target: document.body,
      props: { valeur, suivant: valeurPourPoints(points + 1), visee },
    });
    flushSync();
    return Number(document.querySelector(visee ? ".visee" : ".venue")!.getAttribute("height"));
  };

  it("deux barres dans le même rapport que les valeurs, sur un mur bâti à la mesure de la première", () => {
    const valeur = 1.5e10;
    const suivant = valeurPourPoints(15);
    const pleine = dessiner(valeur, 14, true);
    const assises = document.querySelectorAll(".joint:not(.fin)").length;
    expect(dessiner(valeur, 14, false) / pleine).toBeCloseTo(valeur / suivant);
    expect(document.querySelectorAll(".joint:not(.fin)")).toHaveLength(assises);
    expect(document.body.textContent?.trim()).toBe("");
  });

  it("disent en mots si le point suivant est loin, sans un chiffre", () => {
    const dit = () => document.querySelector("[role=img]")!.getAttribute("aria-label");
    dessiner(valeurPourPoints(14), 14, false);
    expect(dit()).toBe(strate.textes["valeur.loin"]);
    dessiner(0.8 * valeurPourPoints(15), 14, false);
    expect(dit()).toBe(strate.textes["valeur.presque"]);
    dessiner(1.5e10, 14, true);
    expect(dit()).toBe(strate.textes["valeur.visee"]);
  });
});

describe("l'indication, au bas du pavé (fiche, § 11)", () => {
  const dit = () =>
    document.querySelector("[data-test=indication]")!.textContent!.trim().replace(/\s+/g, " ");
  const pointer = (e: Element, type: string, pointerType = "mouse", clientY = 0) => {
    e.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, clientY }));
    flushSync();
  };

  it("dit la barre qu'on règle et son état, jamais de quel côté", () => {
    const { appliquer, avancer } = monter(accorde(3));
    expect(dit()).toBe("la voix bleue : juste");
    touche(barre(1), "ArrowUp", true);
    touche(barre(1), "ArrowUp", true);
    appliquer();
    avancer(1);
    expect(dit()).toBe("la voix bleue : presque");
    barre(2).focus();
    flushSync();
    expect(dit()).toMatch(/^la voix verte : /);
    pointer(barre(2), "pointerdown", "mouse", 200);
    pointer(barre(2), "pointermove", "mouse", 120);
    expect(dit()).toBe("la voix verte : en silence");
  });

  it("dit ce que fait la jauge qu'on survole, puis revient à la barre", () => {
    monter(accorde(4));
    pointer(jauges("rang")[2]!, "pointerenter");
    expect(dit()).toBe("élargir : attirer davantage, et détonner");
    pointer(jauges("rang")[2]!, "pointerleave");
    pointer(jauges("rang")[0]!, "pointerenter");
    expect(dit()).toBe("élargir : attirer davantage, sans détonner");
    pointer(jauges("rang")[0]!, "pointerleave");
    for (const geste of ["pupitre", "ecoute"]) {
      pointer(jauges(geste)[0]!, "pointerenter");
      expect(dit()).toBe(`${strate.textes[`geste.${geste}`]} : ${strate.textes[`note.${geste}`]}`);
      pointer(jauges(geste)[0]!, "pointerleave");
    }
    expect(dit()).toBe("la voix bleue : juste");
  });

  it("au doigt, la dit trois secondes, ou jusqu'au réglage suivant", () => {
    const { attendre } = monter(accorde(4));
    pointer(jauges("pupitre")[0]!, "pointerdown", "touch");
    pointer(jauges("pupitre")[0]!, "pointerleave", "touch");
    attendre(2);
    expect(dit()).toMatch(/^faire entrer/);
    attendre(1.5);
    expect(dit()).toMatch(/^la voix bleue/);
    pointer(jauges("pupitre")[0]!, "pointerdown", "touch");
    touche(barre(1), "ArrowUp");
    expect(dit()).toMatch(/^la voix bleue/);
  });

  it("oublie une jauge qui n'est plus là, et se tait pendant la remontée", () => {
    const { appliquer } = monter(accorde(8));
    pointer(jauges("orgue")[0]!, "pointerenter");
    expect(dit()).toBe("le point d'orgue : tenir, sans presser");
    cliquer(jauges("orgue")[0]!);
    appliquer();
    expect(dit()).toMatch(/^la voix bleue/);
    unmount(composant!);
    monter(accorde(8), "remontee");
    expect(dit()).toBe("");
  });

  it("se lit aussi au lecteur d'écran : chaque jauge a sa note", () => {
    monter(accorde(8));
    const toutes = ["rang", "ecoute", "orgue"].flatMap(jauges);
    expect(toutes.length).toBeGreaterThan(8);
    for (const j of toutes) {
      const note = document.getElementById(j.getAttribute("aria-describedby")!);
      expect(note?.textContent, j.dataset.geste).toBeTruthy();
    }
  });
});

describe("l'aide (fiche, § 11)", () => {
  const page = () => document.querySelector<HTMLElement>("[data-test=aide]");
  const lien = () => document.querySelector<HTMLButtonElement>("[data-test=lien-aide]")!;

  it("s'ouvre d'un lien, se note, prend le focus, et se referme par Échap ou par son bouton", () => {
    monter(accorde(3));
    expect([page(), aides]).toEqual([null, 0]);
    cliquer(lien());
    expect(aides).toBe(1);
    expect(document.activeElement).toBe(page());
    expect(lien().getAttribute("aria-expanded")).toBe("true");
    touche(document.body, "Escape");
    expect(page()).toBeNull();
    expect(document.activeElement).toBe(lien());
    cliquer(lien());
    cliquer(page()!.querySelector(".refermer")!);
    expect([page(), aides]).toEqual([null, 2]);
  });

  it("a cinq dessins, chacun sur son indication, sans un nombre ni un rapport à mesurer", () => {
    monter(accorde(3));
    cliquer(lien());
    const dessins = [...page()!.querySelectorAll<HTMLElement>("[data-dessin]")];
    expect(dessins.map((d) => d.textContent!.trim())).toEqual(
      ["regler", "juste", "presque", "elargir", "terne"].map((c) => strate.textes[`aide.${c}`]),
    );
    expect(page()!.textContent).not.toMatch(/\d|\?/);
    // Les vitraux sont coupés au bas du dessin : on ne voit jamais leur pied, donc jamais leur hauteur.
    for (const v of page()!.querySelectorAll(".verre")) {
      expect(Number(v.getAttribute("y")) + Number(v.getAttribute("height"))).toBe(90);
    }
    for (const svg of page()!.querySelectorAll("svg")) {
      expect(svg.getAttribute("aria-hidden")).toBe("true");
    }
  });
});

describe("l'opacité (fiche, § 7)", () => {
  const eclats = new RegExp(`^[${strate.glyphes}](?: [${strate.glyphes}])*$`, "u");
  const dit = () =>
    document.querySelector("[data-test=indication]")!.textContent!.trim().replace(/\s+/g, " ");
  const survoler = (e: Element) => {
    e.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    flushSync();
  };
  const lever = (...elements: string[]) => {
    opaques.liste = opaques.liste.filter((e) => !elements.includes(e));
    flushSync();
  };
  beforeEach(() => void (opaques.liste = Object.values(OPAQUES)));

  it("écrit l'indication en éclats de verre, puis en mots, le nom et l'état chacun à son heure", () => {
    monter(accorde(3));
    for (const partie of dit().split(" : ")) expect(partie).toMatch(eclats);
    lever(OPAQUES.accord);
    expect(dit().split(" : ")[0]).toMatch(eclats);
    expect(dit()).toMatch(/ : juste$/);
    lever(OPAQUES.nomPupitre);
    expect(dit()).toBe("la voix bleue : juste");
  });

  it("dit le nom d'une jauge, puis son rôle ; celui du bourdon est à part", () => {
    monter(accorde(3));
    survoler(jauges("rang")[1]!);
    for (const partie of dit().split(" : ")) expect(partie).toMatch(eclats);
    lever(OPAQUES.nomRang, OPAQUES.roleRang);
    expect(dit()).toBe("élargir : attirer davantage, et détonner");
    survoler(jauges("rang")[0]!);
    expect(dit()).toMatch(/^élargir : /);
    expect(dit().split(" : ")[1]).toMatch(eclats);
  });

  it("montre au porche un dessin par jauge ; le mot le remplace une fois levé", () => {
    monter(accorde(7));
    const trait = (geste: string) => jauges(geste)[0]!.querySelector("path")?.getAttribute("d");
    expect(trait("pupitre")).toBe(SIGNES.pupitre);
    expect(trait("ecoute")).toBe(SIGNES.ecoute);
    expect(jauges("pupitre")[0]!.textContent!.trim()).toBe("");
    lever(OPAQUES.nomPupitre);
    expect(trait("pupitre")).toBeUndefined();
    expect(jauges("pupitre")[0]!.textContent!.trim()).toBe("faire entrer");
    expect(trait("ecoute")).toBe(SIGNES.ecoute);
    unmount(composant!);
    monter(accorde(8));
    expect(trait("orgue")).toBe(SIGNES.orgue);
  });

  it("laisse voir le battement, les arcs, les jauges, et les gestes marcher", () => {
    const { actions } = monter(accorde(4));
    expect(document.querySelectorAll(".arc").length).toBeGreaterThan(0);
    expect(jauges("rang")).toHaveLength(4);
    cliquer(jauges("pupitre")[0]!);
    expect(actions).toEqual([{ type: "pupitre" }]);
  });

  it("dit toujours aux lecteurs d'écran le nom et l'état d'une barre, et tait les rôles opaques", () => {
    monter(accorde(3));
    expect(barre(1).getAttribute("aria-label")).toBe("la voix bleue");
    expect(barre(1).getAttribute("aria-valuetext")).toBe("juste");
    expect(document.querySelector("[role=status]")!.textContent!.trim()).toBe("ensemble, juste");
    const rang = jauges("rang")[1]!;
    expect(rang.getAttribute("aria-label")).toMatch(/, la voix bleue, prêt$/);
    expect(rang.getAttribute("aria-label")).not.toContain("élargir");
    expect(rang.hasAttribute("aria-describedby")).toBe(false);
    lever(OPAQUES.nomRang, OPAQUES.roleRang);
    expect(rang.getAttribute("aria-label")).toBe("élargir, la voix bleue, prêt");
    const note = document.getElementById(rang.getAttribute("aria-describedby")!);
    expect(note!.textContent).toBe(strate.textes["note.rang"]);
  });

  it("montre dans l'aide les cinq dessins, sans nommer ce qui est encore opaque", () => {
    monter(accorde(3));
    cliquer(document.querySelector("[data-test=lien-aide]")!);
    const legende = (dessin: string) =>
      document.querySelector(`[data-dessin=${dessin}]`)!.textContent!.trim();
    expect(document.querySelectorAll("[data-dessin] svg")).toHaveLength(5);
    expect(legende("regler")).toBe(strate.textes["aide.regler"]);
    expect(legende("terne")).toBe(strate.textes["aide.terne"]);
    for (const d of ["juste", "presque", "elargir"]) expect(legende(d), d).toMatch(eclats);
    lever(OPAQUES.accord);
    expect(legende("juste")).toBe(strate.textes["aide.juste"]);
    expect(legende("presque")).toBe(strate.textes["aide.presque"]);
    expect(legende("elargir")).toMatch(eclats);
    lever(OPAQUES.roleRang);
    expect(legende("elargir")).toBe(strate.textes["aide.elargir"]);
  });
});

describe("au clavier (fiche, § 6)", () => {
  it("va d'une barre à l'autre à gauche et à droite, sans passer par le bourdon ni sortir de la nef", () => {
    const { actions } = monter(accorde(3));
    barre(1).focus();
    touche(barre(1), "ArrowRight");
    expect(document.activeElement).toBe(barre(2));
    touche(barre(2), "ArrowRight");
    expect(document.activeElement).toBe(barre(2));
    touche(barre(2), "ArrowLeft");
    touche(barre(1), "ArrowLeft");
    expect(document.activeElement).toBe(barre(1));
    expect(actions).toEqual([]);
  });

  it("monte et descend d'un demi-ton avec Page haut et Page bas", () => {
    const { actions } = monter(accorde(3));
    touche(barre(1), "PageUp");
    touche(barre(2), "PageDown");
    const [un, deux] = actions as Extract<ActionChoeur, { type: "regler" }>[];
    expect(un!.hauteur).toBeCloseTo(deplacer(1.5, 100));
    expect(deux!.hauteur).toBeCloseTo(deplacer(2, -100));
  });

  it("élargit le pupitre avec Entrée, si sa jauge est pleine", () => {
    const { etat, actions, avancer } = monter(accorde(3));
    touche(barre(2), "Enter");
    expect(actions.splice(0)).toEqual([{ type: "rang", pupitre: 2 }]);
    etat.attente = 0;
    avancer(0);
    touche(barre(2), "Enter");
    expect(actions).toEqual([]);
  });
});

describe("le porche (fiche, § 6)", () => {
  const la = () => document.querySelectorAll(".porte .la").length;

  it("a une flamme pour qui attend, et davantage quand il en vient, sans un mot", () => {
    const { etat, avancer } = monter((e) => {
      accorde(3)(e);
      e.attente = 0;
    });
    expect(la()).toBe(0);
    etat.attente = 1;
    avancer(0);
    const peu = la();
    expect(peu).toBeGreaterThan(0);
    etat.attente = 1e12;
    avancer(0);
    expect(la()).toBeGreaterThan(peu);
    const porte = document.querySelector(".porte")!;
    expect([porte.textContent!.trim(), porte.getAttribute("aria-hidden")]).toEqual(["", "true"]);
  });

  it("se remplit du point d'orgue au seuil, même si l'on vient de tout dépenser", () => {
    const { etat, appliquer, avancer } = monter(accorde(8));
    cliquer(jauges("orgue")[0]!);
    appliquer();
    etat.attente = 0;
    avancer(0);
    expect(la()).toBe(Math.ceil(FLAMMES * PRESSE));
  });
});

describe("les objets d'en haut, au pied du bourdon (fiche, § 8)", () => {
  const poses = () => [...document.querySelectorAll<HTMLElement>(".pavement li")];
  const agissent = () =>
    poses()
      .filter((l) => l.classList.contains("agit"))
      .map((l) => l.dataset.objet);
  const avecObjets = (n: number, ...objets: string[]) => {
    possedes = objets;
    const partie = monter(accorde(n));
    partie.avancer(1);
    return partie;
  };

  it("sont posés sur le pavement, sans un mot ni un nombre ; sans objet, le pavement est nu", () => {
    monter(accorde(3));
    expect(document.querySelector(".pavement")).toBeNull();
    unmount(composant!);
    avecObjets(3, "s3-volant", "s3-loupe", "s4-jauge", "s4-compteur");
    expect(poses().map((l) => l.dataset.objet)).toEqual([
      "s3-loupe",
      "s3-volant",
      "s4-jauge",
      "s4-compteur",
    ]);
    expect(document.querySelector(".pavement")!.textContent!.trim()).toBe("");
    // C'est l'inventaire du noyau qui les nomme, et lui seul : les lecteurs d'écran le lisent là.
    expect(document.querySelector(".pavement")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("ont chacun leur dessin, qui montre la chose et non son effet", () => {
    const recus = CATALOGUE.filter((a) => a.origine === 3 || a.origine === 4).map((a) => a.id);
    expect(Object.keys(DESSINS).sort()).toEqual([...recus].sort());
    expect(new Set(Object.values(DESSINS)).size).toBe(recus.length);
    expect(recus.every((id) => roleDe(id) !== null)).toBe(true);
  });

  it("s'éclairent quand ils agissent : le bourdon et les noms toujours, la tenue quand un pupitre glisse, le repère sur la barre choisie", () => {
    const { appliquer, attendre } = avecObjets(
      4,
      "s3-etau",
      "s4-carnet",
      "s4-jauge",
      "s4-conduite",
      "s4-compteur",
    );
    // Le premier pupitre est choisi dès l'arrivée : ses encoches se voient déjà.
    expect(agissent()).toEqual(["s4-carnet", "s4-jauge", "s4-conduite"]);
    // Un rang : le pupitre glisse, et ce qui tient le retient.
    cliquer(jauges("rang")[2]!);
    appliquer();
    expect(agissent()).toContain("s3-etau");
    attendre(DUREES_ECOUTE.arrivee + 1);
    expect(agissent()).not.toContain("s3-etau");
    // Les objets étranges attendent #118.
    expect(agissent()).not.toContain("s4-compteur");
  });

  it("posent leurs encoches sur la barre qu'on règle, et élargissent celle du bourdon", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
    const largeur = () =>
      Number(document.querySelector<SVGElement>(".arete")!.getAttribute("width"));
    avecObjets(3);
    const [encoches, mince] = [document.querySelectorAll(".repere").length, largeur()];
    expect(encoches).toBe(0);
    unmount(composant!);
    avecObjets(3, "s3-compte-tours", "s4-jauge", "s4-conduite");
    expect(document.querySelectorAll(".repere")).toHaveLength(3);
    expect(largeur()).toBeGreaterThan(mince);
  });
});

describe("ce qu'on entend (fiche, § 6)", () => {
  it("rien à l'arrivée, puis la barre qu'on règle et le bourdon, puis rien", () => {
    const { chantent, attendre } = monter(accorde(4));
    expect(chantent()).toEqual([]);
    touche(barre(2), "ArrowUp");
    expect(chantent()).toEqual([0, 2]);
    attendre(DUREES_ECOUTE.geste + 0.2);
    expect(chantent()).toEqual([]);
  });

  it("l'accord entier, une fois, quand il devient plein, et une note par paire juste nouvelle", () => {
    const { chantent, appliquer, attendre, notes } = monter((e) => {
      accorde(3)(e);
      e.pupitres[2]!.hauteur = deplacer(2, 20);
    });
    touche(barre(2), "ArrowDown", true);
    expect(notes).toHaveLength(2);
    appliquer();
    expect(chantent()).toEqual([0, 1, 2]);
    attendre(DUREES_ECOUTE.ensemble + 0.2);
    expect(chantent()).toEqual([]);
    touche(barre(2), "ArrowUp");
    expect(notes).toHaveLength(2);
  });

  it("du point d'orgue au seuil, tout le chœur chante tant que l'accord tient", () => {
    const { chantent, appliquer, attendre, avancer } = monter(accorde(8));
    cliquer(jauges("orgue")[0]!);
    appliquer();
    attendre(30);
    expect(chantent()).toHaveLength(8);
    avancer(LUEUR);
    expect(chantent()).toEqual([]);
  });

  it("se tait et ne se règle plus pendant la remontée", () => {
    const { chantent, actions, joues } = monter(accorde(8), "remontee");
    expect(document.querySelectorAll('[role="slider"], .cran')).toHaveLength(0);
    cliquer(jauges("rang")[0]!);
    cliquer(jauges("orgue")[0]!);
    expect(actions).toEqual([]);
    expect(chantent()).toEqual([]);
    expect(joues).toEqual([]);
  });

  it("une paire difficile bat avec un renfort, tant qu'elle est fausse", () => {
    const { appliquer, attendre, renforce } = monter((e) => {
      e.pupitres = [creerPupitre(1, 0), creerPupitre(deplacer(5 / 4, 20), 0)];
    });
    expect(renforce()).toBe(false);
    touche(barre(1), "ArrowDown");
    appliquer();
    expect(renforce()).toBe(true);
    touche(barre(1), "ArrowDown", true);
    appliquer();
    expect(renforce()).toBe(false);
    attendre(4);
    expect(renforce()).toBe(false);
  });

  it("les pas d'un rang, et de ceux qui entrent ; rien de ce qui était là", () => {
    const { appliquer, joues } = monter(accorde(4));
    expect(joues).toEqual([]);
    cliquer(jauges("rang")[1]!);
    appliquer();
    expect(joues.splice(0)).toEqual(["pas"]);
    cliquer(jauges("ecoute")[0]!);
    appliquer();
    expect(joues.splice(0)).toEqual(["inspiration"]);
    cliquer(jauges("pupitre")[0]!);
    appliquer();
    expect(joues.splice(0)).toEqual(["entree"]);
  });

  it("un soupir quand la lueur retombe, sauf si elle montait à peine", () => {
    const { appliquer, avancer, joues } = monter(accorde(4));
    avancer(2);
    cliquer(jauges("rang")[0]!);
    appliquer();
    expect(joues.splice(0)).toEqual(["pas"]);
    avancer(30);
    cliquer(jauges("rang")[0]!);
    appliquer();
    expect(joues).toEqual(["pas", "soupir"]);
  });

  it("la pierre au point d'orgue, puis la foule, qui baisse quand l'accord est plein, puis la clé", () => {
    const { etat, appliquer, avancer, joues, ambiances } = monter((e) => {
      accorde(8)(e);
      e.pupitres[7]!.hauteur = deplacer(4 / 3, 25);
    });
    expect(ambiances.foule).toBe(0);
    cliquer(jauges("orgue")[0]!);
    appliquer();
    expect(joues.splice(0)).toEqual(["pierre"]);
    const attend = ambiances.foule!;
    expect(attend).toBeGreaterThan(0);
    etat.pupitres[7]!.hauteur = 4 / 3;
    flushSync();
    expect(ambiances.foule).toBeGreaterThan(0);
    expect(ambiances.foule).toBeLessThan(attend);
    avancer(91);
    expect(joues).toEqual(["cle"]);
    expect(ambiances.foule).toBe(0);
  });
});
