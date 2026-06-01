import { motion, AnimatePresence } from "framer-motion";

interface SlotMachineProps {
  names: string[];
  spinning: boolean;
  winner: string | null;
}

export function SlotMachine({ names, spinning, winner }: SlotMachineProps) {
  const display = names.length > 0 ? names : ["Aguardando..."];

  return (
    <div className="relative">
      {/* Jackpot panel */}
      <div className="glass mb-6 rounded-2xl border border-garcia-light/30 px-6 py-4 text-center pulse-glow">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Boa Sorte</p>
        <p className="mt-1 text-2xl font-semibold text-gradient-primary tracking-wide">GARCIA SORTEIO</p>
      </div>

      {/* Machine body */}
      <div
        className="relative overflow-hidden rounded-3xl p-1"
        style={{ background: "linear-gradient(135deg, #7FAE4D, #0E4E2E, #7FAE4D)" }}
      >
        <div className="rounded-[22px] bg-black p-6">
          {/* Reel window */}
          <div className="relative h-56 overflow-hidden rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 ring-1 ring-inset ring-white/10">
            {/* Top & bottom shading */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-black to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-black to-transparent" />
            {/* Center line */}
            <div className="pointer-events-none absolute inset-x-4 top-1/2 z-20 h-px -translate-y-1/2 bg-garcia-light/60 shadow-[0_0_20px_rgba(127,174,77,0.8)]" />

            <AnimatePresence mode="popLayout">
              {winner ? (
                <motion.div
                  key="winner"
                  initial={{ scale: 0.6, opacity: 0, filter: "blur(20px)" }}
                  animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center px-4"
                >
                  <span className="truncate text-center text-4xl font-bold text-gradient-primary md:text-5xl">
                    {winner}
                  </span>
                </motion.div>
              ) : spinning ? (
                <Reel names={display} />
              ) : (
                <motion.div
                  key="idle"
                  className="absolute inset-0 flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <span className="text-2xl text-muted-foreground">{display[0]}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* LEDs */}
          <div className="mt-4 flex justify-between px-2">
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.span
                key={i}
                animate={{ opacity: spinning ? [0.3, 1, 0.3] : 0.5 }}
                transition={{ duration: 0.5, repeat: spinning ? Infinity : 0, delay: i * 0.05 }}
                className="h-2 w-2 rounded-full bg-garcia-light shadow-[0_0_10px_rgba(127,174,77,0.9)]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Reel({ names }: { names: string[] }) {
  // Cycle quickly through names
  const pool = names.length < 8 ? Array(8).fill(0).flatMap(() => names) : names;
  return (
    <motion.div
      key="spinning"
      className="absolute inset-0 flex flex-col items-center justify-start"
      initial={{ y: 0 }}
      animate={{ y: -56 * pool.length }}
      transition={{ duration: 0.4 * pool.length / 8, repeat: Infinity, ease: "linear" }}
    >
      {pool.concat(pool).map((n, i) => (
        <div key={i} className="flex h-14 w-full items-center justify-center px-4">
          <span className="truncate text-2xl font-semibold text-white/80 blur-[1.5px]">{n}</span>
        </div>
      ))}
    </motion.div>
  );
}
