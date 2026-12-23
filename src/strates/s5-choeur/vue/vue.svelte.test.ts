// @vitest-environment happy-dom
// La vue minimale du chœur (fiche, § 3 et § 6) : les barres qu'on règle, les jauges, le porche, et ce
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
import { logique, type ActionChoeur, type EtatChoeur } from "../logique";
import { deplacer } from "../logique/accords";
import { creerPupitre, etatInitial } from "../logique/etat";
import { LUEUR } from "../logique/regles";
import { DUREES_ECOUTE } from "./chant";
import Vue from "./Vue.svelte";

const commandes: CommandesNoyau = { demanderFouille() {}, ouvrirAide() {}, terminer() {} };
const CTX: ContexteTick = {
  effets: { multiplicateur: () => 1, niveau: () => null },
  emettre: () => {},
};

let composant: ReturnType<typeof mount> | null = null;
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  if (composant) unmount(composant);
  composant = null;
  document.body.innerHTML = "";
  vi.useRealTimers();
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
  const son: SonStrate = {
    jouer() {},
    ambiance() {},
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
      o: (cle: string) => strate.textes[cle] ?? `?${cle}`,
      lisible: () => true,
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
      .filter((id) => voix[id]!.volume! > 0)
      .map((id) => Number(id.split("-")[1]))
      .sort((a, b) => a - b);
  return { etat, actions, avancer, appliquer, attendre, chantent, notes };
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
    const { chantent, actions } = monter(accorde(8), "remontee");
    expect(document.querySelectorAll('[role="slider"], .cran')).toHaveLength(0);
    cliquer(jauges("rang")[0]!);
    cliquer(jauges("orgue")[0]!);
    expect(actions).toEqual([]);
    expect(chantent()).toEqual([]);
  });
});
