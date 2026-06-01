import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import logoAsset from "@/assets/garcia-logo.png.asset.json";

export function SplashScreen() {
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 3000;
    const id = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(p);
      if (p >= 100) {
        clearInterval(id);
        setTimeout(() => setShow(false), 200);
      }
    }, 30);
    return () => clearInterval(id);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(20px)" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(127,174,77,0.18),_transparent_60%)]" />
          <motion.div
            initial={{ scale: 0.7, opacity: 0, filter: "blur(20px)" }}
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10"
          >
            <div className="absolute inset-0 -m-8 rounded-full bg-garcia-light/20 blur-3xl pulse-glow" />
            <img
              src={logoAsset.url}
              alt="Garcia Hortifruti"
              className="relative h-48 w-auto drop-shadow-[0_0_40px_rgba(127,174,77,0.6)]"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-12 flex flex-col items-center gap-4"
          >
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Plataforma Premium de Sorteios
            </p>
            <div className="h-[2px] w-64 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full gradient-primary"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
