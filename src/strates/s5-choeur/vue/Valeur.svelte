<script lang="ts">
  // Les Voix venues, à l'écran de fouille (docs/strates/strate-5.md, § 9) : un vitrail doré dans un morceau
  // de la nef, et à côté, en pointillé, celle qu'il faudrait pour un point de plus. Le mur y est bâti comme
  // dans la nef, en assises hautes comme la première barre : le rapport se lit à l'œil, sans un chiffre.
  import type { ProprietesValeur } from "../../../noyau/logique/types";
  import { textes } from "../textes.fr";
  import { VARIABLES } from "./theme";

  let { valeur, suivant, visee }: ProprietesValeur = $props();

  const HAUTEUR = 148;
  const SOL = HAUTEUR - 6;
  /** La barre qu'il faudrait laisse voir le mur au-dessus d'elle. */
  const PLEINE = 122;
  const LARGE = 52;
  /** Le mur dépasse la page la plus large ; ce qui dépasse est coupé. */
  const PIERRES = 24;

  /** La hauteur de la barre des Voix venues, et donc d'une assise. */
  const assise = $derived(PLEINE * Math.min(1, Math.max(0.04, valeur / suivant)));
  const haut = $derived(visee ? PLEINE : assise);
  const assises = $derived(Math.ceil(SOL / assise));
  const loin = $derived(suivant / valeur);
  const mots = $derived(
    textes[visee ? "valeur.visee" : loin < 1.5 ? "valeur.presque" : "valeur.loin"]!,
  );
</script>

<div style={VARIABLES} role="img" aria-label={mots}>
  <svg height={HAUTEUR} aria-hidden="true">
    {#each { length: assises }, k (k)}
      {@const y = SOL - (k + 1) * assise}
      {#each { length: PIERRES }, m (m)}
        <rect
          class="pierre"
          x={(m - (k % 2) / 2) * 64 + 1}
          {y}
          width="62"
          height={assise}
          opacity={((k * 37 + m * 53) % 17) / 16}
        />
      {/each}
      <path class="joint" d="M0 {y}H2000" />
    {/each}
    <svg x="50%" overflow="visible">
      <rect
        class={visee ? "visee" : "venue"}
        x={-LARGE / 2}
        width={LARGE}
        y={SOL - haut}
        height={haut}
        rx="2"
      />
      {#if !visee}
        <defs>
          <pattern
            id="plombs-valeur"
            width="13"
            height="19"
            x={LARGE / 2}
            y={SOL - haut}
            patternUnits="userSpaceOnUse"
          >
            <path class="plomb" d="M0 9.5L6.5 0L13 9.5L6.5 19Z" />
          </pattern>
        </defs>
        <rect
          x={-LARGE / 2}
          width={LARGE}
          y={SOL - haut}
          height={haut}
          fill="url(#plombs-valeur)"
        />
        <rect class="arete" x={-LARGE / 2} width={LARGE} y={SOL - haut} height="3" rx="1" />
      {/if}
    </svg>
    <path class="dalle" d="M0 {SOL}H2000V{HAUTEUR}H0Z" />
  </svg>
</div>

<style>
  div {
    background: var(--pierre);
  }
  svg {
    display: block;
    width: 100%;
  }
  .joint {
    fill: none;
    stroke: var(--joint-vif);
    stroke-width: 2;
  }
  .pierre {
    fill: var(--pierre-claire);
  }
  .plomb {
    fill: white;
    fill-opacity: 0.12;
    stroke: var(--plomb);
    stroke-width: 1.8;
  }
  .venue {
    fill: var(--or);
  }
  .arete {
    fill: var(--craie);
  }
  /* Ce qu'il faudrait, et qui n'est pas là : le pointillé des esquisses. */
  .visee {
    fill: var(--nuit);
    fill-opacity: 0.55;
    stroke: var(--craie);
    stroke-width: 2;
    stroke-dasharray: 6 5;
    animation: paraitre 1ms var(--delai-visee, 0ms) both;
  }
  @keyframes paraitre {
    from {
      opacity: 0;
    }
  }
  .dalle {
    fill: var(--moulure);
  }
</style>
