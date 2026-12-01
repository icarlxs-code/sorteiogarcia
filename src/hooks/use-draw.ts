import { useCallback, useEffect, useRef, useState } from "react";
import type { DrawStatus } from "@/components/SlotMachine";
import type { WinnerInfo } from "@/components/WinnerModal";
import { fireConfetti } from "@/lib/confetti";
import { drawId, listFingerprint, pickOne } from "@/lib/random";
import { isSoundOn, onSoundChange, playWin, unlockAudio } from "@/lib/sound";
import type { Unit } from "@/lib/units";

type Details = { prize: string; label: string; unit?: Unit };

/**
 * Fluxo de um sorteio individual.
 *
 * 1. No clique, o vencedor é escolhido (crypto.getRandomValues) e `commit` grava o
 *    resultado no histórico na mesma hora — antes de qualquer animação. Recarregar a
 *    página durante a roleta não permite "sortear de novo" e trocar o resultado.
 * 2. A roleta anima até o nome já sorteado.
 * 3. Ao parar, a tela de vencedor aparece com fogos e fanfarra.
 */
export function useDraw() {
  const [status, setStatus] = useState<DrawStatus>("idle");
  const [target, setTarget] = useState<string | null>(null);
  const [spinKey, setSpinKey] = useState(0);
  const [result, setResult] = useState<WinnerInfo | null>(null);
  const pending = useRef<WinnerInfo | null>(null);
  const reveal = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  /**
   * `commit` grava o resultado imediatamente e pode devolver uma função que só
   * atualiza a tela quando a roleta parar (para não revelar o nome antes da hora).
   */
  const start = useCallback(
    async (pool: string[], details: Details, commit: (info: WinnerInfo) => void | (() => void)) => {
      if (busy.current || pool.length === 0) return;
      busy.current = true;
      unlockAudio();
      const winner = pickOne(pool)!;
      const info: WinnerInfo = {
        name: winner,
        ...details,
        drawId: drawId(),
        timestamp: Date.now(),
        participants: pool.length,
        fingerprint: await listFingerprint(pool),
      };
      reveal.current = commit(info) ?? null;
      pending.current = info;
      setResult(null);
      setTarget(winner);
      setStatus("spinning");
      setSpinKey((k) => k + 1);
    },
    [],
  );

  const land = useCallback(() => {
    busy.current = false;
    setStatus("done");
    reveal.current?.();
    reveal.current = null;
    if (pending.current) {
      setResult(pending.current);
      playWin();
      fireConfetti();
    }
  }, []);

  const close = useCallback(() => setResult(null), []);

  const reset = useCallback(() => {
    if (busy.current) return;
    setResult(null);
    setTarget(null);
    setStatus("idle");
    setSpinKey(0);
  }, []);

  return {
    status,
    target,
    spinKey,
    result,
    start,
    land,
    close,
    reset,
    spinning: status === "spinning",
  };
}

export function useSoundSetting() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(isSoundOn());
    return onSoundChange(() => setOn(isSoundOn()));
  }, []);
  return on;
}
