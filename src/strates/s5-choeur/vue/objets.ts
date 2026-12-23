// Les objets d'en haut, au pied du bourdon (docs/strates/strate-5.md, § 8 ; bible, § 6). Le chœur n'écrit
// pas : il les pose sur le pavé, tels quels, et chacun s'éclaire quand il agit. Leurs noms ne paraissent
// que dans l'inventaire du noyau.
import { artefact } from "../../../noyau/logique/artefacts";

/** Ce que fait un objet dans le chœur : c'est le moment où il s'éclaire. */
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

/**
 * Ce que porte une jauge du porche, tant que son nom est opaque (§ 7), dans un carré de vingt-quatre :
 * une baie et la barre qui y entre ; une barre et l'anneau de l'écoute ; une voûte et son point.
 */
export const SIGNES: Readonly<Record<"pupitre" | "ecoute" | "orgue", string>> = {
  pupitre: "M4 21V11A8 8 0 0 1 20 11V21M9.5 21V14.5H14.5V21",
  ecoute: "M7 21V5H17V21M12 8.5A2.5 2.5 0 1 1 12 13.5A2.5 2.5 0 1 1 12 8.5",
  orgue: "M3.5 17A8.5 8.5 0 0 1 20.5 17M12 15.4V15.6",
};

/** L'objet lui-même, au trait, dans un carré de vingt : ce qu'on a descendu, et non ce qu'il fait. */
export const DESSINS: Readonly<Record<string, string>> = {
  // La loupe : un verre rond et son manche.
  "s3-loupe": "M13 8A5 5 0 1 1 3 8A5 5 0 1 1 13 8M11.8 11.8L17 17",
  // Le compte-tours : un cadran et son aiguille.
  "s3-compte-tours": "M3 15A7.5 7.5 0 1 1 17 15ZM10 13L13.5 7.5",
  // L'étau : deux mors et leur vis.
  "s3-etau": "M3 4H7V13H3M17 4H13V13H17M7 9H13M10 13V17M6 17H14",
  // Le volant : une roue et ses rayons.
  "s3-volant": "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M10 3V17M3 10H17",
  // La boîte à musique : un cylindre à picots et son peigne.
  "s3-boite-a-musique":
    "M3 6H17V11H3ZM6 8.5V8.6M10 8.5V8.6M14 8.5V8.6M5 15H15M6 15V12.8M10 15V12.8M14 15V12.8",
  // Le carnet de relevés : une page et ses lignes.
  "s4-carnet": "M5 3H15V17H5ZM8 7H12M8 10H12M8 13H11",
  // La jauge : une colonne et son niveau.
  "s4-jauge": "M7 3H13V17H7ZM7 9H13M15 6H17M15 12H17",
  // La vanne maîtresse : un volant sur sa tige.
  "s4-vanne": "M4 5H16M10 5V11M3 11H17V16H3Z",
  // La grande conduite : un tube et ses deux brides.
  "s4-conduite": "M5 6H15V14H5ZM5 4V16M15 4V16",
  // Le compteur : un boîtier et sa fenêtre.
  "s4-compteur": "M3 5H17V15H3ZM6 8H14V12H6ZM10 8V12",
};
