"use client";

import { cn } from "@/lib/cn";
import { useTextos } from "@/lib/i18n/cliente";
import { IDIOMAS } from "@/lib/i18n/dicionarios";

/** Botões PT | EN. A escolha fica num cookie lido pelo Next e pela API. */
export function SeletorIdioma({ claroSobreEscuro = true }: { claroSobreEscuro?: boolean }) {
  const { idioma, t, mudarIdioma } = useTextos();
  return (
    <div role="group" aria-label={t.idioma.rotulo} className="flex items-center gap-0.5">
      {IDIOMAS.map((i) => {
        const activo = i === idioma;
        return (
          <button
            key={i}
            type="button"
            onClick={() => !activo && mudarIdioma(i)}
            aria-pressed={activo}
            title={t.idioma[i]}
            lang={i}
            className={cn(
              "h-8 min-w-9 px-2 rounded-[var(--radius-sm)] text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer",
              claroSobreEscuro
                ? activo ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                : activo
                  ? "bg-[var(--primary-50)] text-[var(--primary-600)] dark:bg-slate-800 dark:text-blue-400"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] dark:hover:bg-slate-800",
            )}
          >
            {i}
          </button>
        );
      })}
    </div>
  );
}
