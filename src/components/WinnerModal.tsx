import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Crown,
  Fingerprint,
  Hash,
  RotateCw,
  Share2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { randomFloat } from "@/lib/random";
import type { Unit } from "@/lib/units";

export type WinnerInfo = {
  name: string;
  prize: string;
  label: string;
  unit?: Unit;
  drawId: string;
  timestamp: number;
  participants: number;
  fingerprint: string;
};

/** Moldura de celebração: fundo, raios de luz giratórios e brilhos. */
export function CelebrationShell({
  open,
  onClose,
  children,
  maxWidth = "max-w-2xl",
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
  labelledBy?: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 400);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: 18 }, () => ({
        x: 6 + randomFloat() * 88,
        y: 10 + randomFloat() * 80,
        d: 1.8 + randomFloat() * 1.8,
        delay: randomFloat() * 2.4,
        s: 0.6 + randomFloat() * 1.2,
      })),
    [],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          <div className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={onClose} />

          {/* Raios de luz (camada fixa recortada, sem rolagem horizontal) */}
          <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
            <motion.div
              className="absolute left-1/2 top-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 -translate-y-1/2"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="god-rays h-full w-full" />
            </motion.div>
            <motion.div
              className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              style={{
                border: "2px solid rgba(246,217,123,0.7)",
                boxShadow: "0 0 80px rgba(246,217,123,0.5)",
              }}
            />
          </div>

          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 60, rotateX: -18 }}
            animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 190, damping: 20, delay: 0.08 }}
            className={`relative z-10 my-auto w-full ${maxWidth} overflow-hidden rounded-[32px] p-[2px]`}
            style={{
              background:
                "conic-gradient(from 140deg at 50% 50%, #7FAE4D, #0E4E2E, #f6d97b, #7FAE4D, #0E4E2E, #7FAE4D)",
              boxShadow:
                "0 50px 120px -20px rgba(127,174,77,0.55), 0 0 100px rgba(246,217,123,0.18)",
              transformPerspective: 1200,
            }}
          >
            <div
              className="relative overflow-hidden rounded-[30px] px-6 py-10 text-center sm:px-12 sm:py-12"
              style={{
                background: "radial-gradient(ellipse at top, #13281b 0%, #060808 62%), #060808",
              }}
            >
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                initial={{ x: "-110%" }}
                animate={{ x: "110%" }}
                transition={{ delay: 0.5, duration: 1.4, ease: "easeOut" }}
                style={{
                  background:
                    "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)",
                }}
              />
              {sparkles.map((s, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="sparkle pointer-events-none absolute rounded-full"
                  style={{
                    left: `${s.x}%`,
                    top: `${s.y}%`,
                    width: 4 * s.s,
                    height: 4 * s.s,
                    animationDuration: `${s.d}s`,
                    animationDelay: `${s.delay}s`,
                  }}
                />
              ))}
              <button
                ref={closeRef}
                onClick={onClose}
                aria-label="Fechar"
                className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Nome revelado letra a letra. */
export function RevealName({
  text,
  delay = 0.3,
  className = "",
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const words = text.split(" ");
  let n = 0;
  const step = Math.min(0.05, 0.9 / Math.max(1, text.length));
  return (
    <span className={className} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {Array.from(w).map((ch, ci) => {
            const d = delay + n++ * step;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                initial={{ opacity: 0, y: 28, rotateX: -80, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
                transition={{ delay: d, type: "spring", stiffness: 320, damping: 20 }}
              >
                {ch}
              </motion.span>
            );
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}

export function UnitLogo({
  unit,
  size = 48,
  className = "",
}: {
  unit: Unit;
  size?: number;
  className?: string;
}) {
  return (
    <img
      src={unit.logo}
      alt={`Garcia Hortifruti ${unit.name}`}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-2xl object-cover ring-1 ring-white/15 ${className}`}
      style={{ width: size, height: size, boxShadow: `0 8px 24px -8px ${unit.color}` }}
    />
  );
}

interface WinnerModalProps {
  info: WinnerInfo | null;
  onClose: () => void;
  onAgain?: () => void;
  againDisabled?: boolean;
}

export function WinnerModal({ info, onClose, onAgain, againDisabled }: WinnerModalProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => setCopied(false), [info?.drawId]);

  const ts = info ? new Date(info.timestamp) : null;
  const summary = info
    ? [
        `🏆 ${info.label}: ${info.name}`,
        `Prêmio: ${info.prize}`,
        info.unit ? `Unidade: ${info.unit.name}` : null,
        `Data: ${ts!.toLocaleString("pt-BR")}`,
        `Participantes: ${info.participants}`,
        `Código do sorteio: ${info.drawId}`,
        `Impressão da lista (SHA-256): ${info.fingerprint}`,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard bloqueado */
    }
  };

  const share = () => {
    if (!info) return;
    if (navigator.share)
      navigator.share({ title: "Garcia Sorteios", text: summary }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, "_blank", "noopener");
  };

  return (
    <CelebrationShell open={!!info} onClose={onClose} labelledBy="winner-name">
      {info && ts && (
        <>
          <motion.div
            initial={{ y: -40, opacity: 0, scale: 0.4, rotate: -20 }}
            animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 14 }}
            className="relative mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center"
          >
            <span className="crown-halo absolute inset-[-10px] rounded-full" aria-hidden />
            <div
              className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full"
              style={{
                background: "linear-gradient(135deg, #f6d97b, #b88a2b)",
                boxShadow:
                  "0 10px 30px -8px rgba(246,217,123,0.7), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -3px 6px rgba(0,0,0,0.25)",
              }}
            >
              <Crown className="h-9 w-9 text-black/85" strokeWidth={2.2} />
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-[11px] uppercase text-muted-foreground"
          >
            {info.label}
          </motion.p>

          {info.unit && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-3 ring-1 ring-white/10"
            >
              <UnitLogo unit={info.unit} size={26} className="rounded-full" />
              <span className="text-xs font-medium">{info.unit.name}</span>
            </motion.div>
          )}

          <h2
            id="winner-name"
            className="mt-4 break-words text-4xl font-bold leading-tight sm:text-6xl"
            style={{ perspective: 600 }}
          >
            <RevealName text={info.name} className="winner-letters" />
          </h2>

          {info.prize && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.75, type: "spring", stiffness: 200, damping: 16 }}
              className="relative mx-auto mt-8 w-fit max-w-full"
            >
              <span className="prize-glow absolute -inset-3 rounded-3xl" aria-hidden />
              <div
                className="relative overflow-hidden rounded-3xl px-8 py-6 sm:px-14 sm:py-7"
                style={{
                  background: "linear-gradient(135deg, #0E4E2E 0%, #1a6b3f 50%, #0E4E2E 100%)",
                  border: "1px solid rgba(246,217,123,0.55)",
                  boxShadow:
                    "0 20px 60px -10px rgba(127,174,77,0.6), inset 0 1px 0 rgba(255,255,255,0.25)",
                }}
              >
                <span className="gold-sweep pointer-events-none absolute inset-0" aria-hidden />
                <div className="relative flex items-center justify-center gap-3">
                  <Sparkles className="h-4 w-4 text-[#f6d97b]" />
                  <p className="text-[10px] uppercase tracking-[0.5em] text-[#f6d97b]/90">Prêmio</p>
                  <Sparkles className="h-4 w-4 text-[#f6d97b]" />
                </div>
                <p
                  className="relative mt-2 break-words text-4xl font-black tracking-tight text-white sm:text-6xl"
                  style={{
                    textShadow: "0 0 30px rgba(246,217,123,0.7), 0 4px 20px rgba(0,0,0,0.6)",
                  }}
                >
                  {info.prize}
                </p>
              </div>
            </motion.div>
          )}

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.05 }}
            className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-2 text-left text-[11px] text-muted-foreground"
          >
            <Meta icon={Calendar} label="Data" value={ts.toLocaleDateString("pt-BR")} />
            <Meta icon={Clock} label="Horário" value={ts.toLocaleTimeString("pt-BR")} />
            <Meta
              icon={Users}
              label="Concorrendo"
              value={`${info.participants} participante${info.participants === 1 ? "" : "s"}`}
            />
            <Meta icon={Hash} label="Código" value={info.drawId} />
            <Meta icon={Fingerprint} label="Impressão da lista" value={info.fingerprint} wide />
          </motion.dl>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15 }}
            className="mt-7 flex flex-wrap justify-center gap-3"
          >
            <button
              onClick={copy}
              className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm transition-all hover:bg-white/10"
            >
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copiado" : "Copiar"}
            </button>
            <button
              onClick={share}
              className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm transition-all hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" /> Compartilhar
            </button>
            {onAgain && (
              <button
                onClick={onAgain}
                disabled={againDisabled}
                className="inline-flex items-center gap-2 rounded-xl gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-garcia-dark/30 transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCw className="h-4 w-4" /> Novo sorteio
              </button>
            )}
          </motion.div>
        </>
      )}
    </CelebrationShell>
  );
}

function Meta({
  icon: Icon,
  label,
  value,
  wide,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 ring-1 ring-white/5 ${wide ? "col-span-2" : ""}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
      <div className="min-w-0">
        <dt className="text-[9px] uppercase tracking-[0.2em]">{label}</dt>
        <dd className="truncate font-mono text-xs text-foreground/90">{value}</dd>
      </div>
    </div>
  );
}
