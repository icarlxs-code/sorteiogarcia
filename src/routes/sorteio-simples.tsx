import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Dice5, Store, Trophy } from "lucide-react";
import { SlotMachine } from "@/components/SlotMachine";
import { UnitLogo, WinnerModal } from "@/components/WinnerModal";
import { ParticipantsPanel } from "@/components/ParticipantsPanel";
import { DrawButton, PageIntro } from "@/components/PageIntro";
import { useDraw, useSoundSetting } from "@/hooks/use-draw";
import { addHistory } from "@/lib/history";
import { excludeWinners, hasWon, parseParticipants } from "@/lib/participants";
import { loadPastWinnersMap, loadText, savePastWinnersMap, saveText } from "@/lib/past-winners";
import { UNITS, unitByName } from "@/lib/units";

export const Route = createFileRoute("/sorteio-simples")({
  head: () => ({
    meta: [
      { title: "Sorteio Simples — Garcia Hortifruti" },
      {
        name: "description",
        content: "Sorteio por unidade com roleta premium e resultado criptográfico.",
      },
    ],
  }),
  component: SorteioSimples,
});

const PRIZE_OPTIONS = [
  { value: 500, label: "R$ 500" },
  { value: 1000, label: "R$ 1.000" },
] as const;

const LISTS_KEY = "garcia_simples_unit_lists_v1";
const PAST_SCOPE = "simples-unidades";

function SorteioSimples() {
  const [unit, setUnit] = useState<string>(UNITS[0].name);
  const [lists, setLists] = useState<Record<string, string>>({});
  const [prize, setPrize] = useState<number>(500);
  const [pastByUnit, setPastByUnit] = useState<Record<string, string[]>>({});
  const [hydrated, setHydrated] = useState(false);
  const draw = useDraw();
  const sound = useSoundSetting();

  useEffect(() => {
    setLists(loadText(LISTS_KEY));
    setPastByUnit(loadPastWinnersMap(PAST_SCOPE));
    setHydrated(true);
  }, []);

  // Salvamento automático (debounce) da lista de cada unidade.
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => saveText(LISTS_KEY, lists), 300);
    return () => clearTimeout(t);
  }, [lists, hydrated]);

  const raw = lists[unit] ?? "";
  const pastWinners = useMemo(() => pastByUnit[unit] ?? [], [pastByUnit, unit]);
  const { names, duplicates } = useMemo(() => parseParticipants(raw), [raw]);
  const pool = useMemo(() => excludeWinners(names, pastWinners), [names, pastWinners]);
  const prizeLabel = PRIZE_OPTIONS.find((p) => p.value === prize)?.label ?? "";
  const currentUnit = unitByName(unit)!;

  const counts = useMemo(
    () =>
      Object.fromEntries(
        UNITS.map((u) => [u.name, parseParticipants(lists[u.name] ?? "").names.length]),
      ),
    [lists],
  );

  const updatePast = (updater: (prev: Record<string, string[]>) => Record<string, string[]>) => {
    setPastByUnit((prev) => {
      const next = updater(prev);
      savePastWinnersMap(PAST_SCOPE, next);
      return next;
    });
  };

  const selectUnit = (u: string) => {
    if (draw.spinning || u === unit) return;
    setUnit(u);
    draw.reset();
  };

  const start = () => {
    void draw.start(pool, { prize: prizeLabel, label: "Vencedor", unit: currentUnit }, (info) => {
      // Grava já (à prova de F5); a tela só mostra quando a roleta parar.
      const cur = pastByUnit[unit] ?? [];
      const next = hasWon(info.name, cur)
        ? pastByUnit
        : { ...pastByUnit, [unit]: [...cur, info.name] };
      savePastWinnersMap(PAST_SCOPE, next);
      addHistory({
        winner: info.name,
        prize: info.prize,
        amount: prize,
        type: "simples",
        unit,
        timestamp: info.timestamp,
        drawId: info.drawId,
        participants: info.participants,
        fingerprint: info.fingerprint,
      });
      return () => setPastByUnit(next);
    });
  };

  const buttonLabel =
    names.length === 0
      ? "Adicione participantes"
      : pool.length === 0
        ? "Todos já foram sorteados"
        : `Sortear ${prizeLabel}`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <PageIntro
        icon={Dice5}
        tag="Sorteio Simples"
        title={
          <>
            Uma lista. Um <span className="text-gradient-primary">vencedor</span>.
          </>
        }
        subtitle="Escolha o prêmio e a unidade, cole a lista de participantes e sorteie. Cada pessoa tem exatamente a mesma chance."
      />

      {/* Etapa 1 — prêmio */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="glass mb-6 rounded-3xl p-5 sm:p-7"
        style={{
          background: "linear-gradient(135deg, rgba(127,174,77,0.08), rgba(14,78,46,0.12))",
        }}
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-garcia-light/30 to-garcia-dark/40 ring-1 ring-garcia-light/40">
            <Trophy className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-primary">Etapa 1</p>
            <h2 className="text-lg font-semibold sm:text-xl">Valor do prêmio</h2>
          </div>
        </div>
        <div
          className="grid grid-cols-2 gap-3 sm:gap-4"
          role="radiogroup"
          aria-label="Valor do prêmio"
        >
          {PRIZE_OPTIONS.map((opt) => {
            const active = prize === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPrize(opt.value)}
                disabled={draw.spinning}
                className={`relative overflow-hidden rounded-2xl px-4 py-5 text-left transition-all disabled:opacity-50 sm:px-6 ${
                  active
                    ? "glow-primary ring-2 ring-garcia-light"
                    : "ring-1 ring-white/10 hover:ring-garcia-light/50"
                }`}
                style={{
                  background: active
                    ? "linear-gradient(135deg, rgba(127,174,77,0.28), rgba(14,78,46,0.45))"
                    : "rgba(255,255,255,0.03)",
                }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                    Prêmio
                  </p>
                  {active && (
                    <motion.span
                      layoutId="prize-active"
                      className="hidden rounded-full bg-garcia-light/20 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-primary ring-1 ring-garcia-light/50 sm:inline-block"
                    >
                      ✓ Ativo
                    </motion.span>
                  )}
                </div>
                <p
                  className={`mt-2 whitespace-nowrap text-[clamp(1.6rem,7.5vw,3rem)] font-extrabold leading-tight ${active ? "text-gradient-primary" : "text-foreground/80"}`}
                >
                  {opt.label}
                </p>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <ParticipantsPanel
            title={`Participantes — ${unit}`}
            raw={raw}
            onChange={(v) => setLists((prev) => ({ ...prev, [unit]: v }))}
            names={names}
            available={pool.length}
            duplicates={duplicates}
            pastWinners={pastWinners}
            onResetWinners={() => updatePast((prev) => ({ ...prev, [unit]: [] }))}
            disabled={draw.spinning}
            savedHint={hydrated}
            action={
              <DrawButton
                onClick={start}
                disabled={pool.length === 0}
                spinning={draw.spinning}
                label={buttonLabel}
              />
            }
            header={
              <div className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-primary">
                    Etapa 2
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <Store className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold">Unidade</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {UNITS.map((u) => {
                    const active = unit === u.name;
                    return (
                      <button
                        key={u.name}
                        type="button"
                        onClick={() => selectUnit(u.name)}
                        disabled={draw.spinning}
                        aria-pressed={active}
                        className={`flex items-center gap-2.5 rounded-xl p-1.5 pr-3 text-left text-sm transition-all disabled:opacity-50 ${
                          active
                            ? "bg-garcia-light/15 ring-2 ring-garcia-light"
                            : "bg-white/5 ring-1 ring-white/10 hover:ring-garcia-light/50"
                        }`}
                      >
                        <UnitLogo unit={u} size={34} className="rounded-lg" />
                        <span className="min-w-0 flex-1 truncate">{u.name}</span>
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          {counts[u.name] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            }
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <SlotMachine
            names={names}
            target={draw.target}
            spinKey={draw.spinKey}
            status={draw.status}
            onLanded={draw.land}
            sound={sound}
          />
        </motion.div>
      </div>

      <WinnerModal
        info={draw.result}
        onClose={draw.close}
        onAgain={() => {
          draw.close();
          setTimeout(start, 350);
        }}
        againDisabled={pool.length === 0}
      />
    </section>
  );
}
