import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Reel } from "./Reel";

export type DrawStatus = "idle" | "spinning" | "done";

interface SlotMachineProps {
  names: string[];
  target: string | null;
  spinKey: number;
  status: DrawStatus;
  onLanded?: (winner: string) => void;
  sound?: boolean;
}

export function SlotMachine({
  names,
  target,
  spinKey,
  status,
  onLanded,
  sound = true,
}: SlotMachineProps) {
  const spinning = status === "spinning";
  return (
    <div className="relative">
      <div className="glass mb-5 rounded-2xl border border-garcia-light/25 px-6 py-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Boa sorte</p>
        <p className="mt-1 text-2xl font-semibold tracking-wide text-gradient-primary">
          GARCIA SORTEIO
        </p>
      </div>

      <div
        className={`relative overflow-hidden rounded-[28px] p-[3px] ${spinning ? "machine-spinning" : ""}`}
        style={{
          background:
            "conic-gradient(from 140deg at 50% 50%, #7FAE4D, #0E4E2E, #7FAE4D, #0E4E2E, #7FAE4D)",
          boxShadow:
            "0 30px 80px -20px rgba(14,78,46,0.6), 0 0 60px rgba(127,174,77,0.22), inset 0 1px 0 rgba(255,255,255,0.2)",
        }}
      >
        <div
          className="rounded-[26px] p-4 sm:p-5"
          style={{
            background: "linear-gradient(180deg, #050505 0%, #0a0a0a 50%, #050505 100%)",
            boxShadow: "inset 0 2px 8px rgba(0,0,0,0.9), inset 0 -2px 8px rgba(127,174,77,0.08)",
          }}
        >
          <div className="mb-3 flex items-center justify-between px-1">
            <Lights active={spinning} />
            <span className="hidden text-[9px] uppercase tracking-[0.5em] text-muted-foreground sm:inline">
              Roleta da Sorte · Premium
            </span>
            <Lights active={spinning} reverse />
          </div>

          <Reel
            names={names}
            target={target}
            spinKey={spinKey}
            sound={sound}
            onLanded={onLanded}
            idle={
              <>
                <span className="mb-2 text-[10px] uppercase tracking-[0.4em] text-primary">
                  Aguardando
                </span>
                <span className="text-2xl font-semibold text-gradient-primary md:text-3xl">
                  Clique em Sortear
                </span>
                <span className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  para revelar o vencedor
                </span>
              </>
            }
          />

          <div className="mt-5 flex justify-between px-1" aria-hidden>
            {Array.from({ length: 13 }).map((_, i) => (
              <span
                key={i}
                className={`led h-2.5 w-2.5 rounded-full ${spinning ? "led-chase" : status === "done" ? "led-on" : ""}`}
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-primary" /> Criptográfico
            </span>
            <span className="hidden sm:inline">Aleatório · Justo · Auditável</span>
            <motion.span
              key={status}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-primary"
            >
              ● {spinning ? "Sorteando" : status === "done" ? "Concluído" : "Pronto"}
            </motion.span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Lights({ active, reverse }: { active: boolean; reverse?: boolean }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full bg-garcia-light shadow-[0_0_8px_rgba(127,174,77,0.9)] ${active ? "led-blink" : "opacity-50"}`}
          style={{ animationDelay: `${(reverse ? 2 - i : i) * 100}ms` }}
        />
      ))}
    </div>
  );
}
