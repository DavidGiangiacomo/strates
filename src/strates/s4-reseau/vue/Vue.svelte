<script lang="ts">
  // Le réseau (fiche, § 6) : un plan dessiné sur un mur de calcaire appareillé. Les sources en haut,
  // dans leurs vasques ; les bassins au milieu, chacun avec sa jauge, une colonne graduée sur l'émail,
  // de son niveau de service à son bord, et son déversoir qui écume quand il déborde ; la ville en
  // bas. Les conduites posées sont des tubes de plomb, d'autant plus épais que leur calibre est fort,
  // où l'eau coule d'autant plus vite qu'elles sont chargées ; une conduite pleine est en double trait.
  // Les tracés libres sont en pointillés, avec leur prix. Un clic sur un tracé libre, ou Entrée, pose
  // la conduite ; sur une conduite posée, il ouvre son regard, une plaque posée sur le plan à son pied :
  // son débit, « élargir », et sa vanne. Au clavier, la tabulation passe de nœud en nœud, puis aux
  // conduites ; R relie, E élargit, V ferme la vanne d'un quart, et Maj+V l'ouvre. Sous le plan, la
  // ville et ses chiffres ; à droite, le carnet de relevés, une page réglée, la ligne la plus récente
  // en haut. Les nombres s'écrivent en entier, les milliers séparés d'un point, et se disent sans
  // séparateur aux lecteurs d'écran. Tant qu'ils sont opaques, les noms du plan, les unités et le
  // goulot s'écrivent en glyphes, et la vanne se dessine en quarts de disque, sans légende (§ 7).
  // On entend l'eau des conduites, les bassins qui montent et les déversoirs de leur côté du plan, la
  // voûte de la citerne, la vanne, la pose et la mine du carnet (`sons.ts`).
  import { untrack } from "svelte";
  import type { ProprietesVue } from "../../../noyau/logique/types";
  import {
    aPlein,
    cleDeLigne,
    conduite,
    contenance,
    debitPlein,
    debitSource,
    ecrireLigne,
    enService,
    nomDe,
    paru,
    pleinsEcrits,
    porte,
    prixDe,
    reliable,
    sortiesDe,
    type ActionReseau,
    type Conduite,
    type EtatReseau,
    type IdNoeud,
    type LigneCarnet,
    type Ouverture,
  } from "../logique";
  import { formaterMuids, formaterPouces, pourLecteur, remplir } from "../logique/notation";
  import { masquer, QUARTS } from "../logique/opacite";
  import {
    BASSINS,
    capacite,
    EPSILON,
    IDS_SOURCES,
    OPAQUES,
    OUVERTURES,
    trace,
    TRACES,
    type IdSource,
  } from "../logique/regles";
  import {
    BASSIN,
    bouts,
    duree,
    epaisseur,
    ARCADE,
    filet,
    GRADUATIONS,
    HAUTEUR,
    LARGEUR,
    niveau,
    placeRegard,
    POSITIONS,
    RAYON_SOURCE,
    SERVICE,
    VILLE,
  } from "./plan";
  import {
    AMBIANCES,
    crans,
    FONDUS,
    mine,
    plomb,
    volumesAmbiances,
    type AmbianceReseau,
  } from "./sons";
  import { VARIABLES } from "./theme";

  let { etat, agir, o, lisible, mode, noyau, son }: ProprietesVue<EtatReseau, ActionReseau> =
    $props();

  /** Les lignes du carnet que la vue montre. */
  const LIGNES = 10;

  // Pendant la remontée, le plan se montre, et rien ne s'y fait.
  const actif = $derived(mode === "jeu");
  /** La conduite dont le regard est ouvert. */
  let choisie = $state<number | null>(null);

  // La notice (fiche, § 11) : une page courte, qui constate les règles. L'ouvrir est noté, pour
  // l'acte « sans aide » ; à l'ouverture, le focus va à la page, et Échap la referme.
  const NOTICE = ["eau", "calibre", "partage", "bassin", "mesures"] as const;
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
  $effect(() => {
    if (aideOuverte) pageAide?.focus();
  });
  /** Échap referme la notice, sinon le regard. */
  function touche(e: KeyboardEvent): void {
    if (e.key !== "Escape") return;
    if (aideOuverte) refermerAide();
    else choisie = null;
  }
  const regard = $derived(choisie === null ? undefined : conduite(etat, choisie));

  /** Les éléments encore opaques (§ 7) : leurs mots s'écrivent en glyphes. */
  const opaques = $derived(new Set(Object.values(OPAQUES).filter((e) => !lisible(e))));
  /** Un texte, ses mots opaques changés en glyphes ; les nombres restent. */
  const m = (texte: string) => masquer(texte, opaques);
  const t = (cle: string, valeurs: Record<string, string> = {}) => remplir(m(o(cle)), valeurs);
  const nom = (n: IdNoeud) => m(nomDe(etat, n));
  const pouces = (x: number) => m(formaterPouces(x));
  const muids = (x: number) => m(formaterMuids(x));

  /** Les tracés qu'on voit : ceux dont les deux bouts ont paru. */
  const traces = $derived(TRACES.filter((tr) => paru(etat, tr.de) && paru(etat, tr.vers)));
  const sources = $derived(IDS_SOURCES.filter((k) => paru(etat, `source${k}`)));
  // Le débit plein des sources, écrit par un objet d'en haut avant qu'on les relie (§ 8). Avec la
  // vanne qui compte, les sources qui n'ont pas encore paru sont marquées d'un trait pâle, à leur
  // place, sans leurs tracés ni leurs bassins.
  const pleins = $derived(new Set(pleinsEcrits(etat)));
  const pressenties = $derived(
    IDS_SOURCES.filter((k) => pleins.has(k) && !paru(etat, `source${k}`)),
  );
  const plein = (k: IdSource) => pouces(debitPlein(etat, k));
  /** Une source qui n'est pas reliée, telle que le lecteur d'écran la dit. */
  const sourceLibre = (k: IdSource) =>
    pleins.has(k)
      ? pourLecteur(t("source.plein", { noeud: nom(`source${k}`), debit: plein(k) }))
      : t("source.sansDebit", { noeud: nom(`source${k}`) });
  const bassins = $derived(BASSINS.filter((b) => paru(etat, b)));
  const lignes = $derived(etat.carnet.slice(-LIGNES).reverse());

  /** Le débit d'une conduite au dernier instant. */
  const debit = (c: Conduite) => etat.debits[c.trace] ?? 0;
  /** La part de ce qu'elle peut porter qui y passe. */
  const part = (c: Conduite) => (porte(c) > 0 ? Math.min(1, debit(c) / porte(c)) : 0);
  /** Une conduite est pleine quand elle porte tout ce qu'elle peut. */
  const pleine = (c: Conduite) => porte(c) > 0 && debit(c) >= porte(c) * (1 - 1e-6);
  /** La part de sa contenance que l'eau occupe, au-dessus du niveau de service. */
  function remplissage(n: IdNoeud): number {
    const c = contenance(etat, n);
    const a = etat.attente[n] ?? 0;
    return c > 0 ? Math.min(1, a / c) : a > 0 ? 1 : 0;
  }
  const monte = (n: IdNoeud) => etat.montees[n] !== undefined;
  /**
   * Son déversoir coule : il a débordé pendant sa montée, et monte encore. Plein, il le reste, et sa
   * jauge est au bord.
   */
  const deborde = (n: IdNoeud) => monte(n) && etat.signales.includes(n);

  /**
   * Un nœud, tel que le lecteur d'écran le dit (§ 6) : son nom, son débit pour une source, s'il monte
   * ou déborde, et ses sorties pleines. « Bassin haut, monte, deux sorties pleines ».
   */
  function direNoeud(n: IdNoeud, debitEcrit?: string): string {
    const morceaux = [nom(n)];
    if (debitEcrit) morceaux.push(debitEcrit);
    if (deborde(n)) morceaux.push(o("etat.deborde"));
    else if (monte(n)) morceaux.push(o("etat.monte"));
    const pleines = sortiesDe(etat, n).filter(pleine).length;
    if (pleines === 1) morceaux.push(o("sorties.une"));
    else if (pleines > 1) morceaux.push(o("sorties.deux"));
    return pourLecteur(morceaux.join(", "));
  }

  /** Ouvre le regard d'une conduite posée, ou pose celle d'un tracé libre. */
  function geste(numero: number): void {
    if (!actif) return;
    if (conduite(etat, numero)) {
      choisie = choisie === numero ? null : numero;
    } else if (reliable(etat, numero)) {
      agir({ type: "relier", trace: numero });
      choisie = numero;
    } else return;
    // Le premier regard ouvert lève les unités (§ 7) : il donne un débit sur ce que la conduite porte.
    if (choisie !== null && !lisible(OPAQUES.unites)) agir({ type: "regarder" });
  }

  /**
   * Le clavier sur un tracé (§ 6) : Entrée ouvre le regard, ou pose la conduite ; R relie, E élargit,
   * V ferme la vanne d'un quart, et Maj+V l'ouvre d'un quart.
   */
  function clavier(e: KeyboardEvent, numero: number): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const c = conduite(etat, numero);
    const lettre = e.key.toLowerCase();
    if (e.key === "Enter" || e.key === " ") geste(numero);
    else if (lettre === "r" && !c) geste(numero);
    else if (lettre === "e" && c) elargir(numero);
    else if (lettre === "v" && c) {
      const x = Math.min(1, Math.max(0, c.vanne + (e.shiftKey ? 0.25 : -0.25))) as Ouverture;
      if (x !== c.vanne) vanne(numero, x);
    } else return;
    e.preventDefault();
  }

  function elargir(numero: number): void {
    const prix = prixDe(etat, numero);
    if (actif && prix !== null && etat.caisse + EPSILON >= prix) {
      agir({ type: "elargir", trace: numero });
    }
  }

  function vanne(numero: number, ouverture: Ouverture): void {
    if (actif) agir({ type: "vanne", trace: numero, ouverture });
  }

  /** Le prix écrit, ou « au plus large ». */
  function prixEcrit(numero: number): string | null {
    const p = prixDe(etat, numero);
    return p === null ? null : muids(p);
  }

  /** Un tracé, tel que le lecteur d'écran le dit, sa vanne comprise quand son rôle est levé. */
  function etiquette(numero: number): string {
    const tr = trace(numero)!;
    const c = conduite(etat, numero);
    const de = nom(tr.de);
    const vers = nom(tr.vers);
    if (!c) {
      return pourLecteur(
        t("plan.libre", {
          conduite: String(numero),
          de,
          vers,
          prix: prixEcrit(numero) ?? "",
        }),
      );
    }
    const pose = t("plan.pose", {
      conduite: String(numero),
      de,
      vers,
      debit: pouces(debit(c)),
      capacite: pouces(porte(c)),
    });
    const ouverture = opaques.has(OPAQUES.vanne)
      ? ""
      : `, ${t("plan.vanne", { ouverture: libelleOuverture(c.vanne) })}`;
    return pourLecteur(`${pose}${ouverture}.`);
  }

  /** Une ligne du carnet, ses nombres écrits, à travers l'opacité. */
  const ligne = (l: LigneCarnet) => ecrireLigne(etat, l, o(cleDeLigne(l)), m);

  /** Une ouverture de la vanne : son mot, ou, tant que son rôle est opaque, un quart de disque. */
  const libelleOuverture = (x: Ouverture) =>
    opaques.has(OPAQUES.vanne) ? QUARTS[x * 4]! : o(`ouverture.${x * 4}`);
  /**
   * Le quart de disque dessiné : les caractères ◔ ◑ ◕ manquent à bien des polices, et la police de
   * repli n'en montre que la part noire. Le caractère reste, sans se voir, pour les lecteurs.
   */
  const secteur = (f: number, cx = 8, cy = 8, r = 6) => {
    const a = 2 * Math.PI * f;
    const x = (cx + r * Math.sin(a)).toFixed(3);
    const y = (cy - r * Math.cos(a)).toFixed(3);
    return `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y} Z`;
  };
  const recoit = $derived(pouces(etat.recoit));
  const sourceDebit = (k: IdSource) => pouces(debitSource(etat, k));
  const surTrace = (numero: number) => {
    const { x1, y1, x2, y2 } = bouts(trace(numero)!.de, trace(numero)!.vers);
    return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  };
  const place = $derived(choisie === null ? null : placeRegard(surTrace(choisie)));

  // ——— Le son (fiche, § 6)

  // Les boucles suivent l'état du réseau : l'eau des conduites, celle des bassins qui montent et des
  // déversoirs, de leur côté du plan, et la voûte. Chacune n'est réglée que quand son volume change.
  const volumes = $derived(volumesAmbiances(etat));
  const reglees: Partial<Record<AmbianceReseau, number>> = {};
  $effect(() => {
    const v = volumes;
    untrack(() => {
      for (const nom of AMBIANCES) {
        if ((reglees[nom] ?? 0) === v[nom]) continue;
        reglees[nom] = v[nom];
        son.ambiance(nom, { volume: v[nom], fondu: FONDUS[nom] });
      }
    });
  });

  // Une conduite posée ou élargie sonne la pierre et le plomb ; une vanne tournée grince, un cran
  // par quart. Ce qui était là au montage de la vue ne sonne pas.
  const poses = $derived(etat.conduites.map((c) => `${c.trace}:${c.calibre}:${c.vanne}`).join(" "));
  let connues = untrack(() => new Map(etat.conduites.map((c) => [c.trace, { ...c }])));
  $effect(() => {
    void poses;
    untrack(() => {
      for (const c of etat.conduites) {
        const avant = connues.get(c.trace);
        if (!avant || c.calibre > avant.calibre) son.jouer("plomb", plomb(c.calibre, c.trace));
        if (avant && c.vanne !== avant.vanne) {
          for (const reglage of crans(avant.vanne, c.vanne, c.trace)) {
            son.jouer("grincement", reglage);
          }
        }
      }
      connues = new Map(etat.conduites.map((c) => [c.trace, { ...c }]));
    });
  });

  // Une ligne au carnet : la mine de plomb, une fois, même si plusieurs s'écrivent à la fois.
  let ecritesEntendues = untrack(() => etat.ecrites);
  $effect(() => {
    const ecrites = etat.ecrites;
    if (ecrites <= ecritesEntendues) return;
    ecritesEntendues = ecrites;
    untrack(() => son.jouer("mine", mine(ecrites)));
  });
</script>

<svelte:window onkeydown={touche} />

<section class="reseau" style={VARIABLES} aria-label={o("plan")}>
  <div class="pages">
    <div class="colonne">
      <div class="plan">
        <div class="cadre">
          <svg viewBox="0 0 {LARGEUR} {HAUTEUR}" preserveAspectRatio="xMidYMid meet">
            <!-- La ville : une arcade de pierre, où les routes se jettent. -->
            <g class="ville" aria-hidden="true">
              <rect x={VILLE.x} y={VILLE.y} width={VILLE.largeur} height={VILLE.hauteur} />
              <path class="arcade" d={ARCADE} />
              <text class="nom" x={POSITIONS.ville.x} y={VILLE.y + 29}>{nom("ville")}</text>
            </g>

            <!-- Les nœuds d'abord : la tabulation passe de l'un à l'autre, puis aux conduites (§ 6).
                 Ils ne se cliquent pas ; on s'y arrête pour les entendre. -->
            {#each sources as k (k)}
              {@const n = `source${k}` as IdNoeud}
              {@const p = POSITIONS[n]}
              {@const reliee = etat.reliees[k] !== undefined}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
              <g
                class="source"
                data-source={k}
                class:reliee
                class:monte={monte(n)}
                role="img"
                tabindex="0"
                aria-label={reliee ? direNoeud(n, sourceDebit(k)) : sourceLibre(k)}
              >
                <circle class="vasque" cx={p.x} cy={p.y} r={RAYON_SOURCE} />
                <text class="nom" x={p.x} y={p.y - RAYON_SOURCE - 8} aria-hidden="true"
                  >{nom(n)}</text
                >
                {#if pleins.has(k)}
                  <text class="plein" x={p.x} y={p.y - RAYON_SOURCE - 26} aria-hidden="true"
                    >{plein(k)}</text
                  >
                {/if}
                {#if reliee}
                  <!-- À plein, un disque ; pendant sa montée, un demi-disque. -->
                  <g class="debit" class:aplein={aPlein(etat, k)} aria-hidden="true">
                    <circle cx={p.x} cy={p.y} r="8" />
                    {#if aPlein(etat, k)}
                      <circle class="dedans" cx={p.x} cy={p.y} r="8" />
                    {:else}
                      <path class="dedans" d={secteur(0.5, p.x, p.y, 8)} />
                    {/if}
                  </g>
                {/if}
                {#if deborde(n)}
                  <g class="deversoir" aria-hidden="true">
                    <path
                      d="M {p.x - RAYON_SOURCE + 2} {p.y - 6} q -10 4 -12 18 M {p.x -
                        RAYON_SOURCE +
                        5} {p.y - 2} q -8 6 -8 18"
                    />
                    <circle cx={p.x - RAYON_SOURCE - 10} cy={p.y + 16} r="2.5" />
                    <circle cx={p.x - RAYON_SOURCE - 4} cy={p.y + 19} r="2" />
                  </g>
                {/if}
              </g>
            {/each}

            {#each pressenties as k (k)}
              {@const n = `source${k}` as IdNoeud}
              {@const p = POSITIONS[n]}
              <g
                class="source pressentie"
                role="img"
                aria-label={sourceLibre(k)}
                data-pressentie={k}
              >
                <circle class="vasque" cx={p.x} cy={p.y} r={RAYON_SOURCE} />
                <text class="nom" x={p.x} y={p.y - RAYON_SOURCE - 8} aria-hidden="true"
                  >{nom(n)}</text
                >
                <text class="plein" x={p.x} y={p.y - RAYON_SOURCE - 26} aria-hidden="true"
                  >{plein(k)}</text
                >
              </g>
            {/each}

            {#each bassins as b (b)}
              {@const p = POSITIONS[b]}
              {@const service = enService(etat, b)}
              {@const h = niveau(deborde(b) ? 1 : remplissage(b), service)}
              {@const x0 = p.x - BASSIN.largeur / 2}
              {@const y0 = p.y - BASSIN.hauteur / 2}
              {@const jx = x0 + BASSIN.largeur - 17}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
              <g
                class="bassin"
                class:service
                class:monte={monte(b)}
                data-bassin={b}
                role="img"
                tabindex="0"
                aria-label={direNoeud(b)}
              >
                <rect class="fond" x={x0} y={y0} width={BASSIN.largeur} height={BASSIN.hauteur} />
                <rect
                  class="eau"
                  x={x0}
                  y={y0}
                  width={BASSIN.largeur}
                  height={BASSIN.hauteur}
                  style:transform="scaleY({h})"
                />
                <!-- La jauge : une colonne graduée sur l'émail, son niveau de service, et son bord. -->
                <g class="jauge" aria-hidden="true">
                  <rect class="email" x={jx} y={y0 + 4} width="11" height={BASSIN.hauteur - 8} />
                  <rect
                    class="colonne-eau"
                    x={jx + 3}
                    y={y0 + 4}
                    width="5"
                    height={BASSIN.hauteur - 8}
                    style:transform="scaleY({h})"
                  />
                  {#each GRADUATIONS as g (g)}
                    {@const gy = y0 + 4 + (BASSIN.hauteur - 8) * (1 - g)}
                    <line x1={jx + 6} y1={gy} x2={jx + 11} y2={gy} />
                  {/each}
                  <line
                    class="service"
                    x1={jx - 4}
                    y1={y0 + 4 + (BASSIN.hauteur - 8) * (1 - SERVICE)}
                    x2={jx + 11}
                    y2={y0 + 4 + (BASSIN.hauteur - 8) * (1 - SERVICE)}
                  />
                  <line class="bord" x1={jx} y1={y0 + 4} x2={jx + 11} y2={y0 + 4} />
                </g>
                <rect
                  class="margelle"
                  x={x0}
                  y={y0}
                  width={BASSIN.largeur}
                  height={BASSIN.hauteur}
                />
                <text class="nom" x={p.x - 8} y={p.y - 8} aria-hidden="true">{nom(b)}</text>
                {#if monte(b)}
                  <!-- Une flèche qui monte : le bassin se dit autrement que par la couleur. -->
                  <path
                    class="fleche"
                    d="M {x0 + BASSIN.largeur - 11} {y0 - 6} v -14 m -5 5 l 5 -5 l 5 5"
                    aria-hidden="true"
                  />
                {/if}
                {#if deborde(b)}
                  <!-- Le déversoir écume, au bord gauche du bassin. -->
                  <g class="deversoir" aria-hidden="true">
                    <path
                      d="M {x0 + 2} {y0 + 2} q -12 2 -14 22 M {x0 + 2} {y0 + 8} q -8 4 -8 22 M {x0 +
                        2} {y0 + 14} q -4 6 -2 20"
                    />
                    <circle cx={x0 - 12} cy={y0 + 27} r="3" />
                    <circle cx={x0 - 6} cy={y0 + 32} r="2.5" />
                    <circle cx={x0 - 1} cy={y0 + 36} r="2" />
                  </g>
                {/if}
              </g>
            {/each}

            {#each traces as tr (tr.numero)}
              {@const c = conduite(etat, tr.numero)}
              {@const b = bouts(tr.de, tr.vers)}
              {@const mi = surTrace(tr.numero)}
              {@const couche = Math.abs(b.y2 - b.y1) < 1}
              {@const charge = c ? part(c) : 0}
              <g
                class="trace"
                class:pose={!!c}
                class:libre={!c}
                class:pleine={c ? pleine(c) : false}
                class:choisie={choisie === tr.numero}
                role="button"
                tabindex="0"
                data-trace={tr.numero}
                aria-label={etiquette(tr.numero)}
                aria-disabled={!actif || (!c && !reliable(etat, tr.numero))}
                onclick={() => geste(tr.numero)}
                onkeydown={(e) => clavier(e, tr.numero)}
              >
                <line class="prise" x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} />
                {#if c}
                  <line
                    class="tube"
                    x1={b.x1}
                    y1={b.y1}
                    x2={b.x2}
                    y2={b.y2}
                    stroke-width={epaisseur(c.calibre)}
                  />
                  {#if charge > 0}
                    <line
                      class="filet"
                      x1={b.x1}
                      y1={b.y1}
                      x2={b.x2}
                      y2={b.y2}
                      stroke-width={filet(c.calibre, charge)}
                      style:animation-duration="{duree(charge)}s"
                    />
                  {/if}
                  {#if pleine(c)}
                    <line
                      class="double"
                      x1={b.x1}
                      y1={b.y1}
                      x2={b.x2}
                      y2={b.y2}
                      stroke-width={1.5}
                    />
                  {/if}
                {:else}
                  <line class="pointille" x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} />
                {/if}
                <!-- Un raccourci couché porte son numéro au-dessus, son prix sous les bassins, que leur
                     cadre ne cache pas ; les autres, à droite. -->
                <text
                  class="numero"
                  class:centre={couche}
                  x={couche ? mi.x : mi.x + 10}
                  y={couche ? mi.y - 10 : mi.y - 6}
                  aria-hidden="true">{tr.numero}</text
                >
                {#if !c}
                  <text
                    class="prix"
                    class:centre={couche}
                    x={couche ? mi.x : mi.x + 10}
                    y={couche ? mi.y + 40 : mi.y + 14}
                    aria-hidden="true">{prixEcrit(tr.numero)}</text
                  >
                {/if}
              </g>
            {/each}
          </svg>
        </div>
      </div>
      {#if regard && place}
        {@const numero = regard.trace}
        <!-- Le regard : une plaque posée sur le plan, au pied de la conduite choisie ; sur un téléphone,
             sous le plan, hors de son défilement. -->
        <section
          class="regard"
          class:a-gauche={place.aGauche}
          class:au-dessus={place.auDessus}
          style:--x={place.x}
          style:--y={place.y}
          aria-labelledby="reseau-regard"
          aria-live="polite"
        >
          <header>
            <h2 id="reseau-regard">{o("regard")}</h2>
            <button
              type="button"
              class="fermer"
              aria-label={o("aide.fermer")}
              onclick={() => (choisie = null)}>×</button
            >
          </header>
          <p
            data-test="regard"
            aria-label={pourLecteur(
              t("regard.conduite", {
                conduite: String(numero),
                debit: pouces(debit(regard)),
                capacite: pouces(capacite(regard.calibre)),
              }),
            )}
          >
            {t("regard.conduite", {
              conduite: String(numero),
              debit: pouces(debit(regard)),
              capacite: pouces(capacite(regard.calibre)),
            })}
          </p>
          {#if !opaques.has(OPAQUES.vanne)}
            <p>{t("regard.vanne", { ouverture: libelleOuverture(regard.vanne) })}</p>
          {/if}
          <p class="gestes">
            {#if prixDe(etat, numero) === null}
              <span>{o("geste.auPlusLarge")}</span>
            {:else}
              <button
                type="button"
                data-test="elargir"
                disabled={!actif || etat.caisse + EPSILON < prixDe(etat, numero)!}
                onclick={() => elargir(numero)}
                aria-label={pourLecteur(t("geste.elargir", { prix: prixEcrit(numero)! }))}
                >{t("geste.elargir", { prix: prixEcrit(numero)! })}</button
              >
            {/if}
          </p>
          <fieldset class="vanne" disabled={!actif}>
            {#if !opaques.has(OPAQUES.vanne)}<legend>{o("vanne")}</legend>{/if}
            {#each OUVERTURES as x (x)}
              <label>
                <input
                  type="radio"
                  name="vanne-{numero}"
                  checked={regard.vanne === x}
                  onchange={() => vanne(numero, x)}
                />
                {#if opaques.has(OPAQUES.vanne)}
                  <svg class="quart" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6" />
                    {#if x === 1}<circle class="plein" cx="8" cy="8" r="6" />
                    {:else if x > 0}<path class="plein" d={secteur(x)} />{/if}
                  </svg>
                  <span class="lecteur">{libelleOuverture(x)}</span>
                {:else}
                  {libelleOuverture(x)}
                {/if}
              </label>
            {/each}
          </fieldset>
        </section>
      {/if}

      <!-- La ville, sous le plan : ce qu'elle reçoit, la provision et le compteur. -->
      <div class="chiffres" data-test="ville">
        <p data-test="recoit" aria-label={pourLecteur(t("ville.recoit", { debit: recoit }))}>
          {t("ville.recoit", { debit: recoit })}
        </p>
        <p>
          <span class="libelle">{o("provision")}</span>
          <strong aria-label={pourLecteur(muids(etat.caisse))}>{muids(etat.caisse)}</strong>
        </p>
        <p>
          <span class="libelle">{o("compteur")}</span>
          <strong aria-label={pourLecteur(muids(etat.recu))}>{muids(etat.recu)}</strong>
        </p>
        <button
          type="button"
          class="lien-aide"
          bind:this={lienAide}
          aria-expanded={aideOuverte}
          aria-controls="aide-reseau"
          onclick={() => (aideOuverte ? refermerAide() : ouvrirAide())}
          data-test="lien-aide">{o("aide")}</button
        >
      </div>

      {#if aideOuverte}
        <div
          class="aide"
          id="aide-reseau"
          bind:this={pageAide}
          tabindex="-1"
          role="dialog"
          aria-labelledby="aide-titre"
          data-test="aide"
        >
          <h2 id="aide-titre">{o("aide.titre")}</h2>
          <dl>
            {#each NOTICE as partie (partie)}
              <dt>{m(o(`aide.${partie}.titre`))}</dt>
              <dd>{m(o(`aide.${partie}`))}</dd>
            {/each}
          </dl>
          <button type="button" class="refermer" onclick={refermerAide}>{o("aide.fermer")}</button>
        </div>
      {/if}
    </div>

    <aside class="carnet" aria-labelledby="reseau-carnet">
      <h2 id="reseau-carnet">{o("carnet")}</h2>
      <ol data-test="carnet">
        {#each lignes as l, i (etat.ecrites - i)}
          <li aria-live={i === 0 ? "polite" : undefined}>{ligne(l)}</li>
        {/each}
      </ol>
    </aside>
  </div>
</section>

<style>
  .reseau {
    background-color: var(--calcaire);
    background-image: var(--appareil);
    color: var(--encre);
    min-height: calc(100vh / var(--zoom, 1) - 24px);
    padding: 0.75rem 1rem 1.5rem;
    box-sizing: border-box;
    font-family: var(--police);
    font-style: italic;
    font-variant-numeric: tabular-nums lining-nums;
  }
  .pages {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(15rem, 1fr);
    gap: 1.25rem;
    align-items: start;
  }
  @media (max-width: 760px) {
    .pages {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  /* La colonne du plan : le regard s'y pose, en largeurs du plan (cqw), qui est aussi large qu'elle. */
  .colonne {
    position: relative;
    container-type: inline-size;
  }

  /* ——— Le plan. Sur un téléphone, il garde une taille lisible et défile en largeur, seul. */
  .plan {
    overflow-x: auto;
  }
  .cadre {
    position: relative;
  }
  .cadre > svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  @media (max-width: 760px) {
    .cadre {
      min-width: 780px;
    }
  }
  svg text {
    font-family: var(--police);
    font-style: italic;
  }
  .centre {
    text-anchor: middle;
  }
  .nom {
    font-size: 16px;
    text-anchor: middle;
    fill: var(--encre);
  }
  .ville rect {
    fill: var(--pave);
    stroke: var(--margelle);
    stroke-width: 1.5;
  }
  .ville .arcade {
    fill: none;
    stroke: var(--margelle);
    stroke-width: 1.2;
    opacity: 0.55;
  }
  .ville .nom {
    font-size: 18px;
    paint-order: stroke;
    stroke: var(--pave);
    stroke-width: 6px;
  }

  /* Les conduites : un tube de plomb, l'eau qui y coule, un double trait quand elle est pleine. */
  .trace {
    cursor: pointer;
    outline: none;
  }
  .trace[aria-disabled="true"] {
    cursor: default;
  }
  .trace .prise {
    stroke: transparent;
    stroke-width: 22;
  }
  .trace .tube {
    stroke: var(--plomb);
  }
  .trace .pointille {
    stroke: var(--margelle);
    stroke-width: 1.6;
    stroke-dasharray: 2 6;
    stroke-linecap: round;
  }
  .trace .filet {
    stroke: var(--eau);
    stroke-dasharray: 9 7;
    animation-name: couler;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }
  @keyframes couler {
    from {
      stroke-dashoffset: 16;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  .trace .double {
    stroke: var(--calcaire);
  }
  .trace.choisie .tube,
  .trace:focus-visible .tube {
    stroke: var(--encre);
  }
  .trace:focus-visible .pointille,
  .trace.choisie .pointille {
    stroke: var(--encre);
    stroke-width: 2.6;
  }
  .numero,
  .prix {
    font-size: 14px;
    fill: var(--margelle);
  }

  /* Les sources, dans leurs vasques. */
  .vasque {
    fill: var(--fond);
    stroke: var(--margelle);
    stroke-width: 2;
    stroke-dasharray: 4 3;
  }
  .source.reliee .vasque {
    fill: var(--eau);
    stroke-dasharray: none;
  }
  .source.monte .vasque {
    stroke: var(--encre);
    stroke-width: 3.5;
  }
  .debit circle:first-child {
    fill: var(--email);
    stroke: var(--eau-sombre);
    stroke-width: 1.5;
  }
  .debit .dedans {
    fill: var(--eau-sombre);
  }
  /* Une source que la vanne qui compte marque avant qu'elle ne paraisse : un trait pâle. */
  .pressentie {
    opacity: 0.45;
  }
  .plein {
    font-size: 13px;
    text-anchor: middle;
    fill: var(--margelle);
  }

  /* Les bassins : le fond, l'eau, la jauge sur l'émail, la margelle. */
  .bassin .fond {
    fill: var(--fond);
  }
  .bassin .eau,
  .jauge .colonne-eau {
    fill: var(--eau);
    transform-box: fill-box;
    transform-origin: 50% 100%;
    transition: transform 0.9s linear;
  }
  .bassin .margelle {
    fill: none;
    stroke: var(--margelle);
    stroke-width: 3;
    stroke-dasharray: 5 4;
  }
  .bassin.service .margelle {
    stroke-dasharray: none;
  }
  .bassin.monte .margelle {
    stroke: var(--encre);
    stroke-width: 4.5;
  }
  .jauge .email {
    fill: var(--email);
    stroke: var(--margelle);
    stroke-width: 1;
  }
  .jauge line {
    stroke: var(--encre);
    stroke-width: 1;
  }
  .jauge .service {
    stroke-width: 2;
  }
  .jauge .bord {
    stroke-width: 2;
  }
  .fleche {
    fill: none;
    stroke: var(--encre);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .deversoir path {
    fill: none;
    stroke: var(--ecume);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .deversoir circle {
    fill: var(--ecume);
    stroke: var(--eau-sombre);
    stroke-width: 0.6;
  }
  .bassin,
  .source {
    outline: none;
  }
  .bassin:focus-visible .margelle,
  .source:focus-visible .vasque {
    stroke: var(--encre);
    stroke-width: 5;
    stroke-dasharray: none;
  }

  /* Moins de mouvement : l'eau ne coule plus, et ses hachures fixes disent qu'elle passe ; les jauges
     prennent leur niveau d'un coup. */
  @media (prefers-reduced-motion: reduce) {
    .trace .filet {
      animation: none;
    }
    .bassin .eau,
    .jauge .colonne-eau {
      transition: none;
    }
  }

  /* ——— Le regard : une plaque d'émail posée sur le plan. */
  .regard {
    position: absolute;
    left: calc(var(--x) * 1%);
    top: calc(var(--y) * 1cqw);
    z-index: 1;
    width: 17rem;
    box-sizing: border-box;
    padding: 0.45rem 0.75rem 0.6rem;
    background: var(--plaque);
    border: 1px solid var(--plomb);
    border-radius: 3px;
    box-shadow: 0 2px 6px rgb(36 32 27 / 25%);
    transform: translate(1rem, -1.25rem);
  }
  .regard.a-gauche {
    transform: translate(calc(-100% - 1rem), -1.25rem);
  }
  .regard.au-dessus {
    transform: translate(1rem, calc(-100% + 1.25rem));
  }
  .regard.a-gauche.au-dessus {
    transform: translate(calc(-100% - 1rem), calc(-100% + 1.25rem));
  }
  /* Sur un téléphone, le plan défile en largeur : le regard se pose dessous, à sa place. */
  @media (max-width: 760px) {
    .regard,
    .regard.a-gauche,
    .regard.au-dessus,
    .regard.a-gauche.au-dessus {
      position: static;
      transform: none;
      width: auto;
      margin-top: 0.4rem;
    }
  }
  .regard header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }
  .regard h2 {
    font-size: 0.95rem;
    font-weight: normal;
    margin: 0;
    letter-spacing: 0.04em;
    color: var(--margelle);
  }
  .fermer {
    font: inherit;
    font-style: normal;
    font-size: 1.1rem;
    line-height: 1;
    background: none;
    border: none;
    color: var(--encre);
    cursor: pointer;
    padding: 0 0.2rem;
  }
  .regard p {
    margin: 0.25rem 0;
  }
  .gestes button {
    white-space: nowrap;
  }
  .gestes button,
  .refermer {
    font: inherit;
    padding: 0.15rem 0.6rem;
    color: var(--encre);
    background: var(--calcaire);
    border: 1px solid var(--plomb);
    border-radius: 2px;
    cursor: pointer;
  }
  .gestes button:disabled {
    color: var(--margelle);
    border-style: dashed;
    cursor: default;
  }
  .vanne {
    border: none;
    padding: 0;
    margin: 0.4rem 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.65rem;
  }
  .vanne legend {
    padding: 0;
    margin-bottom: 0.15rem;
  }
  .vanne label {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  .vanne input {
    margin: 0;
    accent-color: var(--eau-sombre);
  }
  .quart {
    width: 1.1em;
    height: 1.1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.2;
  }
  .quart .plein {
    fill: currentColor;
  }
  .lecteur {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* ——— La ville, sous le plan : ses chiffres, et la notice. */
  .chiffres {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 1.75rem;
    margin-top: 0.4rem;
    padding: 0.45rem 0.9rem;
    background: var(--pave);
    border: 1px solid var(--margelle);
    border-radius: 2px;
  }
  .chiffres p {
    margin: 0;
  }
  .libelle {
    margin-right: 0.4rem;
  }
  .lien-aide {
    margin-left: auto;
    font: inherit;
    background: none;
    border: none;
    color: var(--encre);
    text-decoration: underline;
    cursor: pointer;
  }
  .aide {
    margin: 0.75rem 0;
    padding: 0.75rem 1rem;
    background: var(--page);
    border: 1px solid var(--margelle);
    max-width: 42rem;
    font-style: normal;
  }
  .aide h2 {
    font-size: 1.15rem;
    font-style: italic;
    font-weight: normal;
    margin: 0 0 0.5rem;
  }
  .aide dt {
    font-style: italic;
    margin-top: 0.4rem;
  }
  .aide dd {
    margin: 0.1rem 0 0;
  }
  .refermer {
    margin-top: 0.6rem;
  }

  /* ——— Le carnet de relevés : une page réglée, la ligne la plus récente en haut. */
  .carnet {
    --interligne: 1.6rem;
    padding: 0.6rem 0.9rem 1rem 2rem;
    background-color: var(--page);
    background-image: linear-gradient(
      to bottom,
      transparent calc(var(--interligne) - 1px),
      var(--reglure) calc(var(--interligne) - 1px)
    );
    background-size: 100% var(--interligne);
    background-position: 0 0.6rem;
    border: 1px solid var(--joint);
    box-shadow: 0 1px 3px rgb(36 32 27 / 18%);
  }
  @media (min-width: 761px) {
    .carnet {
      min-height: 18rem;
    }
  }
  .carnet h2 {
    font-size: 1.1rem;
    font-weight: normal;
    margin: 0;
    line-height: var(--interligne);
  }
  .carnet ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .carnet li {
    line-height: var(--interligne);
  }
  .carnet li:first-child {
    font-weight: bold;
  }
</style>
