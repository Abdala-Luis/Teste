"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import Icon from "@/components/ui/Icon";
import { Pagination } from "@/components/ui/navigation/Pagination";
import { ListaSkeleton } from "@/components/ui/skeleton/CardSkeleton";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

interface Props {
  aCarregar: boolean;
  erro: string | null;
  quantidade: number;
  /** Há pesquisa ou filtros: a lista vazia mostra "sem resultados" em vez de "ainda não há". */
  comFiltros: boolean;
  aoTentarNovamente: () => void;
  aoLimparFiltros: () => void;
  vazio: { icone: string; titulo: string; dica: string; accao?: ReactNode };
  grelha?: boolean;
  pagina: number;
  totalPaginas: number;
  aoMudarPagina: (p: number) => void;
  children: ReactNode;
}

/** Estados de uma listagem: a carregar (skeleton), erro, vazia, sem resultados e com dados + paginação. */
export function EstadoLista({ aCarregar, erro, quantidade, comFiltros, aoTentarNovamente, aoLimparFiltros, vazio, grelha, pagina, totalPaginas, aoMudarPagina, children }: Props) {
  const { t } = useTextos();

  if (aCarregar && quantidade === 0) return <ListaSkeleton grelha={grelha} />;

  if (erro && quantidade === 0) {
    return (
      <EmptyState
        icon={<Icon name="cloud_off" size="2xl" />}
        title={t.lista.erroCarregar}
        description={erro}
        action={<Button variant="secondary" leftIcon={<Icon name="refresh" size="md" />} onClick={aoTentarNovamente}>{t.comum.tentarNovamente}</Button>}
      />
    );
  }

  if (quantidade === 0) {
    return comFiltros ? (
      <EmptyState
        icon={<Icon name="search_off" size="2xl" />}
        title={t.lista.semResultados}
        description={t.lista.semResultadosDica}
        action={<Button variant="secondary" leftIcon={<Icon name="filter_alt_off" size="md" />} onClick={aoLimparFiltros}>{t.lista.limparFiltros}</Button>}
      />
    ) : (
      <EmptyState icon={<Icon name={vazio.icone} size="2xl" />} title={vazio.titulo} description={vazio.dica} action={vazio.accao} />
    );
  }

  return (
    <div className="space-y-4">
      {/* Ao mudar de página ou de filtro, a lista anterior fica esbatida até chegarem os novos dados. */}
      <div className={aCarregar ? "pointer-events-none opacity-60 transition-opacity" : "pm-surgir transition-opacity"} aria-busy={aCarregar}>
        {children}
      </div>
      {totalPaginas > 1 && (
        <div className="flex flex-col items-center gap-2">
          <Pagination page={pagina} totalPages={totalPaginas} onChange={aoMudarPagina} />
          <p className="text-xs text-[var(--text-muted)]">{formatar(t.lista.pagina, { p: pagina, n: totalPaginas })}</p>
        </div>
      )}
    </div>
  );
}
