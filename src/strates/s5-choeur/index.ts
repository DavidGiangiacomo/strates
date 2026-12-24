import type { DefinitionStrate } from "../../noyau/logique/types";
import { logique, type ActionChoeur, type EtatChoeur } from "./logique";
import { textes } from "./textes.fr";
import { SONS_CHOEUR } from "./vue/sons";
import Valeur from "./vue/Valeur.svelte";
import Vue from "./vue/Vue.svelte";

/** Le chœur, profondeur 5 (docs/strates/strate-5.md). */
export const strate: DefinitionStrate<EtatChoeur, ActionChoeur> = {
  logique,
  vue: Vue,
  textes,
  // Des corps dans une nef de pierre : des pas, un souffle, la foule, la voûte (fiche, § 6).
  sons: SONS_CHOEUR,
  // Des éclats de verre (fiche, § 7). Ni triangle, qui dirait de quel côté une barre est fausse, ni rond,
  // qui est l'anneau d'un pupitre qui s'écoute. Les états d'une barre y ont chacun leur signe.
  glyphes: "◇◆◈▢▣▦▧▨",
  // Deux barres, et aucun nombre : le rapport se lit à l'œil (§ 9).
  vueValeur: Valeur,
};
