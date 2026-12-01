import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function PageIntro({
  icon: Icon,
  tag,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  tag: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="mb-8 flex flex-wrap items-end justify-between gap-6"
    >
      <div>
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <Icon className="h-3.5 w-3.5 text-primary" /> {tag}
        </span>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight md:text-5xl">
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  );
}

export function DrawButton({
  onClick,
  disabled,
  spinning,
  label,
  size = "md",
}: {
  onClick: () => void;
  disabled?: boolean;
  spinning?: boolean;
  label: string;
  size?: "md" | "lg";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || spinning}
      className={`draw-button group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl gradient-primary font-semibold text-primary-foreground shadow-lg shadow-garcia-dark/40 transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${
        size === "lg" ? "px-8 py-4 text-base" : "px-6 py-3 text-sm"
      }`}
    >
      <span className="button-sheen pointer-events-none absolute inset-0" aria-hidden />
      <svg
        viewBox="0 0 24 24"
        className={`relative ${size === "lg" ? "h-5 w-5" : "h-4 w-4"} ${spinning ? "animate-spin" : ""}`}
        aria-hidden
      >
        {spinning ? (
          <path
            d="M12 3a9 9 0 1 0 9 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : (
          <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
        )}
      </svg>
      <span className="relative">{spinning ? "Sorteando..." : label}</span>
    </button>
  );
}
