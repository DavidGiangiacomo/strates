// Le dessin du plan (fiche, § 6) : les sources en haut, les bassins sur une ligne au milieu, la ville
// en bas. Les raccourcis courent entre deux bassins voisins, les routes descendent de chaque bassin
// jusqu'à la ville. Une conduite est un tube de plomb, d'autant plus épais que son calibre est fort ;
// l'eau y coule en un filet qui s'élargit avec sa charge, et d'autant plus vite. Un bassin porte une
// jauge : une colonne graduée sur l'émail, de son niveau de service à son bord.
import type { IdNoeud } from "../logique/regles";

// Assez large pour que le prix d'un tracé, écrit à sa droite, tienne près du bord : celui de la source 6.
export const LARGEUR = 1080;
export const HAUTEUR = 640;

/** Le centre de chaque nœud sur le plan. */
export const POSITIONS: Readonly<Record<IdNoeud, { x: number; y: number }>> = {
  source1: { x: 90, y: 70 },
  source2: { x: 240, y: 70 },
  source3: { x: 420, y: 70 },
  source4: { x: 600, y: 70 },
  source5: { x: 750, y: 70 },
  source6: { x: 905, y: 70 },
  bas: { x: 165, y: 300 },
  milieu: { x: 420, y: 300 },
  haut: { x: 675, y: 300 },
  citerne: { x: 905, y: 300 },
  ville: { x: 500, y: 575 },
};

/** Un bassin : un rectangle de 124 sur 72, centré sur sa position. */
export const BASSIN = { largeur: 124, hauteur: 72 };
/** Une source : une vasque ronde. */
export const RAYON_SOURCE = 18;
/** La ville : une bande en bas du plan. */
export const VILLE = { x: 50, y: 545, largeur: 900, hauteur: 60 };

/**
 * L'arcade de la ville : une rangée d'arches basses au pied de sa bande, une tous les 50, comme un
 * aqueduc qui la longe. Elles restent sous son nom.
 */
export const ARCADE = Array.from({ length: VILLE.largeur / 50 }, (_, i) => {
  const x = VILLE.x + i * 50 + 13;
  const bas = VILLE.y + VILLE.hauteur;
  return `M ${x} ${bas} V ${bas - 12} A 12 12 0 0 1 ${x + 24} ${bas - 12} V ${bas}`;
}).join(" ");

/** Les deux bouts d'un tracé, au bord de ses nœuds. */
export function bouts(
  de: IdNoeud,
  vers: IdNoeud,
): { x1: number; y1: number; x2: number; y2: number } {
  const a = POSITIONS[de];
  const b = POSITIONS[vers];
  // Vers la ville : une route qui descend tout droit du bassin.
  if (vers === "ville") return { x1: a.x, y1: a.y + BASSIN.hauteur / 2, x2: a.x, y2: VILLE.y };
  // D'un bassin à son voisin : un raccourci, un peu sous le milieu des bassins.
  if (!de.startsWith("source")) {
    const vers_la_gauche = b.x < a.x;
    const dx = BASSIN.largeur / 2;
    return {
      x1: a.x + (vers_la_gauche ? -dx : dx),
      y1: a.y + 14,
      x2: b.x + (vers_la_gauche ? dx : -dx),
      y2: b.y + 14,
    };
  }
  // D'une source à son bassin.
  return {
    x1: a.x,
    y1: a.y + RAYON_SOURCE,
    x2: b.x + (a.x - b.x) * 0.3,
    y2: b.y - BASSIN.hauteur / 2,
  };
}

/** L'épaisseur du tube de plomb d'une conduite posée, selon son calibre. */
export function epaisseur(calibre: number): number {
  return 3 + calibre * 0.9;
}

/**
 * La largeur du filet d'eau dans le tube, selon la part de ce qu'elle porte qui y passe : rien quand
 * elle est à sec, tout l'intérieur quand elle est pleine, un trait de plomb restant de chaque côté.
 */
export function filet(calibre: number, part: number): number {
  if (part <= 0) return 0;
  return Math.max(1.2, (epaisseur(calibre) - 2) * Math.min(1, part));
}

/** Le temps d'un motif d'eau le long d'une conduite, en secondes : plus elle est chargée, plus vite. */
export function duree(part: number): number {
  return 2.6 - 2 * Math.min(1, Math.max(0, part));
}

/** Le niveau de service, en part de la hauteur d'un bassin. */
export const SERVICE = 0.35;

/** La hauteur de l'eau dans un bassin, en part de sa hauteur : du niveau de service jusqu'au bord. */
export function niveau(remplissage: number, enService: boolean): number {
  if (!enService) return 0;
  return SERVICE + (1 - SERVICE) * Math.min(1, Math.max(0, remplissage));
}

/** Les graduations de la jauge, en part de la hauteur : trois entre le niveau de service et le bord. */
export const GRADUATIONS = [1, 2, 3].map((i) => SERVICE + ((1 - SERVICE) * i) / 4);

/**
 * Où le regard d'une conduite se pose sur le plan : au pied du milieu de son tracé, à sa droite, ou à
 * sa gauche près du bord droit ; près du bas du plan, il monte au-dessus. Les deux coordonnées sont en
 * centièmes de la largeur du plan, que la vue écrit en % pour l'une, en cqw pour l'autre : le plan
 * garde ses proportions.
 */
export function placeRegard(milieu: { x: number; y: number }): {
  x: number;
  y: number;
  aGauche: boolean;
  auDessus: boolean;
} {
  return {
    x: (milieu.x / LARGEUR) * 100,
    y: (milieu.y / LARGEUR) * 100,
    aGauche: milieu.x > LARGEUR * 0.62,
    auDessus: milieu.y > HAUTEUR * 0.55,
  };
}
