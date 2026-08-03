// Persistência de já sorteados (sobrevive ao F5) para evitar repetição de ganhadores.

const PREFIX = "garcia_past_winners_v1:";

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
