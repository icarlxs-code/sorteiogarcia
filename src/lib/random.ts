// Aleatoriedade criptográfica, uniforme e sem qualquer fallback previsível.
//
// Todo resultado de sorteio passa por `randomInt`, que usa crypto.getRandomValues
// (CSPRNG do navegador) com amostragem por rejeição. Isso elimina o viés de módulo:
// cada posição da lista tem exatamente a mesma probabilidade, 1/n.

function secureCrypto(): Crypto {
  const crypto = globalThis.crypto;
  if (!crypto?.getRandomValues) {
    throw new Error("Aleatoriedade criptográfica indisponível neste navegador.");
  }
  return crypto;
}

const RANGE = 2 ** 32;

/** Inteiro uniforme em [0, max) usando rejeição para evitar viés de módulo. */
export function randomInt(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0 || max > RANGE) {
    throw new RangeError("O tamanho da lista deve estar entre 1 e 2³².");
  }
  const crypto = secureCrypto();
  const limit = Math.floor(RANGE / max) * max;
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

/** Número em [0, 1) com origem criptográfica (uso visual: durações, partículas). */
export function randomFloat(): number {
  const buffer = new Uint32Array(1);
  secureCrypto().getRandomValues(buffer);
  return buffer[0] / RANGE;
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

/** Identificador único e imprevisível para cada sorteio (ex.: "7F3A-91C2"). */
export function drawId(): string {
  const bytes = new Uint8Array(4);
  secureCrypto().getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4)}`;
}

/**
 * Impressão digital (SHA-256) da lista de participantes no momento do sorteio.
 * Permite conferir depois que a lista usada foi exatamente aquela.
 */
export async function listFingerprint(names: readonly string[]): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return "indisponível";
  const data = new TextEncoder().encode(names.join("\n"));
  const digest = await subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16)
    .toUpperCase();
}
