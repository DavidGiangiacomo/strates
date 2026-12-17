// L'opacité du réseau (docs/strates/strate-4.md, § 7) : les mots qu'elle cache, et ce qui s'écrit à
// leur place. Un mot opaque devient un glyphe, le même partout et pour chaque forme du mot : « Source 2
// : reliée. » se lit « ◇ 2 : reliée. », et « 4.000 pouces », « 4.000 △ ». Les nombres restent : rien
// de ce dont dépend le seuil ne se cache. Les numéros des sources et des conduites, les débits, les
// calibres et les prix se lisent toujours.
import { OPAQUES } from "./regles";

/** Un mot que l'opacité cache : l'élément qui le couvre, et son glyphe. */
interface MotOpaque {
  mot: string;
  element: string;
  glyphe: string;
}

/**
 * Les mots opaques, chacun son glyphe, distinct des autres. Ni le disque plein ni le demi-disque, qui
 * disent sur le plan qu'une source est à plein ou monte encore ; ni les quarts de disque, qui
 * dessinent la vanne (`QUARTS`), sauf le sien : le nom de la vanne est sa moitié.
 */
export const MOTS_OPAQUES: readonly MotOpaque[] = [
  { mot: "source", element: OPAQUES.noms, glyphe: "◇" },
  { mot: "bassin", element: OPAQUES.noms, glyphe: "□" },
  { mot: "conduite", element: OPAQUES.noms, glyphe: "▷" },
  { mot: "citerne", element: OPAQUES.noms, glyphe: "■" },
  { mot: "ville", element: OPAQUES.noms, glyphe: "◆" },
  { mot: "pouce", element: OPAQUES.unites, glyphe: "△" },
  { mot: "ligne", element: OPAQUES.unites, glyphe: "▽" },
  { mot: "muid", element: OPAQUES.unites, glyphe: "◁" },
  { mot: "goulot", element: OPAQUES.goulot, glyphe: "▲" },
  { mot: "vanne", element: OPAQUES.vanne, glyphe: "◑" },
];

/**
 * La vanne, tant que son rôle est opaque : elle se dessine, sans légende. Ses cinq ouvertures sont
 * des quarts de disque, de fermée à ouverte.
 */
export const QUARTS = ["○", "◔", "◑", "◕", "●"] as const;

// Un mot entier, au singulier ou au pluriel, quelle que soit sa casse ; jamais dans un modèle
// (« {conduite} »), que `remplir` doit encore trouver.
const MOTIFS = MOTS_OPAQUES.map((m) => ({
  ...m,
  motif: new RegExp(`(?<![\\p{L}{])${m.mot}s?(?![\\p{L}}])`, "giu"),
}));

/** Un texte, ses mots opaques changés en glyphes : `opaques` liste les éléments encore opaques. */
export function masquer(texte: string, opaques: ReadonlySet<string>): string {
  if (opaques.size === 0) return texte;
  let resultat = texte;
  for (const m of MOTIFS) {
    if (opaques.has(m.element)) resultat = resultat.replace(m.motif, m.glyphe);
  }
  return resultat;
}
