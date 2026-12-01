// Monta a pasta `dist-pages/` para o GitHub Pages a partir do build SPA.
// Uso: npm run build:pages
import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

const src = ".output/public";
const out = "dist-pages";
const routes = ["sorteio-simples", "sorteio-multi", "sorteio-produtos", "historico"];

if (!existsSync(`${src}/_shell.html`)) {
  console.error("Build SPA não encontrado. Rode: DEPLOY_TARGET=pages vite build");
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });
rmSync(`${out}/_headers`, { force: true });
copyFileSync(`${out}/_shell.html`, `${out}/index.html`);
copyFileSync(`${out}/_shell.html`, `${out}/404.html`);
for (const r of routes) {
  mkdirSync(`${out}/${r}`, { recursive: true });
  copyFileSync(`${out}/_shell.html`, `${out}/${r}/index.html`);
}
rmSync(`${out}/_shell.html`, { force: true });
writeFileSync(`${out}/.nojekyll`, "");
console.log(`Pronto: ${out}/ (${routes.length + 1} páginas + 404)`);
