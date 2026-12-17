// @vitest-environment happy-dom
// La vue du réseau (fiche, § 6) : le plan sur son mur de calcaire, ses tracés et ses conduites, les
// jauges et les déversoirs, le regard posé sur le plan, le clavier, le carnet de relevés, et sous le
// plan, la ville : ce qu'elle reçoit, la provision et le compteur. Et ce qu'on en entend.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { strate } from "..";
import type {
  CommandesNoyau,
  ContexteTick,
  ReglageAmbiance,
  ReglageEffet,
  SonStrate,
} from "../../../noyau/logique/types";
import { logique, type ActionReseau, type EtatReseau } from "../logique";
import { etatInitial } from "../logique/etat";
import { OPAQUES } from "../logique/regles";
import { SERVICE } from "./plan";
import { PALETTE } from "./theme";
import Vue from "./Vue.svelte";

const commandes: CommandesNoyau = { demanderFouille() {}, ouvrirAide() {}, terminer() {} };
const silence: SonStrate = { jouer() {}, ambiance() {}, voix() {}, note() {} };
const CTX: ContexteTick = {
  effets: { multiplicateur: () => 1, niveau: () => null },
  emettre: () => {},
};

let composant: ReturnType<typeof mount> | null = null;
afterEach(() => {
  if (composant) unmount(composant);
  composant = null;
  document.body.innerHTML = "";
});

function monter(
  modifs: (etat: EtatReseau) => void = () => {},
  mode: "jeu" | "remontee" = "jeu",
  opaques: string[] = [],
  son: SonStrate = silence,
) {
  const etat = $state(etatInitial());
  modifs(etat);
  const actions: ActionReseau[] = [];
  // Les éléments encore opaques (fiche, § 7) ; aucun, par défaut.
  const caches = $state([...opaques]);
  composant = mount(Vue, {
    target: document.body,
    props: {
      etat,
      agir: (action: ActionReseau) => actions.push(action),
      noyau: commandes,
      o: (cle: string) => strate.textes[cle] ?? `?${cle}`,
      lisible: (element: string) => !caches.includes(element),
      mode,
      son,
    },
  });
  flushSync();
  /** Lève un élément opaque, comme le noyau. */
  const lever = (element: string) => {
    caches.splice(caches.indexOf(element), 1);
    flushSync();
  };
  /** Fait passer `secondes`, seconde par seconde, puis redessine. */
  const avancer = (secondes: number) => {
    for (let s = 0; s < secondes; s++) logique.tick(etat, 1, CTX);
    flushSync();
  };
  const appliquer = () => {
    for (const action of actions.splice(0)) logique.agir(etat, action, CTX);
    flushSync();
  };
  return { etat, actions, avancer, appliquer, lever };
}

const lire = (texte: string | null | undefined) => (texte ?? "").replace(/\s+/g, " ").trim();
const texte = (selecteur: string) => lire(document.querySelector(selecteur)?.textContent);
const tous = (selecteur: string) =>
  [...document.querySelectorAll(selecteur)].map((e) => lire(e.textContent));
const trace = (n: number) => document.querySelector<SVGGElement>(`[data-trace="${n}"]`);
const cliquer = (e: Element | null) => {
  e!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  flushSync();
};

describe("la ville, sous le plan", () => {
  it("montre ce que reçoit la ville, la provision et le compteur, en entier", () => {
    const { avancer } = monter();
    avancer(60);
    expect(texte('[data-test="ville"]')).toContain("Provision 10 muids");
    expect(texte('[data-test="recoit"]')).toBe("La ville reçoit 10 pouces.");
    expect(texte('[data-test="ville"]')).toContain("Compteur 10 muids");
    // Elle vient après le plan.
    const plan = document.querySelector(".plan")!;
    const ville = document.querySelector('[data-test="ville"]')!;
    expect(plan.compareDocumentPosition(ville) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("écrit les grands nombres avec le point des milliers, et les dit sans séparateur", () => {
    monter((e) => {
      e.caisse = 1_234_567;
      e.recoit = 4_010;
    });
    expect(texte('[data-test="ville"]')).toContain("Provision 1.234.567 muids");
    const provision = document.querySelector('[data-test="ville"] strong')!;
    expect(provision.getAttribute("aria-label")).toBe("1234567 muids");
    expect(document.querySelector('[data-test="recoit"]')!.getAttribute("aria-label")).toBe(
      "La ville reçoit 4010 pouces.",
    );
  });
});

describe("le plan", () => {
  it("ne montre que ce qui a paru : la source 2 et son tracé, pas encore le bassin du milieu", () => {
    monter();
    expect(trace(1)).not.toBeNull();
    expect(trace(2)).not.toBeNull();
    expect(trace(3)).not.toBeNull();
    expect(trace(4)).toBeNull();
    expect(document.querySelector('[data-bassin="milieu"]')).toBeNull();
    expect(trace(3)!.classList.contains("libre")).toBe(true);
    expect(trace(3)!.getAttribute("aria-label")).toBe(
      "Tracé 3, de Source 2 à Bassin bas : relier, 2 muids.",
    );
  });

  it("pose une conduite d'un clic sur un tracé libre, puis ouvre son regard", () => {
    const { actions, appliquer } = monter((e) => (e.caisse = 2));
    cliquer(trace(3));
    expect(actions).toEqual([{ type: "relier", trace: 3 }]);
    appliquer();
    expect(trace(3)!.classList.contains("pose")).toBe(true);
    expect(texte('[data-test="regard"]')).toMatch(/^Conduite 3 : /);
    // Le bassin du milieu et la source 3 ont paru avec elle.
    expect(trace(4)).not.toBeNull();
    expect(document.querySelector('[data-bassin="milieu"]')).not.toBeNull();
  });

  it("pose aussi au clavier, par Entrée", () => {
    const { actions } = monter((e) => (e.caisse = 2));
    trace(3)!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flushSync();
    expect(actions).toEqual([{ type: "relier", trace: 3 }]);
  });

  it("dit un bassin qui monte, et le marque autrement que par la couleur", () => {
    const { appliquer, avancer } = monter((e) => (e.caisse = 2));
    cliquer(trace(3));
    appliquer();
    avancer(1);
    const bas = document.querySelector('[data-bassin="bas"]')!;
    expect(bas.getAttribute("aria-label")).toBe("Bassin bas, monte, une sortie pleine");
    expect(bas.querySelector(".fleche")).not.toBeNull();
    // Sa conduite d'aval porte tout ce qu'elle peut : elle est dessinée en double trait.
    expect(trace(2)!.classList.contains("pleine")).toBe(true);
  });

  it("ne fait rien pendant la remontée", () => {
    const { actions } = monter((e) => (e.caisse = 2), "remontee");
    cliquer(trace(3));
    expect(actions).toEqual([]);
  });
});

describe("le regard", () => {
  it("donne le débit et le calibre d'une conduite, son prix pour l'élargir, et sa vanne", () => {
    const { actions, avancer } = monter();
    avancer(1);
    cliquer(trace(2));
    expect(texte('[data-test="regard"]')).toBe("Conduite 2 : 10 pouces sur 10 pouces.");
    const elargir = document.querySelector<HTMLButtonElement>('[data-test="elargir"]')!;
    expect(lire(elargir.textContent)).toBe("élargir, 24 muids");
    expect(elargir.disabled).toBe(true);
    const quart = [...document.querySelectorAll<HTMLInputElement>(".vanne input")][1]!;
    quart.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    expect(actions).toEqual([{ type: "vanne", trace: 2, ouverture: 0.25 }]);
  });

  it("élargit, quand la provision le permet", () => {
    const { actions } = monter((e) => (e.caisse = 30));
    cliquer(trace(2));
    const elargir = document.querySelector<HTMLButtonElement>('[data-test="elargir"]')!;
    expect(elargir.disabled).toBe(false);
    cliquer(elargir);
    expect(actions).toEqual([{ type: "elargir", trace: 2 }]);
  });

  it("dit « au plus large » au calibre le plus fort", () => {
    monter((e) => (e.conduites[1]!.calibre = 5));
    cliquer(trace(2));
    expect(document.querySelector('[data-test="elargir"]')).toBeNull();
    expect(texte(".regard .gestes")).toBe("au plus large");
  });
});

describe("le carnet", () => {
  it("écrit ses lignes dans la notation du réseau, la plus récente en haut", () => {
    const { appliquer, avancer } = monter((e) => (e.caisse = 2));
    cliquer(trace(3));
    appliquer();
    avancer(1);
    expect(tous('[data-test="carnet"] li')).toEqual(["Bassin bas : monte.", "Source 2 : reliée."]);
  });

  it("nomme le goulot quand le bassin déborde", () => {
    const { appliquer, avancer } = monter((e) => (e.caisse = 2));
    cliquer(trace(3));
    appliquer();
    avancer(240);
    const lignes = tous('[data-test="carnet"] li');
    expect(lignes).toContain("Bassin bas : déborde.");
    expect(lignes).toContain("Conduite 2 : goulot.");
  });
});

describe("la notice du réseau (fiche, § 11)", () => {
  it("s'ouvre d'un lien, se note pour l'acte « sans aide », prend le focus, et se referme par Échap", () => {
    let consultations = 0;
    const etat = $state(etatInitial());
    composant = mount(Vue, {
      target: document.body,
      props: {
        etat,
        agir: () => {},
        noyau: { ...commandes, ouvrirAide: () => consultations++ },
        o: (cle: string) => strate.textes[cle] ?? `?${cle}`,
        lisible: () => true,
        mode: "jeu",
        son: silence,
      },
    });
    flushSync();
    const lien = document.querySelector<HTMLButtonElement>("[data-test=lien-aide]")!;
    expect(lire(lien.textContent)).toBe("Aide");
    expect(lien.getAttribute("aria-expanded")).toBe("false");
    lien.click();
    flushSync();
    expect(consultations).toBe(1);
    const aide = document.querySelector<HTMLElement>("[data-test=aide]")!;
    expect(document.activeElement).toBe(aide);
    expect(texte("[data-test=aide] h2")).toBe("Notice du réseau");
    expect(tous("[data-test=aide] dt")).toEqual([
      "L'eau",
      "Le calibre",
      "Le partage",
      "Le bassin",
      "Les mesures",
    ]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    flushSync();
    expect(document.querySelector("[data-test=aide]")).toBeNull();
    expect(document.activeElement).toBe(lien);
  });

  it("s'ouvre aussi à la remontée, et se referme par son bouton", () => {
    monter(() => {}, "remontee");
    cliquer(document.querySelector("[data-test=lien-aide]"));
    expect(tous("[data-test=aide] dd")[3]).toMatch(/monte, puis déborde/);
    cliquer(document.querySelector("[data-test=aide] .refermer"));
    expect(document.querySelector("[data-test=aide]")).toBeNull();
  });
});

describe("les objets d'en haut (fiche, § 8)", () => {
  const plein = (k: number) =>
    texte(`[data-source="${k}"] .plein, [data-pressentie="${k}"] .plein`);
  const dit = (selecteur: string) => document.querySelector(selecteur)?.getAttribute("aria-label");

  it("avec la vanne qui compte, écrit le débit plein de chaque source, même pas encore parue", () => {
    monter((e) => (e.objets = ["s3-compte-tours"]));
    expect(plein(2)).toBe("4.000 pouces");
    expect(dit('[data-source="2"]')).toBe("Source 2, à plein : 4000 pouces");
    // Les sources qui n'ont pas paru sont marquées à leur place, sans leurs tracés ni leurs bassins.
    expect(
      [...document.querySelectorAll("[data-pressentie]")].map((g) =>
        g.getAttribute("data-pressentie"),
      ),
    ).toEqual(["3", "4", "5", "6"]);
    expect(plein(6)).toBe("150.000.000.000.000 pouces");
    expect(trace(4)).toBeNull();
    expect(document.querySelector('[data-bassin="milieu"]')).toBeNull();
    // La source 1, à plein dès l'arrivée, n'a rien à écrire.
    expect(document.querySelector('[data-source="1"] .plein')).toBeNull();
  });

  it("avec la roue peinte, n'écrit que la prochaine ; sans objet, aucune", () => {
    monter((e) => (e.objets = ["s2-calendrier"]));
    expect(plein(2)).toBe("4.000 pouces");
    expect(document.querySelector("[data-pressentie]")).toBeNull();
    unmount(composant!);
    composant = null;
    document.body.innerHTML = "";
    monter();
    expect(document.querySelector(".plein")).toBeNull();
    expect(dit('[data-source="2"]')).toBe("Source 2, sans débit écrit");
  });

  it("écrit l'éveil d'un objet au carnet, sous son nom d'en bas", () => {
    monter((e) => {
      e.carnet = [{ cle: "carnet.eveil", valeurs: {}, objet: "s3-volant" }];
      e.ecrites = 1;
    });
    expect(tous('[data-test="carnet"] li')).toEqual(["La roue qui retient : en service."]);
  });
});

describe("l'opacité (fiche, § 7)", () => {
  const TOUT = Object.values(OPAQUES);
  const dit = (selecteur: string) => document.querySelector(selecteur)?.getAttribute("aria-label");

  it("écrit en glyphes les noms du plan et les unités, et garde les nombres", () => {
    const { avancer } = monter(() => {}, "jeu", TOUT);
    avancer(60);
    expect(texte('[data-test="ville"]')).toContain("Provision 10 ◁");
    expect(texte('[data-test="recoit"]')).toBe("La ◆ reçoit 10 △.");
    expect(tous("[data-source] .nom")).toEqual(["◇ 1", "◇ 2"]);
    expect(tous("[data-bassin] .nom")).toEqual(["□ bas"]);
    expect(dit('[data-trace="3"]')).toBe("Tracé 3, de ◇ 2 à □ bas : relier, 2 ◁.");
    expect(dit('[data-source="2"]')).toBe("◇ 2, sans débit écrit");
  });

  it("écrit le carnet de même, sauf les noms d'en bas des objets, que l'inventaire écrit en clair", () => {
    monter(
      (e) => {
        e.carnet = [
          { cle: "carnet.reliee", valeurs: { source: 2 } },
          { cle: "carnet.elargie", valeurs: { conduite: 3, debit: 100 } },
          { cle: "carnet.goulot", valeurs: { conduite: 2 } },
          { cle: "carnet.eveil", valeurs: {}, objet: "s3-compte-tours" },
        ];
        e.ecrites = 4;
      },
      "jeu",
      TOUT,
    );
    expect(tous('[data-test="carnet"] li')).toEqual([
      "La vanne qui compte : en service.",
      "▷ 2 : ▲.",
      "▷ 3 : élargie. 100 △.",
      "◇ 2 : reliée.",
    ]);
  });

  it("lève les unités au premier regard ouvert, et dessine la vanne sans légende", () => {
    const { actions, avancer, lever } = monter(() => {}, "jeu", TOUT);
    avancer(1);
    cliquer(trace(2));
    expect(actions).toEqual([{ type: "regarder" }]);
    expect(texte('[data-test="regard"]')).toBe("▷ 2 : 10 △ sur 10 △.");
    expect(document.querySelector(".vanne legend")).toBeNull();
    expect(tous(".vanne label")).toEqual(["○", "◔", "◑", "◕", "●"]);
    expect(texte(".regard")).not.toMatch(/vanne|ouverte|fermée/i);
    // Les unités levées, le regard ne le redit plus au noyau.
    lever(OPAQUES.unites);
    cliquer(trace(2));
    cliquer(trace(2));
    expect(actions).toEqual([{ type: "regarder" }]);
    expect(texte('[data-test="regard"]')).toBe("▷ 2 : 10 pouces sur 10 pouces.");
    // La première vanne réglée lève son rôle : la légende et les mots reviennent.
    lever(OPAQUES.vanne);
    expect(texte(".vanne legend")).toBe("Vanne");
    expect(tous(".vanne label")).toEqual([
      "fermée",
      "ouverte d'un quart",
      "ouverte de moitié",
      "ouverte aux trois quarts",
      "ouverte",
    ]);
    expect(texte(".regard")).toContain("Vanne ouverte.");
  });

  it("écrit la notice avec les mêmes glyphes que le plan", () => {
    monter(() => {}, "jeu", TOUT);
    cliquer(document.querySelector("[data-test=lien-aide]"));
    const notice = texte("[data-test=aide]");
    expect(notice).toContain("L'eau va des ◇ à la ◆, de □ en □, par les ▷.");
    expect(notice).toContain("Un △ vaut cent quarante-quatre ▽, et verse un ◁ par minute.");
    expect(notice).toContain("Le □");
    expect(notice).not.toMatch(/sources?|bassins?|conduites?|pouces?|muids?|vannes?/i);
  });
});

describe("le dessin du plan (fiche, § 6)", () => {
  it("pose le réseau sur un mur de calcaire, dans ses couleurs", () => {
    monter();
    const style = document.querySelector<HTMLElement>(".reseau")!.getAttribute("style")!;
    expect(style).toContain(`--calcaire: ${PALETTE.calcaire}`);
    expect(style).toContain("--appareil: url(");
  });

  it("fait couler l'eau dans les conduites, plus vite quand elles sont chargées", () => {
    const { avancer } = monter((e) => (e.conduites[1]!.calibre = 3));
    avancer(1);
    // La conduite 1 porte ses dix pouces : pleine, en double trait, l'eau au plus vite.
    expect(trace(1)!.querySelector(".double")).not.toBeNull();
    const vite = trace(1)!.querySelector<SVGElement>(".filet")!.style.animationDuration;
    // La conduite 2, au calibre 3, n'en porte qu'un centième : un filet, qui coule lentement.
    expect(trace(2)!.querySelector(".double")).toBeNull();
    const lent = trace(2)!.querySelector<SVGElement>(".filet")!.style.animationDuration;
    expect(Number.parseFloat(vite)).toBeLessThan(Number.parseFloat(lent));
    // Un tracé libre n'a pas d'eau.
    expect(trace(3)!.querySelector(".filet")).toBeNull();
    expect(trace(3)!.querySelector(".pointille")).not.toBeNull();
  });

  it("donne à chaque bassin sa jauge : l'eau à son niveau de service, puis au bord quand il déborde", () => {
    const { appliquer, avancer } = monter((e) => (e.caisse = 2));
    const eau = () =>
      document.querySelector<SVGElement>('[data-bassin="bas"] .eau')!.style.transform;
    expect(eau()).toBe(`scaleY(${SERVICE})`);
    expect(document.querySelectorAll('[data-bassin="bas"] .jauge line').length).toBe(5);
    cliquer(trace(3));
    appliquer();
    avancer(240);
    const bas = document.querySelector('[data-bassin="bas"]')!;
    expect(eau()).toBe("scaleY(1)");
    // Le déversoir écume, et se dit.
    expect(bas.querySelector(".deversoir")).not.toBeNull();
    expect(bas.getAttribute("aria-label")).toBe("Bassin bas, déborde, une sortie pleine");
  });

  it("dessine une source à plein d'un disque, et pendant sa montée d'un demi-disque", () => {
    const { appliquer, avancer } = monter((e) => (e.caisse = 2));
    expect(document.querySelector('[data-source="1"] .debit.aplein')).not.toBeNull();
    cliquer(trace(3));
    appliquer();
    avancer(1);
    expect(document.querySelector('[data-source="2"] .debit')).not.toBeNull();
    expect(document.querySelector('[data-source="2"] .debit.aplein')).toBeNull();
  });
});

describe("le regard, posé sur le plan", () => {
  it("se pose au pied de sa conduite, à gauche près du bord droit, au-dessus près du bas", () => {
    monter();
    cliquer(trace(2));
    const regard = document.querySelector<HTMLElement>(".regard")!;
    // Au milieu de la route 2, en centièmes de la largeur du plan : le CSS en fait des % et des cqw.
    expect(Number(regard.style.getPropertyValue("--x"))).toBeCloseTo((165 / 1080) * 100);
    expect(Number(regard.style.getPropertyValue("--y"))).toBeCloseTo((440.5 / 1080) * 100);
    // La route du bassin bas descend à gauche du plan, vers la ville : il monte au-dessus, à sa droite.
    expect(regard.classList.contains("au-dessus")).toBe(true);
    expect(regard.classList.contains("a-gauche")).toBe(false);
  });

  it("se referme par sa croix, par Échap, ou d'un second clic", () => {
    monter();
    cliquer(trace(2));
    cliquer(document.querySelector(".regard .fermer"));
    expect(document.querySelector(".regard")).toBeNull();
    cliquer(trace(2));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    flushSync();
    expect(document.querySelector(".regard")).toBeNull();
    cliquer(trace(2));
    cliquer(trace(2));
    expect(document.querySelector(".regard")).toBeNull();
  });
});

describe("le clavier et les lecteurs d'écran (fiche, § 6)", () => {
  const touche = (e: Element, key: string, shiftKey = false) => {
    e.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true }));
    flushSync();
  };

  it("passe de nœud en nœud, puis aux conduites", () => {
    monter();
    const arrets = [...document.querySelectorAll('.plan [tabindex="0"]')].map(
      (e) =>
        e.getAttribute("data-source") ??
        e.getAttribute("data-bassin") ??
        `tracé ${e.getAttribute("data-trace")}`,
    );
    expect(arrets).toEqual(["1", "2", "bas", "tracé 1", "tracé 2", "tracé 3"]);
  });

  it("relie par R, élargit par E", () => {
    const { actions } = monter((e) => (e.caisse = 30));
    touche(trace(3)!, "r");
    touche(trace(2)!, "e");
    // E ne relie pas, R n'élargit pas.
    touche(trace(3)!, "e");
    touche(trace(2)!, "r");
    expect(actions).toEqual([
      { type: "relier", trace: 3 },
      { type: "elargir", trace: 2 },
    ]);
  });

  it("n'élargit pas par E sans la provision", () => {
    const { actions } = monter();
    touche(trace(2)!, "e");
    expect(actions).toEqual([]);
  });

  it("ferme la vanne d'un quart par V, et l'ouvre par Maj+V, sans dépasser", () => {
    const { actions, appliquer } = monter();
    touche(trace(2)!, "v");
    appliquer();
    touche(trace(2)!, "V", true);
    appliquer();
    // Ouverte en grand, elle ne s'ouvre pas davantage.
    touche(trace(2)!, "V", true);
    expect(actions).toEqual([]);
    expect(tous('[data-test="carnet"] li')).toEqual([
      "Vanne 2 : ouverte.",
      "Vanne 2 : ouverte aux trois quarts.",
    ]);
  });

  it("dit un nœud en mots : son nom, son débit pour une source, et ses sorties pleines", () => {
    monter();
    const dit = (selecteur: string) =>
      document.querySelector(selecteur)!.getAttribute("aria-label");
    expect(dit('[data-source="1"]')).toBe("Source 1, 10 pouces, une sortie pleine");
    expect(dit('[data-bassin="bas"]')).toBe("Bassin bas, une sortie pleine");
  });

  it("dit une conduite avec sa vanne, quand son rôle est levé", () => {
    monter(() => {}, "jeu", [OPAQUES.vanne]);
    expect(trace(2)!.getAttribute("aria-label")).toBe(
      "Conduite 2, de Bassin bas à Ville : 10 pouces sur 10 pouces.",
    );
    unmount(composant!);
    composant = null;
    document.body.innerHTML = "";
    monter();
    expect(trace(2)!.getAttribute("aria-label")).toBe(
      "Conduite 2, de Bassin bas à Ville : 10 pouces sur 10 pouces, vanne ouverte.",
    );
  });
});

describe("le son (fiche, § 6)", () => {
  /** Une écoute : ce que la vue fait jouer, effets et boucles. */
  function ecoute() {
    const effets: [string, ReglageEffet | undefined][] = [];
    const ambiances: [string, ReglageAmbiance][] = [];
    const son: SonStrate = {
      jouer: (nom, reglage) => effets.push([nom, reglage]),
      ambiance: (nom, reglage) => ambiances.push([nom, reglage]),
      voix() {},
      note() {},
    };
    /** Le dernier volume réglé d'une boucle, ou rien si elle n'a jamais été réglée. */
    const volume = (nom: string) => ambiances.filter(([n]) => n === nom).at(-1)?.[1].volume;
    return { son, effets, ambiances, volume, noms: () => effets.map(([nom]) => nom) };
  }

  it("fait couler un filet dès l'arrivée, sans courant ni rien d'autre", () => {
    const { son, ambiances, volume } = ecoute();
    const { avancer } = monter(undefined, "jeu", [], son);
    avancer(2);
    expect(volume("filet")).toBeGreaterThan(0);
    expect(ambiances.map(([nom]) => nom)).toEqual(["filet"]);
    // Rien ne change : rien n'est réglé de nouveau.
    avancer(30);
    expect(ambiances).toHaveLength(1);
  });

  it("fait entendre, à gauche, le bassin bas qui monte, puis son déversoir", () => {
    const { son, volume } = ecoute();
    const { appliquer, avancer } = monter((e) => (e.caisse = 2), "jeu", [], son);
    cliquer(trace(3));
    appliquer();
    avancer(1);
    expect(volume("agite-gauche")).toBeGreaterThan(0);
    expect(volume("chute-gauche")).toBeUndefined();
    avancer(240);
    expect(volume("chute-gauche")).toBeGreaterThan(0);
    expect(volume("agite-droite")).toBeUndefined();
  });

  it("sonne la pierre et le plomb d'une conduite posée, puis élargie, plus grave", () => {
    const { son, effets, noms } = ecoute();
    const { appliquer, avancer } = monter((e) => (e.caisse = 30), "jeu", [], son);
    // Ce qui était là au montage ne sonne pas.
    expect(noms()).not.toContain("plomb");
    cliquer(trace(3));
    appliquer();
    expect(noms()).toContain("plomb");
    const pose = effets.find(([nom]) => nom === "plomb")![1]!;
    expect(pose.panoramique).toBeLessThan(0);
    avancer(1);
    effets.length = 0;
    trace(2)!.dispatchEvent(new KeyboardEvent("keydown", { key: "e", bubbles: true }));
    flushSync();
    appliquer();
    const elargie = effets.find(([nom]) => nom === "plomb")![1]!;
    expect(elargie.vitesse).toBeLessThan(pose.vitesse!);
  });

  it("fait grincer la vanne d'un cran par quart, et écrit à la mine de plomb", () => {
    const { son, effets, noms } = ecoute();
    const { appliquer } = monter(undefined, "jeu", [], son);
    trace(2)!.dispatchEvent(new KeyboardEvent("keydown", { key: "v", bubbles: true }));
    flushSync();
    appliquer();
    expect(noms()).toEqual(["grincement", "mine"]);
    effets.length = 0;
    // Fermée d'un coup, depuis les trois quarts : trois crans.
    cliquer(trace(2));
    const fermee = [...document.querySelectorAll<HTMLInputElement>(".vanne input")][0]!;
    fermee.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    appliquer();
    expect(noms().filter((n) => n === "grincement")).toHaveLength(3);
    expect(noms().filter((n) => n === "mine")).toHaveLength(1);
  });

  it("fait résonner la voûte quand la citerne est en service", () => {
    const { son, volume } = ecoute();
    monter(
      (e) => {
        e.citerne = true;
        e.chante = true;
        e.conduites.push({ trace: 13, calibre: 11, vanne: 1 });
        e.debits[13] = 1e11;
      },
      "jeu",
      [],
      son,
    );
    expect(volume("voute")).toBeGreaterThan(0);
  });
});
