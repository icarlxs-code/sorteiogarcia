// Tratamento da lista de participantes.
//
// Nomes repetidos dariam chance dobrada a quem aparece duas vezes, então a lista é
// deduplicada antes do sorteio. A comparação ignora maiúsculas, acentos e espaços
// extras: "João  Silva" e "joao silva" contam como a mesma pessoa.

export function nameKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

export type ParsedList = {
  /** Nomes únicos, na ordem em que aparecem, com espaços normalizados. */
  names: string[];
  /** Entradas removidas por serem repetidas. */
  duplicates: string[];
};

export function parseParticipants(raw: string): ParsedList {
  const seen = new Set<string>();
  const names: string[] = [];
  const duplicates: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const clean = line.replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const key = nameKey(clean);
    if (seen.has(key)) {
      duplicates.push(clean);
      continue;
    }
    seen.add(key);
    names.push(clean);
  }
  return { names, duplicates };
}

/** Remove da lista quem já foi sorteado (comparação pela chave normalizada). */
export function excludeWinners(names: readonly string[], past: readonly string[]): string[] {
  if (past.length === 0) return [...names];
  const blocked = new Set(past.map(nameKey));
  return names.filter((n) => !blocked.has(nameKey(n)));
}

export function hasWon(name: string, past: readonly string[]): boolean {
  const key = nameKey(name);
  return past.some((p) => nameKey(p) === key);
}
