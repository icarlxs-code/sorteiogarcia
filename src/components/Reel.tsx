import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { randomInt, shuffle } from "@/lib/random";
import { playTick } from "@/lib/sound";

/**
 * Roleta vertical com desaceleração real.
 *
 * O vencedor (`target`) já chega decidido pelo sorteio criptográfico; a roleta só
 * anima até ele. Os nomes que passam antes são apenas decorativos.
 */
interface ReelProps {
  names: string[];
  target: string | null;
  /** Muda a cada novo sorteio; 0 = parado. */
  spinKey: number;
  duration?: number;
  size?: "lg" | "sm";
  sound?: boolean;
  onLanded?: (winner: string) => void;
  idle?: ReactNode;
}

const SIZES = {
  lg: { item: 76, height: 300, text: "text-2xl sm:text-3xl", strip: 64 },
  sm: { item: 44, height: 132, text: "text-base", strip: 40 },
} as const;

export function Reel({
  names,
  target,
  spinKey,
  duration = 5200,
  size = "lg",
  sound = true,
  onLanded,
  idle,
}: ReelProps) {
  const cfg = SIZES[size];
  const reduce = useReducedMotion();
  const [strip, setStrip] = useState<string[] | null>(null);
  const [landed, setLanded] = useState(false);
  const y = useMotionValue(0);
  const velocity = useVelocity(y);
  const blur = useTransform(
    velocity,
    (v) => `blur(${Math.min(2.6, Math.abs(v) / 1800).toFixed(2)}px)`,
  );
  const landedCb = useRef(onLanded);
  landedCb.current = onLanded;

  const center = cfg.height / 2 - cfg.item / 2;

  useEffect(() => {
    if (!spinKey || !target) return;
    const pool = names.length > 0 ? names : [target];
    // Fita decorativa: nomes embaralhados repetidos, vencedor perto do fim.
    const filler: string[] = [];
    while (filler.length < cfg.strip) filler.push(...shuffle(pool));
    const items = filler.slice(0, cfg.strip);
    const targetIndex = cfg.strip - 4;
    items[targetIndex] = target;
    const startIndex = 2 + randomInt(3);
    setStrip(items);
    setLanded(false);

    const from = center - startIndex * cfg.item;
    const to = center - targetIndex * cfg.item;
    y.jump(from);

    let lastIndex = startIndex;
    let lastTick = 0;
    const unsub = y.on("change", (v) => {
      if (!sound) return;
      const idx = Math.round((center - v) / cfg.item);
      if (idx !== lastIndex) {
        lastIndex = idx;
        const now = performance.now();
        if (now - lastTick > 28) {
          lastTick = now;
          playTick(size === "lg" ? 1 : 0.6);
        }
      }
    });

    const total = reduce ? 900 : duration;
    const overshoot = reduce ? 0 : cfg.item * 0.22;
    let cancelled = false;
    const main = animate(y, to - overshoot, {
      duration: total / 1000,
      ease: [0.12, 0.72, 0.18, 1],
    });
    main.then(() => {
      if (cancelled) return;
      const settle = animate(y, to, { type: "spring", stiffness: 260, damping: 18 });
      settle.then(() => {
        if (cancelled) return;
        setLanded(true);
        landedCb.current?.(target);
      });
    });

    return () => {
      cancelled = true;
      main.stop();
      unsub();
    };
    // Reinicia somente quando um novo sorteio começa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinKey]);

  const showStrip = strip && spinKey > 0;

  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        height: cfg.height,
        background: "linear-gradient(180deg, #000 0%, #0b170c 50%, #000 100%)",
        boxShadow: "inset 0 0 60px rgba(0,0,0,0.95), inset 0 0 22px rgba(127,174,77,0.14)",
      }}
    >
      {/* Faixa do vencedor */}
      <div
        className={`pointer-events-none absolute inset-x-2 z-20 rounded-xl transition-[box-shadow,background] duration-500 ${landed ? "reel-band-win" : ""}`}
        style={{
          top: center,
          height: cfg.item,
          border: "1px solid rgba(127,174,77,0.7)",
          boxShadow: "0 0 18px rgba(127,174,77,0.45), inset 0 0 18px rgba(127,174,77,0.14)",
          background:
            "linear-gradient(180deg, rgba(127,174,77,0.04), rgba(127,174,77,0.12), rgba(127,174,77,0.04))",
        }}
      />
      {size === "lg" && (
        <>
          <div
            className="pointer-events-none absolute left-1 z-30 -translate-y-1/2"
            style={{ top: cfg.height / 2 }}
          >
            <div className="h-0 w-0 border-y-[9px] border-l-[11px] border-y-transparent border-l-garcia-light drop-shadow-[0_0_6px_rgba(127,174,77,0.9)]" />
          </div>
          <div
            className="pointer-events-none absolute right-1 z-30 -translate-y-1/2"
            style={{ top: cfg.height / 2 }}
          >
            <div className="h-0 w-0 border-y-[9px] border-r-[11px] border-y-transparent border-r-garcia-light drop-shadow-[0_0_6px_rgba(127,174,77,0.9)]" />
          </div>
        </>
      )}

      {showStrip ? (
        <motion.div
          className="absolute inset-x-0 top-0 will-change-transform"
          style={{ y, filter: blur }}
        >
          {strip.map((name, i) => {
            const isWinner = landed && i === cfg.strip - 4;
            return (
              <div
                key={i}
                className="flex items-center justify-center px-6"
                style={{ height: cfg.item }}
              >
                <span
                  className={`truncate font-semibold tracking-tight ${cfg.text} ${
                    isWinner ? "reel-winner-text" : "text-white/80"
                  }`}
                >
                  {name}
                </span>
              </div>
            );
          })}
        </motion.div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          {idle}
        </div>
      )}

      {/* Profundidade de cilindro + reflexo do vidro */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.55) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.96) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 24%, rgba(255,255,255,0) 78%, rgba(255,255,255,0.04) 100%)",
        }}
      />
    </div>
  );
}
