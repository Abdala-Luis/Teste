"use client";

import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { EtiquetaEstado } from "./Estado";
import { MenuAccoes } from "./MenuAccoes";
import type { DescricaoItem } from "./tipos";

const GRADIENTES = [
  "from-slate-800 to-indigo-900",
  "from-blue-700 to-slate-900",
  "from-teal-700 to-slate-900",
  "from-indigo-800 to-purple-950",
];

/** Card de um registo no modo grelha: faixa com ícone, etiqueta, estado, título, info e menu no rodapé. */
export function CartaoGrelha({ item }: { item: DescricaoItem }) {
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
        "group flex flex-col bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-[var(--radius-md)] shadow-xs transition-all duration-200",
        clicavel && "cursor-pointer hover:shadow-soft hover:border-[var(--primary-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-info)]",
      )}
    >
      <div
        className={cn(
          "h-28 w-full flex items-center justify-center bg-gradient-to-r text-white/90 select-none rounded-t-[var(--radius-md)]",
          gradiente,
          item.esbatido && "opacity-50 grayscale",
        )}
      >
        <Icon name={item.icone} size="4xl" className="opacity-80 group-hover:scale-110 transition-transform duration-300" />
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          {(item.etiqueta || item.estado) && (
            <div className="flex items-center justify-between gap-1">
              {item.etiqueta ? (
                <span className="font-mono text-xs font-bold text-[var(--primary-600)] bg-[var(--primary-50)] border border-[var(--primary-100)] px-1.5 rounded-[var(--radius-xs)] truncate">
                  {item.etiqueta}
                </span>
              ) : <span />}
              {item.estado && <EtiquetaEstado {...item.estado} />}
            </div>
          )}
          <h3 className="font-bold text-[var(--text-primary)] text-sm leading-snug line-clamp-1 group-hover:text-[var(--primary-600)] transition-colors">
            {item.titulo}
          </h3>
          {item.subtitulo && <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{item.subtitulo}</p>}
        </div>

        <div className="pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
          <span className="text-xs text-[var(--text-muted)] truncate">{item.rodape}</span>
          <MenuAccoes accoes={item.accoes} nome={item.titulo} compacto />
        </div>
      </div>
    </article>
  );
}
