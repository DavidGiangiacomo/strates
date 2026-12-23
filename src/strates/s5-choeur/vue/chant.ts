// Le chant du chœur (docs/strates/strate-5.md, § 6) : une voix tenue par pupitre, à sa vraie hauteur.
// Le battement n'est pas simulé : deux voix presque justes battent d'elles-mêmes, par leurs harmoniques
// communes. Tous chantent « a », la seule voyelle où les neuf rapports battent clairement ; les voix
// se distinguent par leur place, de gauche à droite.
import type { ReglageNote, ReglageVoix } from "../../../noyau/logique/types";
import { TERMES } from "../logique/accords";

/** Le bourdon, en hertz : une fois et demie la note de la voûte du réseau (61,75 Hz). */
export const BOURDON = 92.625;

/** À huit : le volume d'une voix au repos ; de celles qu'on accorde ; des autres pendant ce temps. */
export const VOLUMES = { repos: 0.25, devant: 0.35, derriere: 0.1 } as const;
/** Moins de voix, chacune plus forte : à deux ou à huit, le chœur s'entend autant. */
export const ampleur = (n: number): number => Math.min(2, Math.sqrt(8 / Math.max(1, n)));
/** Les places vont de −0,6 à 0,6, de gauche à droite. */
const LARGEUR = 0.6;
/** La barre qu'on tire se tait en 50 ms. */
const SILENCE = 0.05;

export interface Attention {
  /** La barre qu'on tire : elle se tait. */
  tiree?: number | null;
  /** La barre qu'on affine : elle passe devant, avec le bourdon. */
  affinee?: number | null;
}

/** La place du pupitre `i` sur `n`, de gauche à droite. */
export const placeDe = (i: number, n: number): number =>
  n < 2 ? 0 : LARGEUR * ((2 * i) / (n - 1) - 1);

/** Le réglage de la voix de chaque pupitre, le bourdon d'abord. */
export function chant(
  hauteurs: readonly number[],
  { tiree = null, affinee = null }: Attention = {},
  glissement = 0.05,
): ReglageVoix[] {
  const force = ampleur(hauteurs.length);
  return hauteurs.map((h, i) => {
    const volume =
      affinee === null
        ? VOLUMES.repos
        : i === 0 || i === affinee
          ? VOLUMES.devant
          : VOLUMES.derriere;
    return {
      frequence: BOURDON * h,
      volume: i === tiree ? 0 : volume * force,
      timbre: "a",
      souffle: 0.3,
      panoramique: placeDe(i, hauteurs.length),
      glissement: i === tiree ? SILENCE : glissement,
    };
  });
}

/** Une paire devient juste : une note légère, sur l'harmonique que ses deux voix ont en commun. */
export function noteJuste(basse: number, rapport: number, place = 0): ReglageNote {
  return {
    frequence: BOURDON * basse * TERMES[rapport]![0],
    duree: 1,
    volume: 0.12,
    attaque: 0.02,
    panoramique: place,
  };
}
