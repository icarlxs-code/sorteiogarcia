// Aleatoriedade criptográfica, uniforme e sem qualquer fallback previsível.

function secureCrypto(): Crypto {
  const crypto = globalThis.crypto;
  if (!crypto?.getRandomValues) {
    throw new Error("Aleatoriedade criptográfica indisponível neste navegador.");
  }
  return crypto;
}

/** Inteiro uniforme em [0, max) usando rejeição para evitar viés de módulo. */
export function randomInt(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0 || max > 2 ** 32) {
    throw new RangeError("O tamanho da lista deve estar entre 1 e 2³².");
  }
  const crypto = secureCrypto();
  const range = 2 ** 32;
  const limit = Math.floor(range / max) * max;
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

/** Fisher–Yates real, retorna uma nova lista embaralhada. */
export function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Sorteia 1 item; todos os itens elegíveis têm exatamente a mesma chance. */
export function pickOne<T>(list: readonly T[]): T | undefined {
  if (list.length === 0) return undefined;
  return list[randomInt(list.length)];
}

/** Sorteia n itens distintos. */
export function pickMany<T>(list: readonly T[], n: number): T[] {
  return shuffle(list).slice(0, Math.max(0, Math.min(n, list.length)));
}
