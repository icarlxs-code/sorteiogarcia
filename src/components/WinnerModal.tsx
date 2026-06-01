import { AnimatePresence, motion } from "framer-motion";
import { Copy, Share2, X, RotateCw, Check } from "lucide-react";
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

  useEffect(() => { if (winner) setCopied(false); }, [winner]);

  const copy = () => {
    if (!winner) return;
    const text = `🏆 ${label}: ${winner}\nPrêmio: ${prize ?? "-"}\nData: ${ts.toLocaleString("pt-BR")}\nID: ${drawId}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () => {
    if (!winner) return;
    const text = `🏆 ${label}: ${winner}${prize ? ` - ${prize}` : ""}`;
    if (navigator.share) navigator.share({ title: "Garcia Sorteios", text }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-2xl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30, filter: "blur(20px)" }}
            animate={{ scale: 1, opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="glass relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl p-10 text-center glow-primary"
          >
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">{label}</p>
            {prize && (
              <p className="mt-2 text-sm font-semibold text-gradient-primary tracking-wider">{prize}</p>
            )}
            <motion.h2
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 18 }}
              className="mt-6 break-words text-6xl font-bold leading-tight text-gradient-primary md:text-7xl"
            >
              {winner}
            </motion.h2>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span>📅 {ts.toLocaleDateString("pt-BR")}</span>
              <span>⏱ {ts.toLocaleTimeString("pt-BR")}</span>
              <span>🆔 {drawId}</span>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={copy} className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm transition-all hover:bg-white/10">
                {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copiado" : "Copiar"}
              </button>
              <button onClick={share} className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm transition-all hover:bg-white/10">
                <Share2 className="h-4 w-4" /> Compartilhar
              </button>
              <button onClick={onAgain} className="inline-flex items-center gap-2 rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-garcia-dark/30">
                <RotateCw className="h-4 w-4" /> Novo Sorteio
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
