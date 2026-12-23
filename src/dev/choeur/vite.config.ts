// Le jouet du chœur en une seule page, à ouvrir n'importe où : `npm run jouet`, puis
// `dist-jouet/index.html`. Le jeu publié n'en contient rien.
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

/** Met le script et la feuille de style dans la page : rien d'autre à charger. */
const uneSeulePage: Plugin = {
  name: "une-seule-page",
  enforce: "post",
  generateBundle(_, bundle) {
    const page = bundle["index.html"];
    if (page?.type !== "asset") return;
    let html = String(page.source);
    for (const [nom, fichier] of Object.entries(bundle)) {
      if (fichier.type === "chunk") {
        html = html.replace(new RegExp(`\\s*<script[^>]*${fichier.fileName}[^>]*></script>`), "");
        const code = fichier.code.replaceAll("</script", "<\\/script");
        html = html.replace("</body>", () => `<script type="module">${code}</script>\n  </body>`);
      } else if (nom.endsWith(".css")) {
        html = html.replace(new RegExp(`<link[^>]*${fichier.fileName}[^>]*>`), () => {
          return `<style>${String(fichier.source)}</style>`;
        });
      } else continue;
      delete bundle[nom];
    }
    page.source = html;
  },
};

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  plugins: [svelte(), uneSeulePage],
  build: {
    outDir: fileURLToPath(new URL("../../../dist-jouet", import.meta.url)),
    emptyOutDir: true,
    modulePreload: false,
  },
});
