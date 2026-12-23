// Les Voix qui attendent au porche (docs/strates/strate-5.md, § 6) : une flamme par personne, dans la
// nuit. On ne les compte pas : on voit s'il y a peu de monde, ou beaucoup.
import { creerAlea, tirer } from "../../../noyau/logique/alea";

/** Le porche plein. */
export const FLAMMES = 64;
/** Du point d'orgue au seuil, la foule se presse : le porche n'est jamais moins plein (§ 4). */
export const PRESSE = 0.8;

/**
 * Le nombre de flammes, d'après ses jauges, de 0 à 1. Le porche est plein quand il attend assez de monde
 * pour celle qui en demande le plus. La racine montre les premières venues, et une seule personne
 * suffit à une flamme.
 */
export function flammes(jauges: readonly number[], foule: boolean): number {
  const part = Math.sqrt(Math.max(0, Math.min(1, ...jauges)));
  return Math.ceil(FLAMMES * Math.max(part, foule ? PRESSE : 0));
}

export interface Place {
  /** En parts de la largeur et de la hauteur du porche : 0 à gauche et au fond, 1 à droite et devant. */
  x: number;
  y: number;
}

/**
 * Où se tient chacun : semés au hasard, mais jamais l'un sur l'autre, plus serrés devant. Les premiers
 * arrivés sont devant la porte. Les places sont toujours les mêmes : personne ne saute quand un autre
 * arrive.
 */
export const PLACES: readonly Place[] = (() => {
  const alea = creerAlea(5);
  const places: Place[] = [];
  while (places.length < FLAMMES) {
    let mieux: Place = { x: 0, y: 0 };
    let loin = -1;
    for (let essai = 0; essai < 14; essai++) {
      const p = { x: tirer(alea), y: Math.sqrt(tirer(alea)) };
      const d = Math.min(...places.map((q) => Math.hypot(p.x - q.x, 1.6 * (p.y - q.y))), 2);
      if (d > loin) [mieux, loin] = [p, d];
    }
    places.push(mieux);
  }
  return places.sort((a, b) => b.y - a.y);
})();
