// Le chœur avant le point d'orgue (#71), pour les tests et les outils de développement : les huit
// pupitres accordés et larges de vingt-six rangs, comme le joueur naturel à 2 h 16
// (docs/strates/strate-5.md, § 4). De quoi payer le point d'orgue vient en quelques secondes : restent
// la foule et les quatre-vingt-dix secondes du seuil.
import { creerPupitre, etatInitial, type EtatChoeur } from "../strates/s5-choeur/logique/etat";
import { TENUE_REPERE } from "../strates/s5-choeur/logique/regles";

/** L'accord du joueur naturel, le bourdon d'abord, dans l'ordre des entrées. */
const ACCORD = [1, 3 / 2, 2, 3, 4, 5 / 2, 5 / 4, 4 / 3];

export function choeurAvantLePointDOrgue(): EtatChoeur {
  const etat = etatInitial(1);
  etat.temps = 8160;
  // Le bourdon n'a pas besoin de s'écouter ; il reste un pupitre à qui l'apprendre.
  etat.pupitres = ACCORD.map((hauteur, i) => ({ ...creerPupitre(hauteur, 26), ecoute: i > 1 }));
  etat.pupitres[0]!.aViser = false;
  etat.attente = 2.25e9;
  etat.cumul = 1.45e10;
  etat.tenues = etat.tenues.map(() => TENUE_REPERE);
  etat.gestes = { achats: 117, lachers: 45, crans: 200, chutes: 117 };
  return etat;
}
