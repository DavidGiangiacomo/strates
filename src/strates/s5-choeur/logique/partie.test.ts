// Des parties entières du chœur, jouées par les joueurs automatiques à travers le noyau
// (sim/joueurs/choeur.ts) : elles donnent les chiffres de la fiche (docs/strates/strate-5.md, § 4).
import { describe, expect, it } from "vitest";
import {
  APPREND,
  BON,
  complet,
  creerJoueur,
  DISTRAIT,
  IMPATIENT,
  NATUREL,
  OBSTINE,
  PARFAIT,
  PRUDENT,
  REFLEXE,
  type ProfilChoeur,
} from "../../../../sim/joueurs/choeur";
import { CATALOGUE } from "../../../noyau/logique/catalogue";
import { pointsDeFouille, preselection } from "../../../noyau/logique/artefacts";
import { creerEtatNoyau } from "../../../noyau/logique/etat";
import { Noyau } from "../../../noyau/logique/noyau";
import { Registre, type StrateQuelconque } from "../../../noyau/logique/registre";
import { textes } from "../textes.fr";
import { accord, logique, type EtatChoeur } from ".";
import { LUEUR } from "./regles";

const I5 = 3 * 3600 + 15 * 60;

/** Ce qu'emporte un jeu correct de l'atelier (16 points) et du réseau (21 points) : docs/artefacts.md, § 8. */
const JEU_CORRECT = [...preselection(16, 3), ...preselection(21, 4)];

/** Une partie, jusqu'au seuil ou à la limite ; une absence de `absence.duree` à `absence.a`. */
async function jouer(
  profil: ProfilChoeur,
  {
    graine = 1,
    limite = 5 * 3600,
    absence = null as { a: number; duree: number } | null,
    artefacts = [] as string[],
  } = {},
) {
  const registre = new Registre();
  registre.enregistrer(
    5,
    async () => ({ logique, vue: null, textes }) as unknown as StrateQuelconque,
  );
  const etatNoyau = creerEtatNoyau(graine, 0);
  etatNoyau.profondeur = 5;
  etatNoyau.artefacts = [...artefacts];
  const noyau = new Noyau(registre, etatNoyau);
  await noyau.demarrer(0);
  const joueur = creerJoueur(noyau, profil, graine);
  let horloge = 0;
  let t = 0;
  for (; t < limite && !noyau.seuil.atteint; t++) {
    if (absence && t === absence.a) {
      horloge += absence.duree;
      noyau.rattraper((t + horloge) * 1000);
    }
    joueur.seconde(t);
  }
  const etat = noyau.etatStrate as EtatChoeur;
  return {
    etat,
    seuil: etat.seuilA,
    /** Les secondes jouées, sans l'absence. */
    joue: t,
    points: pointsDeFouille(etat.cumul),
    justes: accord(etat).justes,
    ruptures: joueur.ruptures(),
  };
}

describe("les joueurs automatiques du chœur", { timeout: 30_000 }, () => {
  it("mènent le naturel au seuil à 2 h 18, avec 14 points et 19 paires justes", async () => {
    for (const graine of [1, 2, 3]) {
      const naturel = await jouer(NATUREL, { graine });
      expect(naturel.seuil! / 60).toBeCloseTo(138, -1);
      expect(naturel.points).toBe(14);
      expect(naturel.justes).toBe(19);
      expect(naturel.ruptures).toBe(0);
      expect(complet(naturel.etat)).toBe(true);
    }
  });

  it("mènent aussi le parfait, le bon, le prudent et le distrait, tous sous les 3 h 15 (I5)", async () => {
    const naturel = (await jouer(NATUREL)).seuil!;
    const parfait = await jouer(PARFAIT);
    const bon = await jouer(BON);
    expect(parfait.seuil!).toBeLessThan(bon.seuil!);
    expect(bon.seuil!).toBeLessThan(naturel);
    for (const profil of [PRUDENT, DISTRAIT]) {
      const { seuil } = await jouer(profil);
      expect(seuil!, profil.description).toBeGreaterThan(naturel);
      expect(seuil!, profil.description).toBeLessThan(I5);
    }
  });

  it("ne mènent jamais le réflexe au seuil : acheter sans accorder ne suffit pas (I4)", async () => {
    const { seuil, etat, points } = await jouer(REFLEXE, { limite: 3 * 3600 });
    expect(seuil).toBeNull();
    expect(etat.pupitres.length).toBeLessThan(6);
    expect(points).toBeLessThanOrEqual(11);
  });

  it("font finir celui qui apprend à l'heure du naturel : ses huit premières minutes ne lui coûtent rien", async () => {
    const naturel = await jouer(NATUREL);
    const apprend = await jouer(APPREND);
    expect(Math.abs(apprend.seuil! - naturel.seuil!)).toBeLessThan(5 * 60);
  });

  it("font tomber dans la foule celui qui achète encore, sans l'enfermer", async () => {
    const impatient = await jouer(IMPATIENT);
    expect(impatient.ruptures).toBe(3);
    const obstine = await jouer(OBSTINE);
    // Il n'arrête jamais : les prix finissent par espacer ses achats de quatre-vingt-dix secondes.
    expect(obstine.ruptures).toBeGreaterThan(30);
    expect(obstine.seuil!).toBeGreaterThan(impatient.seuil! + 20 * 60);
    expect(obstine.seuil!).toBeLessThan(I5);
  });

  it("une nuit d'absence paie des achats, mais la tenue se joue au retour", async () => {
    const [a, duree] = [3600, 8 * 3600];
    const sans = await jouer(NATUREL);
    const avec = await jouer(NATUREL, { absence: { a, duree } });
    // À une heure de jeu, elle paie presque tout le reste (fiche, § 10) : à reprendre avec #102.
    expect(avec.joue).toBeLessThan(sans.joue);
    expect(avec.joue).toBeGreaterThan(a + LUEUR);
    expect(avec.etat.orgue).toBe(true);
    expect(Math.abs(avec.points - sans.points)).toBeLessThanOrEqual(1);
  });

  it("avec les objets d'un jeu correct, le naturel finit près d'une demi-heure plus tôt, avec autant de points", async () => {
    for (const graine of [1, 2, 3]) {
      const sans = await jouer(NATUREL, { graine });
      const avec = await jouer(NATUREL, { graine, artefacts: JEU_CORRECT });
      expect(avec.seuil! / 60).toBeCloseTo(110, -1);
      expect(sans.seuil! - avec.seuil!).toBeGreaterThan(20 * 60);
      expect(avec.points).toBe(sans.points);
      expect(avec.justes).toBe(19);
      // Trois repères posés d'avance : les six autres rapports suffisent encore à « l'œil » (§ 7).
      expect(sans.etat.aLoeil.length).toBeGreaterThanOrEqual(3);
      expect(avec.etat.aLoeil.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("même avec tous les objets, le réflexe n'atteint pas le seuil en cinq heures (I4)", async () => {
    const artefacts = CATALOGUE.filter((a) => a.origine < 5).map((a) => a.id);
    const { seuil, etat } = await jouer(REFLEXE, { artefacts });
    expect(etat.objets).toHaveLength(10);
    expect(seuil).toBeNull();
  });

  it("rejouent la même partie avec la même graine", async () => {
    const [a, b] = [await jouer(NATUREL, { graine: 5 }), await jouer(NATUREL, { graine: 5 })];
    expect(a.etat).toEqual(b.etat);
  });
});
