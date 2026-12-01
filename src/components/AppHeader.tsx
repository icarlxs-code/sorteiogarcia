import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useSoundSetting } from "@/hooks/use-draw";
import { setSoundOn } from "@/lib/sound";
import logo from "@/assets/garcia-logo-sm.webp";

const LINKS = [
  { to: "/", label: "Início" },
  { to: "/sorteio-simples", label: "Simples" },
  { to: "/sorteio-multi", label: "Multi-Unidade" },
  { to: "/sorteio-produtos", label: "Produtos" },
  { to: "/historico", label: "Histórico" },
] as const;

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const sound = useSoundSetting();
  // No build estático a página base é gerada para "/", então o estado "ativo" do
  // menu só é aplicado depois de montar no navegador (evita erro de hidratação).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <header
        className="sticky z-40 px-3 py-3 opacity-0 sm:px-6 sm:py-4"
        style={{ top: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="glass-strong mx-auto flex h-[58px] max-w-7xl items-center rounded-2xl px-3 sm:px-5">
          <img src={logo} alt="" width={40} height={40} className="h-9 w-auto sm:h-10" />
        </div>
      </header>
    );
  }

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="sticky z-40 px-3 py-3 sm:px-6 sm:py-4"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      <div className="glass-strong mx-auto flex max-w-7xl items-center gap-2 rounded-2xl px-3 py-2 sm:gap-4 sm:px-5 sm:py-2.5">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-3"
          aria-label="Garcia Hortifruti — início"
        >
          <img src={logo} alt="" width={40} height={40} className="h-9 w-auto sm:h-10" />
          <div className="hidden lg:block">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Garcia</p>
            <p className="-mt-0.5 text-sm font-medium">Sorteios Premium</p>
          </div>
        </Link>
        <nav
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:justify-end"
          aria-label="Principal"
        >
          {LINKS.map((l) => {
            const active = pathname === l.to || pathname === `${l.to}/`;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative shrink-0 rounded-xl px-3 py-2 text-sm transition-colors sm:px-4 ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-white/[0.07] ring-1 ring-white/10"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => setSoundOn(!sound)}
          className="shrink-0 rounded-xl p-2 text-muted-foreground ring-1 ring-white/10 transition-colors hover:text-foreground"
          aria-label={sound ? "Desligar sons" : "Ligar sons"}
          title={sound ? "Desligar sons" : "Ligar sons"}
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </motion.header>
  );
}
