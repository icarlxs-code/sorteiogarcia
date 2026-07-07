import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";


interface SlotMachineProps {
  names: string[];
  spinning: boolean;
  winner: string | null;
  prize?: string;
  onRevealed?: (winner: string) => void;
}

const ITEM_HEIGHT = 72;
const LANDING_MS = 450;


export function SlotMachine({ names, spinning, winner, prize, onRevealed }: SlotMachineProps) {
  const [revealed, setRevealed] = useState(false);
  const revealedFor = useRef<string | null>(null);

  useEffect(() => {
    if (spinning) {
      setRevealed(false);
      revealedFor.current = null;
      return;
    }
    if (winner) {
      setRevealed(false);
      const t = setTimeout(() => {
        setRevealed(true);
        if (revealedFor.current !== winner) {
          revealedFor.current = winner;
          onRevealed?.(winner);
        }
      }, LANDING_MS);
      return () => clearTimeout(t);
    }
    setRevealed(false);
  }, [spinning, winner, onRevealed]);


  return (
    <div className="relative" style={{ perspective: 1400 }}>
      {/* Top status panel */}
      <div className="glass mb-6 rounded-2xl border border-garcia-light/30 px-6 py-4 text-center pulse-glow">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Boa Sorte</p>
        <p className="mt-1 text-2xl font-semibold text-gradient-primary tracking-wide">GARCIA SORTEIO</p>
      </div>

      {/* Outer chassis — metallic green */}
      <motion.div
        animate={spinning ? { x: [0, -1.5, 1.5, -1, 1, 0], y: [0, 1, -1, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.15, repeat: spinning ? Infinity : 0 }}
        className="relative overflow-hidden rounded-[28px] p-[3px]"
        style={{
          background:
            "conic-gradient(from 140deg at 50% 50%, #7FAE4D, #0E4E2E, #7FAE4D, #0E4E2E, #7FAE4D)",
          boxShadow:
            "0 30px 80px -20px rgba(14,78,46,0.6), 0 0 60px rgba(127,174,77,0.25), inset 0 1px 0 rgba(255,255,255,0.2)",
        }}
      >
        {/* Inner bezel */}
        <div
          className="rounded-[26px] p-5"
          style={{
            background:
              "linear-gradient(180deg, #050505 0%, #0a0a0a 50%, #050505 100%)",
            boxShadow:
              "inset 0 2px 8px rgba(0,0,0,0.9), inset 0 -2px 8px rgba(127,174,77,0.08)",
          }}
        >
          {/* Side lights */}
          <div className="mb-3 flex items-center justify-between px-1">
            <SideLights spinning={spinning} />
            <span className="text-[9px] uppercase tracking-[0.5em] text-muted-foreground">
              Roleta da Sorte · Premium
            </span>
            <SideLights spinning={spinning} reverse />
          </div>

          {/* 3D Reel window */}
          <div
            className="relative h-[300px] overflow-hidden rounded-2xl"
            style={{
              background:
                "linear-gradient(180deg, #000 0%, #0d1a0d 50%, #000 100%)",
              boxShadow:
                "inset 0 0 60px rgba(0,0,0,0.95), inset 0 0 20px rgba(127,174,77,0.15)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Curved glass reflection */}
            <div
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 25%, rgba(255,255,255,0) 75%, rgba(255,255,255,0.04) 100%)",
              }}
            />

            {/* Top/bottom fade for 3D depth */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-black via-black/80 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-black via-black/80 to-transparent" />

            {/* Winner highlight band */}
            <div
              className="pointer-events-none absolute inset-x-3 top-1/2 z-20 h-[72px] -translate-y-1/2 rounded-xl"
              style={{
                border: "1px solid rgba(127,174,77,0.7)",
                boxShadow:
                  "0 0 20px rgba(127,174,77,0.6), inset 0 0 20px rgba(127,174,77,0.15)",
                background:
                  "linear-gradient(180deg, rgba(127,174,77,0.05), rgba(127,174,77,0.12), rgba(127,174,77,0.05))",
              }}
            />

            {/* Pointer arrows */}
            <div className="pointer-events-none absolute left-1 top-1/2 z-30 -translate-y-1/2">
              <div className="h-0 w-0 border-y-[8px] border-l-[10px] border-y-transparent border-l-garcia-light drop-shadow-[0_0_6px_rgba(127,174,77,0.9)]" />
            </div>
            <div className="pointer-events-none absolute right-1 top-1/2 z-30 -translate-y-1/2">
              <div className="h-0 w-0 border-y-[8px] border-r-[10px] border-y-transparent border-r-garcia-light drop-shadow-[0_0_6px_rgba(127,174,77,0.9)]" />
            </div>

            <AnimatePresence mode="wait">
              {winner && revealed ? (
                <motion.div
                  key="winner"
                  initial={{ scale: 0.6, opacity: 0, rotateX: -90, filter: "blur(20px)" }}
                  animate={{ scale: 1, opacity: 1, rotateX: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, rotateX: 90 }}
                  transition={{ type: "spring", stiffness: 180, damping: 18 }}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
                >
                  <span className="mb-1 text-[10px] uppercase tracking-[0.4em] text-primary">
                    Vencedor
                  </span>
                  <span className="truncate text-center text-3xl font-bold text-gradient-primary md:text-4xl">
                    {winner}
                  </span>
                  {prize && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.35, type: "spring", stiffness: 220, damping: 18 }}
                      className="mt-3 rounded-xl px-5 py-2"
                      style={{
                        background: "linear-gradient(135deg, rgba(127,174,77,0.25), rgba(14,78,46,0.45))",
                        boxShadow: "0 0 30px rgba(127,174,77,0.6), inset 0 1px 0 rgba(255,255,255,0.25)",
                        border: "1px solid rgba(127,174,77,0.6)",
                      }}
                    >
                      <p className="text-[9px] uppercase tracking-[0.4em] text-white/80">Prêmio</p>
                      <p
                        className="text-2xl font-extrabold text-white md:text-3xl"
                        style={{ textShadow: "0 0 20px rgba(127,174,77,0.9)" }}
                      >
                        {prize}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              ) : spinning ? (
                <Reel3D names={names} spinning={spinning} landingTo={null} />
              ) : winner ? (
                <Reel3D names={names} spinning={false} landingTo={winner} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <span className="mb-2 text-[10px] uppercase tracking-[0.4em] text-primary">Aguardando</span>
                  <span className="text-2xl font-semibold text-gradient-primary md:text-3xl">
                    Clique em Sortear
                  </span>
                  <span className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    para revelar o vencedor
                  </span>
                </div>
              )}
            </AnimatePresence>

          </div>

          {/* Base LED strip */}
          <div className="mt-5 flex justify-between px-1">
            {Array.from({ length: 13 }).map((_, i) => (
              <motion.span
                key={i}
                animate={{
                  opacity: spinning ? [0.25, 1, 0.25] : winner ? 1 : 0.4,
                  scale: spinning ? [1, 1.3, 1] : 1,
                }}
                transition={{
                  duration: 0.6,
                  repeat: spinning ? Infinity : 0,
                  delay: i * 0.04,
                }}
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  background: "radial-gradient(circle, #7FAE4D 0%, #0E4E2E 80%)",
                  boxShadow: "0 0 12px rgba(127,174,77,0.9), inset 0 1px 0 rgba(255,255,255,0.4)",
                }}
              />
            ))}
          </div>

          {/* Lever indicator */}
          <div className="mt-5 flex items-center justify-between text-[9px] uppercase tracking-[0.4em] text-muted-foreground">
            <span>● Conectado</span>
            <span>Aleatório · Justo · Auditado</span>
            <span className="text-primary">● {spinning ? "Sorteando" : winner ? "Concluído" : "Pronto"}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function SideLights({ spinning, reverse }: { spinning: boolean; reverse?: boolean }) {
  return (
    <div className="flex gap-1.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: spinning ? [0.3, 1, 0.3] : 0.5 }}
          transition={{
            duration: 0.4,
            repeat: spinning ? Infinity : 0,
            delay: (reverse ? 2 - i : i) * 0.1,
          }}
          className="h-1.5 w-1.5 rounded-full bg-garcia-light shadow-[0_0_8px_rgba(127,174,77,0.9)]"
        />
      ))}
    </div>
  );
}

function Reel3D({
  names,
  spinning,
  landingTo,
}: {
  names: string[];
  spinning: boolean;
  landingTo: string | null;
}) {
  const [tick, setTick] = useState(0);
  const pool = names.length > 0 ? names : ["Aguardando participantes"];

  // Continuous spin while spinning
  useEffect(() => {
    if (!spinning) return;
    const speed = 60;
    let raf: number;
    let last = performance.now();
    const loop = (t: number) => {
      if (t - last >= speed) {
        setTick((x) => x + 1);
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  // Decelerate and land exactly on the winner name
  useEffect(() => {
    if (spinning || !landingTo) return;
    const targetIdx = pool.indexOf(landingTo);
    if (targetIdx < 0) return;

    let raf: number;
    const start = performance.now();
    const duration = LANDING_MS;
    let last = start;

    const loop = (t: number) => {
      const progress = Math.min(1, (t - start) / duration);
      // ease-out: start fast, slow down
      const speed = 50 + Math.pow(progress, 2) * 280;

      if (progress >= 1) {
        // snap to target index at center
        setTick((prev) => {
          const center = ((prev % pool.length) + pool.length) % pool.length;
          const diff = (targetIdx - center + pool.length) % pool.length;
          return prev + diff;
        });
        return;
      }

      if (t - last >= speed) {
        setTick((x) => x + 1);
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [spinning, landingTo, pool]);

  // 7 visible slots around the centered one
  const visible = 7;
  const half = Math.floor(visible / 2);
  const items = Array.from({ length: visible }, (_, i) => {
    const idx = (tick + i - half + pool.length * 1000) % pool.length;
    return pool[idx];
  });


  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ transformStyle: "preserve-3d" }}
    >
      {items.map((name, i) => {
        const offset = i - half;
        const rotateX = offset * 22;
        const translateZ = -Math.abs(offset) * 18;
        const opacity = 1 - Math.abs(offset) * 0.22;
        const blur = spinning ? 14 + Math.abs(offset) * 2 : Math.abs(offset) * 0.6;
        const scale = 1 - Math.abs(offset) * 0.06;
        const isCenter = offset === 0;
        return (
          <div
            key={i}
            className="absolute flex w-full items-center justify-center px-6"
            style={{
              height: ITEM_HEIGHT,
              transform: `translateY(${offset * ITEM_HEIGHT}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) scale(${scale})`,
              opacity,
              filter: `blur(${blur}px)`,
              transformStyle: "preserve-3d",
            }}
          >
            <span
              className={`truncate text-3xl font-semibold tracking-tight ${
                isCenter ? "text-gradient-primary" : "text-white/70"
              }`}
              style={
                isCenter
                  ? { textShadow: "0 0 20px rgba(127,174,77,0.6)" }
                  : undefined
              }
            >
              {name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
