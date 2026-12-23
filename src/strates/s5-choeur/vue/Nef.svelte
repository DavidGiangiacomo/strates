<script lang="ts">
  // La nef (docs/strates/strate-5.md, § 3 et § 6) : une barre par pupitre, à la hauteur de sa note, et
  // les arcs des paires justes. On vise en tirant une barre, sans réponse ; on la lâche, et le chœur
  // répond ; puis on l'affine au cran, où tout répond en direct.
  // La nef ne change rien elle-même : elle dit ce que fait le joueur (`regler`), et dessine ce qu'on
  // lui donne.
  import { onMount, type Snippet } from "svelte";
  import {
    accordDe,
    bornerHauteur,
    deplacer,
    esquisse,
    HAUTEUR_MAX,
    MARGE,
    RAPPORTS,
  } from "../logique/accords";
  import { VITRAUX } from "./theme";

  export interface Barre {
    /** Elle garde son identité quand une autre part ou arrive. */
    id: number;
    hauteur: number;
    rangs: number;
    /** Elle s'écoute : un anneau à son sommet. */
    ecoute?: boolean;
  }
  /** Ce que la nef dit aux lecteurs d'écran : l'état d'une barre, jamais de quel côté. */
  export interface Mots {
    haut: string;
    bas: string;
    juste: string;
    presque: string;
    faux: string;
    seul: string;
    tiree: string;
  }
  /** Le toucher : ce que le jouet laisse essayer (fiche, § 12). */
  export interface Toucher {
    marge: number;
    /** Un cran, en cents. */
    cran: number;
    /** Les crans par seconde d'un bouton tenu. */
    cadence: number;
    esquisse: boolean;
    /** La barre répond pendant qu'on la tire. */
    enDirect: boolean;
  }

  let {
    barres,
    choisie = $bindable(null),
    tiree = $bindable(null),
    reperes = [],
    toucher = { marge: MARGE, cran: 2, cadence: 8, esquisse: true, enDirect: false },
    lueur = 0,
    fige = [],
    affiner = true,
    solution = null,
    joints = true,
    noms,
    mots,
    travees = barres.length,
    cle = null,
    pied,
    regler,
  }: {
    barres: readonly Barre[];
    /** La barre qu'on affine, et celle qu'on tire. */
    choisie?: number | null;
    tiree?: number | null;
    /** Les rapports qui ont leur encoche, de 0 à 8. */
    reperes?: readonly number[];
    toucher?: Toucher;
    /** De 0 à 1. */
    lueur?: number;
    /** Les barres qu'on ne peut pas régler, en plus du bourdon. */
    fige?: readonly number[];
    affiner?: boolean;
    /** Le jouet montre où était la bonne hauteur. */
    solution?: { barre: number; hauteur: number } | null;
    /** Les joints du mur, à chaque hauteur de bourdon. */
    joints?: boolean;
    noms: readonly string[];
    mots: Mots;
    /** Les baies de la nef ; celles qui n'ont pas de barre restent noires. */
    travees?: number;
    /** La clé de la voûte : posée au point d'orgue, elle ferme la voûte au seuil, pour toujours. */
    cle?: "ouverte" | "fermee" | null;
    /** Ce que porte le pied d'une barre, au-dessus des deux boutons. */
    pied?: Snippet<[number]>;
    regler: (barre: number, hauteur: number, geste: "lacher" | "cran" | "tirer") => void;
  } = $props();

  let largeur = $state(360);
  let hauteur = $state(480);

  /** Où est chaque barre à l'écran : elle glisse vers sa hauteur, elle ne saute pas. */
  let vues = $state<Record<number, number>>({});
  /** La phase du tremblement de chaque barre. */
  let phases = $state<Record<number, number>>({});
  /** La hauteur de la barre qu'on tire, connue de la vue seule. */
  let visee = $state(1);
  let calme = $state(false);
  /** Les esquisses en cours : deux barres, et le temps qu'il leur reste. */
  let esquisses = $state<{ a: number; b: number; reste: number }[]>([]);
  /** La dernière barre réglée, puis celle d'avant. */
  let touchees: number[] = [];

  const DUREE_ESQUISSE = 2;
  const SEUIL_TIRAGE = 4;

  const sol = $derived(hauteur - 10);
  /** La hauteur du bourdon à l'écran : la barre la plus haute laisse la place de sa voûte. */
  const unite = $derived((hauteur - 10) / (HAUTEUR_MAX + 0.62));
  const pas = $derived(largeur / Math.max(travees, 1));
  const centre = (i: number) => pas * (i + 0.5);
  const y = (h: number) => sol - h * unite;
  const epaisseur = (rangs: number) =>
    Math.min(pas * 0.82, Math.min(pas, 120) * (0.3 + 0.07 * rangs));

  /** Les hauteurs que le chœur chante. La barre qu'on tire en silence n'en est pas. */
  const chantees = $derived(
    barres.map((b, i) => (i === tiree && toucher.enDirect ? visee : b.hauteur)),
  );
  const accord = $derived(accordDe(chantees, toucher.marge));
  const muette = $derived(toucher.enDirect ? null : tiree);
  const paires = $derived(accord.paires.filter((p) => p.a !== muette && p.b !== muette));
  const justes = $derived(paires.filter((p) => p.etat === "juste"));
  /** Le plus grand écart des paires fausses de chaque barre, en marges ; 0 si rien n'y bat. */
  const battements = $derived(
    barres.map((_, i) =>
      paires.reduce(
        (m, p) => (p.etat === "fausse" && (p.a === i || p.b === i) ? Math.max(m, p.x) : m),
        0,
      ),
    ),
  );
  /** L'éclat, de 0 à 1 : la résonance, sur une échelle de doublements. */
  const eclats = $derived(
    accord.resonances.map((r, i) =>
      i === muette ? 0.35 : Math.min(1, Math.max(0, (Math.log2(r) + 1.2) / (barres.length + 0.2))),
    ),
  );

  const reglable = (i: number) => i > 0 && !fige.includes(i);
  const hauteurVue = (i: number) =>
    i === tiree ? visee : (vues[barres[i]!.id] ?? barres[i]!.hauteur);
  /** Le déplacement du sommet, en pixels : la barre bat autour de sa hauteur. */
  const secousse = (i: number) =>
    calme || !battements[i] ? 0 : 3.5 * Math.sin(2 * Math.PI * (phases[barres[i]!.id] ?? 0));
  const sommet = (i: number) => y(hauteurVue(i)) + secousse(i);

  /** L'arc brisé qui coiffe une baie. */
  const ogive = (i: number) =>
    `M${centre(i) - pas * 0.45} ${0.42 * unite + 4}` +
    `Q${centre(i) - pas * 0.4} ${0.1 * unite} ${centre(i)} 3` +
    `Q${centre(i) + pas * 0.4} ${0.1 * unite} ${centre(i) + pas * 0.45} ${0.42 * unite + 4}`;

  /** L'arc d'un sommet à l'autre, qui passe au-dessus du plus haut. */
  function arc(a: number, b: number): string {
    const [xa, xb] = [centre(a), centre(b)];
    const [ya, yb] = [y(hauteurVue(a)), y(hauteurVue(b))];
    const haut = Math.min(ya, yb) - 0.2 * unite - 0.05 * Math.abs(xb - xa);
    return `M${xa} ${ya}C${xa} ${haut} ${xb} ${haut} ${xb} ${yb}`;
  }

  onMount(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const suivre = () => (calme = media?.matches ?? false);
    suivre();
    media?.addEventListener("change", suivre);
    let image = 0;
    let avant = performance.now();
    const boucle = (t: number) => {
      const dt = Math.min(0.1, (t - avant) / 1000);
      avant = t;
      barres.forEach((b, i) => {
        const vue = vues[b.id];
        const ecart = vue === undefined ? 0 : b.hauteur - vue;
        if (vue === undefined || calme || Math.abs(ecart) < 1e-5) {
          if (vue !== b.hauteur) vues[b.id] = b.hauteur;
        } else {
          vues[b.id] = vue + ecart * (1 - Math.exp(-dt / 0.09));
        }
        const x = battements[i]!;
        // Trois fois par seconde au plus loin, une au bord de la marge.
        if (x > 0) phases[b.id] = ((phases[b.id] ?? 0) + Math.min(3, x) * dt) % 1;
        else if (phases[b.id]) phases[b.id] = 0;
      });
      if (esquisses.length > 0) {
        esquisses = esquisses
          .map((e) => ({ ...e, reste: e.reste - dt }))
          .filter((e) => e.reste > 0);
      }
      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(image);
      media?.removeEventListener("change", suivre);
      arreterCrans();
    };
  });

  // ——— Viser : on tire la barre, d'où qu'on la prenne

  let prise: { barre: number; pointeur: number; y0: number; h0: number } | null = null;

  function prendre(e: PointerEvent, i: number): void {
    if (!reglable(i) || prise || e.button !== 0) return;
    choisie = i;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    prise = { barre: i, pointeur: e.pointerId, y0: e.clientY, h0: barres[i]!.hauteur };
  }

  function tirer(e: PointerEvent): void {
    if (!prise || e.pointerId !== prise.pointeur) return;
    const d = prise.y0 - e.clientY;
    if (tiree === null) {
      if (Math.abs(d) < SEUIL_TIRAGE) return;
      tiree = prise.barre;
      esquisses = [];
      // Le seuil franchi ne fait pas sauter la barre.
      prise.y0 -= Math.sign(d) * SEUIL_TIRAGE;
    }
    visee = bornerHauteur(prise.h0 + (prise.y0 - e.clientY) / unite);
    if (toucher.enDirect) regler(prise.barre, visee, "tirer");
  }

  function lacher(e: PointerEvent): void {
    if (!prise || e.pointerId !== prise.pointeur) return;
    const { barre } = prise;
    const tenait = tiree !== null;
    prise = null;
    tiree = null;
    if (!tenait) return;
    vues[barres[barre]!.id] = visee;
    regler(barre, visee, "lacher");
    esquisser(barre, visee);
    toucherBarre(barre);
  }

  /** Le geste est interrompu : la barre revient où elle était. */
  function rendre(e: PointerEvent): void {
    if (!prise || e.pointerId !== prise.pointeur) return;
    if (tiree !== null) vues[barres[prise.barre]!.id] = visee;
    prise = null;
    tiree = null;
  }

  function toucherBarre(i: number): void {
    const id = barres[i]!.id;
    touchees = [id, ...touchees.filter((t) => t !== id)].slice(0, 2);
  }

  /** Au lâcher, un rapport tout près du bourdon ou de la dernière barre touchée se devine. */
  function esquisser(i: number, h: number): void {
    if (!toucher.esquisse) return;
    const id = barres[i]!.id;
    const derniere = barres.findIndex((b) => b.id === touchees.find((t) => t !== id));
    esquisses = [...new Set([0, derniere])]
      .filter((k) => k >= 0 && k !== i && esquisse(h, barres[k]!.hauteur, toucher.marge))
      .map((k) => ({ a: Math.min(i, k), b: Math.max(i, k), reste: DUREE_ESQUISSE }));
  }

  // ——— Affiner : au cran, à la molette, aux flèches ou aux deux boutons

  let minuterie: ReturnType<typeof setTimeout> | undefined;

  function cran(i: number, sens: number, fois = 1): void {
    if (!affiner || !reglable(i) || tiree !== null) return;
    choisie = i;
    const h = bornerHauteur(deplacer(barres[i]!.hauteur, sens * fois * toucher.cran));
    esquisses = [];
    vues[barres[i]!.id] = h;
    regler(i, h, "cran");
    toucherBarre(i);
  }

  /** Un bouton ou une touche tenus : un cran tout de suite, puis `cadence` par seconde. */
  function tenirCran(i: number, sens: number, fois = 1): void {
    arreterCrans();
    cran(i, sens, fois);
    const suivre = () => {
      cran(i, sens, fois);
      minuterie = setTimeout(suivre, 1000 / toucher.cadence);
    };
    minuterie = setTimeout(suivre, 280);
  }
  function arreterCrans(): void {
    clearTimeout(minuterie);
    minuterie = undefined;
  }

  function touche(e: KeyboardEvent, i: number): void {
    const sens = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
    if (!sens) return;
    e.preventDefault();
    if (!e.repeat) tenirCran(i, sens, e.shiftKey ? 5 : 1);
  }

  let roule = 0;
  function molette(noeud: HTMLElement) {
    const surMolette = (e: WheelEvent) => {
      if (choisie === null || !affiner) return;
      e.preventDefault();
      // Une souris roule par crans de 100 pixels, un pavé tactile par petits pas.
      roule -= e.deltaMode === 0 ? e.deltaY / 50 : Math.sign(e.deltaY);
      const crans = Math.trunc(roule);
      if (crans === 0) return;
      roule -= crans;
      cran(choisie, Math.sign(crans), Math.min(4, Math.abs(crans)) * (e.shiftKey ? 5 : 1));
    };
    // Svelte écoute la molette en passif : il faut pouvoir retenir le défilement.
    noeud.addEventListener("wheel", surMolette, { passive: false });
    return { destroy: () => noeud.removeEventListener("wheel", surMolette) };
  }

  /** L'état d'une barre, en un mot, pour les lecteurs d'écran : jamais de quel côté. */
  const enMots = (i: number) =>
    i === muette
      ? mots.tiree
      : battements[i]
        ? battements[i]! < 2
          ? mots.presque
          : mots.faux
        : justes.some((p) => p.a === i || p.b === i)
          ? mots.juste
          : mots.seul;
</script>

<svelte:window onkeyup={arreterCrans} onblur={arreterCrans} />

<div class="nef">
  <div class="mur" bind:clientWidth={largeur} bind:clientHeight={hauteur} use:molette>
    <svg viewBox="0 0 {largeur} {hauteur}" aria-hidden="true">
      <defs>
        <linearGradient id="lueur-nef" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="var(--or)" stop-opacity="0.5" />
          <stop offset="1" stop-color="var(--or)" stop-opacity="0" />
        </linearGradient>
        {#each barres as b, i (b.id)}
          <linearGradient id="vitrail-{b.id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color={VITRAUX[i % VITRAUX.length]} stop-opacity="0.78" />
            <stop offset="0.45" stop-color={VITRAUX[i % VITRAUX.length]} />
            <stop offset="1" stop-color={VITRAUX[i % VITRAUX.length]} stop-opacity="0.62" />
          </linearGradient>
        {/each}
      </defs>

      {#each { length: travees }, i (i)}
        <!-- La baie de chaque pupitre : un arc brisé, dans la pierre. -->
        <path
          class="baie"
          class:choisie={i === choisie}
          class:vide={i >= barres.length}
          d="{ogive(i)}V{sol}H{centre(i) - pas * 0.45}Z"
        />
      {/each}
      {#if lueur > 0}
        <!-- Elle n'éclaire que les travées occupées. -->
        <rect
          class="lueur"
          x="0"
          width={pas * barres.length}
          y={sol - lueur * sol}
          height={lueur * sol}
          fill="url(#lueur-nef)"
        />
      {/if}

      {#if joints}
        <!-- Le mur est bâti en assises hautes comme le bourdon : le double est au deuxième joint. -->
        {#each { length: Math.floor(HAUTEUR_MAX) }, k (k)}
          <path class="joint" d="M0 {y(k + 1)}H{largeur}" />
          {#each { length: Math.ceil(largeur / unite) + 1 }, m (m)}
            <path class="joint fin" d="M{(m + (k % 2) / 2) * unite * 1.5} {y(k + 1)}V{y(k)}" />
          {/each}
        {/each}
      {/if}

      {#if choisie !== null && reglable(choisie)}
        {#each reperes as r (r)}
          <path
            class="repere"
            d="M{centre(choisie) - pas * 0.45} {y(RAPPORTS[r]!)}h{pas * 0.1}M{centre(choisie) +
              pas * 0.45} {y(RAPPORTS[r]!)}h{-pas * 0.1}"
          />
        {/each}
      {/if}

      {#each barres as b, i (b.id)}
        {@const l = epaisseur(b.rangs)}
        {@const s = sommet(i)}
        <g style:--eclat={eclats[i]}>
          {#if !calme && battements[i]}
            <!-- Le sommet se dédouble : les deux bords se croisent à chaque battement. -->
            <rect
              class="double"
              x={centre(i) - l / 2}
              width={l}
              y={y(hauteurVue(i)) - secousse(i) - 1.5}
              height="3"
              fill={VITRAUX[i % VITRAUX.length]}
            />
          {/if}
          <rect
            class="fond"
            x={centre(i) - l / 2}
            width={l}
            y={s}
            height={Math.max(0, sol - s)}
            rx="2"
          />
          <rect
            class="verre"
            x={centre(i) - l / 2}
            width={l}
            y={s}
            height={Math.max(0, sol - s)}
            rx="2"
            fill="url(#vitrail-{b.id})"
          />
          <rect class="arete" x={centre(i) - l / 2} width={l} y={s} height="2.5" rx="1" />
          {#if b.ecoute}
            <circle class="ecoute" cx={centre(i)} cy={s + 12} r="4" />
          {/if}
          {#if calme && battements[i]}
            {#each { length: Math.round(2 + 3 * (battements[i]! - 1)) }, k (k)}
              <path
                class="hachure"
                d="M{centre(i) - l / 2} {s + 6 + 5 * k}L{centre(i) + l / 2} {s + 2 + 5 * k}"
              />
            {/each}
          {/if}
        </g>
      {/each}

      {#each justes as p (`${barres[p.a]!.id}-${barres[p.b]!.id}`)}
        {@const purete = 1 - p.x}
        <path class="arc flou" d={arc(p.a, p.b)} style:opacity={0.35 * (1 - purete)} />
        <path class="arc" d={arc(p.a, p.b)} style:opacity={0.45 + 0.55 * purete} />
      {/each}
      {#each esquisses as e (`${e.a}-${e.b}`)}
        <path class="arc pointille" d={arc(e.a, e.b)} style:opacity={0.75 * Math.min(1, e.reste)} />
      {/each}
      {#if solution}
        <path
          class="solution"
          d="M{centre(solution.barre) - pas * 0.45} {y(solution.hauteur)}h{pas * 0.9}"
        />
      {/if}
      {#if cle === "fermee"}
        {#each { length: travees }, i (i)}
          <path class="voute" d={ogive(i)} />
        {/each}
      {/if}
      {#if cle}
        <!-- Entre les deux baies du milieu, là où leurs arcs se touchent. -->
        <path
          class="cle"
          class:fermee={cle === "fermee"}
          d="M{largeur / 2} {0.2 * unite - 11}l9 11l-9 11l-9 -11Z"
        />
      {/if}
      <path class="dalle" d="M0 {sol}H{largeur}V{hauteur}H0Z" />
    </svg>

    {#each barres as b, i (b.id)}
      {#if reglable(i)}
        <div
          class="prise"
          class:tenue={i === tiree}
          style:left="{pas * i}px"
          style:width="{pas}px"
          role="slider"
          tabindex="0"
          aria-orientation="vertical"
          aria-label={noms[i]}
          aria-valuenow={Math.round((100 * (b.hauteur - 1)) / (HAUTEUR_MAX - 1))}
          aria-valuetext={enMots(i)}
          onpointerdown={(e) => prendre(e, i)}
          onpointermove={tirer}
          onpointerup={lacher}
          onpointercancel={rendre}
          onfocus={() => (choisie = i)}
          onkeydown={(e) => touche(e, i)}
        ></div>
      {/if}
    {/each}
  </div>

  <div class="pied" style:grid-template-columns="repeat({travees}, minmax(0, 1fr))">
    {#each barres as b, i (b.id)}
      <div>
        {@render pied?.(i)}
        {#if affiner && reglable(i) && i === choisie}
          {#each [[1, mots.haut, "M4 15L12 7L20 15"], [-1, mots.bas, "M4 9L12 17L20 9"]] as const as [sens, nom, trait] (sens)}
            <button
              type="button"
              class="cran"
              aria-label={nom}
              onpointerdown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                tenirCran(i, sens, e.shiftKey ? 5 : 1);
              }}
              onpointerup={arreterCrans}
              onpointercancel={arreterCrans}
              oncontextmenu={(e) => e.preventDefault()}
              onclick={(e) => {
                // Au clavier ou par un lecteur d'écran : aucun pointeur ne l'a tenu.
                if (e.detail === 0) cran(i, sens);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={trait} /></svg>
            </button>
          {/each}
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .nef {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    height: 100%;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .mur {
    position: relative;
    overflow: hidden;
    background: var(--pierre);
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .mur > svg {
    position: absolute;
    inset: 0;
  }
  .baie {
    fill: var(--pierre-claire);
    stroke: var(--joint);
    stroke-width: 1.5;
    opacity: 0.55;
  }
  .baie.choisie {
    opacity: 1;
  }
  .baie.vide {
    fill: var(--pierre);
    opacity: 0.8;
  }
  .voute {
    fill: none;
    stroke: var(--or);
    stroke-width: 3;
  }
  .cle {
    fill: var(--pierre);
    stroke: var(--or);
    stroke-width: 2;
  }
  .cle.fermee {
    fill: var(--or);
  }
  .ecoute {
    fill: none;
    stroke: var(--craie);
    stroke-width: 2;
  }
  .joint {
    fill: none;
    stroke: var(--joint-vif);
    stroke-width: 2;
  }
  .joint.fin {
    stroke: var(--joint);
    stroke-width: 1.5;
  }
  .repere {
    stroke: var(--craie-pale);
    stroke-width: 2;
  }
  .fond {
    fill: var(--pierre);
  }
  .verre {
    opacity: calc(0.34 + 0.66 * var(--eclat));
    transition: opacity 0.25s;
  }
  .double {
    opacity: 0.85;
  }
  .arete {
    fill: var(--craie);
    opacity: calc(0.45 + 0.55 * var(--eclat));
  }
  .hachure {
    fill: none;
    stroke: var(--craie);
    stroke-width: 1.5;
  }
  .arc {
    fill: none;
    stroke: var(--or);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .flou {
    stroke-width: 11;
  }
  .pointille {
    stroke: var(--craie);
    stroke-dasharray: 2 8;
  }
  .solution {
    stroke: var(--or);
    stroke-width: 2.5;
    stroke-dasharray: 6 5;
  }
  .dalle {
    fill: var(--joint);
  }
  .prise {
    position: absolute;
    top: 0;
    bottom: 0;
    cursor: grab;
    touch-action: none;
    outline-offset: -3px;
  }
  .prise.tenue {
    cursor: grabbing;
  }
  .prise:focus-visible,
  .cran:focus-visible {
    outline: 2px solid var(--or);
  }
  .prise:focus:not(:focus-visible) {
    outline: none;
  }
  .pied {
    display: grid;
    min-height: 100px;
    background: var(--joint);
  }
  .pied > div {
    display: grid;
    grid-auto-rows: 44px;
    gap: 6px;
    justify-items: center;
    padding: 3px 2px;
  }
  .cran {
    width: min(100%, 72px);
    padding: 0;
    border: 1px solid var(--craie-pale);
    border-radius: 6px;
    background: var(--pierre-claire);
    color: var(--craie);
    cursor: pointer;
    touch-action: none;
  }
  .cran:active {
    background: var(--pierre);
  }
  .cran svg {
    width: 26px;
    height: 26px;
    margin: auto;
    pointer-events: none;
  }
  .cran path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
