import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, RotateCcw, Trash2, Users } from "lucide-react";
import { useState, type ReactNode } from "react";

interface ParticipantsPanelProps {
  title: string;
  raw: string;
  onChange: (value: string) => void;
  names: string[];
  available: number;
  duplicates: string[];
  pastWinners: string[];
  onResetWinners: () => void;
  disabled?: boolean;
  savedHint?: boolean;
  action: ReactNode;
  header?: ReactNode;
}

export function ParticipantsPanel({
  title,
  raw,
  onChange,
  names,
  available,
  duplicates,
  pastWinners,
  onResetWinners,
  disabled,
  savedHint,
  action,
  header,
}: ParticipantsPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      {header}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs tabular-nums text-muted-foreground ring-1 ring-white/10">
          <span className="font-semibold text-foreground">{available}</span> de {names.length}{" "}
          concorrendo
        </span>
      </div>

      <label className="sr-only" htmlFor="participants">
        Participantes, um nome por linha
      </label>
      <textarea
        id="participants"
        value={raw}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
        placeholder={"Digite ou cole um nome por linha\n\nMaria Silva\nJoão Souza\n..."}
        className="h-56 w-full resize-y rounded-2xl bg-black/40 p-4 text-sm leading-relaxed text-foreground outline-none ring-1 ring-inset ring-white/10 transition-all placeholder:text-muted-foreground/60 focus:ring-garcia-light/50 disabled:opacity-60 sm:h-64"
      />

      <div className="mt-2 flex min-h-5 flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        {duplicates.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-amber-300/90">
            <AlertTriangle className="h-3.5 w-3.5" />
            {duplicates.length} nome{duplicates.length > 1 ? "s" : ""} repetido
            {duplicates.length > 1 ? "s" : ""} ignorado
            {duplicates.length > 1 ? "s" : ""} — cada pessoa concorre uma vez só
          </span>
        ) : (
          <span>Um nome por linha. Repetidos são ignorados.</span>
        )}
        {savedHint && raw && (
          <span className="inline-flex items-center gap-1 text-primary/80">
            <Check className="h-3 w-3" /> Lista salva
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {pastWinners.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-xl border border-garcia-light/20 bg-black/30 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] uppercase tracking-[0.25em] text-primary">
                  Já sorteados ({pastWinners.length}) · não concorrem de novo
                </p>
                {confirmReset ? (
                  <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em]">
                    <span className="text-muted-foreground">Liberar todos?</span>
                    <button
                      onClick={() => {
                        onResetWinners();
                        setConfirmReset(false);
                      }}
                      className="rounded-md bg-garcia-light/20 px-2 py-1 text-primary ring-1 ring-garcia-light/40"
                    >
                      Sim
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-1 text-muted-foreground hover:text-foreground"
                    >
                      Não
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => setConfirmReset(true)}
                    disabled={disabled}
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" /> Resetar
                  </button>
                )}
              </div>
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {pastWinners.map((n) => (
                  <span
                    key={n}
                    className="rounded-full bg-garcia-light/10 px-2.5 py-1 text-[11px] text-primary ring-1 ring-garcia-light/30"
                  >
                    ✓ {n}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {confirmClear ? (
          <span className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs ring-1 ring-white/10">
            Apagar a lista?
            <button
              onClick={() => {
                onChange("");
                setConfirmClear(false);
              }}
              className="rounded-md bg-red-500/15 px-2 py-1 text-red-300 ring-1 ring-red-500/30"
            >
              Apagar
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancelar
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmClear(true)}
            disabled={disabled || !raw}
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm hover:bg-white/10 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" /> Limpar
          </button>
        )}
        <div className="ml-auto">{action}</div>
      </div>
    </div>
  );
}
