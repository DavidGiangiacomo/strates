<script lang="ts">
  // Le chœur (docs/strates/strate-5.md, § 3 et § 6). La nef occupe l'écran : un vitrail par pupitre,
  // qu'on vise puis qu'on affine. Au pied de chacun, sur le pavé, la jauge de son prochain rang. Au
  // porche, à droite, ou sous la nef sur un écran étroit, ceux qui attendent, et ce qu'on peut faire
  // d'eux : faire entrer un pupitre, lui apprendre à s'écouter, et le point d'orgue. Au bas du pavé, une
  // seule ligne dit ce qu'on touche. Aucun nombre, nulle part, pas même pour un lecteur d'écran.
  // Tant qu'ils sont opaques (§ 7), les mots de la ligne et de l'aide sont des éclats de verre, et les
  // jauges du porche portent un dessin.
  import { onMount, untrack } from "svelte";
  import type { ProprietesVue } from "../../../noyau/logique/types";
  import {
    accord,
    foule,
    peutEcouter,
    prixDe,
    reperes,
    type ActionChoeur,
    type EtatChoeur,
  } from "../logique";
  import { AMPLEUR_RANG, LUEUR, PUPITRES } from "../logique/regles";
  import { textes } from "../textes.fr";
  import Aide from "./Aide.svelte";
  import { chant, DUREES_ECOUTE, notesJustes, renfort, type Ecoute } from "./chant";
  import Nef, { type EtatBarre } from "./Nef.svelte";
  import { flammes } from "./flammes";
  import { DESSINS, roleDe, SIGNES, type Role } from "./objets";
  import Porche from "./Porche.svelte";
  import { AMBIANCES, bruits, FONDUS, instantDe, volumesAmbiances } from "./sons";
  import { VARIABLES, VITRAUX } from "./theme";

  let { etat, agir, noyau, o, lisible, mode, son }: ProprietesVue<EtatChoeur, ActionChoeur> =
    $props();

  // Pendant la remontée, la nef se montre, et rien ne s'y fait.
  const actif = $derived(mode === "jeu");
  let choisie = $state<number | null>(1);
  let tiree = $state<number | null>(null);

  /**
   * Les hauteurs que le joueur vient de donner, et que la strate n'a pas encore reçues : une action
   * s'applique au tick suivant. Sans elles, la barre lâchée ferait un pas en arrière, et deux crans
   * dans la même image n'en feraient qu'un.
   */
  let posees = $state<Record<number, number>>({});
  $effect(() => {
    void etat.temps;
    posees = {};
  });
  const LARGEUR_RANG = Math.log(AMPLEUR_RANG);
  const barres = $derived(
    etat.pupitres.map((p, id) => ({
      id,
      hauteur: posees[id] ?? p.hauteur,
      // Ce que les objets donnent au bourdon se voit comme des rangs de plus (§ 8).
      rangs: p.rangs + (id === 0 ? Math.log(etat.multiplicateurs.bourdon) / LARGEUR_RANG : 0),
      ecoute: p.ecoute,
    })),
  );
  const hauteurs = $derived(barres.map((b) => b.hauteur));
  const ensemble = $derived(accord(etat));

  function regler(pupitre: number, hauteur: number, geste: "lacher" | "cran" | "tirer"): void {
    if (!actif) return;
    touchee = null;
    if (geste === "tirer") return;
    posees[pupitre] = hauteur;
    agir({ type: "regler", pupitre, hauteur, geste });
    ecouter(pupitre, DUREES_ECOUTE.geste);
  }

  // ——— Placer : une jauge par geste, pleine quand assez de Voix attendent

  type Placer = Exclude<ActionChoeur, { type: "regler" }>;
  interface Jauge {
    action: Placer;
    /** De 0 à 1. */
    plein: number;
    /** Elle ne concerne qu'un pupitre : sa couleur le dit. */
    pupitre?: number;
  }

  function jauge(action: Placer, pupitre?: number): Jauge | null {
    const prix = prixDe(etat, action);
    return prix === null ? null : { action, plein: Math.min(1, etat.attente / prix), pupitre };
  }

  /** L'écoute va au pupitre choisi ; sinon, au plus large de ceux qui ne s'écoutent pas. */
  const aEcouter = $derived.by(() => {
    if (choisie !== null && peutEcouter(etat, choisie)) return choisie;
    return etat.pupitres.reduce<number | null>((m, p, i) => {
      if (!peutEcouter(etat, i)) return m;
      return m === null || p.rangs > etat.pupitres[m]!.rangs ? i : m;
    }, null);
  });
  const porche = $derived(
    [
      jauge({ type: "pupitre" }),
      aEcouter === null ? null : jauge({ type: "ecoute", pupitre: aEcouter }, aEcouter),
      jauge({ type: "orgue" }),
    ].filter((j) => j !== null),
  );

  /** Ceux qui attendent ; quand le porche ne demande plus rien, ils attendent une place dans un rang. */
  const attendent = $derived(
    flammes(
      porche.length > 0
        ? porche.map((j) => j.plein)
        : [
            Math.max(
              ...etat.pupitres.map((_, i) => jauge({ type: "rang", pupitre: i })?.plein ?? 0),
            ),
          ],
      foule(etat),
    ),
  );

  function placer(j: Jauge): void {
    if (!actif || j.plein < 1) return;
    agir(j.action);
    if (j.action.type === "rang" && j.action.pupitre > 0) {
      choisie = j.action.pupitre;
      ecouter(j.action.pupitre, DUREES_ECOUTE.arrivee);
      glisse = DUREES_ECOUTE.arrivee;
    }
  }

  // ——— L'indication (§ 11) : la jauge qu'on touche, ou sinon la barre qu'on règle, et son état

  let touchee = $state<Placer | null>(null);
  /** Au doigt, rien ne survole : ce qu'on a touché se dit pendant quelques secondes. */
  let dite = 0;
  const DITE = 3;
  function toucher(action: Placer, secondes = 0): void {
    touchee = action;
    dite = secondes;
  }
  /** Une jauge qui n'est plus là ne se dit plus. */
  const jaugeDite = $derived.by(() => {
    const t = touchee;
    if (!actif || t === null || tiree !== null) return null;
    return t.type === "rang"
      ? jauge(t, t.pupitre)
      : (porche.find((j) => j.action.type === t.type) ?? null);
  });
  /** Ce que fait une jauge : le rang du bourdon ne détonne pas, et a son rôle à lui. */
  const roleDeJauge = ({ action }: Jauge) =>
    action.type === "rang" && action.pupitre === 0 ? "bourdon" : action.type;
  const ROLES = ["rang", "bourdon", "pupitre", "ecoute", "orgue"] as const;

  // ——— L'aide (§ 11) : cinq dessins, posés devant le mur. L'ouvrir est noté, pour l'acte « sans aide »

  let aideOuverte = $state(false);
  let lienAide: HTMLButtonElement | undefined = $state();
  let pageAide: HTMLElement | undefined = $state();
  function ouvrirAide(): void {
    aideOuverte = true;
    noyau.ouvrirAide();
  }
  function refermerAide(): void {
    aideOuverte = false;
    lienAide?.focus();
  }
  // À l'ouverture, le focus va à la page : la lecture commence par son titre.
  $effect(() => {
    if (aideOuverte) pageAide?.focus();
  });
  function echapper(e: KeyboardEvent): void {
    if (e.key === "Escape" && aideOuverte) refermerAide();
  }

  // Un pupitre entre : c'est lui qu'on règle, et qu'on entend.
  // svelte-ignore state_referenced_locally
  let presents = etat.pupitres.length;
  $effect(() => {
    const n = etat.pupitres.length;
    if (n > presents) {
      choisie = n - 1;
      ecouter(n - 1, DUREES_ECOUTE.arrivee);
    }
    presents = n;
  });

  // ——— Les objets d'en haut, sur le pavement (§ 8) : chacun s'éclaire quand il agit

  /** Les secondes qui restent à montrer le dernier glissement. */
  let glisse = $state(0);
  const agit = $derived<Record<Role, boolean>>({
    bourdon: true,
    tenue: glisse > 0,
    repere: actif && choisie !== null && choisie > 0,
    // Un raccourci lève des mots dès l'arrivée : ils sont là tout le temps.
    nom: true,
    // Les objets étranges viendront avec #118.
    etrange: false,
  });
  const objets = $derived(
    etat.objets.flatMap((id) => {
      const role = roleDe(id);
      return role ? [{ id, role }] : [];
    }),
  );

  // ——— Le son : on entend ce qu'on règle, et l'accord quand il se pose (§ 6)

  let ecoute = $state<Ecoute>({ genre: "repos" });
  let reste = 0;
  function ecouter(barre: number | null, duree: number): void {
    ecoute = barre === null ? { genre: "ensemble" } : { genre: "reglage", barre };
    reste = duree;
  }

  /** Du point d'orgue au seuil, tant que l'accord tient, tout le chœur chante : cela s'écoute. */
  const presse = $derived(foule(etat));
  const plein = $derived(ensemble.plein);
  const tenue = $derived(presse && plein);
  // À l'arrivée dans la nef, un accord déjà plein ne s'annonce pas.
  // svelte-ignore state_referenced_locally
  let pleinAvant = ensemble.plein;
  $effect(() => {
    if (plein && !pleinAvant) ecouter(null, DUREES_ECOUTE.ensemble);
    pleinAvant = plein;
  });

  $effect(() => {
    const qui: Ecoute = !actif ? { genre: "repos" } : tenue ? { genre: "ensemble" } : ecoute;
    chant(hauteurs, qui, { tiree }).forEach((voix, i) => son.voix(`pupitre-${i}`, voix));
    renfort(hauteurs, qui, { tiree }).forEach((voix, i) => son.voix(`renfort-${i}`, voix));
  });

  // svelte-ignore state_referenced_locally
  let justes = notesJustes(hauteurs).map(({ cle }) => cle);
  $effect(() => {
    const ici = notesJustes(hauteurs, tiree);
    if (actif) for (const { cle, note } of ici) if (!justes.includes(cle)) son.note(note);
    justes = ici.map(({ cle }) => cle);
  });

  // Les bruits de la nef : ce qui était là au montage ne s'entend pas.
  let avant = untrack(() => instantDe(etat));
  $effect(() => {
    const apres = instantDe(etat);
    for (const [nom, reglage] of bruits(avant, apres)) son.jouer(nom, reglage);
    avant = apres;
  });
  const ambiances = $derived(volumesAmbiances(presse, plein));
  $effect(() => {
    for (const nom of AMBIANCES) son.ambiance(nom, { volume: ambiances[nom], fondu: FONDUS[nom] });
  });

  onMount(() => {
    // Une barre qu'on vient de régler s'éteint d'elle-même : deux heures de notes tenues fatiguent.
    const pas = 0.1;
    const horloge = setInterval(() => {
      if (glisse > 0) glisse -= pas;
      if (dite > 0 && (dite -= pas) <= 0) touchee = null;
      if (reste <= 0) return;
      reste -= pas;
      if (reste <= 0) ecoute = { genre: "repos" };
    }, 1000 * pas);
    return () => clearInterval(horloge);
  });

  // Pour les lecteurs d'écran, le nom et l'état d'une barre ne sont jamais opaques : c'est tout ce
  // qu'ils ont de sa couleur et de son battement, qui ne se cachent pas (§ 7).
  const noms = $derived(etat.pupitres.map((_, i) => textes[`pupitre.${i}`]!));
  const dire = (e: EtatBarre) => textes[`etat.${e}`]!;
  const mots = {
    haut: textes["regler.haut"]!,
    bas: textes["regler.bas"]!,
    juste: dire("juste"),
    presque: dire("presque"),
    faux: dire("faux"),
    seul: dire("seul"),
    tiree: dire("tiree"),
  };
  const etiquette = (j: Jauge) =>
    [
      o(`geste.${j.action.type}`),
      ...(j.pupitre === undefined ? [] : [noms[j.pupitre]!]),
      o(j.plein < 1 ? "jauge.monte" : "jauge.pleine"),
    ].join(", ");
</script>

<svelte:window onkeydown={echapper} />

{#snippet bouton(j: Jauge)}
  <button
    type="button"
    class="jauge"
    class:pleine={j.plein >= 1}
    data-geste={j.action.type}
    data-pupitre={j.pupitre}
    aria-label={etiquette(j)}
    aria-describedby={lisible(`role.${roleDeJauge(j)}`) ? `note-${roleDeJauge(j)}` : undefined}
    aria-disabled={!actif || j.plein < 1}
    style:--part={j.plein}
    style:--teinte={j.pupitre === undefined ? "var(--or)" : VITRAUX[j.pupitre]}
    onclick={() => placer(j)}
    onpointerenter={(e) => e.pointerType === "mouse" && toucher(j.action)}
    onpointerleave={(e) => e.pointerType === "mouse" && (touchee = null)}
    onpointerdown={(e) => e.pointerType !== "mouse" && toucher(j.action, DITE)}
    onfocus={(e) => e.currentTarget.matches(":focus-visible") && toucher(j.action)}
    onblur={() => (touchee = null)}
  >
    {#if j.action.type === "rang"}
      <!-- Une barre qui s'élargit. -->
      <svg viewBox="0 0 24 24" aria-hidden="true"
        ><path d="M12 5V19M8 8L4 12L8 16M16 8L20 12L16 16" /></svg
      >
    {:else if lisible(`nom.${j.action.type}`)}
      <span>{o(`geste.${j.action.type}`)}</span>
    {:else}
      <svg viewBox="0 0 24 24" aria-hidden="true" data-test="signe"
        ><path d={SIGNES[j.action.type]} /></svg
      >
    {/if}
  </button>
{/snippet}

{#snippet pied(i: number)}
  {@const j = jauge({ type: "rang", pupitre: i }, i)}
  {#if j}{@render bouton(j)}{/if}
  {#if i === 0 && objets.length > 0}
    <!-- L'inventaire les nomme : ici, ce ne sont que des choses posées là. -->
    <ul class="pavement" aria-hidden="true">
      {#each objets as { id, role } (id)}
        <li data-objet={id} class:agit={agit[role]}>
          <svg viewBox="0 0 20 20"><path d={DESSINS[id]} /></svg>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

{#snippet indication(etatBarre: EtatBarre | null)}
  <div class="indication">
    <!-- Les lecteurs d'écran ont déjà ces mots, sur chaque barre et sur chaque jauge. -->
    <p aria-hidden="true" data-test="indication">
      {#if jaugeDite}
        <i
          style:background={jaugeDite.pupitre === undefined
            ? "var(--or)"
            : VITRAUX[jaugeDite.pupitre]}
        ></i>
        {o(`geste.${jaugeDite.action.type}`)} : <span>{o(`note.${roleDeJauge(jaugeDite)}`)}</span>
      {:else if actif && choisie !== null && etatBarre}
        <i style:background={VITRAUX[choisie]}></i>
        {o(`pupitre.${choisie}`)} : <span>{o(`etat.${etatBarre}`)}</span>
      {/if}
    </p>
    <button
      type="button"
      class="lien-aide"
      bind:this={lienAide}
      aria-expanded={aideOuverte}
      aria-controls="aide-choeur"
      onclick={() => (aideOuverte ? refermerAide() : ouvrirAide())}
      data-test="lien-aide">{o("aide")}</button
    >
  </div>
{/snippet}

<section class="choeur" style={VARIABLES} aria-label={o("nef")}>
  <div class="nef">
    <Nef
      {barres}
      bind:choisie
      bind:tiree
      reperes={reperes(etat)}
      lueur={(etat.lueur / LUEUR) * (etat.orgue ? 1 : 0.85)}
      fige={actif ? [] : barres.map((b) => b.id)}
      affiner={actif}
      travees={PUPITRES}
      cle={etat.seuilA !== null ? "fermee" : etat.orgue ? "ouverte" : null}
      {noms}
      {mots}
      {pied}
      {indication}
      {regler}
      valider={(i) => {
        const j = jauge({ type: "rang", pupitre: i }, i);
        if (j) placer(j);
      }}
    />
    <p class="dit" role="status">
      {etat.seuilA !== null ? o("etat.voute") : plein ? o("etat.plein") : ""}
    </p>
    {#each ROLES as r (r)}<span id="note-{r}" hidden>{o(`note.${r}`)}</span>{/each}
    {#if aideOuverte}
      <div
        class="aide"
        id="aide-choeur"
        bind:this={pageAide}
        tabindex="-1"
        role="dialog"
        aria-labelledby="aide-titre"
        data-test="aide"
      >
        <h2 id="aide-titre">{o("aide.titre")}</h2>
        <Aide {o} />
        <button type="button" class="refermer" onclick={refermerAide}>{o("aide.fermer")}</button>
      </div>
    {/if}
  </div>
  <div class="porche" role="group" aria-label={o("porche")}>
    <div class="dehors"><Porche nombre={attendent} /></div>
    {#each porche as j (j.action.type)}{@render bouton(j)}{/each}
  </div>
</section>

<style>
  .choeur {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 11rem;
    /* La page du noyau a douze pixels de marge en haut et en bas. */
    height: calc(100vh / var(--zoom, 1) - 24px);
    min-height: 420px;
    background: var(--nuit);
    color: var(--craie);
    font-family: var(--police);
  }
  .nef {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  /* Pour les seuls lecteurs d'écran : les autres voient la voûte se fermer. */
  .dit {
    top: 0;
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    margin: 0;
    clip-path: inset(50%);
  }
  .porche {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-auto-rows: 60px;
    gap: 10px;
    padding: 12px;
    border-left: 5px solid var(--moulure);
    background: var(--mur);
  }
  .dehors {
    display: grid;
    min-height: 0;
  }
  .jauge {
    position: relative;
    overflow: hidden;
    width: 100%;
    min-height: 44px;
    padding: 6px;
    border: 1px solid var(--craie-pale);
    border-radius: 3px;
    background: var(--nuit);
    color: var(--craie);
    /* Des petites capitales espacées, comme les indications d'une partition. */
    font: 1rem/1.25 var(--police);
    font-variant-caps: small-caps;
    letter-spacing: 0.12em;
    cursor: default;
  }
  /* La jauge se remplit de gauche à droite, dans la couleur du pupitre. */
  .jauge::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--teinte);
    opacity: var(--rempli);
    transform: scaleX(var(--part));
    transform-origin: left;
  }
  .jauge.pleine {
    border-color: var(--or);
    box-shadow: inset 0 0 0 1px var(--or);
    cursor: pointer;
  }
  .jauge:focus-visible {
    outline: 2px solid var(--craie);
    outline-offset: 2px;
  }
  .jauge > * {
    position: relative;
  }
  .jauge svg {
    display: block;
    width: 24px;
    height: 24px;
    margin: auto;
  }
  .jauge path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.6;
  }
  .jauge.pleine path {
    opacity: 1;
  }
  /* Sous la jauge du bourdon, là où les autres barres ont leurs deux boutons : des choses posées sur le
     pavé, dans l'ombre, et qui s'éclairent quand elles agissent. */
  .pavement {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    justify-content: center;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pavement li {
    width: 20px;
    height: 20px;
    color: var(--craie-pale);
    opacity: 0.75;
    transition:
      color 0.4s,
      opacity 0.4s;
  }
  .pavement li.agit {
    color: var(--or);
    opacity: 1;
  }
  .pavement svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .pavement path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* Une marche au bas du pavé : une seule ligne, et le lien de l'aide. Sa hauteur ne change jamais, pour
     que la nef ne bouge pas quand les mots changent. */
  .indication {
    display: flex;
    align-items: center;
    gap: 12px;
    box-sizing: border-box;
    height: 34px;
    padding: 0 12px;
    border-top: 2px solid var(--moulure);
    background: var(--nuit);
  }
  .indication,
  .aide {
    font-variant-caps: small-caps;
    letter-spacing: 0.1em;
    line-height: 1.2;
  }
  .indication p {
    flex: 1;
    min-width: 0;
    margin: 0;
    color: var(--craie-pale);
  }
  .indication span {
    color: var(--craie);
  }
  /* Un éclat du verre dont on parle. */
  .indication i {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 6px;
    transform: rotate(45deg);
  }
  .lien-aide,
  .refermer {
    padding: 4px 6px;
    border: 0;
    background: none;
    color: var(--craie-pale);
    font: inherit;
    font-variant-caps: inherit;
    letter-spacing: inherit;
    cursor: pointer;
  }
  .lien-aide {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .lien-aide:focus-visible,
  .refermer:focus-visible {
    outline: 2px solid var(--craie);
    outline-offset: 2px;
  }
  .aide {
    position: absolute;
    top: 16px;
    left: 50%;
    z-index: 2;
    box-sizing: border-box;
    width: min(56rem, calc(100% - 24px));
    max-height: calc(100% - 32px);
    padding: 16px 20px;
    overflow-y: auto;
    border: 4px solid var(--moulure);
    background: var(--pierre);
    outline: none;
    transform: translateX(-50%);
  }
  .aide h2 {
    margin: 0 0 14px;
    font-size: 1.15rem;
    font-weight: 400;
  }
  .refermer {
    margin-top: 16px;
    padding: 6px 12px;
    border: 1px solid var(--craie-pale);
    border-radius: 3px;
    color: var(--craie);
  }
  @media (max-width: 700px) {
    /* Deux lignes au plus, à la même place. */
    .indication {
      height: 36px;
      padding: 0 8px;
      gap: 6px;
      font-size: 0.75rem;
      letter-spacing: 0.05em;
    }
    .aide {
      top: 8px;
      max-height: calc(100% - 16px);
      padding: 10px 12px;
      font-size: 0.875rem;
      letter-spacing: 0.06em;
    }
    .choeur {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
    }
    /* Le porche passe sous la nef : une frise de flammes, puis les jauges, côte à côte. */
    .porche {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 8px;
      padding: 0 8px 8px;
      border-left: 0;
      border-top: 3px solid var(--moulure);
    }
    /* Dix objets au plus, en deux colonnes de cinq : la hauteur des deux boutons d'à côté. */
    .pavement {
      gap: 2px;
    }
    .pavement li {
      width: 17px;
      height: 17px;
    }
    .dehors {
      flex: 0 0 100%;
      height: 26px;
    }
    .porche .jauge {
      flex: 1 1 0;
      width: auto;
      min-height: 54px;
      font-size: 0.875rem;
      letter-spacing: 0.08em;
    }
  }
</style>
