import type { DefinitionStrate } from "../../noyau/logique/types";
import { logique, type ActionChoeur, type EtatChoeur } from "./logique";
import { enBarre } from "./logique/notation";
import { textes } from "./textes.fr";
import { PALETTE, POLICE } from "./vue/theme";
import Vue from "./vue/Vue.svelte";

/** Le chœur, profondeur 5 (docs/strates/strate-5.md). */
export const strate: DefinitionStrate<EtatChoeur, ActionChoeur> = {
  logique,
  vue: Vue,
  textes,
  // Une barre, et non un nombre : l'écran de fouille en montre deux, et le rapport se lit à l'œil (§ 9).
  formaterValeur: enBarre,
  apparenceValeur: { police: POLICE, couleur: PALETTE.or, fond: PALETTE.pierre },
};
