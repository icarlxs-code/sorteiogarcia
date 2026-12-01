import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Crown, RotateCcw, Trophy } from "lucide-react";
import { Reel } from "@/components/Reel";
import { CelebrationShell, UnitLogo } from "@/components/WinnerModal";
import { DrawButton, PageIntro } from "@/components/PageIntro";
import { useSoundSetting } from "@/hooks/use-draw";
import { fireBurstAt, fireConfetti } from "@/lib/confetti";
import { addHistory } from "@/lib/history";
import { excludeWinners, parseParticipants } from "@/lib/participants";
import { loadPastWinnersMap, loadText, savePastWinnersMap, saveText } from "@/lib/past-winners";
import { drawId, listFingerprint, pickOne } from "@/lib/random";
import { playWin, unlockAudio } from "@/lib/sound";
import { UNITS, type Unit } from "@/lib/units";

export const Route = createFileRoute("/sorteio-multi")({
  head: () => ({
    meta: [
      { title: "Sorteio Multi-Unidade — Garcia Hortifruti" },
      { name: "description", content: "Um ganhador por unidade Garcia, cada um leva R$ 1.000." },
    ],
  }),
  component: SorteioMulti,
});

const PRIZE = { label: "R$ 1.000", amount: 1000 };
const LISTS_KEY = "garcia_multi_unit_lists_v1";
const PAST_SCOPE = "multi";

type UnitResult = {
  unit: Unit;
  winner: string;
  participants: number;
  fingerprint: string;
  cycleRestarted: boolean;
};

type Round = { id: string; timestamp: number; results: UnitResult[] };

function SorteioMulti() {
  const [lists, setLists] = useState<Record<string, string>>({});
  const [pastByUnit, setPastByUnit] = useState<Record<string, string[]>>({});
  const [hydrated, setHydrated] = useState(false);
  const [round, setRound] = useState<Round | null>(null);
  const [spinKey, setSpinKey] = useState(0);
  const [landed, setLanded] = useState<Record<string, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pendingPast = useRef<Record<string, string[]> | null>(null);
  const sound = useSoundSetting();

  useEffect(() => {
    setLists(loadText(LISTS_KEY));
    setPastByUnit(loadPastWinnersMap(PAST_SCOPE));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => saveText(LISTS_KEY, lists), 300);
    return () => clearTimeout(t);
  }, [lists, hydrated]);

  const parsed = useMemo(
    () => Object.fromEntries(UNITS.map((u) => [u.name, parseParticipants(lists[u.name] ?? "")])),
    [lists],
  );
  const readyUnits = UNITS.filter((u) => parsed[u.name].names.length > 0);
  const spinning = round !== null && round.results.some((r) => !landed[r.unit.name]);
  const hasPast = Object.values(pastByUnit).some((l) => l.length > 0);

  const drawAll = async () => {
    if (spinning || readyUnits.length === 0) return;
    unlockAudio();
    setShowResults(false);

    // Todos os resultados são decididos aqui, de forma independente por unidade,
    // e gravados no histórico antes de a animação começar.
    const nextPast = { ...pastByUnit };
    const results: UnitResult[] = [];
    for (const unit of readyUnits) {
      const { names } = parsed[unit.name];
      let pool = excludeWinners(names, nextPast[unit.name] ?? []);
      let cycleRestarted = false;
      if (pool.length === 0) {
        // Todos dessa unidade já ganharam: reinicia o ciclo com a lista completa.
        nextPast[unit.name] = [];
        pool = names;
        cycleRestarted = true;
      }
      const winner = pickOne(pool)!;
      nextPast[unit.name] = [...(nextPast[unit.name] ?? []), winner];
      results.push({
        unit,
        winner,
        participants: pool.length,
        fingerprint: await listFingerprint(pool),
        cycleRestarted,
      });
    }
    const id = drawId();
    const timestamp = Date.now();
    // Grava já (à prova de F5); a tela só mostra quando as roletas pararem.
    savePastWinnersMap(PAST_SCOPE, nextPast);
    pendingPast.current = nextPast;
    for (const r of results) {
      addHistory({
        winner: r.winner,
        prize: PRIZE.label,
        amount: PRIZE.amount,
        type: "multi",
        unit: r.unit.name,
        timestamp,
        drawId: id,
        participants: r.participants,
        fingerprint: r.fingerprint,
      });
    }

    setLanded({});
    setRound({ id, timestamp, results });
    setSpinKey((k) => k + 1);
  };

  const onUnitLanded = useCallback((unitName: string) => {
    fireBurstAt(cardRefs.current[unitName]);
    setLanded((prev) => ({ ...prev, [unitName]: true }));
  }, []);

  // Quando todas as roletas param: celebração final.
  useEffect(() => {
    if (!round || round.results.length === 0) return;
    if (round.results.every((r) => landed[r.unit.name])) {
      if (pendingPast.current) {
        setPastByUnit(pendingPast.current);
        pendingPast.current = null;
      }
      const t = setTimeout(() => {
        playWin();
        fireConfetti();
        setShowResults(true);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [landed, round]);

  const order = round ? round.results.map((r) => r.unit.name) : [];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <PageIntro
        icon={Trophy}
        tag="Multi-Unidade"
        title={
          <>
            Seis unidades. Um <span className="text-gradient-primary">ganhador cada</span>.
          </>
        }
        subtitle={`Cada unidade sorteia 1 nome da própria lista e o ganhador leva ${PRIZE.label}. Os sorteios são independentes: uma unidade não interfere na outra.`}
      >
        <div className="flex flex-wrap items-center gap-3">
          {hasPast &&
            (confirmReset ? (
              <span className="glass inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs">
                Liberar todos os já sorteados?
                <button
                  onClick={() => {
                    setPastByUnit({});
                    savePastWinnersMap(PAST_SCOPE, {});
                    setConfirmReset(false);
                  }}
                  className="rounded-md bg-garcia-light/20 px-2 py-1 text-primary ring-1 ring-garcia-light/40"
                >
                  Sim
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Não
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                disabled={spinning}
                className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Resetar já sorteados
              </button>
            ))}
          <DrawButton
            size="lg"
            onClick={drawAll}
            disabled={readyUnits.length === 0}
            spinning={spinning}
            label={
              readyUnits.length === UNITS.length
                ? "Realizar sorteio global"
                : `Sortear ${readyUnits.length} unidade${readyUnits.length === 1 ? "" : "s"}`
            }
          />
        </div>
      </PageIntro>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {UNITS.map((u, i) => {
          const { names, duplicates } = parsed[u.name];
          const past = pastByUnit[u.name] ?? [];
          const available = excludeWinners(names, past).length;
          const result = round?.results.find((r) => r.unit.name === u.name);
          const isSpinning = !!result && !landed[u.name];
          const done = !!result && landed[u.name];
          const open = expanded[u.name] ?? true;
          return (
            <motion.div
              key={u.name}
              ref={(el) => {
                cardRefs.current[u.name] = el;
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.5 }}
              className={`glass relative overflow-hidden rounded-3xl p-5 transition-shadow duration-500 ${isSpinning ? "card-spinning" : ""} ${done ? "card-won" : ""}`}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-25 blur-3xl"
                style={{ background: u.color }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <UnitLogo unit={u} size={48} />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                      Unidade
                    </p>
                    <h3 className="truncate text-base font-semibold">{u.name}</h3>
                  </div>
                </div>
                <button
                  onClick={() => setExpanded((p) => ({ ...p, [u.name]: !open }))}
                  className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs tabular-nums text-muted-foreground ring-1 ring-white/10 hover:text-foreground"
                  aria-expanded={open}
                  aria-label={`${open ? "Recolher" : "Mostrar"} lista de ${u.name}`}
                >
                  {available}/{names.length}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="relative overflow-hidden"
                  >
                    <textarea
                      value={lists[u.name] ?? ""}
                      onChange={(e) => setLists((p) => ({ ...p, [u.name]: e.target.value }))}
                      disabled={spinning}
                      spellCheck={false}
                      aria-label={`Participantes de ${u.name}, um por linha`}
                      placeholder="Um nome por linha"
                      className="mt-4 h-28 w-full resize-y rounded-xl bg-black/40 p-3 text-xs text-foreground outline-none ring-1 ring-inset ring-white/10 transition-all placeholder:text-muted-foreground/60 focus:ring-garcia-light/50 disabled:opacity-60"
                    />
                    <p className="mt-1 min-h-4 text-[10px] text-muted-foreground">
                      {duplicates.length > 0
                        ? `${duplicates.length} repetido${duplicates.length > 1 ? "s" : ""} ignorado${duplicates.length > 1 ? "s" : ""}`
                        : past.length > 0
                          ? `${past.length} já sorteado${past.length > 1 ? "s" : ""} fora desta rodada`
                          : ""}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {result && (
                <div className="relative mt-3">
                  <Reel
                    size="sm"
                    names={names}
                    target={result.winner}
                    spinKey={spinKey}
                    duration={3200 + order.indexOf(u.name) * 900}
                    sound={sound && order.indexOf(u.name) === order.length - 1}
                    onLanded={() => onUnitLanded(u.name)}
                  />
                  <AnimatePresence>
                    {done && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-garcia-light/10 px-3 py-2 ring-1 ring-garcia-light/30"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2 text-sm">
                          <Crown className="h-4 w-4 shrink-0 text-[#f6d97b]" />
                          <span className="truncate font-semibold">{result.winner}</span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-gradient-primary">
                          {PRIZE.label}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {readyUnits.length === 0 && (
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Adicione participantes em pelo menos uma unidade para habilitar o sorteio.
        </p>
      )}

      {round && !spinning && !showResults && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setShowResults(true)}
            className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm hover:bg-white/10"
          >
            <Trophy className="h-4 w-4 text-primary" /> Ver resultado completo
          </button>
        </div>
      )}

      <ResultsModal round={showResults ? round : null} onClose={() => setShowResults(false)} />
    </section>
  );
}

function ResultsModal({ round, onClose }: { round: Round | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const ts = round ? new Date(round.timestamp) : null;

  const copy = async () => {
    if (!round || !ts) return;
    const text = [
      `🏆 Sorteio Multi-Unidade Garcia — ${ts.toLocaleString("pt-BR")}`,
      `Código: ${round.id}`,
      "",
      ...round.results.map(
        (r) =>
          `${r.unit.name}: ${r.winner} — ${PRIZE.label} (${r.participants} concorrendo · ${r.fingerprint})`,
      ),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <CelebrationShell
      open={!!round}
      onClose={onClose}
      maxWidth="max-w-3xl"
      labelledBy="multi-title"
    >
      {round && ts && (
        <>
          <motion.div
            initial={{ y: -30, opacity: 0, scale: 0.5 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 14 }}
            className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full"
            style={{
              background: "linear-gradient(135deg, #f6d97b, #b88a2b)",
              boxShadow: "0 10px 30px -8px rgba(246,217,123,0.7)",
            }}
          >
            <Crown className="h-8 w-8 text-black/85" />
          </motion.div>
          <p className="text-[11px] uppercase tracking-[0.5em] text-muted-foreground">
            Resultado oficial
          </p>
          <h2 id="multi-title" className="mt-2 text-3xl font-bold text-gradient-winner sm:text-4xl">
            Ganhadores por unidade
          </h2>
          <p className="mt-2 text-xs text-muted-foreground">
            {ts.toLocaleDateString("pt-BR")} · {ts.toLocaleTimeString("pt-BR")} · Código {round.id}
          </p>

          <ul className="mt-7 grid gap-3 text-left sm:grid-cols-2">
            {round.results.map((r, i) => (
              <motion.li
                key={r.unit.name}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.35 + i * 0.12, type: "spring", stiffness: 240, damping: 20 }}
                className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10"
              >
                <UnitLogo unit={r.unit} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {r.unit.name}
                  </p>
                  <p className="truncate text-base font-semibold">{r.winner}</p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground/80">
                    {r.participants} concorrendo · {r.fingerprint}
                    {r.cycleRestarted ? " · ciclo reiniciado" : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-garcia-dark/60 px-2.5 py-1 text-xs font-bold text-white ring-1 ring-[#f6d97b]/40">
                  {PRIZE.label}
                </span>
              </motion.li>
            ))}
          </ul>

          <div className="mt-7 flex justify-center">
            <button
              onClick={copy}
              className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm hover:bg-white/10"
            >
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copiado" : "Copiar resultado"}
            </button>
          </div>
        </>
      )}
    </CelebrationShell>
  );
}
