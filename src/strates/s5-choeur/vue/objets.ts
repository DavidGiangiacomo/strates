// Les objets d'en haut, au pied du bourdon (docs/strates/strate-5.md, § 8 ; bible, § 6). Le chœur n'écrit
// pas : il les pose sur le pavement, et chacun s'éclaire quand il agit. Leurs noms ne paraissent que
// dans l'inventaire du noyau. Des signes provisoires, jusqu'à la direction artistique (#86).
import { artefact } from "../../../noyau/logique/artefacts";

/** Ce que fait un objet dans le chœur : c'est son signe, et le moment où il s'éclaire. */
export type Role = "bourdon" | "tenue" | "repere" | "nom" | "etrange";

export function roleDe(id: string): Role | null {
  const def = artefact(id);
  if (!def) return null;
  if (def.famille === "affichage") return "repere";
  if (def.famille === "raccourci") return "nom";
  if (def.famille === "unique") return "etrange";
  const effet = def.effet.puissant;
  return "levier" in effet && effet.levier === "secondaire" ? "tenue" : "bourdon";
}

/** Un signe au trait, dans un carré de seize. */
export const SIGNES: Readonly<Record<Role, string>> = {
  // Une barre large.
  bourdon: "M2 6H14V14H2Z",
  // Deux mors qui se referment.
  tenue: "M2 3H6V13H2M14 3H10V13H14",
  // Une barre et son encoche.
  repere: "M8 2V14M8 6H13",
  // Un œil.
  nom: "M2 8Q8 2 14 8Q8 14 2 8ZM8 7V9",
  // Une onde.
  etrange: "M2 8Q5 2 8 8T14 8",
};
