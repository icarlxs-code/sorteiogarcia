import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Dice5,
  Fingerprint,
  Gift,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
} from "lucide-react";
import { TiltCard } from "@/components/TiltCard";
import { UnitLogo } from "@/components/WinnerModal";
import { UNITS } from "@/lib/units";
import logo from "@/assets/garcia-logo.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Garcia Hortifruti — Sorteios Premium" },
      {
        name: "description",
        content:
          "Plataforma oficial de sorteios da Garcia Hortifruti: justa, auditável e 100% aleatória.",
      },
    ],
  }),
  component: Index,
});

const MODES = [
  {
    to: "/sorteio-simples",
    title: "Sorteio Simples",
    desc: "Escolha a unidade e o prêmio. Uma roleta, um vencedor.",
    Icon: Dice5,
    tag: "R$ 500 · R$ 1.000",
  },
  {
    to: "/sorteio-multi",
    title: "Multi-Unidade",
    desc: "As seis lojas sorteiam ao mesmo tempo. Um ganhador por unidade.",
    Icon: Trophy,
    tag: "6 unidades",
  },
  {
    to: "/sorteio-produtos",
    title: "Sorteio de Produtos",
    desc: "Cestas, brindes e produtos especiais para os clientes.",
    Icon: Gift,
    tag: "Produto livre",
  },
] as const;

const PILLARS = [
  {
    Icon: ShieldCheck,
    title: "Aleatoriedade criptográfica",
    text: "Usa o gerador seguro do navegador (crypto.getRandomValues) com amostragem sem viés: cada nome tem exatamente a mesma chance.",
  },
  {
    Icon: UserCheck,
    title: "Uma pessoa, uma chance",
    text: "Nomes repetidos são ignorados automaticamente e quem já ganhou não concorre de novo até você liberar.",
  },
  {
    Icon: Fingerprint,
    title: "Resultado auditável",
    text: "O vencedor é gravado no histórico no momento do clique, com código e impressão digital (SHA-256) da lista.",
  },
] as const;

function Index() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <div className="relative mx-auto mb-6 w-fit">
          <span
            className="absolute inset-0 -m-6 rounded-full bg-garcia-light/20 blur-3xl"
            aria-hidden
          />
          <img
            src={logo}
            alt="Garcia Hortifruti"
            width={144}
            height={144}
            className="relative h-28 w-auto sm:h-36 float-soft"
            fetchPriority="high"
          />
        </div>
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Edição Premium
        </span>
        <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
          Sorteio <span className="text-gradient-primary">oficial</span>
          <br /> da Garcia Hortifruti.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
          Sorteios com transparência total, resultado 100% aleatório e uma experiência à altura dos
          nossos clientes.
        </p>
      </motion.div>

      <div className="mt-14 grid w-full gap-5 md:grid-cols-3 md:gap-6">
        {MODES.map((c, i) => (
          <motion.div
            key={c.to}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltCard className="group h-full rounded-3xl" intensity={8}>
              <Link
                to={c.to}
                className="block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-garcia-light"
              >
                <div className="glass relative h-full overflow-hidden rounded-3xl p-7 transition-shadow duration-500 group-hover:glow-primary sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                      {c.tag}
                    </span>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-garcia-light/30 to-garcia-dark/30 ring-1 ring-white/10">
                    <c.Icon className="h-8 w-8 text-primary" strokeWidth={1.5} />
                  </div>
                  <h2 className="mt-6 text-2xl font-semibold tracking-tight">{c.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
                </div>
              </Link>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.8 }}
        className="mt-16 w-full"
      >
        <p className="mb-5 text-center text-[11px] uppercase tracking-[0.4em] text-muted-foreground">
          Nossas unidades
        </p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {UNITS.map((u, i) => (
            <motion.a
              key={u.name}
              href={`https://www.instagram.com/${u.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.06, type: "spring", stiffness: 220, damping: 18 }}
              whileHover={{ y: -4 }}
              className="glass group flex flex-col items-center gap-2 rounded-2xl p-3 text-center"
              title={`Instagram @${u.instagram}`}
            >
              <UnitLogo
                unit={u}
                size={64}
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-xs font-medium leading-tight">{u.name}</span>
            </motion.a>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75, duration: 1 }}
        className="mt-16 grid w-full gap-4 md:grid-cols-3"
      >
        {PILLARS.map((p) => (
          <div key={p.title} className="glass rounded-2xl p-6">
            <p.Icon className="h-6 w-6 text-primary" strokeWidth={1.6} />
            <h3 className="mt-4 font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
