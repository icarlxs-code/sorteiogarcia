// Persistência de já sorteados (sobrevive ao F5) para evitar repetição de ganhadores.

const PREFIX = "garcia_past_winners_v1:";

function read(key: string): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export function loadPastWinners(scope: string): string[] {
  return strings(read(PREFIX + scope));
}

export function savePastWinners(scope: string, winners: string[]) {
  write(PREFIX + scope, winners);
}

export function loadPastWinnersMap(scope: string): Record<string, string[]> {
  const v = read(PREFIX + scope);
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>).map(([k, list]) => [k, strings(list)]),
  );
}

export function savePastWinnersMap(scope: string, map: Record<string, string[]>) {
  write(PREFIX + scope, map);
}

/** Lista de participantes salva por chave. */
export function loadText(key: string): Record<string, string> {
  const v = read(key);
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>).filter(
      (e): e is [string, string] => typeof e[1] === "string",
    ),
  );
}

export function saveText(key: string, value: Record<string, string>) {
  write(key, value);
}
