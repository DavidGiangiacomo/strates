import { mount } from "svelte";
import { graineAleatoire } from "../../noyau/plateforme/horloge";
import Jouet from "./Jouet.svelte";

export default mount(Jouet, {
  target: document.getElementById("jouet")!,
  props: { graine: graineAleatoire() },
});
