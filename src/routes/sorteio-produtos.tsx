import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Users, Sparkles, Play, Trash2, Package } from "lucide-react";
import { SlotMachine } from "@/components/SlotMachine";
import { WinnerModal } from "@/components/WinnerModal";
import { fireConfetti } from "@/lib/confetti";
import { addHistory } from "@/lib/history";
import { pickOne } from "@/lib/random";
import {
  loadLastWinner,
  loadPastWinners,
  loadPreviousCycle,
  saveLastWinner,
  savePastWinners,
  savePreviousCycle,
} from "@/lib/past-winners";

export const Route = createFileRoute("/sorteio-produtos")({
  head: () => ({
    meta: [
      { title: "Sorteio de Produtos — Garcia Hortifruti" },
      { name: "description", content: "Sorteie um produto personalizado entre os participantes." },
    ],
  }),
  component: SorteioProdutos,
});

function SorteioProdutos() {
  const [raw, setRaw] = useState("");
  const [product, setProduct] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [modalWinner, setModalWinner] = useState<string | null>(null);
  const [pastWinners, setPastWinners] = useState<string[]>([]);
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const [previousCycle, setPreviousCycle] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setPastWinners(loadPastWinners("produtos"));
    setLastWinner(loadLastWinner("produtos"));
    setPreviousCycle(loadPreviousCycle("produtos"));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) savePastWinners("produtos", pastWinners);
  }, [pastWinners, hydrated]);

  const names = useMemo(
    () => raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    [raw]
  );

  const available = useMemo(
    () => names.filter((n) => !pastWinners.includes(n)),
    [names, pastWinners]
  );


  const productLabel = product.trim();

  const draw = () => {
    if (available.length === 0 || spinning || !productLabel) return;
    setWinner(null);
    setModalWinner(null);
    setSpinning(true);
    const duration = 1600 + Math.random() * 600;
    setTimeout(() => {
      const avoid = [lastWinner, previousCycle[pastWinners.length]].filter(
        (name): name is string => Boolean(name)
      );
      const w = pickOne(available, avoid);
      if (!w) {
        setSpinning(false);
        return;
      }
      setSpinning(false);
      setWinner(w);
      setLastWinner(w);
      saveLastWinner("produtos", w);
      setPastWinners((prev) => (prev.includes(w) ? prev : [...prev, w]));
    }, duration);
  };

  const resetWinners = () => {
    if (pastWinners.length > 0) {
      setPreviousCycle(pastWinners);
      savePreviousCycle("produtos", pastWinners);
    }
    setPastWinners([]);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Sorteio de Produtos
        </span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
          Um produto. Um <span className="text-gradient-primary">vencedor</span>.
        </h1>
      </motion.div>

      {/* Product name input — prominent */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="glass mb-8 rounded-3xl p-6 md:p-8 glow-primary"
        style={{
          background:
            "linear-gradient(135deg, rgba(127,174,77,0.08), rgba(14,78,46,0.12))",
        }}
      >
        <div className="mb-5 flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-garcia-light/30 to-garcia-dark/40 ring-1 ring-garcia-light/40">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-primary">
                Etapa 1 — Obrigatório
              </p>
              <h2 className="text-xl font-semibold md:text-2xl">
                Digite o nome do produto
              </h2>
            </div>
          </div>
          {productLabel && (
            <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-muted-foreground ring-1 ring-white/10">
              Prêmio: <span className="text-gradient-primary font-semibold">{productLabel}</span>
            </span>
          )}
        </div>
        <input
          type="text"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          disabled={spinning}
          maxLength={80}
          placeholder="Ex: Cesta de Frutas Premium"
          className="w-full rounded-2xl bg-black/40 px-5 py-4 text-lg font-semibold text-foreground placeholder:text-muted-foreground/60 outline-none ring-1 ring-inset ring-white/10 transition-all focus:ring-garcia-light/60"
        />
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="glass rounded-3xl p-6"
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.4em] text-primary">Etapa 2</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Participantes</h2>
            </div>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-muted-foreground">
              {available.length}/{names.length} disponíveis
            </span>
          </div>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={"Digite um nome por linha\nEx:\nMaria Silva\nJoão Souza\n..."}
            className="h-64 w-full resize-none rounded-2xl bg-black/40 p-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none ring-1 ring-inset ring-white/10 transition-all focus:ring-garcia-light/50"
          />
          {pastWinners.length > 0 && (
            <div className="mt-3 rounded-xl border border-garcia-light/20 bg-black/30 p-3">
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.3em] text-primary">
                  Já sorteados ({pastWinners.length}) — não podem ganhar novamente
                </p>
                <button
                  onClick={resetWinners}
                  className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
                >
                  Resetar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pastWinners.map((n) => (
                  <span key={n} className="rounded-full bg-garcia-light/10 px-2.5 py-1 text-[11px] text-primary ring-1 ring-garcia-light/30">
                    ✓ {n}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setRaw("")}
              className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm hover:bg-white/10"
            >
              <Trash2 className="h-4 w-4" /> Limpar
            </button>
            <button
              onClick={draw}
              disabled={available.length === 0 || spinning || !productLabel}
              className="ml-auto inline-flex items-center gap-2 rounded-xl gradient-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-garcia-dark/40 transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              {spinning ? "Sorteando..." : available.length === 0 ? "Todos já sortearam" : productLabel ? `Sortear ${productLabel}` : "Digite o produto"}
            </button>
          </div>

          <AnimatePresence>
            {names.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 max-h-40 overflow-y-auto rounded-xl border border-white/5 bg-black/20 p-3"
              >
                <div className="flex flex-wrap gap-1.5">
                  {names.slice(0, 80).map((n, i) => (
                    <span key={i} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-white/10">
                      {n}
                    </span>
                  ))}
                  {names.length > 80 && (
                    <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted-foreground">+{names.length - 80}</span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SlotMachine
            names={names}
            spinning={spinning}
            winner={winner}
            prize={winner ? productLabel : undefined}
            onRevealed={(w) => {
              setModalWinner(w);
              requestAnimationFrame(() => {
                setTimeout(() => {
                  fireConfetti();
                  addHistory({ winner: w, prize: productLabel, type: "simples" });
                }, 260);
              });
            }}
          />
        </motion.div>
      </div>

      <WinnerModal
        winner={modalWinner}
        onClose={() => { setModalWinner(null); setWinner(null); }}
        onAgain={() => { setModalWinner(null); setWinner(null); draw(); }}
        label="Vencedor"
        prize={productLabel}
      />
    </section>
  );
}
