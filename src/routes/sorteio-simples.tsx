import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Users, Sparkles, Play, Trash2, Trophy } from "lucide-react";
import { SlotMachine } from "@/components/SlotMachine";
import { WinnerModal } from "@/components/WinnerModal";
import { fireConfetti } from "@/lib/confetti";
import { addHistory } from "@/lib/history";
import { pickOne } from "@/lib/random";
import { loadPastWinnersMap, savePastWinnersMap } from "@/lib/past-winners";
import { Save, Store } from "lucide-react";

export const Route = createFileRoute("/sorteio-simples")({
  head: () => ({
    meta: [
      { title: "Sorteio Simples — Garcia Hortifruti" },
      { name: "description", content: "Sorteio premium com máquina luxury edition." },
    ],
  }),
  component: SorteioSimples,
});

const PRIZE_OPTIONS = [
  { value: 500, label: "R$ 500" },
  { value: 1000, label: "R$ 1.000" },
] as const;

const UNIT_LIST = [
  { name: "Vila Valqueire", bg: "#F4C430" },
  { name: "Itararé", bg: "#1F8A3B" },
  { name: "Ramos", bg: "#1E6BD6" },
  { name: "Marechal", bg: "#D1D5DB" },
  { name: "Nova América", bg: "#374151" },
  { name: "NorteShopping", bg: "#F97316" },
] as const;
const LISTS_KEY = "garcia_simples_unit_lists_v1";

function SorteioSimples() {
  const [unit, setUnit] = useState<string>(UNIT_LIST[0].name);
  const [lists, setLists] = useState<Record<string, string>>({});
  const [raw, setRaw] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [modalWinner, setModalWinner] = useState<string | null>(null);
  const [prize, setPrize] = useState<number>(500);
  const [pastByUnit, setPastByUnit] = useState<Record<string, string[]>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let stored: Record<string, string> = {};
    try {
      stored = JSON.parse(localStorage.getItem(LISTS_KEY) || "{}") || {};
    } catch {
      stored = {};
    }
    setLists(stored);
    setRaw(stored[UNIT_LIST[0].name] ?? "");
    setPastByUnit(loadPastWinnersMap("simples-unidades"));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) savePastWinnersMap("simples-unidades", pastByUnit);
  }, [pastByUnit, hydrated]);

  const pastWinners = pastByUnit[unit] ?? [];
  const isDirty = (lists[unit] ?? "") !== raw;

  const saveList = () => {
    const next = { ...lists, [unit]: raw };
    setLists(next);
    try {
      localStorage.setItem(LISTS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  const selectUnit = (u: string) => {
    if (spinning || u === unit) return;
    if (isDirty && !confirm("Há alterações não salvas nesta unidade. Trocar mesmo assim?")) return;
    setUnit(u);
    setRaw(lists[u] ?? "");
    setWinner(null);
    setModalWinner(null);
  };

  const countFor = (u: string) =>
    (lists[u] ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean).length;

  const names = useMemo(
    () => raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    [raw]
  );

  const available = useMemo(
    () => names.filter((n) => !pastWinners.includes(n)),
    [names, pastWinners]
  );

  const draw = () => {
    if (available.length === 0 || spinning) return;
    setWinner(null);
    setModalWinner(null);
    setSpinning(true);
    // O resultado é definido no clique por sorteio criptográfico uniforme.
    const w = pickOne(available);
    if (!w) {
      setSpinning(false);
      return;
    }
    const u = unit;
    const duration = 1600 + Math.random() * 600;
    setTimeout(() => {
      setSpinning(false);
      setWinner(w);
      setPastByUnit((prev) => {
        const cur = prev[u] ?? [];
        return cur.includes(w) ? prev : { ...prev, [u]: [...cur, w] };
      });
    }, duration);
  };

  const resetWinners = () => {
    setPastByUnit((prev) => ({ ...prev, [unit]: [] }));
  };




  const prizeLabel = useMemo(
    () => PRIZE_OPTIONS.find((p) => p.value === prize)?.label ?? "",
    [prize]
  );

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Sorteio Simples
        </span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
          Uma lista. Um <span className="text-gradient-primary">vencedor</span>.
        </h1>
      </motion.div>

      {/* PROMINENT prize selector — full width, impossible to miss */}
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
              <Trophy className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-primary">
                Etapa 1 — Obrigatório
              </p>
              <h2 className="text-xl font-semibold md:text-2xl">
                Escolha o valor do prêmio
              </h2>
            </div>
          </div>
          <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-muted-foreground ring-1 ring-white/10">
            Selecionado: <span className="text-gradient-primary font-semibold">{prizeLabel}</span>
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PRIZE_OPTIONS.map((opt) => {
            const active = prize === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPrize(opt.value)}
                disabled={spinning}
                className={`group relative overflow-hidden rounded-2xl px-6 py-6 text-left transition-all disabled:opacity-50 ${
                  active
                    ? "ring-2 ring-garcia-light glow-primary scale-[1.01]"
                    : "ring-1 ring-white/10 hover:ring-garcia-light/50 hover:scale-[1.005]"
                }`}
                style={
                  active
                    ? {
                        background:
                          "linear-gradient(135deg, rgba(127,174,77,0.28), rgba(14,78,46,0.45))",
                      }
                    : { background: "rgba(255,255,255,0.03)" }
                }
              >
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                    Prêmio
                  </p>
                  {active && (
                    <span className="rounded-full bg-garcia-light/20 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-primary ring-1 ring-garcia-light/50">
                      ✓ Ativo
                    </span>
                  )}
                </div>
                <p
                  className={`mt-2 text-4xl font-extrabold md:text-5xl ${
                    active ? "text-gradient-primary" : "text-foreground/85"
                  }`}
                  style={
                    active
                      ? { textShadow: "0 0 24px rgba(127,174,77,0.5)" }
                      : undefined
                  }
                >
                  {opt.label}
                </p>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        {/* Participants + prize selector */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="glass rounded-3xl p-6"
        >
          {/* Etapa 2 label */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.4em] text-primary">Etapa 2</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="mb-5">
            <div className="mb-2 flex items-center gap-2">
              <Store className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">Escolha a unidade</p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {UNIT_LIST.map((u) => {
                const active = unit === u.name;
                const c = countFor(u.name);
                return (
                  <button
                    key={u.name}
                    type="button"
                    onClick={() => selectUnit(u.name)}
                    disabled={spinning}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-all disabled:opacity-50 ${
                      active ? "bg-garcia-light/20 ring-2 ring-garcia-light" : "bg-white/5 ring-1 ring-white/10 hover:ring-garcia-light/50"
                    }`}
                  >
                    <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/30" style={{ background: u.bg }} />
                    <span className="flex-1 truncate">{u.name}</span>
                    <span className="text-[10px] text-muted-foreground">{c}</span>
                  </button>
                );
              })}
            </div>
          </div>



          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Participantes — {unit}</h2>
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
              onClick={saveList}
              disabled={spinning}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ring-1 transition-all ${isDirty ? "bg-garcia-light/20 ring-garcia-light text-primary" : "glass ring-white/10"}`}
            >
              <Save className="h-4 w-4" /> {savedFlash ? "Salvo!" : isDirty ? "Salvar lista" : "Salva"}
            </button>
            <button
              onClick={draw}
              disabled={available.length === 0 || spinning}
              className="ml-auto inline-flex items-center gap-2 rounded-xl gradient-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-garcia-dark/40 transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              {spinning ? "Sorteando..." : available.length === 0 ? "Todos já sortearam" : `Sortear ${prizeLabel}`}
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
          <SlotMachine
            names={names}
            spinning={spinning}
            winner={winner}
            prize={winner ? prizeLabel : undefined}
            onRevealed={(w) => {
              setModalWinner(w);
              requestAnimationFrame(() => {
                setTimeout(() => {
                  fireConfetti();
                  addHistory({ winner: w, prize: prizeLabel, type: "simples", unit });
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
        prize={prizeLabel}
      />

    </section>
  );
}
