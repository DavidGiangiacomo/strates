<script lang="ts">
  // Le porche, la nuit (docs/strates/strate-5.md, § 6) : une flamme par personne qui attend d'entrer.
  import { PLACES } from "./flammes";

  let { nombre }: { nombre: number } = $props();
</script>

<div class="porte" aria-hidden="true">
  <!-- L'arc s'étire avec la porte ; son trait garde son épaisseur. -->
  <svg viewBox="0 0 100 300" preserveAspectRatio="none">
    <path class="nuit" d="M3 300V84Q5 34 50 4Q95 34 97 84V300Z" />
    <path class="moulure" d="M3 300V84Q5 34 50 4Q95 34 97 84V300" />
  </svg>
  <div class="foule">
    {#each PLACES as { x, y }, i (i)}
      <i
        class:la={i < nombre}
        style:left="{100 * x}%"
        style:top="{100 * y}%"
        style:--taille={0.7 + 0.5 * y}
        style:--retard="{-((i * 0.37) % 2.6)}s"
      ></i>
    {/each}
  </div>
</div>

<style>
  .porte {
    position: relative;
    min-height: 0;
  }
  svg {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }
  .nuit {
    fill: var(--nuit);
  }
  .moulure {
    fill: none;
    stroke: var(--moulure);
    stroke-width: 6;
    vector-effect: non-scaling-stroke;
  }
  .foule {
    position: absolute;
    inset: 34% 12% 5%;
  }
  i {
    position: absolute;
    width: 4px;
    height: 7px;
    margin: -3.5px -2px;
    border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
    background: var(--flamme);
    box-shadow: 0 0 9px 3px rgb(242 197 82 / 0.32);
    transform: scale(var(--taille));
    opacity: 0;
    transition: opacity 0.9s;
  }
  i.la {
    opacity: 0.95;
  }
  @media (prefers-reduced-motion: no-preference) {
    i.la {
      animation: trembler 2.6s var(--retard) ease-in-out infinite;
    }
  }
  @keyframes trembler {
    50% {
      opacity: 0.68;
    }
  }
  @media (max-width: 700px) {
    /* Une frise, au-dessus des jauges. */
    svg {
      display: none;
    }
    .porte {
      background: var(--nuit);
    }
    .foule {
      inset: 22% 2% 18%;
    }
  }
</style>
