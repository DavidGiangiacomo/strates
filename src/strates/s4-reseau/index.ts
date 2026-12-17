import type { DefinitionStrate } from "../../noyau/logique/types";
import { logique, type ActionReseau, type EtatReseau } from "./logique";
import { formaterMuids } from "./logique/notation";
import { textes } from "./textes.fr";
import { SONS_RESEAU } from "./vue/sons";
import { PALETTE, POLICE } from "./vue/theme";
import Vue from "./vue/Vue.svelte";

/** Le réseau, profondeur 4 (docs/strates/strate-4.md). */
export const strate: DefinitionStrate<EtatReseau, ActionReseau> = {
  logique,
  vue: Vue,
  textes,
  // Toute l'eau reçue par la ville, en muids, écrits en entier (fiche, § 9).
  formaterValeur: (valeur) => formaterMuids(valeur),
  // À l'écran de fouille : l'eau reçue, en chiffres à chasse fixe, à l'encre sur le calcaire (§ 6).
  apparenceValeur: { police: POLICE, couleur: PALETTE.encre, fond: PALETTE.calcaire },
  // Les glyphes du noyau, sans les disques : sur le plan, ils disent qu'une source est à plein, et la
  // vanne se dessine en quarts de disque (fiche, § 7). La vue a les siens, un par mot opaque.
  glyphes: "◇◆□■△▽◁▷",
  // L'eau enfermée dans la pierre et le plomb, la voûte de la citerne, la vanne, la pose et la mine du
  // carnet (fiche, § 6).
  sons: SONS_RESEAU,
};
