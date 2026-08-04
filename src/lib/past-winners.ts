// Persistência de já sorteados (sobrevive ao F5) para evitar repetição de ganhadores.

const PREFIX = "garcia_past_winners_v1:";
const LAST_PREFIX = "garcia_last_winner_v1:";
const CYCLE_PREFIX = "garcia_previous_cycle_v1:";

export function loadPastWinners(scope: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PREFIX + scope);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function savePastWinners(scope: string, winners: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFIX + scope, JSON.stringify(winners));
  } catch {
    /* ignore */
  }
}

export function loadLastWinner(scope: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(LAST_PREFIX + scope);
  } catch {
    return null;
  }
}

export function saveLastWinner(scope: string, winner: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_PREFIX + scope, winner);
  } catch {
    /* ignore */
  }
}

export function loadPreviousCycle(scope: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CYCLE_PREFIX + scope);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function savePreviousCycle(scope: string, winners: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CYCLE_PREFIX + scope, JSON.stringify(winners));
  } catch {
    /* ignore */
  }
}

export function loadPastWinnersMap(scope: string): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(PREFIX + scope);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function savePastWinnersMap(scope: string, map: Record<string, string[]>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFIX + scope, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}
