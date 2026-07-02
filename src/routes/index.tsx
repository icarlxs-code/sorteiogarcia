import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Dice5, Trophy, Sparkles, ArrowRight, MousePointer2 } from "lucide-react";
import { TiltCard } from "@/components/TiltCard";
import StackedPanels from "@/components/ui/stacked-panels-cursor-intereactive-component";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Garcia Hortifruti — Sorteios Premium" },
      { name: "description", content: "Plataforma corporativa premium de sorteios da Garcia Hortifruti." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center px-6 pb-24 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Edição Premium
        </span>
        <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
          Sorteio <span className="text-gradient-primary">oficial</span>
          <br /> da Garcia Hortifruti.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Uma plataforma corporativa luxuosa para conduzir sorteios com transparência, elegância e impacto visual.
        </p>
      </motion.div>

      <div className="mt-20 grid w-full gap-8 md:grid-cols-2">
        {[
          {
            to: "/sorteio-simples",
            title: "Sorteio Simples",
            desc: "Uma lista de participantes. Uma máquina premium. Um vencedor.",
            Icon: Dice5,
            tag: "Sorteio Único",
          },
          {
            to: "/sorteio-multi",
            title: "Sorteio Multi-Unidade",
            desc: "Seis unidades, três prêmios. Animação global sincronizada.",
            Icon: Trophy,
            tag: "Multi-Unidade",
          },
        ].map((c, i) => (
          <motion.div
            key={c.to}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltCard className="group h-full">
              <Link to={c.to} className="block h-full">
                <div className="glass relative h-full overflow-hidden rounded-3xl p-10 transition-shadow duration-500 group-hover:glow-primary">
                  <div className="pointer-events-none absolute -inset-32 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                       style={{ background: "radial-gradient(circle at center, rgba(127,174,77,0.25), transparent 60%)" }} />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{c.tag}</span>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <div className="mt-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-garcia-light/30 to-garcia-dark/30 ring-1 ring-white/10">
                    <c.Icon className="h-10 w-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h2 className="mt-8 text-3xl font-semibold tracking-tight">{c.title}</h2>
                  <p className="mt-3 text-muted-foreground">{c.desc}</p>
                </div>
              </Link>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 1 }}
        className="mt-16 grid w-full grid-cols-2 gap-4 md:grid-cols-4"
      >
        {[
          { k: "Unidades", v: "6" },
          { k: "Premiações", v: "1º · 2º · 3º" },
          { k: "Transparência", v: "100%" },
          { k: "Aleatoriedade", v: "Real" },
        ].map((s) => (
          <div key={s.k} className="glass rounded-2xl p-5 text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{s.k}</p>
            <p className="mt-2 text-xl font-semibold text-gradient-primary">{s.v}</p>
          </div>
        ))}
      </motion.div>

      {/* Interactive 3D showcase */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="mt-24 w-full"
      >
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            <MousePointer2 className="h-3 w-3 text-primary" /> Experiência interativa
          </span>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Frescor em <span className="text-gradient-primary">movimento</span>
          </h2>
          <p className="text-sm text-muted-foreground">Passe o cursor sobre o painel</p>
        </div>
        <div
          className="glass relative h-[520px] w-full overflow-hidden rounded-3xl"
          style={{
            background:
              "radial-gradient(circle at center, rgba(14,78,46,0.25), rgba(0,0,0,0.6))",
          }}
        >
          <StackedPanels />
        </div>
      </motion.div>
    </section>
  );
}
