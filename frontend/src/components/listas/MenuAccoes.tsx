"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";
import type { AccaoItem, TomAccao } from "./tipos";

const CORES: Record<TomAccao, { texto: string; icone: string; fundo: string }> = {
  normal: { texto: "text-[var(--text-primary)]", icone: "text-[var(--text-muted)]", fundo: "hover:bg-[var(--bg-tertiary)]" },
  perigo: { texto: "text-[var(--text-danger)]", icone: "text-[var(--status-danger)]", fundo: "hover:bg-[var(--status-danger-bg)]" },
  sucesso: { texto: "text-[var(--text-success)]", icone: "text-[var(--status-success)]", fundo: "hover:bg-[var(--status-success-bg)]" },
  aviso: { texto: "text-[var(--status-warning-strong)]", icone: "text-[var(--status-warning)]", fundo: "hover:bg-[var(--status-warning-bg)]" },
};

const LARGURA = 208;

/**
 * Menu de acções de três pontinhos. Abre num portal (position: fixed) para nunca ser cortado
 * pelo card; fecha com clique fora, Escape, scroll ou ao escolher uma acção.
 */
export function MenuAccoes({ accoes, nome, compacto = false }: { accoes: AccaoItem[]; nome: string; compacto?: boolean }) {
  const { t } = useTextos();
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const fechar = useCallback(() => setAberto(false), []);

  useLayoutEffect(() => {
    if (!aberto || !botao.current) return;
    const r = botao.current.getBoundingClientRect();
    const altura = menu.current?.offsetHeight ?? accoes.length * 40 + 12;
    const cabeEmBaixo = r.bottom + altura + 8 < window.innerHeight;
    setPos({
      top: cabeEmBaixo ? r.bottom + 4 : Math.max(8, r.top - altura - 4),
      left: Math.min(Math.max(8, r.right - LARGURA), window.innerWidth - LARGURA - 8),
    });
  }, [aberto, accoes.length]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      const alvo = e.target as Node;
      if (!menu.current?.contains(alvo) && !botao.current?.contains(alvo)) fechar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fechar();
        botao.current?.focus();
      }
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    window.addEventListener("scroll", fechar, true);
    window.addEventListener("resize", fechar);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("scroll", fechar, true);
      window.removeEventListener("resize", fechar);
    };
  }, [aberto, fechar]);

  if (accoes.length === 0) return null;

  return (
    <>
      <button
        ref={botao}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setAberto((v) => !v);
        }}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={formatar(t.lista.opcoesDe, { nome })}
        title={t.lista.opcoes}
        className={cn(
          "shrink-0 flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors cursor-pointer",
          compacto ? "h-8 w-8" : "h-9 w-9",
        )}
      >
        <Icon name="more_vert" size={compacto ? "sm" : "lg"} />
      </button>

      {aberto &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: LARGURA }}
            className="fixed z-[var(--z-dropdown)] py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-[var(--radius-md)] shadow-pop"
          >
            {accoes.map((a) => {
              const c = CORES[a.tom ?? "normal"];
              return (
                <div key={a.chave}>
                  {a.separar && <div className="my-1 border-t border-[var(--border-color)]" />}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={a.desactivada}
                    onClick={() => {
                      fechar();
                      a.aoClicar();
                    }}
                    className={cn(
                      "w-full px-3.5 py-2.5 text-left text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                      c.texto,
                      c.fundo,
                    )}
                  >
                    <Icon name={a.icone} size="sm" className={c.icone} />
                    {a.rotulo}
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
