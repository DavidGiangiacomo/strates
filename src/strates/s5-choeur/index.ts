import type { DefinitionStrate } from "../../noyau/logique/types";
import { logique, type ActionChoeur, type EtatChoeur } from "./logique";
import { textes } from "./textes.fr";
import Valeur from "./vue/Valeur.svelte";
import Vue from "./vue/Vue.svelte";

/** Le chœur, profondeur 5 (docs/strates/strate-5.md). */
export const strate: DefinitionStrate<EtatChoeur, ActionChoeur> = {
  logique,
  vue: Vue,
  textes,
  // Deux barres, et aucun nombre : le rapport se lit à l'œil (§ 9).
  vueValeur: Valeur,
};
