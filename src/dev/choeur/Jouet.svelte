<script lang="ts">
  // La page du jouet (docs/strates/strate-5.md, § 12) : l'accueil, la nef, une consigne à la fois, puis
  // le bilan à copier et la partie libre, où le toucher se règle.
  import { onMount } from "svelte";
  import { MoteurAudio, type BanqueSons } from "../../noyau/plateforme/audio";
  import { accordDe, MARGE } from "../../strates/s5-choeur/logique/accords";
  import type { Timbre } from "../../noyau/logique/types";
  import {
    chant,
    DUREES_ECOUTE,
    noteJuste,
    placeDe,
    TIMBRE,
    type Ecoute,
  } from "../../strates/s5-choeur/vue/chant";
  import Nef, { type Toucher } from "../../strates/s5-choeur/vue/Nef.svelte";
  import { VARIABLES } from "../../strates/s5-choeur/vue/theme";
  import {
    avancer,
    confondues,
    continuer,
    creerJouet,
    dejaChante,
    ecrireBilan,
    exerciceEnCours,
    faireBilan,
    hauteursDe,
    jouerLibre,
    lueurDe,
    DEMANDES,
    passer,
    reglerJouet,
    type Exercice,
    type Reponses,
    EXERCICES_MUETS,
  } from "./jouet";

  let { graine }: { graine: number } = $props();

  // svelte-ignore state_referenced_locally
  let etat = $state(creerJouet(graine));
  let ecran = $state<"accueil" | "jeu" | "bilan">("accueil");
  let choisie = $state<number | null>(1);
  let tiree = $state<number | null>(null);
  let muet = $state(false);
  /** Un bouton ou un doigt est tenu : la suite attend. */
  let tenu = $state(false);
  /** Qui l'on entend, et pour combien de temps encore. */
  let ecoute = $state<Ecoute>({ genre: "repos" });
  let resteEcoute = 0;
  let timbre = $state<Timbre>(TIMBRE);

  const DEFAUT: Toucher = { marge: MARGE, cran: 2, cadence: 8, esquisse: true, enDirect: false };
  let toucher = $state<Toucher>({ ...DEFAUT });
  let reponses = $state<Reponses>({ geste: "", encore: "", son: "", remarque: "" });
  let copie = $state("");

  const exercice = $derived(exerciceEnCours(etat));
  const libre = $derived(etat.partie === "libre");
  const enJeu = $derived(ecran === "jeu" && !etat.pause && !etat.fini);
  const silencieux = $derived(muet || etat.partie === "muet");
  const bilan = $derived(ecran === "bilan" ? faireBilan(etat) : null);
  const essai = $derived(
    JSON.stringify(toucher) === JSON.stringify(DEFAUT) && timbre === TIMBRE
      ? ""
      : `marge ${toucher.marge}, cran ${toucher.cran}, ${toucher.cadence} par seconde, ` +
          `${toucher.esquisse ? "avec" : "sans"} esquisse, ${toucher.enDirect ? "répond en tirant" : "en silence"}, timbre ${timbre}`,
  );
  const texte = $derived(bilan ? ecrireBilan(bilan, reponses, etat, essai) : "");

  const QUESTIONS = [
    {
      cle: "geste",
      titre: "Régler une barre, c'est…",
      choix: ["une corvée", "sans plus", "un plaisir"],
    },
    { cle: "encore", titre: "En refaire trente ?", choix: ["non", "peut-être", "oui"] },
    { cle: "son", titre: "Le son est…", choix: ["fatigant", "neutre", "agréable"] },
  ] as const;

  const consigne = $derived.by(() => {
    if (!exercice) return "";
    if (exercice.genre === "nommer") {
      return exercice.premier
        ? "La ligne dorée montre où c'était."
        : `Posez la barre ${DEMANDES[exercice.cible!]} la rouge, d'un seul lâcher.`;
    }
    if (dejaChante(etat)) return "Juste, mais déjà chanté. Cherchez une autre hauteur.";
    if (etat.tenu > 0) return "Juste.";
    if (confondues(etat)) return "Deux voix à la même hauteur n'en font qu'une. Séparez-les.";
    if (exercice.genre === "viser") {
      return exercice.lachers === 0
        ? "Une voix entre. Tirez sa barre à une hauteur qui s'accorde avec la rouge, puis lâchez."
        : "Lâchez ailleurs, ou affinez avec les deux boutons.";
    }
    return etat.exercices.length === 1
      ? "Deux voix sonnent faux. Affinez la seconde avec les deux boutons, jusqu'à ce que l'arc se pose."
      : "Une voix a glissé. Ramenez-la.";
  });

  // ——— Le son

  let banque: BanqueSons | null = null;
  let moteur: MoteurAudio | null = null;
  let voixAllumees: string[] = [];

  /** On entend la barre `barre`, et ce qui lui répond ; ou tout le chœur. */
  function ecouter(qui: Ecoute, duree: number): void {
    ecoute = qui;
    resteEcoute = duree;
  }

  function chanter(): void {
    if (!banque) return;
    const ici: string[] = [];
    if (enJeu && !silencieux) {
      const muette = toucher.enDirect ? null : tiree;
      const reglages = chant(hauteursDe(etat), ecoute, {
        tiree: muette,
        marge: etat.marge,
        timbre,
      });
      reglages.forEach((reglage, i) => {
        const id = `pupitre-${etat.voix[i]!.id}`;
        ici.push(id);
        banque!.voix(id, reglage);
      });
    }
    for (const id of voixAllumees) {
      if (!ici.includes(id)) banque.voix(id, { frequence: 100, volume: 0, glissement: 0.3 });
    }
    voixAllumees = ici;
  }

  /** Les paires justes au dernier regard : une nouvelle sonne, une fois. */
  let justes: string[] = [];
  function sonnerJustes(): void {
    const h = hauteursDe(etat);
    const ici: string[] = [];
    for (const p of accordDe(h, toucher.marge).paires) {
      if (p.etat !== "juste" || p.a === tiree || p.b === tiree) continue;
      const cle = `${etat.voix[p.a]!.id}-${etat.voix[p.b]!.id}`;
      ici.push(cle);
      if (!justes.includes(cle) && enJeu && !silencieux) {
        const haut = h[p.a]! > h[p.b]! ? p.a : p.b;
        banque?.note(noteJuste(Math.min(h[p.a]!, h[p.b]!), p.rapport!, placeDe(haut, h.length)));
      }
    }
    justes = ici;
  }

  $effect(() => {
    // Tout ce qui change le chant : les hauteurs, la barre qu'on tire, qui l'on écoute, le silence.
    void [hauteursDe(etat).join(), tiree, ecoute, enJeu, silencieux, toucher.enDirect];
    chanter();
  });
  $effect(() => {
    void [hauteursDe(etat).join(), tiree, toucher.marge, enJeu, silencieux];
    sonnerJustes();
  });
  $effect(() => {
    etat.marge = toucher.marge;
  });
  $effect(() => {
    // Le timbre se fixe à la naissance d'une voix : un nouveau timbre les fait toutes renaître.
    void timbre;
    ecoute = { genre: "repos" };
  });

  onMount(() => {
    moteur = new MoteurAudio();
    banque = moteur.banque({});
    let avant = performance.now();
    let image = 0;
    const boucle = (t: number) => {
      const dt = Math.min(0.25, (t - avant) / 1000);
      avant = t;
      if (resteEcoute > 0 && !tenu) {
        resteEcoute -= dt;
        if (resteEcoute <= 0) ecoute = { genre: "repos" };
      }
      if (enJeu && document.visibilityState === "visible") {
        const e = exercice;
        avancer(etat, dt, tiree !== null || tenu);
        if (exerciceEnCours(etat) !== e) arriver();
        else if (e && etat.tenu > 0.3 && accorde !== e && e.genre !== "nommer") {
          // L'accord s'est posé : tous le chantent, une fois.
          accorde = e;
          ecouter({ genre: "ensemble" }, DUREES_ECOUTE.ensemble);
        }
        if (etat.fini) ecran = "bilan";
      }
      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(image);
      moteur?.arreter();
    };
  });

  function regler(i: number, hauteur: number, geste: "lacher" | "cran" | "tirer"): void {
    reglerJouet(etat, i, hauteur, geste);
    ecouter({ genre: "reglage", barre: i }, DUREES_ECOUTE.geste);
  }

  /** Le dernier exercice dont l'accord a chanté. */
  let accorde: Exercice | null = null;

  /** Un pupitre vient d'entrer, ou de glisser : on l'entend, et c'est lui qu'on règle. */
  function arriver(): void {
    choisie = exerciceEnCours(etat)?.pupitre ?? 1;
    ecouter({ genre: "reglage", barre: choisie }, DUREES_ECOUTE.arrivee);
  }

  function lancer(): void {
    ecran = "jeu";
    arriver();
  }

  function suite(): void {
    continuer(etat);
    arriver();
  }

  function essayer(): void {
    jouerLibre(etat);
    ecran = "jeu";
    arriver();
  }

  let zone = $state<HTMLTextAreaElement>();
  async function copier(): Promise<void> {
    try {
      await navigator.clipboard.writeText(texte);
      copie = "Copié.";
    } catch {
      zone?.select();
      copie = "Copie refusée : le texte est sélectionné, copiez-le à la main.";
    }
  }

  const progres = $derived(
    etat.partie === "choeur"
      ? { fait: etat.trouves.length, total: 9, nom: "hauteurs trouvées" }
      : {
          fait: etat.exercices.filter(
            (e) =>
              e.partie === etat.partie &&
              (e.reste !== null || (e.genre === "nommer" && e.premier !== null)),
          ).length,
          total: etat.partie === "muet" ? EXERCICES_MUETS : 9,
          nom: etat.partie === "muet" ? "voix ramenées" : "rapports posés",
        },
  );
  const solution = $derived(
    exercice?.genre === "nommer" && exercice.premier
      ? { barre: 1, hauteur: [6 / 5, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 2, 5 / 2, 3, 4][exercice.cible!]! }
      : null,
  );
  const s = (x: number | null) =>
    x === null ? "—" : `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} s`;
</script>

<svelte:window
  onpointerdown={() => (tenu = true)}
  onpointerup={() => (tenu = false)}
  onpointercancel={() => (tenu = false)}
  onkeydown={(e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") tenu = true;
  }}
  onkeyup={() => (tenu = false)}
  onblur={() => (tenu = false)}
/>

<main style={VARIABLES} class={ecran}>
  {#if ecran === "accueil"}
    <section class="page">
      <h1>Accorder trois voix</h1>
      <svg class="image" viewBox="0 0 300 150" aria-hidden="true">
        <path
          class="arc"
          d="M60 110C60 8 150 8 150 76M150 76C150 -6 240 -6 240 42M60 110C60 -20 240 -20 240 42"
        />
        <rect x="42" y="110" width="36" height="40" fill="#d1384f" />
        <rect x="132" y="76" width="36" height="74" fill="#4c86ec" />
        <rect x="222" y="42" width="36" height="108" fill="#35b07d" />
      </svg>
      <p>
        Chaque barre est une voix. La rouge ne bouge pas ; les autres s'accordent avec elle à neuf
        hauteurs, et à neuf seulement. Trouvez-les.
      </p>
      <p>
        Tirez une barre : elle se tait. Lâchez-la : les voix répondent. Presque juste, les barres
        tremblent ; juste, un arc doré se pose.
      </p>
      <p>Cinq minutes, avec le son. À la fin, vous copiez vos mesures.</p>
      <button class="principal" onclick={lancer}>Commencer</button>
    </section>
  {:else if ecran === "jeu"}
    <header>
      <p class="consigne" aria-live="polite">{enJeu ? consigne : ""}</p>
      <div class="barre-outils">
        {#if !libre}
          <span
            class="points"
            role="img"
            aria-label="{progres.fait} {progres.nom} sur {progres.total}"
          >
            {#each { length: progres.total }, i (i)}<i class:plein={i < progres.fait}></i>{/each}
          </span>
        {/if}
        <button
          aria-pressed={!silencieux}
          onclick={() => (muet = !muet)}
          disabled={etat.partie === "muet"}
        >
          {silencieux ? "Son coupé" : "Son"}
        </button>
        {#if enJeu && exercice && exercice.genre !== "nommer"}
          <button onclick={() => passer(etat)}>Passer</button>
        {/if}
        {#if libre}<button onclick={() => (ecran = "bilan")}>Bilan</button>{/if}
      </div>
    </header>
    <div class="scene">
      <Nef
        barres={etat.voix}
        bind:choisie
        bind:tiree
        reperes={etat.partie === "choeur" ? etat.trouves : []}
        {toucher}
        lueur={lueurDe(etat)}
        affiner={exercice?.genre !== "nommer"}
        fige={exercice?.genre === "nommer" && exercice.premier ? [1] : []}
        {solution}
        noms={["la voix rouge", "la deuxième voix", "la troisième voix"]}
        {regler}
      />
      {#if etat.pause}
        <div class="voile">
          <div>
            {#if etat.partie === "choeur"}
              <h2>Neuf hauteurs trouvées</h2>
              <p>
                Maintenant sans le son : quatre voix vont glisser, l'une après l'autre. Ramenez-les
                à l'œil.
              </p>
            {:else}
              <h2>Plus qu'une étape</h2>
              <p>
                Une seule barre, neuf hauteurs demandées. Un lâcher chacune, sans rien affiner :
                visez du mieux que vous pouvez.
              </p>
            {/if}
            <button class="principal" onclick={suite}>Continuer</button>
          </div>
        </div>
      {/if}
    </div>
    {#if libre}
      <details class="reglages" open>
        <summary>Le toucher</summary>
        <div>
          <label for="marge"
            >Marge
            <select id="marge" bind:value={toucher.marge}>
              {#each [10, 15, 20, 25] as m (m)}<option value={m}>{m} cents</option>{/each}
            </select>
          </label>
          <label for="cran"
            >Cran
            <select id="cran" bind:value={toucher.cran}>
              {#each [1, 2, 3, 5] as c (c)}<option value={c}>{c} cents</option>{/each}
            </select>
          </label>
          <label for="cadence"
            >Bouton tenu
            <select id="cadence" bind:value={toucher.cadence}>
              {#each [5, 8, 12, 20] as c (c)}<option value={c}>{c} par s</option>{/each}
            </select>
          </label>
          <label for="timbre"
            >Timbre
            <select id="timbre" bind:value={timbre}>
              <option value="m">bouche fermée</option>
              <option value="o">« o »</option>
              <option value="a">« a », celui d'avant</option>
            </select>
          </label>
          <label class="case" for="esquisse">
            <input id="esquisse" type="checkbox" bind:checked={toucher.esquisse} /> Arc en pointillé quand
            on est près
          </label>
          <label class="case" for="direct">
            <input id="direct" type="checkbox" bind:checked={toucher.enDirect} /> Répondre pendant qu'on
            tire
          </label>
        </div>
      </details>
    {/if}
  {:else if bilan}
    <section class="page">
      <h1>Vos mesures</h1>
      <dl>
        <div>
          <dt>Erreur de l'œil</dt>
          <dd>
            {bilan.oeil.part === null
              ? "—"
              : `${(100 * bilan.oeil.part).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`}
          </dd>
        </div>
        <div>
          <dt>Premiers lâchers proches</dt>
          <dd>{bilan.premiers.battent} sur {bilan.premiers.nombre}</dd>
        </div>
        <div>
          <dt>Placer une voix qui entre</dt>
          <dd>{s(bilan.viser.duree)}</dd>
        </div>
        <div>
          <dt>Ramener une voix, avec le son</dt>
          <dd>{s(bilan.affiner.duree)}</dd>
        </div>
        <div>
          <dt>Ramener une voix, sans le son</dt>
          <dd>{s(bilan.muet.duree)}</dd>
        </div>
      </dl>
      {#each QUESTIONS as q (q.cle)}
        <fieldset>
          <legend>{q.titre}</legend>
          {#each q.choix as c (c)}
            <label for="{q.cle}-{c}">
              <input
                id="{q.cle}-{c}"
                type="radio"
                name={q.cle}
                value={c}
                bind:group={reponses[q.cle]}
              />
              {c}
            </label>
          {/each}
        </fieldset>
      {/each}
      <label class="remarque" for="remarque"
        >Autre chose à dire ?
        <textarea id="remarque" rows="3" bind:value={reponses.remarque}></textarea>
      </label>
      <div class="actions">
        <button class="principal" onclick={copier}>Copier le bilan</button>
        <button onclick={essayer}>Essayer un autre toucher</button>
      </div>
      <p aria-live="polite">{copie}</p>
      <textarea
        class="texte"
        bind:this={zone}
        readonly
        rows="11"
        aria-label="Le bilan"
        value={texte}></textarea>
    </section>
  {/if}
</main>

<style>
  :global(html),
  :global(body) {
    height: 100%;
    margin: 0;
    background: #0f1530;
    color-scheme: dark;
  }
  :global(#jouet) {
    height: 100%;
  }
  main {
    box-sizing: border-box;
    height: 100%;
    color: var(--craie);
    background: var(--pierre);
    font: 17px/1.5 var(--police);
  }
  main :global(*) {
    box-sizing: border-box;
  }
  .jeu {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    max-width: 760px;
    margin: 0 auto;
  }
  .bilan,
  .accueil {
    height: auto;
    min-height: 100%;
  }
  .page {
    display: grid;
    gap: 16px;
    max-width: 620px;
    margin: 0 auto;
    padding: 28px 18px 40px;
  }
  h1,
  h2 {
    margin: 0;
    font-weight: 600;
    line-height: 1.1;
    text-wrap: balance;
  }
  h1 {
    font-size: 36px;
  }
  h2 {
    font-size: 26px;
  }
  p,
  dl {
    margin: 0;
  }
  .image {
    width: 100%;
    max-height: 34vh;
    padding-top: 12px;
    border-bottom: 10px solid var(--joint);
    background: var(--pierre-claire);
    overflow: visible;
  }
  .arc {
    fill: none;
    stroke: var(--or);
    stroke-width: 1.6;
  }
  header {
    display: grid;
    gap: 6px;
    padding: 10px 14px;
  }
  .consigne {
    min-height: 3em;
    display: grid;
    align-items: center;
    text-wrap: balance;
  }
  .barre-outils button {
    padding: 6px 12px;
  }
  .barre-outils {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .points {
    display: flex;
    gap: 4px;
    margin-right: auto;
  }
  .points i {
    width: 10px;
    height: 10px;
    border: 1.5px solid var(--craie-pale);
    border-radius: 50%;
  }
  .points .plein {
    border-color: var(--or);
    background: var(--or);
  }
  .scene {
    position: relative;
    min-height: 0;
  }
  .voile {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgb(15 21 48 / 0.9);
  }
  .voile > div {
    display: grid;
    gap: 14px;
    max-width: 420px;
  }
  button {
    min-height: 44px;
    padding: 6px 14px;
    border: 1px solid var(--craie-pale);
    border-radius: 6px;
    background: var(--pierre-claire);
    color: var(--craie);
    font: inherit;
    font-size: 16px;
    cursor: pointer;
    touch-action: manipulation;
  }
  button:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .principal {
    justify-self: start;
    border-color: var(--or);
    background: var(--or);
    color: var(--pierre);
    font-weight: 600;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible,
  summary:focus-visible {
    outline: 2px solid var(--or);
    outline-offset: 2px;
  }
  dl {
    display: grid;
    gap: 1px;
    background: var(--joint);
  }
  dl > div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding: 9px 0;
    background: var(--pierre);
  }
  dd {
    margin: 0;
    font-size: 22px;
    white-space: nowrap;
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    padding: 0;
    font-weight: 600;
  }
  fieldset label,
  .case {
    display: flex;
    gap: 8px;
    align-items: center;
    min-height: 44px;
  }
  input {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--or);
  }
  textarea,
  select {
    width: 100%;
    padding: 9px 10px;
    border: 1px solid var(--craie-pale);
    border-radius: 6px;
    background: var(--pierre-claire);
    color: var(--craie);
    font: inherit;
    font-size: 16px;
  }
  .texte {
    font-size: 14px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .reglages {
    max-height: 40vh;
    overflow: auto;
    padding: 8px 14px 12px;
    background: var(--pierre);
  }
  summary {
    min-height: 36px;
    cursor: pointer;
  }
  .reglages > div {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
    gap: 4px 10px;
    font-size: 15px;
  }
  .case {
    grid-column: 1 / -1;
  }
</style>
