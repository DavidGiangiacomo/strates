import { creerAlea, type EtatAlea } from "../../../noyau/logique/alea";
import { deplacer } from "./accords";
import { ARRIVEE } from "./regles";

/** Un pupitre : un groupe de chanteurs qui tient une note. */
export interface Pupitre {
  /** Sa note, en hauteurs de bourdon, de 1 à 4,2 ; le bourdon vaut 1. */
  hauteur: number;
  /** Ses rangées de chanteurs : la largeur de sa barre. */
  rangs: number;
  /** Il s'écoute : quand il détonne, il revient seul à sa place. */
  ecoute: boolean;
  /** La hauteur où le joueur l'a posé : c'est là qu'il revient. */
  place: number;
  /** Secondes avant le retour d'un pupitre qui s'écoute ; null s'il est à sa place. */
  retour: number | null;
  /** Il est entré, ou tient un rapport juste : son prochain lâcher compte pour l'acte « à l'œil » (§ 7). */
  aViser: boolean;
}

export interface EtatChoeur {
  /** Secondes depuis l'arrivée, absences comprises. */
  temps: number;
  /** Le bourdon d'abord, puis les autres dans l'ordre de leur entrée. */
  pupitres: Pupitre[];
  /** Les Voix qui attendent au porche d'être placées. */
  attente: number;
  /** Toutes les Voix venues : la valeur convertible. */
  cumul: number;
  /** Le point d'orgue est acquis. */
  orgue: boolean;
  /** Secondes d'accord plein, de 0 à 90, en présence du joueur. */
  lueur: number;
  /** La lueur est retombée entre le point d'orgue et le seuil (§ 7). */
  retombee: boolean;
  /** La valeur de `temps` au seuil. */
  seuilA: number | null;
  /** Secondes tenues par chaque rapport juste, de 0 à 8, jusqu'à 5 : il a alors son repère. */
  tenues: number[];
  /** Les rapports approchés du premier lâcher (§ 7), de 0 à 8. */
  aLoeil: number[];
  /** Les objets d'en haut qui peuvent agir ici (§ 8), par identifiant, relus à chaque tick. */
  objets: string[];
  /** Ce que les objets d'en haut multiplient (§ 8), relu à chaque tick. */
  multiplicateurs: { bourdon: number; tenue: number };
  /** Les gestes, pour la recette. */
  gestes: { achats: number; lachers: number; crans: number; chutes: number };
  /** Les entrées et les glissements. */
  alea: EtatAlea;
}

export const creerPupitre = (hauteur: number, rangs = 0): Pupitre => ({
  hauteur,
  rangs,
  ecoute: false,
  place: hauteur,
  retour: null,
  aViser: true,
});

/** L'arrivée (§ 3) : le bourdon et un deuxième pupitre chantent déjà, presque justes. */
export function etatInitial(graine: number): EtatChoeur {
  return {
    temps: 0,
    pupitres: [
      { ...creerPupitre(1), aViser: false },
      creerPupitre(deplacer(ARRIVEE.rapport, ARRIVEE.ecart)),
    ],
    attente: 0,
    cumul: 0,
    orgue: false,
    lueur: 0,
    retombee: false,
    seuilA: null,
    tenues: Array(9).fill(0) as number[],
    aLoeil: [],
    objets: [],
    multiplicateurs: { bourdon: 1, tenue: 1 },
    gestes: { achats: 0, lachers: 0, crans: 0, chutes: 0 },
    alea: creerAlea(graine),
  };
}
