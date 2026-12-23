// La notation du chœur : une quantité est une barre (docs/strates/strate-5.md, § 1 et § 9). À l'écran de
// fouille, la valeur se mesure à ce qu'il faudrait pour un point de plus : une barre à côté d'une autre,
// et le rapport se lit à l'œil.
import { pointsDeFouille, valeurPourPoints } from "../../../noyau/logique/artefacts";

/** La longueur d'une barre pleine, en cases. */
export const CASES = 16;

/** Une valeur en barre : pleine au prochain point de fouille, à l'échelle en deçà. */
export function enBarre(valeur: number): string {
  if (!(valeur > 1)) return "█";
  const points = pointsDeFouille(valeur);
  const sien = valeurPourPoints(points);
  // Le prix d'un point est plein à son propre point, malgré les arrondis.
  const plein = valeur <= sien * (1 + 1e-9) ? sien : valeurPourPoints(points + 1);
  return "█".repeat(Math.max(1, Math.round((CASES * valeur) / plein)));
}
