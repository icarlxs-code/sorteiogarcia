import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { Users, Sparkles, Play, Trash2 } from "lucide-react";
import { SlotMachine } from "@/components/SlotMachine";
import { WinnerModal } from "@/components/WinnerModal";
import { fireConfetti } from "@/lib/confetti";

export const Route = createFileRoute("/sorteio-simples")({
  head: () => ({
    meta: [
      { title: "Sorteio Simples — Garcia Hortifruti" },
      { name: "description", content: "Sorteio premium com máquina luxury edition." },
    ],
  }),
  component: SorteioSimples,
});

function SorteioSimples() {
  const [raw, setRaw] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const names = useMemo(
    () => raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    [raw]
  );

  const draw = () => {
    if (names.length === 0 || spinning) return;
    setWinner(null);
    setSpinning(true);
    const duration = 3500 + Math.random() * 1000;
    setTimeout(() => {
      const w = names[Math.floor(Math.random() * names.length)];
      setSpinning(false);
      setWinner(w);
      fireConfetti();
    }, duration);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-10"
      >
        <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Sorteio Simples
        </span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
          Uma lista. Um <span className="text-gradient-primary">vencedor</span>.
        </h1>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        {/* Participants */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="glass rounded-3xl p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Participantes</h2>
            </div>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-muted-foreground">
              {names.length} {names.length === 1 ? "nome" : "nomes"}
            </span>
          </div>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={"Digite um nome por linha\nEx:\nMaria Silva\nJoão Souza\n..."}
            className="h-80 w-full resize-none rounded-2xl bg-black/40 p-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none ring-1 ring-inset ring-white/10 transition-all focus:ring-garcia-light/50"
          />
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setRaw("")}
              className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm hover:bg-white/10"
            >
              <Trash2 className="h-4 w-4" /> Limpar
            </button>
            <button
              onClick={draw}
              disabled={names.length === 0 || spinning}
              className="ml-auto inline-flex items-center gap-2 rounded-xl gradient-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-garcia-dark/40 transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              {spinning ? "Sorteando..." : "Iniciar Sorteio"}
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

        {/* Machine */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SlotMachine names={names} spinning={spinning} winner={winner} />
        </motion.div>
      </div>

      <WinnerModal
        winner={winner}
        onClose={() => setWinner(null)}
        onAgain={() => { setWinner(null); draw(); }}
        label="Vencedor"
      />
    </section>
  );
}
