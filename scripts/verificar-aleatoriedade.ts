// Teste estatístico do motor de sorteio: roda milhões de sorteios e confere,
// pelo teste qui-quadrado, que todos os participantes têm a mesma chance.
// Uso: node scripts/verificar-aleatoriedade.ts
import { pickOne, shuffle } from "../src/lib/random.ts";
import { parseParticipants, excludeWinners } from "../src/lib/participants.ts";

function chiSquare(counts: number[], expected: number) {
  return counts.reduce((s, c) => s + (c - expected) ** 2 / expected, 0);
}
// Valor crítico aproximado do qui-quadrado (p = 0,001) via Wilson–Hilferty.
function critical(df: number, z = 3.09) {
  return df * (1 - 2 / (9 * df) + z * Math.sqrt(2 / (9 * df))) ** 3;
}

let ok = true;
for (const n of [2, 3, 7, 10, 37, 100, 1000]) {
  const names = Array.from({ length: n }, (_, i) => `Pessoa ${i}`);
  const index = new Map(names.map((x, i) => [x, i]));
  const draws = Math.max(200_000, n * 2_000);
  const counts = new Array(n).fill(0);
  for (let i = 0; i < draws; i++) counts[index.get(pickOne(names)!)!]++;
  const chi = chiSquare(counts, draws / n);
  const lim = critical(n - 1);
  const min = Math.min(...counts) / (draws / n);
  const max = Math.max(...counts) / (draws / n);
  const pass = chi < lim;
  ok &&= pass;
  console.log(
    `${pass ? "OK  " : "FALHOU"} n=${String(n).padEnd(4)} sorteios=${draws.toLocaleString("pt-BR").padEnd(9)} ` +
      `χ²=${chi.toFixed(1)} (limite ${lim.toFixed(1)})  menor/maior chance = ${(min * 100).toFixed(1)}% / ${(max * 100).toFixed(1)}% do esperado`,
  );
}

// Embaralhamento: cada item deve cair em cada posição com a mesma frequência.
{
  const n = 6,
    runs = 300_000;
  const pos = Array.from({ length: n }, () => new Array(n).fill(0));
  const base = Array.from({ length: n }, (_, i) => i);
  for (let r = 0; r < runs; r++) shuffle(base).forEach((v, p) => pos[v][p]++);
  const chi = chiSquare(pos.flat(), runs / n);
  const lim = critical((n - 1) * (n - 1));
  const pass = chi < lim;
  ok &&= pass;
  console.log(
    `${pass ? "OK  " : "FALHOU"} embaralhamento 6×6 posições  χ²=${chi.toFixed(1)} (limite ${lim.toFixed(1)})`,
  );
}

// Duplicados e ex-ganhadores.
{
  const { names, duplicates } = parseParticipants(
    "Maria\nJoão Silva\n  joao   silva \nMARIA\nAna\n\n",
  );
  const pass = names.join("|") === "Maria|João Silva|Ana" && duplicates.length === 2;
  const pool = excludeWinners(names, ["joão silva"]);
  const pass2 = pool.join("|") === "Maria|Ana";
  ok &&= pass && pass2;
  console.log(
    `${pass ? "OK  " : "FALHOU"} nomes repetidos removidos (${duplicates.length}): ${names.join(", ")}`,
  );
  console.log(`${pass2 ? "OK  " : "FALHOU"} ex-ganhador excluído do sorteio: ${pool.join(", ")}`);
}

console.log(ok ? "\nTodos os testes passaram." : "\nHá testes falhando.");
process.exit(ok ? 0 : 1);
