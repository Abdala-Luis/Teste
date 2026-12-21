"use client";

import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { EtiquetaEstado } from "./Estado";
import { MenuAccoes } from "./MenuAccoes";
import type { DescricaoItem } from "./tipos";

const GRADIENTES = [
  "from-indigo-500 to-purple-600",
  "from-blue-500 to-cyan-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-fuchsia-600",
  "from-amber-500 to-rose-600",
];

/** Card de um registo no modo lista (linha): avatar, 3 linhas de texto e menu de acções. */
export function CartaoLista({ item }: { item: DescricaoItem }) {
  const gradiente = GRADIENTES[Math.abs(item.semente ?? 0) % GRADIENTES.length];
  const clicavel = Boolean(item.aoAbrir);

  return (
    <article
      onClick={item.aoAbrir}
      onKeyDown={(e) => {
        if (clicavel && (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
          e.preventDefault();
          item.aoAbrir?.();
        }
      }}
      tabIndex={clicavel ? 0 : undefined}
      className={cn(
        "flex items-center justify-between gap-3 p-3 sm:py-3 sm:px-4 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-[var(--radius-md)] transition-all",
        clicavel && "cursor-pointer hover:shadow-soft hover:border-[var(--primary-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-info)]",
        item.esbatido && "bg-[var(--bg-secondary)]",
      )}
    >
      <div className={cn("flex items-center gap-3 min-w-0 flex-1", item.esbatido && "opacity-75")}>
        <div
          className={cn(
            "h-11 w-11 sm:h-[76px] sm:w-[76px] shrink-0 rounded-[var(--radius-sm)] bg-gradient-to-br flex items-center justify-center text-white select-none",
            gradiente,
            item.esbatido && "grayscale",
          )}
        >
          <Icon name={item.icone} size="2xl" className="opacity-90" />
        </div>

        <div className="flex flex-col justify-center gap-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <h3 className="font-semibold text-[var(--text-primary)] text-sm sm:text-base leading-tight truncate">
              {item.titulo}
            </h3>
            {item.estado && <EtiquetaEstado {...item.estado} />}
          </div>
          {item.subtitulo && (
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-tight truncate">
              {item.subtitulo}
            </p>
          )}
          {item.detalhes && item.detalhes.length > 0 && (
            <p className="hidden sm:flex text-xs text-[var(--text-muted)] flex-wrap items-center gap-x-1.5 gap-y-0.5">
              {item.detalhes.map((d, i) => (
                <span key={i} className="inline-flex items-center gap-1.5">
                  {i > 0 && <span className="text-[var(--border-color-strong)] font-light">|</span>}
                  {d}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      <MenuAccoes accoes={item.accoes} nome={item.titulo} />
    </article>
  );
}
