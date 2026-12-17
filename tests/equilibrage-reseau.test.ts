// L'équilibrage du réseau (#99) : des parties complètes, jouées par les neuf joueurs automatiques de la
// fiche, sans artefact puis avec les objets d'un jeu correct, et des parties avec de longues absences,
// doivent tomber dans les cibles de la fiche (docs/strates/strate-4.md) et de l'issue : environ 2 h 30,
// environ 10¹⁵, les multiplicateurs sous × 4 (I2), et le seuil en moins de 3 h 15 sans aucun artefact
// (I5). Les actes de compréhension qu'ils accomplissent, et le κ qu'ils en gagnent, sont mesurés aussi
// (#98). Les mesures sont publiées dans docs/strates/strate-4-mesures.md, tenu à jour par ce test.
// Pour le régénérer après un changement de règles : npm run mesures
import { describe, expect, it } from "vitest";
import {
  APPREND,
  JOUEURS,
  NATUREL,
  PREVOYANT,
  REFLEXE,
  type ProfilReseau,
} from "../sim/joueurs/reseau";
import { mesurerReseau, type Absence, type MesuresReseau } from "../sim/mesures/reseau";
import { OBJETS_JEU_CORRECT_RESEAU } from "../sim/simulateur";
import { artefact, PLAFOND_MULTIPLICATEURS, preselection } from "../src/noyau/logique/artefacts";
import { SANS_AIDE, SANS_ARTEFACT } from "../src/noyau/logique/comprehension";
import { ACTES, PRIX_CALIBRE_1 } from "../src/strates/s4-reseau/logique/regles";

const MIN = 60;
const H = 3600;
/** I5 : la strate se termine en moins de 3 h 15 sans aucun artefact. */
const I5 = 3 * H + 15 * MIN;

/** Les objets d'un jeu correct : la présélection de 9 points dans les caves, puis celle de 16 dans l'atelier. */
const OBJETS = OBJETS_JEU_CORRECT_RESEAU;
const NOMS = Object.keys(JOUEURS);
/** Ceux qui réparent en aval de ce qui monte, à leur rythme : ils finissent vers 2 h 30. */
const REGULIERS = ["parfait", "naturel", "prevoyant", "apprend", "distrait"];
/** Ceux qui finissent : les réguliers, et le prudent, qui ne dépense que la moitié de sa provision. */
const FINISSENT = [...REGULIERS, "prudent"];
/** Ceux qui accumulent sans réparer ce qui monte : aucun n'atteint le seuil (I4). */
const BLOQUES = ["sans-vannes", "moins-cher", "reflexe"];

type Variante = "sans" | "avec";
const MESURES: Record<Variante, Record<string, MesuresReseau>> = { sans: {}, avec: {} };
for (const variante of ["sans", "avec"] as const) {
  for (const [nom, profil] of Object.entries(JOUEURS)) {
    MESURES[variante][nom] = await mesurerReseau(profil, {
      artefacts: variante === "avec" ? OBJETS : [],
    });
  }
}

/** Les leviers un à un (fiche, § 8) : le débit seul, puis la pose avec lui. */
const LEVIERS: Record<string, { description: string; objets: string[] }> = {
  aucun: { description: "aucun", objets: [] },
  "debit-1-25": { description: "débit × 1,25", objets: ["s2-meule"] },
  "debit-2-16": {
    description: "débit × 2,16",
    objets: ["s2-faucille", "s2-meule", "s3-volant"],
  },
  "jeu-correct": { description: "jeu correct : débit × 2,16, pose ÷ 1,5", objets: OBJETS },
};
const AUX_LEVIERS = ["naturel", "prevoyant", "prudent"];
const PAR_LEVIER: Record<string, Record<string, MesuresReseau>> = {};
for (const [levier, { objets }] of Object.entries(LEVIERS)) {
  PAR_LEVIER[levier] = {};
  for (const nom of AUX_LEVIERS) {
    PAR_LEVIER[levier]![nom] =
      levier === "aucun"
        ? MESURES.sans[nom]!
        : levier === "jeu-correct"
          ? MESURES.avec[nom]!
          : await mesurerReseau(JOUEURS[nom]!, { artefacts: objets });
  }
}

/** Des absences de la fiche (§ 10) : une heure, une nuit, douze heures, deux jours, et pendant les cinq minutes. */
interface Rythme {
  profil: ProfilReseau;
  description: string;
  absences: Absence[];
}
const NATUREL_SANS = MESURES.sans.naturel!;
const CINQ_MINUTES = Math.ceil(NATUREL_SANS.sansGoulot!) + 2 * MIN;
const RYTHMES: Record<string, Rythme> = {
  "naturel-1-h": {
    profil: NATUREL,
    description: "naturel ; part une heure à 40 minutes, la source 3 en pleine montée",
    absences: [{ depart: 40 * MIN, duree: H }],
  },
  "naturel-nuit": {
    profil: NATUREL,
    description: "naturel ; part huit heures à 1 h 30",
    absences: [{ depart: 90 * MIN, duree: 8 * H }],
  },
  "naturel-12-h": {
    profil: NATUREL,
    description: "naturel ; part douze heures à 40 minutes",
    absences: [{ depart: 40 * MIN, duree: 12 * H }],
  },
  "naturel-2-j": {
    profil: NATUREL,
    description: "naturel ; part deux jours à 2 h, la source 6 en pleine montée",
    absences: [{ depart: 2 * H, duree: 48 * H }],
  },
  "naturel-cinq-minutes": {
    profil: NATUREL,
    description: "naturel ; part une heure au milieu des cinq minutes",
    absences: [{ depart: CINQ_MINUTES, duree: H }],
  },
  "prevoyant-12-h": {
    profil: PREVOYANT,
    description: "prévoyant ; part douze heures à 40 minutes",
    absences: [{ depart: 40 * MIN, duree: 12 * H }],
  },
  "apprend-12-h": {
    profil: APPREND,
    description: "apprend ; part douze heures à 5 minutes, encore réflexe",
    absences: [{ depart: 5 * MIN, duree: 12 * H }],
  },
  "reflexe-12-h": {
    profil: REFLEXE,
    description: "réflexe ; part douze heures à 30 minutes",
    absences: [{ depart: 30 * MIN, duree: 12 * H }],
  },
};
const ABSENCES: Record<string, MesuresReseau> = {};
for (const [nom, { profil, absences }] of Object.entries(RYTHMES)) {
  ABSENCES[nom] = await mesurerReseau(profil, { absences, limite: 80 * H });
}

const minutes = (s: number | null) => (s === null ? Infinity : s / 60);
const achats = (m: MesuresReseau) => m.achats.sources + m.achats.routes + m.achats.calibres;
/** Le temps que les objets font gagner, en minutes. */
const gainDe = (nom: string, levier = "jeu-correct") =>
  minutes(PAR_LEVIER.aucun![nom]!.seuil) - minutes(PAR_LEVIER[levier]![nom]!.seuil);

describe("l'équilibrage du réseau", () => {
  it("finit vers 2 h 30 pour le joueur naturel, sans objet : de 2 h 25 à 2 h 35", () => {
    const m = MESURES.sans.naturel!;
    expect(minutes(m.seuil)).toBeGreaterThan(145);
    expect(minutes(m.seuil)).toBeLessThan(155);
    expect(Object.keys(m.reliees)).toHaveLength(6);
    // Cinq sources de vingt-cinq minutes, puis les cinq minutes : 2 h 10 au plus tôt.
    expect(minutes(m.seuil) - minutes(m.sansGoulot)).toBeCloseTo(5, 1);
  });

  it("tient sous 3 h 15 sans aucun artefact pour tous ceux qui réparent en aval (I5)", () => {
    for (const nom of FINISSENT) {
      const m = MESURES.sans[nom]!;
      expect(m.seuil, nom).not.toBeNull();
      expect(m.seuil!, nom).toBeLessThan(I5);
    }
    // Le plus lent des réguliers, le distrait, garde une demi-heure de marge ; le prudent, qui ne
    // dépense que la moitié de sa provision, finit juste dessous.
    const plusLent = Math.max(...REGULIERS.map((nom) => MESURES.sans[nom]!.seuil!));
    expect(I5 - plusLent).toBeGreaterThanOrEqual(30 * MIN);
    expect(MESURES.sans.prudent!.seuil!).toBeGreaterThan(plusLent);
  });

  it("ne mène au seuil ni le réflexe, ni le joueur « moins cher », ni celui qui ne règle aucune vanne (I4)", () => {
    for (const variante of ["sans", "avec"] as const) {
      for (const nom of BLOQUES) {
        const m = MESURES[variante][nom]!;
        expect(m.seuil, `${nom}, ${variante}`).toBeNull();
        expect(m.points, `${nom}, ${variante}`).toBeLessThan(21);
      }
    }
    expect(MESURES.sans["sans-vannes"]!.points).toBe(12);
    expect(MESURES.sans["moins-cher"]!.points).toBe(8);
    expect(MESURES.sans.reflexe!.points).toBe(4);
    // Le réflexe élargit ce qui entre dans le bassin qui monte : la ville reste à 10 pouces.
    expect(MESURES.sans.reflexe!.recoit).toBeCloseTo(10, 6);
  });

  it("monte aux 10¹⁵ : 21 points pour qui finit, avec ou sans objets", () => {
    for (const variante of ["sans", "avec"] as const) {
      for (const nom of FINISSENT) {
        const m = MESURES[variante][nom]!;
        expect(Math.floor(Math.log10(m.recu)), `${nom}, ${variante}`).toBe(15);
        expect(m.points, `${nom}, ${variante}`).toBe(21);
      }
    }
  });

  it("donne le 22ᵉ point à qui reste : 21 minutes après le seuil, 7 avec les objets", () => {
    expect(minutes(MESURES.sans.naturel!.pointSuivant)).toBeGreaterThan(18);
    expect(minutes(MESURES.sans.naturel!.pointSuivant)).toBeLessThan(24);
    expect(minutes(MESURES.avec.naturel!.pointSuivant)).toBeGreaterThan(5);
    expect(minutes(MESURES.avec.naturel!.pointSuivant)).toBeLessThan(9);
  });

  it("raccourcit la strate avec les objets d'un jeu correct, sans toucher au plafond × 4 (I2)", () => {
    for (const nom of NOMS) {
      const m = MESURES.avec[nom]!;
      expect(m.plafonne, nom).toBe(false);
      expect(m.multiplicateurs.debit * m.multiplicateurs.pose, nom).toBeLessThanOrEqual(
        PLAFOND_MULTIPLICATEURS,
      );
    }
    expect(MESURES.avec.naturel!.multiplicateurs.debit).toBeCloseTo(2.15625, 9);
    expect(MESURES.avec.naturel!.multiplicateurs.pose).toBeCloseTo(1.5, 9);
    for (const nom of FINISSENT) {
      expect(MESURES.avec[nom]!.seuil!, nom).toBeLessThan(MESURES.sans[nom]!.seuil!);
    }
    expect(minutes(MESURES.avec.naturel!.seuil)).toBeGreaterThan(125);
    expect(minutes(MESURES.avec.naturel!.seuil)).toBeLessThan(135);
  });

  it("fait gagner peu de temps au débit seul : c'est le prix des conduites qui en fait gagner", () => {
    for (const nom of AUX_LEVIERS) {
      expect(gainDe(nom, "debit-1-25"), nom).toBeLessThan(gainDe(nom, "debit-2-16") + 1);
      expect(gainDe(nom, "debit-2-16"), nom).toBeLessThan(gainDe(nom, "jeu-correct"));
    }
    // Le débit rapporte de l'eau : la ville reçoit davantage au seuil.
    expect(PAR_LEVIER["debit-2-16"]!.naturel!.recu).toBeGreaterThan(MESURES.sans.naturel!.recu);
  });

  it("fait relier les routes avant leurs sources au prévoyant : moins d'achats, aucune vanne, la même heure", () => {
    const prevoyant = MESURES.sans.prevoyant!;
    const naturel = MESURES.sans.naturel!;
    expect(achats(prevoyant)).toBe(39);
    expect(achats(naturel)).toBe(52);
    expect(prevoyant.vannes).toBe(0);
    expect(naturel.vannes).toBe(3);
    expect(Math.abs(prevoyant.seuil! - naturel.seuil!)).toBeLessThan(3 * MIN);
  });

  it("fait trouver au naturel la plupart de ses goulots avant le signal, la moitié du temps", () => {
    const m = MESURES.sans.naturel!;
    expect(m.avantSignal).toBeGreaterThan(2 * m.debordes);
    expect(m.partGoulot).toBeGreaterThan(0.35);
    expect(m.partGoulot).toBeLessThan(0.6);
  });

  it("laisse le joueur s'absenter, l'eau couler, et finir à son retour, avec ses 21 points au moins", () => {
    for (const nom of Object.keys(RYTHMES)) {
      const m = ABSENCES[nom]!;
      if (RYTHMES[nom]!.profil === REFLEXE) {
        expect(m.seuil, nom).toBeNull();
        continue;
      }
      expect(m.seuil, nom).not.toBeNull();
      expect(m.points, nom).toBeGreaterThanOrEqual(21);
      // L'absence ne fait pas le travail : le seuil vient après le retour.
      const { depart, duree } = RYTHMES[nom]!.absences[0]!;
      expect(m.seuil!, nom).toBeGreaterThan(depart + duree);
    }
    // Les cinq minutes attendent le joueur : parti au milieu, il finit une heure plus tard, au même
    // temps de présence. L'eau, elle, a coulé à plein : elle apporte le 22ᵉ point.
    const cinq = ABSENCES["naturel-cinq-minutes"]!;
    expect(cinq.seuil! - NATUREL_SANS.seuil!).toBeCloseTo(H, -1);
    expect(Math.abs(cinq.presence - NATUREL_SANS.presence)).toBeLessThanOrEqual(1);
    expect(cinq.points).toBe(22);
  });

  it("fait accomplir les actes de la fiche : le prévoyant les trois, le naturel deux, celui qui apprend un", () => {
    for (const variante of ["sans", "avec"] as const) {
      for (const nom of NOMS) {
        const m = MESURES[variante][nom]!;
        expect(m.actes.includes(SANS_AIDE), `${nom}, ${variante}`).toBe(m.seuil !== null);
        expect(m.actes.includes(SANS_ARTEFACT), `${nom}, ${variante}`).toBe(variante === "sans");
      }
    }
    expect(MESURES.sans.naturel!.actes).toEqual([
      ACTES.goulotAvantLeSignal,
      ACTES.auPlusJuste,
      SANS_AIDE,
      SANS_ARTEFACT,
    ]);
    expect(MESURES.sans.naturel!.kappa).toBe(14);
    expect(MESURES.sans.prevoyant!.actes).toContain(ACTES.routeAvantLaSource);
    expect(MESURES.sans.prevoyant!.kappa).toBe(17);
    expect(MESURES.sans.apprend!.actes).not.toContain(ACTES.auPlusJuste);
  });

  it("publie ses mesures dans docs/strates/strate-4-mesures.md (sinon : npm run mesures)", async () => {
    expect(OBJETS).toEqual([...preselection(9, 2), ...preselection(16, 3)]);
    await expect(rapport()).toMatchFileSnapshot("../docs/strates/strate-4-mesures.md");
  });
});

// ——— Le rapport

const fmt = (x: number, decimales = 1) =>
  Number.isFinite(x) ? x.toFixed(decimales).replace(".", ",") : "—";
/** Une durée lisible : « 2 h 29 », « 2 j 2 h 22 ». */
function duree(s: number | null | undefined): string {
  if (s == null) return "—";
  const m = Math.round(s / 60);
  const j = Math.floor(m / (24 * 60));
  const h = Math.floor((m % (24 * 60)) / 60);
  const reste = `${h} h ${String(m % 60).padStart(2, "0")}`;
  return j > 0 ? `${j} j ${reste}` : reste;
}
const EXPOSANTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Un ordre de grandeur : « 2,0 × 10¹⁵ ». */
function grandeur(x: number): string {
  if (!(x > 0)) return "0";
  const e = Math.floor(Math.log10(x));
  const exposant = [...String(e)].map((c) => EXPOSANTS[Number(c)]).join("");
  return `${fmt(x / 10 ** e)} × 10${exposant}`;
}
const pourcent = (x: number) => `${Math.round(100 * x)} %`;

function tableau(entetes: string[], lignes: string[][]): string {
  return [
    `| ${entetes.join(" | ")} |`,
    `|${entetes.map(() => "---").join("|")}|`,
    ...lignes.map((l) => `| ${l.join(" | ")} |`),
  ].join("\n");
}

/** Les actes, dits en mots. */
const NOMS_ACTES: Record<string, string> = {
  [SANS_AIDE]: "sans aide",
  [SANS_ARTEFACT]: "sans artefact",
  [ACTES.goulotAvantLeSignal]: "goulot avant le signal",
  [ACTES.routeAvantLaSource]: "route avant la source",
  [ACTES.auPlusJuste]: "au plus juste",
};
const SOURCES_SUIVANTES = [2, 3, 4, 5, 6] as const;

function resultats(variante: Variante): string {
  return tableau(
    [
      "Joueur",
      "Seuil",
      "Sources 2 à 6 reliées",
      "Plus rien ne monte",
      "Achats",
      "Vannes",
      "Goulots avant le signal",
      "Débordés",
      "Temps avec un goulot",
      "Reçu",
      "Points",
      "22ᵉ point",
      "Actes",
      "κ",
    ],
    NOMS.map((nom) => {
      const m = MESURES[variante][nom]!;
      return [
        nom,
        duree(m.seuil),
        SOURCES_SUIVANTES.map((k) => duree(m.reliees[k])).join(", "),
        duree(m.sansGoulot),
        `${achats(m)} (${m.achats.sources}, ${m.achats.routes}, ${m.achats.calibres})`,
        String(m.vannes),
        String(m.avantSignal),
        String(m.debordes),
        pourcent(m.partGoulot),
        grandeur(m.recu),
        String(m.points),
        m.pointSuivant === null ? "—" : `${fmt(minutes(m.pointSuivant), 0)} min`,
        m.actes.map((a) => NOMS_ACTES[a] ?? a).join(", "),
        `+${m.kappa}`,
      ];
    }),
  );
}

function leviers(): string {
  return tableau(
    ["Multiplicateurs", ...AUX_LEVIERS],
    Object.entries(LEVIERS).map(([levier, { description }]) => [
      description,
      ...AUX_LEVIERS.map((nom) => duree(PAR_LEVIER[levier]![nom]!.seuil)),
    ]),
  );
}

function absences(): string {
  return tableau(
    ["Rythme", "Jeu", "Seuil", "Présence", "Débordés", "Perdu aux déversoirs", "Points"],
    Object.entries(RYTHMES).map(([nom, r]) => {
      const m = ABSENCES[nom]!;
      return [
        nom,
        r.description,
        duree(m.seuil),
        duree(m.presence),
        String(m.debordes),
        grandeur(m.perdu),
        String(m.points),
      ];
    }),
  );
}

function rapport(): string {
  const joueurs = tableau(
    ["Joueur", "Jeu"],
    NOMS.map((nom) => [nom, JOUEURS[nom]!.description]),
  );
  const objets = OBJETS.map((id) => artefact(id)?.nomDEnBas ?? id).join(", ");
  const naturel = MESURES.sans.naturel!;
  const plusLent = REGULIERS.reduce((a, b) =>
    MESURES.sans[a]!.seuil! >= MESURES.sans[b]!.seuil! ? a : b,
  );
  const prudent = MESURES.sans.prudent!;
  const m = MESURES.avec.naturel!.multiplicateurs;

  return `# Strate 4 — mesures d'équilibrage

*Fichier généré par \`tests/equilibrage-reseau.test.ts\` : ne pas le modifier à la main. Après un changement des règles, \`npm run mesures\` le régénère. Les cibles viennent de la [fiche](strate-4.md) et de l'issue #99.*

Chaque joueur est un joueur automatique (\`sim/joueurs/reseau.ts\`), qui joue à l'horloge (\`sim/mesures/reseau.ts\`) : il passe à son rythme et fait, à chaque passage, le geste que sa façon de jouer lui dicte. Ce sont les neuf profils de la fiche (§ 4). Une partie s'arrête au seuil, ou après 5 h de jeu.

## Joueurs

${joueurs}

## Sans artefact

${resultats("sans")}

## Avec les objets d'un jeu correct

La présélection de 9 points dans les caves, puis celle de 16 dans l'atelier : ${objets}. Les multiplicateurs s'éveillent à la première source reliée : le débit × ${fmt(m.debit, 3)}, la pose ÷ ${fmt(m.pose)}, soit × ${fmt(m.debit * m.pose, 2)} (I2 : × 4 au plus).

${resultats("avec")}

## Les leviers

Le seuil de trois joueurs, avec le débit seul, puis avec les deux leviers d'un jeu correct (fiche, § 8).

${leviers()}

## Avec des absences

Sans objet. Pendant l'absence, le noyau rattrape le temps d'un coup, par la politique propre du réseau : l'eau coule à 80 %, douze heures au plus, les sources reliées montent et les bassins débordent, mais les cinq minutes ne s'écoulent qu'en présence du joueur (fiche, § 10). Le seuil est compté depuis l'arrivée, absences comprises.

${absences()}

- **Seuil** : depuis l'arrivée, absences comprises. **Sources 2 à 6 reliées** : quand le joueur relie chacune ; la source 1 coule dès l'arrivée. **Plus rien ne monte** : les six sources à plein, le début des cinq minutes.
- **Achats** : en tout, puis les sources, les routes et raccourcis, et les calibres. **Vannes** : les réglages, d'un quart chacun. **Goulots avant le signal** : les bassins qui cessent de monter avant que leur déversoir ne coule. **Débordés** : ceux dont le déversoir a coulé. **Temps avec un goulot** : la part du temps de présence où quelque chose monte.
- **Reçu** : ce que la ville a reçu au seuil, ou après 5 h, en muids : la valeur convertible. **22ᵉ point** : le temps qu'il faut rester après le seuil pour l'avoir.
- **Actes** : les actes de compréhension accomplis (fiche, § 7), dans l'ordre. « Sans aide » se constate au seuil : ces joueurs n'ouvrent jamais l'aide. « Sans artefact » se constate à la descente, si aucun objet n'agissait. **κ** : ce qu'ils rapportent, au barème du noyau, sur les 17 points du réseau.
- **La durée** : le joueur naturel finit en ${duree(naturel.seuil)}, vers les 2 h 30 visées. Les sources fixent le rythme, avec leurs vingt-cinq minutes de montée chacune : cinq sources et les cinq minutes font 2 h 10 au plus tôt, et le prix des conduites fait le reste. Le plus lent des réguliers, le ${plusLent}, finit en ${duree(MESURES.sans[plusLent]!.seuil)}, à ${fmt((I5 - MESURES.sans[plusLent]!.seuil!) / 60, 0)} minutes d'I5. Le prudent, qui ne dépense jamais plus de la moitié de sa provision, finit en ${duree(prudent.seuil)}, à ${fmt((I5 - prudent.seuil!) / 60, 0)} minutes.
- **Le prix des conduites** est gardé : le calibre 1 coûte ${fmt(PRIX_CALIBRE_1)} muids. À 2,2, le naturel finirait en 2 h 25 et le prudent en 2 h 58, mais les objets ne feraient plus gagner que 14 minutes. À 2,0, le naturel finirait en 2 h 20, loin de la cible, et les objets ne feraient plus gagner que 10 minutes. Un prudent qui ne passe qu'une fois par minute finit en 3 h 24 : I5 se juge sur les joueurs qui réparent, comme dans la dette.
- **Ce que les objets font gagner** : ${fmt(gainDe("naturel"), 0)} minutes au naturel, ${fmt(gainDe("prevoyant"), 0)} au prévoyant, ${fmt(gainDe("prudent"), 0)} au prudent. Le débit seul, × 2,16, n'en fait gagner que ${fmt(gainDe("naturel", "debit-2-16"), 0)} au naturel : plus d'eau, c'est plus de goulots.
- **La route d'abord** : le prévoyant fait ${achats(MESURES.sans.prevoyant!)} achats au lieu de ${achats(naturel)}, ne touche aucune vanne, et finit à la même heure.
- **Les absences** : l'eau coule, mais rien ne se relie. Au retour, le joueur retrouve ses sources montées et ses bassins débordés, répare, et finit avec ses 21 points. Parti au milieu des cinq minutes, il les retrouve où il les a laissées : le seuil vient une heure plus tard, au même temps de présence. L'eau, elle, a coulé à plein pendant son absence : elle lui apporte le 22ᵉ point.
`;
}
