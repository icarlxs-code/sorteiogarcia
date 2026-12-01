export type DrawType = "simples" | "multi" | "produtos";

export type HistoryEntry = {
  id: string;
  winner: string;
  prize: string;
  /** Valor em reais, quando o prêmio é em dinheiro. */
  amount?: number;
  type: DrawType;
  unit?: string;
  timestamp: number;
  /** Código do sorteio exibido na tela do ganhador. */
  drawId?: string;
  /** Quantos participantes concorriam. */
  participants?: number;
  /** SHA-256 (16 primeiros dígitos) da lista usada. */
  fingerprint?: string;
};

const KEY = "garcia_sorteio_history_v1";
const EVENT = "garcia:history-updated";

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function addHistory(entry: Omit<HistoryEntry, "id" | "timestamp"> & { timestamp?: number }) {
  if (typeof window === "undefined") return;
  const list = getHistory();
  const full: HistoryEntry = {
    ...entry,
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${list.length}`,
    timestamp: entry.timestamp ?? Date.now(),
  };
  list.unshift(full);
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 1000)));
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function clearHistory() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function onHistoryChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Valor em reais da entrada (compatível com registros antigos sem `amount`). */
export function entryAmount(e: HistoryEntry): number {
  if (typeof e.amount === "number") return e.amount;
  if (e.type === "produtos" || !/^R\$/.test(e.prize.trim())) return 0;
  const n = parseFloat(e.prize.replace(/[^\d,]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDateTime(ts: number) {
  const d = new Date(ts);
  return {
    date: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }),
    time: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    full: d.toLocaleString("pt-BR"),
  };
}
