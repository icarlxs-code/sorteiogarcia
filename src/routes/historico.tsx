import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useMemo } from "react";
import { History, Trash2, Trophy, Calendar, Clock, Store, Search, Download } from "lucide-react";
import { getHistory, clearHistory, formatDateTime, type HistoryEntry } from "@/lib/history";

export const Route = createFileRoute("/historico")({
  head: () => ({
    meta: [
      { title: "Histórico de Ganhadores — Garcia Hortifruti" },
      { name: "description", content: "Histórico completo de ganhadores dos sorteios Garcia." },
    ],
  }),
  component: Historico,
});

function Historico() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"todos" | "simples" | "multi">("todos");

  useEffect(() => {
    const load = () => setEntries(getHistory());
    load();
    window.addEventListener("garcia:history-updated", load);
    return () => window.removeEventListener("garcia:history-updated", load);
  }, []);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filter !== "todos" && e.type !== filter) return false;
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        e.winner.toLowerCase().includes(q) ||
        e.prize.toLowerCase().includes(q) ||
        (e.unit ?? "").toLowerCase().includes(q)
      );
    });
  }, [entries, query, filter]);

  const totalValor = useMemo(() => {
    return entries.reduce((sum, e) => {
      const n = parseFloat(e.prize.replace(/[^\d,]/g, "").replace(",", "."));
      return sum + (isNaN(n) ? 0 : n);
    }, 0);
  }, [entries]);

  const exportCSV = () => {
    const header = "Data,Hora,Vencedor,Prêmio,Tipo,Unidade\n";
    const rows = filtered
      .map((e) => {
        const { date, time } = formatDateTime(e.timestamp);
        return [date, time, e.winner, e.prize, e.type, e.unit ?? ""]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",");
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historico-sorteios-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (confirm("Tem certeza que deseja apagar todo o histórico? Essa ação não pode ser desfeita.")) {
      clearHistory();
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            <History className="h-3.5 w-3.5 text-primary" /> Histórico
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Ganhadores <span className="text-gradient-primary">Garcia</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Registro completo com data, horário e valor de cada prêmio.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Exportar CSV
          </button>
          <button
            onClick={handleClear}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/20 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" /> Limpar
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Total de sorteios</p>
          <p className="mt-1 text-2xl font-bold text-gradient-primary">{entries.length}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Valor total entregue</p>
          <p className="mt-1 text-2xl font-bold text-gradient-primary">
            R$ {totalValor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="glass rounded-2xl p-4 col-span-2 md:col-span-1">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Exibindo</p>
          <p className="mt-1 text-2xl font-bold">{filtered.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, prêmio ou unidade..."
            className="w-full rounded-xl bg-black/40 py-2.5 pl-10 pr-4 text-sm outline-none ring-1 ring-inset ring-white/10 focus:ring-garcia-light/50"
          />
        </div>
        <div className="flex gap-1 rounded-xl glass p-1">
          {(["todos", "simples", "multi"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs uppercase tracking-wider transition-all ${
                filter === f
                  ? "gradient-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "todos" ? "Todos" : f === "simples" ? "Simples" : "Multi"}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl p-16 text-center">
          <Trophy className="h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 text-base font-medium">Nenhum ganhador registrado ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Realize um sorteio para que ele apareça aqui automaticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {filtered.map((e, i) => {
              const { date, time } = formatDateTime(e.timestamp);
              return (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3) }}
                  className="glass relative overflow-hidden rounded-2xl p-5"
                >
                  <div className="absolute inset-y-0 left-0 w-1 gradient-primary" />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-garcia-light/30 to-garcia-dark/50 ring-1 ring-garcia-light/40">
                        <Trophy className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold">{e.winner}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" /> {date}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" /> {time}
                          </span>
                          {e.unit && (
                            <span className="inline-flex items-center gap-1.5">
                              <Store className="h-3.5 w-3.5" /> {e.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground ring-1 ring-white/10">
                        {e.type === "simples" ? "Sorteio Simples" : "Multi-Unidade"}
                      </span>
                      <div className="rounded-xl bg-gradient-to-br from-garcia-light/20 to-garcia-dark/30 px-4 py-2 ring-1 ring-garcia-light/40">
                        <p className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">Prêmio</p>
                        <p
                          className="text-xl font-bold text-gradient-primary"
                          style={{ textShadow: "0 0 16px rgba(127,174,77,0.4)" }}
                        >
                          {e.prize}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
