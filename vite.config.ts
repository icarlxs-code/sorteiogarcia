// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Build estático (SPA) para o GitHub Pages: `npm run build:pages`.
// Todo o sorteio roda no navegador, então não há servidor envolvido.
// O build normal (`npm run build`, usado pelo Lovable) não muda.
const pages =
  process.env.DEPLOY_TARGET === "pages" || process.env.npm_lifecycle_event === "build:pages";
const base = process.env.DEPLOY_BASE ?? "/sorteiogarcia/";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(pages && { spa: { enabled: true } }),
  },
  ...(pages && {
    vite: { base, define: { "import.meta.env.VITE_STATIC_SPA": JSON.stringify("1") } },
  }),
});
