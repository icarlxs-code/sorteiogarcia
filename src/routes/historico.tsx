import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Download,
  Gift,
  Hash,
  History,
  Search,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { UnitLogo } from "@/components/WinnerModal";
import {
  clearHistory,
  entryAmount,
  formatBRL,
  formatDateTime,
  getHistory,
  onHistoryChange,
  type DrawType,
  type HistoryEntry,
} from "@/lib/history";
import { unitByName } from "@/lib/units";

export const Route = createFileRoute("/historico")({
  head: () => ({
    meta: [
      { title: "Histórico de Ganhadores — Garcia Hortifruti" },
      { name: "description", content: "Histórico completo de ganhadores dos sorteios Garcia." },
    ],
  }),
  component: Historico,
});

const TYPE_LABEL: Record<DrawType, string> = {
  simples: "Sorteio Simples",
  multi: "Multi-Unidade",
  produtos: "Produto",
};

const PAGE = 60;

function Historico() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"todos" | DrawType>("todos");
  const [confirmClear, setConfirmClear] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const load = () => setEntries(getHistory());
    load();
    return onHistoryChange(load);
  }, []);

  useEffect(() => setLimit(PAGE), [deferredQuery, filter]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (filter !== "todos" && e.type !== filter) return false;
      if (!q) return true;
      return (
        e.winner.toLowerCase().includes(q) ||
        e.prize.toLowerCase().includes(q) ||
        (e.unit ?? "").toLowerCase().includes(q) ||
        (e.drawId ?? "").toLowerCase().includes(q)
      );
    });
  }, [entries, deferredQuery, filter]);

  const totalValor = useMemo(() => entries.reduce((sum, e) => sum + entryAmount(e), 0), [entries]);
  const produtos = useMemo(() => entries.filter((e) => e.type === "produtos").length, [entries]);

  const exportCSV = () => {
    const header = [
      "Data",
      "Hora",
      "Vencedor",
      "Prêmio",
      "Valor (R$)",
      "Tipo",
      "Unidade",
      "Participantes",
      "Código",
      "Impressão da lista",
    ];
    const rows = filtered.map((e) => {
      const { date, time } = formatDateTime(e.timestamp);
      const amount = entryAmount(e);
      return [
        date,
        time,
        e.winner,
        e.prize,
        amount ? amount.toFixed(2).replace(".", ",") : "",
        TYPE_LABEL[e.type] ?? e.type,
        e.unit ?? "",
        e.participants ?? "",
        e.drawId ?? "",
        e.fingerprint ?? "",
      ];
    });
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historico-sorteios-garcia-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <PageIntro
        icon={History}
        tag="Histórico"
        title={
          <>
            Ganhadores <span className="text-gradient-primary">Garcia</span>
          </>
        }
        subtitle="Cada resultado é gravado no momento do sorteio, com data, horário, código e impressão digital da lista usada."
      >
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Exportar CSV
          </button>
          {confirmClear ? (
            <span className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-200 ring-1 ring-red-500/30">
              Apagar todo o histórico?
              <button
                onClick={() => {
                  clearHistory();
                  setConfirmClear(false);
                }}
                className="rounded-md bg-red-500/30 px-2 py-1 font-semibold"
              >
                Apagar
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="text-red-200/70 hover:text-red-100"
              >
                Cancelar
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirmClear(true)}
              disabled={entries.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/20 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" /> Limpar
            </button>
          )}
        </div>
      </PageIntro>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Sorteios" value={entries.length.toLocaleString("pt-BR")} />
        <Stat label="Valor em prêmios" value={formatBRL(totalValor)} />
        <Stat label="Produtos sorteados" value={produtos.toLocaleString("pt-BR")} />
        <Stat label="Exibindo" value={filtered.length.toLocaleString("pt-BR")} />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, prêmio, unidade ou código..."
            aria-label="Buscar no histórico"
            className="w-full rounded-xl bg-black/40 py-2.5 pl-10 pr-4 text-sm outline-none ring-1 ring-inset ring-white/10 focus:ring-garcia-light/50"
          />
        </div>
        <div className="glass flex gap-1 overflow-x-auto rounded-xl p-1">
          {(["todos", "simples", "multi", "produtos"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs uppercase tracking-wider transition-all ${
                filter === f
                  ? "gradient-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "todos"
                ? "Todos"
                : f === "simples"
                  ? "Simples"
                  : f === "multi"
                    ? "Multi"
                    : "Produtos"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl p-16 text-center">
          <Trophy className="h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 text-base font-medium">
            {entries.length === 0 ? "Nenhum ganhador registrado ainda" : "Nada encontrado"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {entries.length === 0
              ? "Realize um sorteio para que ele apareça aqui automaticamente."
              : "Tente outro termo de busca ou filtro."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {filtered.slice(0, limit).map((e, i) => {
              const { date, time } = formatDateTime(e.timestamp);
              const unit = unitByName(e.unit);
              return (
                <motion.div
                  key={e.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: Math.min(i * 0.015, 0.25) }}
                  className="glass relative overflow-hidden rounded-2xl p-4 sm:p-5"
                >
                  <div className="absolute inset-y-0 left-0 w-1 gradient-primary" />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      {unit ? (
                        <UnitLogo unit={unit} size={48} />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-garcia-light/30 to-garcia-dark/50 ring-1 ring-garcia-light/40">
                          {e.type === "produtos" ? (
                            <Gift className="h-5 w-5 text-primary" />
                          ) : (
                            <Trophy className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-lg font-semibold">{e.winner}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" /> {date}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" /> {time}
                          </span>
                          {e.unit && <span>{e.unit}</span>}
                          {e.participants != null && (
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5" /> {e.participants}
                            </span>
                          )}
                          {e.drawId && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Hash className="h-3.5 w-3.5" /> {e.drawId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground ring-1 ring-white/10">
                        {TYPE_LABEL[e.type] ?? e.type}
                      </span>
                      <div className="max-w-[14rem] rounded-xl bg-gradient-to-br from-garcia-light/20 to-garcia-dark/30 px-4 py-2 ring-1 ring-garcia-light/40">
                        <p className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                          Prêmio
                        </p>
                        <p className="truncate text-lg font-bold text-gradient-primary">
                          {e.prize}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length > limit && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => setLimit((l) => l + PAGE)}
                className="glass rounded-xl px-5 py-2.5 text-sm hover:bg-white/10"
              >
                Mostrar mais ({filtered.length - limit} restantes)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-xl font-bold tabular-nums text-gradient-primary sm:text-2xl">
        {value}
      </p>
    </div>
  );
}
