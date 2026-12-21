"use client";

import { useState, type ReactNode } from "react";
import { SearchBar } from "@/components/ui/search/SearchBar";
import Icon from "@/components/ui/Icon";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

interface Props {
  busca: string;
  aoBuscar: (v: string) => void;
  placeholder: string;
  /** Selects de filtro (FiltroSelect). */
  filtros?: ReactNode;
  /** Número de filtros activos (sem contar a pesquisa). */
  activos: number;
  aoLimpar: () => void;
  /** Ex.: "12 de 40". */
  resultado?: string;
  /** Controlos à direita (ex.: lista/grelha). */
  extra?: ReactNode;
}

/** Barra de pesquisa e filtros das listagens (os filtros são aplicados pela API). */
export function BarraFiltros({ busca, aoBuscar, placeholder, filtros, activos, aoLimpar, resultado, extra }: Props) {
  const { t } = useTextos();
  const algoActivo = activos > 0 || busca.trim() !== "";
  // No mobile os filtros ficam recolhidos atrás de um botão; a partir de lg estão sempre visíveis.
  const [abertos, setAbertos] = useState(false);
  return (
    <section className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 shadow-xs sm:p-4">
      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-3">
        <SearchBar value={busca} onChange={aoBuscar} placeholder={placeholder} aria-label={t.lista.pesquisar} className="min-w-0 basis-full sm:basis-auto lg:max-w-sm" />
        {filtros && (
          <button
            type="button"
            onClick={() => setAbertos((v) => !v)}
            aria-expanded={abertos}
            aria-controls="pm-filtros"
            className={
              "relative flex h-[var(--control-height-md)] flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border px-3 text-sm font-medium transition-colors sm:flex-none lg:hidden " +
              (abertos || activos > 0
                ? "border-[var(--primary-400)] text-[var(--primary-700)] dark:text-[#93C5FD]"
                : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-color-strong)]")
            }
          >
            <Icon name="tune" size="md" />
            {t.lista.filtros}
            {activos > 0 && <span className="rounded-full bg-[var(--primary-500)] px-1.5 text-xs leading-5 text-white">{activos}</span>}
            <Icon name={abertos ? "expand_less" : "expand_more"} size="md" />
          </button>
        )}
        {filtros && (
          <div id="pm-filtros" className={(abertos ? "grid " : "hidden ") + "order-last basis-full grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:order-none lg:flex lg:flex-1 lg:basis-auto lg:flex-wrap lg:items-center"}>
            {filtros}
          </div>
        )}
        {extra && <div className="flex shrink-0 items-center gap-1 lg:ml-auto">{extra}</div>}
      </div>
      {(algoActivo || resultado) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <Icon name="filter_list" size="sm" />
            {resultado}
            {activos > 0 && <span className="rounded-full bg-[var(--primary-50)] px-2 py-0.5 font-semibold text-[var(--primary-600)] dark:text-[#60A5FA]">{formatar(t.lista.filtrosActivos, { n: activos })}</span>}
          </span>
          {algoActivo && (
            <button type="button" onClick={aoLimpar} className="flex items-center gap-1 font-medium text-[var(--primary-600)] hover:underline dark:text-[#60A5FA]">
              <Icon name="filter_alt_off" size="sm" />
              {t.lista.limparFiltros}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** Select compacto para a barra de filtros. */
export function FiltroSelect({ rotulo, valor, aoMudar, opcoes, icone }: {
  rotulo: string;
  valor: string;
  aoMudar: (v: string) => void;
  opcoes: { valor: string; rotulo: string }[];
  icone?: string;
}) {
  const activo = valor !== "";
  return (
    <label className="relative flex min-w-0 items-center">
      <span className="sr-only">{rotulo}</span>
      {icone && <Icon name={icone} size="md" className="pointer-events-none absolute left-3 text-[var(--text-muted)]" />}
      <select
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        title={rotulo}
        className={
          "h-[var(--control-height-md)] w-full min-w-0 cursor-pointer appearance-none rounded-[var(--radius-md)] border bg-[var(--bg-primary)] pr-9 text-sm transition-colors lg:w-auto lg:min-w-44 " +
          (icone ? "pl-9 " : "pl-3 ") +
          (activo
            ? "border-[var(--primary-400)] font-medium text-[var(--primary-700)] dark:text-[#93C5FD]"
            : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-color-strong)]")
        }
      >
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>{o.rotulo}</option>
        ))}
      </select>
      <Icon name="expand_more" size="md" className="pointer-events-none absolute right-2.5 text-[var(--text-muted)]" />
    </label>
  );
}
