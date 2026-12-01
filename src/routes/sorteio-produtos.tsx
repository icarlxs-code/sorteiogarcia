import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Gift, Package } from "lucide-react";
import { SlotMachine } from "@/components/SlotMachine";
import { WinnerModal } from "@/components/WinnerModal";
import { ParticipantsPanel } from "@/components/ParticipantsPanel";
import { DrawButton, PageIntro } from "@/components/PageIntro";
import { useDraw, useSoundSetting } from "@/hooks/use-draw";
import { addHistory } from "@/lib/history";
import { excludeWinners, hasWon, parseParticipants } from "@/lib/participants";
import { loadPastWinners, loadText, savePastWinners, saveText } from "@/lib/past-winners";

export const Route = createFileRoute("/sorteio-produtos")({
  head: () => ({
    meta: [
      { title: "Sorteio de Produtos — Garcia Hortifruti" },
      {
        name: "description",
        content: "Sorteie um produto entre os participantes com resultado criptográfico.",
      },
    ],
  }),
  component: SorteioProdutos,
});

const DRAFT_KEY = "garcia_produtos_draft_v1";
const PAST_SCOPE = "produtos";

function SorteioProdutos() {
  const [raw, setRaw] = useState("");
  const [product, setProduct] = useState("");
  const [pastWinners, setPastWinners] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const draw = useDraw();
  const sound = useSoundSetting();

  useEffect(() => {
    const draft = loadText(DRAFT_KEY);
    setRaw(draft.raw ?? "");
    setProduct(draft.product ?? "");
    setPastWinners(loadPastWinners(PAST_SCOPE));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => saveText(DRAFT_KEY, { raw, product }), 300);
    return () => clearTimeout(t);
  }, [raw, product, hydrated]);

  const { names, duplicates } = useMemo(() => parseParticipants(raw), [raw]);
  const pool = useMemo(() => excludeWinners(names, pastWinners), [names, pastWinners]);
  const productLabel = product.trim();

  const updatePast = (next: (prev: string[]) => string[]) =>
    setPastWinners((prev) => {
      const value = next(prev);
      savePastWinners(PAST_SCOPE, value);
      return value;
    });

  const start = () => {
    if (!productLabel) return;
    void draw.start(pool, { prize: productLabel, label: "Vencedor" }, (info) => {
      // Grava já (à prova de F5); a tela só mostra quando a roleta parar.
      const next = hasWon(info.name, pastWinners) ? pastWinners : [...pastWinners, info.name];
      savePastWinners(PAST_SCOPE, next);
      addHistory({
        winner: info.name,
        prize: info.prize,
        type: "produtos",
        timestamp: info.timestamp,
        drawId: info.drawId,
        participants: info.participants,
        fingerprint: info.fingerprint,
      });
      return () => setPastWinners(next);
    });
  };

  const buttonLabel = !productLabel
    ? "Digite o produto"
    : names.length === 0
      ? "Adicione participantes"
      : pool.length === 0
        ? "Todos já foram sorteados"
        : "Sortear produto";

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <PageIntro
        icon={Gift}
        tag="Sorteio de Produtos"
        title={
          <>
            Um produto. Um <span className="text-gradient-primary">vencedor</span>.
          </>
        }
        subtitle="Informe o produto, cole a lista de participantes e sorteie. Quem já ganhou não concorre de novo até você resetar."
      />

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
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-primary">Etapa 1</p>
            <label htmlFor="product" className="text-lg font-semibold sm:text-xl">
              Nome do produto
            </label>
          </div>
        </div>
        <input
          id="product"
          type="text"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          disabled={draw.spinning}
          maxLength={80}
          placeholder="Ex.: Cesta de Frutas Premium"
          className="w-full rounded-2xl bg-black/40 px-5 py-4 text-lg font-semibold text-foreground outline-none ring-1 ring-inset ring-white/10 transition-all placeholder:text-muted-foreground/60 focus:ring-garcia-light/60"
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <ParticipantsPanel
            title="Participantes"
            raw={raw}
            onChange={setRaw}
            names={names}
            available={pool.length}
            duplicates={duplicates}
            pastWinners={pastWinners}
            onResetWinners={() => updatePast(() => [])}
            disabled={draw.spinning}
            savedHint={hydrated}
            action={
              <DrawButton
                onClick={start}
                disabled={pool.length === 0 || !productLabel}
                spinning={draw.spinning}
                label={buttonLabel}
              />
            }
            header={
              <div className="mb-4 flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.4em] text-primary">Etapa 2</span>
                <span className="h-px flex-1 bg-white/10" />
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
        againDisabled={pool.length === 0 || !productLabel}
      />
    </section>
  );
}
