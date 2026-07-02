import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import logoAsset from "@/assets/garcia-logo.png.asset.json";

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 px-6 py-4"
    >
      <div className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoAsset.url} alt="Garcia Hortifruti" className="h-9 w-auto" />
          <div className="hidden sm:block">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Garcia</p>
            <p className="-mt-0.5 text-sm font-medium">Sorteios Premium</p>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          {[
            { to: "/", label: "Início" },
            { to: "/sorteio-simples", label: "Sorteio Simples" },
            { to: "/sorteio-produtos", label: "Sorteio de Produtos" },
            { to: "/sorteio-multi", label: "Multi-Unidade" },
            { to: "/historico", label: "Histórico" },
          ].map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative rounded-xl px-4 py-2 text-sm transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-white/5 ring-1 ring-white/10"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
}
