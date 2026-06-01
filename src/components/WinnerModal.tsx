import { AnimatePresence, motion } from "framer-motion";
import { Copy, Share2, X, RotateCw, Check, Crown, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface WinnerModalProps {
  winner: string | null;
  onClose: () => void;
  onAgain: () => void;
  label?: string;
  prize?: string;
}

export function WinnerModal({ winner, onClose, onAgain, label = "Vencedor", prize }: WinnerModalProps) {
  const [copied, setCopied] = useState(false);
  const [drawId] = useState(() => Math.random().toString(36).slice(2, 10).toUpperCase());
  const [ts] = useState(() => new Date());

  useEffect(() => {
    if (winner) setCopied(false);
  }, [winner]);

  const copy = () => {
    if (!winner) return;
    const text = `🏆 ${label}: ${winner}\nPrêmio: ${prize ?? "-"}\nData: ${ts.toLocaleString("pt-BR")}\nID: ${drawId}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () => {
    if (!winner) return;
    const text = `🏆 ${label}: ${winner}${prize ? ` — ${prize}` : ""}`;
    if (navigator.share) navigator.share({ title: "Garcia Sorteios", text }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Animated radial aura behind modal */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-[1]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(127,174,77,0) 0deg, rgba(127,174,77,0.25) 60deg, rgba(255,215,120,0.18) 120deg, rgba(127,174,77,0) 200deg, rgba(255,215,120,0.15) 280deg, rgba(127,174,77,0) 360deg)",
                filter: "blur(80px)",
              }}
            />
          </motion.div>

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 40, filter: "blur(24px)", rotateX: -12 }}
            animate={{ scale: 1, opacity: 1, y: 0, filter: "blur(0px)", rotateX: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[32px] p-[2px]"
            style={{
              background:
                "conic-gradient(from 140deg at 50% 50%, #7FAE4D, #0E4E2E, #f6d97b, #7FAE4D, #0E4E2E, #7FAE4D)",
              boxShadow:
                "0 50px 120px -20px rgba(127,174,77,0.55), 0 0 100px rgba(246,217,123,0.18), inset 0 1px 0 rgba(255,255,255,0.2)",
            }}
          >
            <div
              className="relative overflow-hidden rounded-[30px] px-8 py-12 text-center md:px-12"
              style={{
                background:
                  "radial-gradient(ellipse at top, #112218 0%, #060808 60%), #060808",
              }}
            >
              {/* Inner shimmer streaks */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ delay: 0.4, duration: 1.6, ease: "easeOut" }}
                style={{
                  background:
                    "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.12) 50%, transparent 65%)",
                }}
              />

              {/* Floating sparkles */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="pointer-events-none absolute h-1 w-1 rounded-full bg-garcia-light"
                  initial={{
                    opacity: 0,
                    x: `${10 + Math.random() * 80}%`,
                    y: `${20 + Math.random() * 60}%`,
                    scale: 0,
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1.4, 0],
                    y: [`${30 + Math.random() * 50}%`, `${10 + Math.random() * 30}%`],
                  }}
                  transition={{
                    delay: 0.2 + i * 0.12,
                    duration: 2 + Math.random() * 1.5,
                    repeat: Infinity,
                    repeatDelay: Math.random() * 2,
                  }}
                  style={{
                    boxShadow: "0 0 10px rgba(127,174,77,0.9), 0 0 20px rgba(246,217,123,0.5)",
                  }}
                />
              ))}

              {/* Close */}
              <button
                onClick={onClose}
                aria-label="Fechar"
                className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Crown */}
              <motion.div
                initial={{ y: -30, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 16 }}
                className="relative mx-auto mb-2 flex h-16 w-16 items-center justify-center"
              >
                <motion.div
                  className="absolute inset-0 rounded-full"
                  animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.2, 0.6] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    background:
                      "radial-gradient(circle, rgba(246,217,123,0.55), transparent 70%)",
                  }}
                />
                <div
                  className="relative flex h-16 w-16 items-center justify-center rounded-full"
                  style={{
                    background: "linear-gradient(135deg, #f6d97b, #b88a2b)",
                    boxShadow:
                      "0 10px 30px -8px rgba(246,217,123,0.6), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -3px 6px rgba(0,0,0,0.25)",
                  }}
                >
                  <Crown className="h-8 w-8 text-black/85" strokeWidth={2.2} />
                </div>
              </motion.div>

              {/* Label */}
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-[11px] uppercase tracking-[0.5em] text-muted-foreground"
              >
                {label}
              </motion.p>

              {/* Winner name */}
              <motion.h2
                initial={{ scale: 0.5, opacity: 0, filter: "blur(20px)" }}
                animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 18 }}
                className="mt-3 break-words text-5xl font-bold leading-tight text-gradient-primary md:text-6xl"
                style={{ textShadow: "0 4px 30px rgba(127,174,77,0.4)" }}
              >
                {winner}
              </motion.h2>

              {/* PRIZE — the hero */}
              {prize && (
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.55, type: "spring", stiffness: 200, damping: 18 }}
                  className="relative mx-auto mt-8 w-fit"
                >
                  {/* Pulsing glow ring */}
                  <motion.div
                    className="absolute -inset-3 rounded-3xl"
                    animate={{
                      opacity: [0.4, 0.9, 0.4],
                      scale: [1, 1.04, 1],
                    }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(246,217,123,0.6), rgba(127,174,77,0.6))",
                      filter: "blur(24px)",
                    }}
                  />
                  <div
                    className="relative overflow-hidden rounded-3xl px-10 py-6 md:px-14 md:py-7"
                    style={{
                      background:
                        "linear-gradient(135deg, #0E4E2E 0%, #1a6b3f 50%, #0E4E2E 100%)",
                      border: "1px solid rgba(246,217,123,0.55)",
                      boxShadow:
                        "0 20px 60px -10px rgba(127,174,77,0.6), inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -2px 8px rgba(0,0,0,0.3)",
                    }}
                  >
                    {/* gold shimmer sweep */}
                    <motion.div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      animate={{ x: ["-120%", "120%"] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
                      style={{
                        background:
                          "linear-gradient(105deg, transparent 40%, rgba(246,217,123,0.35) 50%, transparent 60%)",
                      }}
                    />
                    <div className="relative flex items-center justify-center gap-3">
                      <Sparkles className="h-4 w-4 text-[#f6d97b]" />
                      <p className="text-[10px] uppercase tracking-[0.5em] text-[#f6d97b]/90">
                        Prêmio Garantido
                      </p>
                      <Sparkles className="h-4 w-4 text-[#f6d97b]" />
                    </div>
                    <motion.p
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.75, type: "spring", stiffness: 220, damping: 14 }}
                      className="relative mt-2 text-6xl font-black tracking-tight text-white md:text-7xl"
                      style={{
                        textShadow:
                          "0 0 30px rgba(246,217,123,0.7), 0 2px 0 rgba(0,0,0,0.4), 0 4px 20px rgba(0,0,0,0.6)",
                      }}
                    >
                      {prize}
                    </motion.p>
                  </div>
                </motion.div>
              )}

              {/* Meta */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
              >
                <span>📅 {ts.toLocaleDateString("pt-BR")}</span>
                <span>⏱ {ts.toLocaleTimeString("pt-BR")}</span>
                <span>🆔 {drawId}</span>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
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
                <button
                  onClick={onAgain}
                  className="inline-flex items-center gap-2 rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-garcia-dark/30 transition-transform hover:scale-[1.03]"
                >
                  <RotateCw className="h-4 w-4" /> Novo Sorteio
                </button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
