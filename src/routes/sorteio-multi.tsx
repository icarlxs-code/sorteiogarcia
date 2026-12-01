import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Trophy, Play, Sparkles } from "lucide-react";
import { WinnerModal } from "@/components/WinnerModal";
import { fireConfetti, fireBurst } from "@/lib/confetti";
import { addHistory } from "@/lib/history";
import { pickOne } from "@/lib/random";
import { loadPastWinnersMap, savePastWinnersMap } from "@/lib/past-winners";
import badgeAsset from "@/assets/garcia-badge.png.asset.json";

export const Route = createFileRoute("/sorteio-multi")({
  head: () => ({
    meta: [
      { title: "Sorteio Multi-Unidade — Garcia Hortifruti" },
      {
        name: "description",
        content: "Um ganhador por unidade Garcia, cada um leva R$ 1.000.",
      },
    ],
  }),
  component: SorteioMulti,
});

const UNIT_LIST = [
  { name: "Vila Valqueire", bg: "#F4C430", ring: "#D4A017" },
  { name: "Itararé", bg: "#1F8A3B", ring: "#0E5A24" },
  { name: "Ramos", bg: "#1E6BD6", ring: "#0E4AA0" },
  { name: "Marechal", bg: "#D1D5DB", ring: "#9CA3AF" },
  { name: "Nova América", bg: "#374151", ring: "#1F2937" },
  { name: "NorteShopping", bg: "#F97316", ring: "#C2410C" },
] as const;
const UNITS = UNIT_LIST.map((u) => u.name);
const UNIT_BY_NAME: Record<string, (typeof UNIT_LIST)[number]> = Object.fromEntries(
  UNIT_LIST.map((u) => [u.name, u])
) as Record<string, (typeof UNIT_LIST)[number]>;
const PRIZES = [{ label: "Prêmio", value: "R$ 1.000", medal: "🏆" }];

type Results = Record<string, { winners: string[] }>;

function SorteioMulti() {
  const [participants, setParticipants] = useState<Record<string, string>>(
    Object.fromEntries(UNITS.map((u) => [u, ""]))
  );
  const [spinning, setSpinning] = useState(false);
  const [results, setResults] = useState<Results>({});
  const [activeUnit, setActiveUnit] = useState<string | null>(null);
  const [pastByUnit, setPastByUnit] = useState<Record<string, string[]>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setPastByUnit(loadPastWinnersMap("multi"));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) savePastWinnersMap("multi", pastByUnit);
  }, [pastByUnit, hydrated]);

  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const u of UNITS) {
      out[u] = participants[u].split(/\r?\n/).map((s) => s.trim()).filter(Boolean).length;
    }
    return out;
  }, [participants]);

  const canDraw = UNITS.every((u) => counts[u] >= 1);

  const drawAll = async () => {
    if (!canDraw || spinning) return;
    setResults({});
    setActiveUnit(null);
    setSpinning(true);

    // Todos os resultados são definidos no clique, antes de qualquer animação.
    const newResults: Results = {};
    const nextPast: Record<string, string[]> = { ...pastByUnit };
    for (const u of UNITS) {
      const all = participants[u].split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const already = nextPast[u] ?? [];
      // Quem já ganhou não entra de novo; se todos já ganharam, reinicia o ciclo.
      let pool = all.filter((n) => !already.includes(n));
      if (pool.length === 0) {
        nextPast[u] = [];
        pool = all;
      }
      const winner = pickOne(pool);
      const winners = winner ? [winner] : [];
      newResults[u] = { winners };
      nextPast[u] = [...(nextPast[u] ?? []), ...winners];
    }
    setPastByUnit(nextPast);

    // A espera abaixo é somente visual e nunca interfere nos resultados.
    await new Promise((r) => setTimeout(r, 2200));

    // Reveal sequentially
    for (const u of UNITS) {
      setResults((r) => ({ ...r, [u]: newResults[u] }));
      newResults[u].winners.forEach((w, idx) => {
        addHistory({ winner: w, prize: PRIZES[idx].value, type: "multi", unit: u });
      });
      fireBurst(0.5, 0.5);
      await new Promise((r) => setTimeout(r, 450));
    }
    setSpinning(false);
    fireConfetti();
  };

  const resetPast = () => setPastByUnit({});


  const openUnitDetail = (u: string) => setActiveUnit(u);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Multi-Unidade
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Seis unidades. Um <span className="text-gradient-primary">ganhador cada</span>.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cada unidade sorteia 1 nome e o ganhador leva {PRIZES[0].value}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {Object.values(pastByUnit).some((l) => l.length > 0) && (
            <button
              onClick={resetPast}
              className="glass rounded-xl px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
            >
              Resetar já sorteados
            </button>
          )}
          <button
            onClick={drawAll}
            disabled={!canDraw || spinning}
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl gradient-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-2xl shadow-garcia-dark/40 transition-all hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="absolute inset-0 -z-10 pulse-glow rounded-2xl" />
            <Play className="h-5 w-5 fill-current" />
            {spinning ? "Sorteando..." : "Realizar Sorteio Global"}
          </button>
        </div>
      </motion.div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {UNITS.map((u, i) => (
          <motion.div
            key={u}
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: 1, y: 0,
              boxShadow: spinning
                ? ["0 0 0px rgba(127,174,77,0)", "0 0 50px rgba(127,174,77,0.55)", "0 0 0px rgba(127,174,77,0)"]
                : undefined,
            }}
            transition={{ delay: 0.05 * i, duration: 0.5, boxShadow: { duration: 1.2, repeat: spinning ? Infinity : 0 } }}
            className="glass relative overflow-hidden rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full ring-2"
                  style={{
                    background: UNIT_BY_NAME[u].bg,
                    boxShadow: `0 0 0 1px rgba(255,255,255,0.15), 0 6px 18px -6px ${UNIT_BY_NAME[u].ring}`,
                    borderColor: UNIT_BY_NAME[u].ring,
                  }}
                >
                  <img
                    src={badgeAsset.url}
                    alt={`Logo ${u}`}
                    className="h-10 w-10 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                  />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Unidade</p>
                  <h3 className="text-base font-semibold">{u}</h3>
                </div>
              </div>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted-foreground">
                {counts[u]}
              </span>
            </div>

            <textarea
              value={participants[u]}
              onChange={(e) => setParticipants((p) => ({ ...p, [u]: e.target.value }))}
              placeholder="Um nome por linha"
              className="mt-4 h-28 w-full resize-none rounded-xl bg-black/40 p-3 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none ring-1 ring-inset ring-white/10 transition-all focus:ring-garcia-light/50"
            />

            <AnimatePresence>
              {results[u] && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 space-y-1.5"
                >
                  {results[u].winners.map((w, idx) => (
                    <motion.button
                      key={idx}
                      onClick={() => openUnitDetail(u)}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.15 }}
                      className="flex w-full items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-left text-xs ring-1 ring-white/10 hover:bg-white/10"
                    >
                      <span>{PRIZES[idx].medal}</span>
                      <span className="truncate font-medium">{w}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground">{PRIZES[idx].value}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Detailed winner modal — shows first prize */}
      <WinnerModal
        winner={activeUnit ? results[activeUnit]?.winners[0] ?? null : null}
        onClose={() => setActiveUnit(null)}
        onAgain={() => { setActiveUnit(null); drawAll(); }}
        label={activeUnit ? `${activeUnit} · ${PRIZES[0].label}` : "Vencedor"}
        prize={PRIZES[0].value}
      />

      {!canDraw && (
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Adicione ao menos 1 participante em cada unidade para habilitar o sorteio.
        </p>
      )}

      <div className="mx-auto mt-10 grid max-w-sm grid-cols-1 gap-3 md:gap-6">
        {PRIZES.map((p) => (
          <div key={p.label} className="glass flex items-center gap-3 rounded-2xl p-4 md:p-5">
            <Trophy className="h-6 w-6 text-primary" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{p.label}</p>
              <p className="text-lg font-semibold text-gradient-primary">{p.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
