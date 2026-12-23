<script lang="ts">
  // L'aide du chœur (docs/strates/strate-5.md, § 11) : cinq dessins, chacun sur une indication, comme
  // on montre un geste avant de chanter. Les vitraux y sont coupés au pied : aucun rapport ne s'y
  // mesure. Elle ne dit rien de la lueur, ni de la foule.
  import { VITRAUX } from "./theme";

  let { o }: { o: (cle: string) => string } = $props();

  interface Verre {
    x: number;
    /** Son sommet : plus il est petit, plus la barre est haute. */
    y: number;
    l?: number;
    teinte: number;
    terne?: boolean;
    /** Elle bat : son sommet se dédouble, ou se hachure pour qui veut moins de mouvement. */
    bat?: boolean;
  }
  /** Chaque dessin : ses vitraux, et le trait qui dit le geste. */
  const DESSINS: readonly {
    cle: string;
    verres: readonly Verre[];
    arc?: string;
    geste?: string;
    esquisse?: string;
    flammes?: readonly (readonly [number, number])[];
  }[] = [
    {
      cle: "regler",
      verres: [{ x: 66, y: 45, teinte: 1 }],
      geste: "M96 40L103 33L110 40M96 52L103 59L110 52",
    },
    {
      cle: "juste",
      verres: [
        { x: 30, y: 58, teinte: 0 },
        { x: 70, y: 37, teinte: 2 },
      ],
      arc: "M30 58Q34 20 52 20Q68 20 70 37",
      flammes: [
        [98, 74],
        [107, 62],
        [115, 77],
        [122, 66],
        [111, 48],
      ],
    },
    {
      cle: "presque",
      verres: [
        { x: 42, y: 60, teinte: 0, bat: true },
        { x: 88, y: 34, teinte: 3, bat: true },
      ],
    },
    {
      cle: "elargir",
      verres: [{ x: 66, y: 38, l: 42, teinte: 5, bat: true }],
      geste: "M33 58L25 65L33 72M99 58L107 65L99 72",
    },
    {
      cle: "terne",
      verres: [
        { x: 30, y: 52, teinte: 1 },
        { x: 70, y: 66, teinte: 4, terne: true },
      ],
      esquisse: "M57 90V28H83V90",
      geste: "M99 62L106 55L113 62M106 56V76",
    },
  ];
</script>

<ol>
  {#each DESSINS as d (d.cle)}
    <li data-dessin={d.cle}>
      <svg viewBox="0 0 132 90" aria-hidden="true">
        <defs>
          <pattern id="plombs-{d.cle}" width="13" height="19" patternUnits="userSpaceOnUse">
            <path class="plomb" d="M0 9.5L6.5 0L13 9.5L6.5 19Z" />
          </pattern>
        </defs>
        {#if d.esquisse}<path class="esquisse" d={d.esquisse} />{/if}
        {#each d.verres as { x, y, l = 26, teinte, terne, bat }, i (i)}
          <rect
            class="verre"
            class:terne
            x={x - l / 2}
            {y}
            width={l}
            height={90 - y}
            fill={VITRAUX[teinte]}
          />
          <rect x={x - l / 2} {y} width={l} height={90 - y} fill="url(#plombs-{d.cle})" />
          <rect class="arete" class:terne x={x - l / 2} {y} width={l} height="2.5" rx="1" />
          {#if bat}
            <rect
              class="double"
              x={x - l / 2}
              y={y - 7}
              width={l}
              height="2.5"
              fill={VITRAUX[teinte]}
            />
            <path
              class="hachure"
              d={[0, 1, 2]
                .map((k) => `M${x - l / 2} ${y + 8 + 5 * k}L${x + l / 2} ${y + 5 + 5 * k}`)
                .join("")}
            />
          {/if}
        {/each}
        {#if d.arc}<path class="arc" d={d.arc} />{/if}
        {#if d.geste}<path class="geste" d={d.geste} />{/if}
        {#each d.flammes ?? [] as [x, y], i (i)}
          <ellipse class="flamme" cx={x} cy={y} rx="2" ry="3.4" />
        {/each}
      </svg>
      <span>{o(`aide.${d.cle}`)}</span>
    </li>
  {/each}
</ol>

<style>
  ol {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
    gap: 14px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    align-content: start;
    gap: 8px;
    text-align: center;
  }
  svg {
    display: block;
    width: 100%;
    background: var(--nuit);
    border-bottom: 3px solid var(--moulure);
  }
  .plomb {
    fill: white;
    fill-opacity: 0.1;
    stroke: var(--plomb);
    stroke-width: 1.7;
  }
  .verre.terne {
    opacity: 0.36;
  }
  .arete {
    fill: var(--craie);
  }
  .arete.terne {
    opacity: 0.45;
  }
  .hachure {
    display: none;
    fill: none;
    stroke: var(--craie);
    stroke-width: 1.4;
  }
  /* On montre ce que la nef montre : un sommet qui tremble, ou des hachures. */
  @media (prefers-reduced-motion: reduce) {
    .double {
      display: none;
    }
    .hachure {
      display: block;
    }
  }
  .arc,
  .geste,
  .esquisse {
    fill: none;
    stroke: var(--or);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .geste {
    stroke: var(--craie);
    stroke-width: 2.4;
  }
  .esquisse {
    stroke: var(--craie-pale);
    stroke-dasharray: 2 6;
  }
  .flamme {
    fill: var(--flamme);
  }
  /* Sur un écran étroit, chaque dessin a sa ligne, et son indication à droite. */
  @media (max-width: 700px) {
    ol {
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }
    li {
      grid-template-columns: 6.5rem minmax(0, 1fr);
      align-items: center;
      gap: 12px;
      text-align: left;
    }
  }
</style>
