import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import logo from "@/assets/garcia-logo.webp";

const SEEN_KEY = "garcia_splash_seen";

/**
 * Abertura curta, exibida uma vez por sessão do navegador.
 * Um script no <head> marca `data-splash-seen` antes da pintura, e o CSS esconde
 * a abertura na hora — sem "piscar" o logo a cada F5.
 */
export function SplashScreen() {
  const [show, setShow] = useState(true);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    if (seen) {
      setSkip(true);
      return;
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setShow(false), reduce ? 500 : 1700);
    return () => clearTimeout(t);
  }, []);

  if (skip) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="splash-root fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(127,174,77,0.18),_transparent_60%)]" />
          <div className="splash-logo relative z-10">
            <div className="absolute inset-0 -m-8 rounded-full bg-garcia-light/20 blur-3xl" />
            <img
              src={logo}
              alt=""
              width={160}
              height={160}
              className="relative h-36 w-auto drop-shadow-[0_0_40px_rgba(127,174,77,0.55)] sm:h-44"
            />
          </div>
          <div className="splash-text mt-10 flex flex-col items-center gap-4">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Plataforma de Sorteios
            </p>
            <div className="h-[2px] w-56 overflow-hidden rounded-full bg-white/10">
              <div className="splash-bar h-full gradient-primary" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
