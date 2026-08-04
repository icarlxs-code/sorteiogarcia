// Aleatoriedade criptográfica (sem viés) para os sorteios.

function cryptoRandom(): number {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 2 ** 32;
  }
  return Math.random();
}

/** Inteiro uniforme em [0, max) usando rejeição para evitar viés de módulo. */
export function randomInt(max: number): number {
  if (max <= 0) return 0;
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const limit = Math.floor(2 ** 32 / max) * max;
    const buf = new Uint32Array(1);
    let v: number;
    do {
      globalThis.crypto.getRandomValues(buf);
      v = buf[0];
    } while (v >= limit);
    return v % max;
  }
  return Math.floor(cryptoRandom() * max);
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

/**
 * Sorteia 1 item com aleatoriedade criptográfica.
 * Quando possível, `avoid` impede resultados específicos sem favorecer a
 * posição original dos participantes.
 */
export function pickOne<T>(list: readonly T[], avoid: readonly T[] = []): T | undefined {
  if (list.length === 0) return undefined;
  const pool = avoid.length === 0 || list.length === 1
    ? list
    : list.filter((item) => !avoid.some((blocked) => Object.is(item, blocked)));
  const source = pool.length > 0 ? pool : list;
  return source[randomInt(source.length)];
}

/** Sorteia n itens distintos. */
export function pickMany<T>(list: readonly T[], n: number): T[] {
  return shuffle(list).slice(0, Math.max(0, Math.min(n, list.length)));
}
