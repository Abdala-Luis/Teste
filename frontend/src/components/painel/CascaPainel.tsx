"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlternarTema } from "@/components/partilhado/AlternarTema";
import { Iniciais } from "@/components/partilhado/Iniciais";
import { SeletorIdioma } from "@/components/partilhado/SeletorIdioma";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import Icon from "@/components/ui/Icon";
import { comDuracaoMinima } from "@/lib/api/cliente";
import { cn } from "@/lib/cn";
import { useTextos } from "@/lib/i18n/cliente";
import { useSessao } from "@/lib/sessao";

export type PaginaPainel = "utilizadores" | "perfis" | "conta";

interface ItemMenu { chave: PaginaPainel; rotulo: string; icone: string; permissao?: string }

/** Layout do painel (igual ao SIGA): barra de topo azul-marinho, menu lateral e área de conteúdo. */
export function CascaPainel({ pagina, aoNavegar, children }: { pagina: PaginaPainel; aoNavegar: (p: PaginaPainel) => void; children: ReactNode }) {
  const [recolhido, setRecolhido] = useState(false);
  const [menuMovelAberto, setMenuMovelAberto] = useState(false);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--bg-secondary)]">
      <BarraTopo
        recolhido={recolhido}
        aoAlternarRecolhido={() => setRecolhido((v) => !v)}
        aoAbrirMenuMovel={() => setMenuMovelAberto(true)}
        aoAbrirConta={() => aoNavegar("conta")}
      />
      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden">
        <MenuLateral
          pagina={pagina}
          recolhido={recolhido}
          movelAberto={menuMovelAberto}
          aoFecharMovel={() => setMenuMovelAberto(false)}
          aoNavegar={(p) => { aoNavegar(p); setMenuMovelAberto(false); }}
        />
        <main id="conteudo" className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div key={pagina} className="pm-surgir w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}


function BotaoGrelha({ rotulo, onClick, className }: { rotulo: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rotulo}
      title={rotulo}
      className={cn("h-10 w-10 items-center justify-center rounded-[var(--radius-md)] text-white transition-colors hover:bg-white/10 dark:hover:bg-slate-800", className)}
    >
      <UbiGridIcon className="h-6 w-6 opacity-90" />
    </button>
  );
}

function UbiGridIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 18 18" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="2.5" cy="2.5" r="1.5" />
      <circle cx="9" cy="2.5" r="1.5" />
      <circle cx="15.5" cy="2.5" r="1.5" />
      <circle cx="2.5" cy="9" r="1.5" />
      <circle cx="9" cy="9" r="1.5" />
      <circle cx="15.5" cy="9" r="1.5" />
      <circle cx="2.5" cy="15.5" r="1.5" />
      <circle cx="9" cy="15.5" r="1.5" />
      <circle cx="15.5" cy="15.5" r="1.5" />
    </svg>
  );
}

function BarraTopo({ recolhido, aoAlternarRecolhido, aoAbrirMenuMovel, aoAbrirConta }: {
  recolhido: boolean;
  aoAlternarRecolhido: () => void;
  aoAbrirMenuMovel: () => void;
  aoAbrirConta: () => void;
}) {
  const { t } = useTextos();
  return (
    <header className="z-30 flex h-[61px] w-full shrink-0 items-center justify-between border-b border-white/20 bg-[var(--brand-navy)] pr-2 text-white sm:pr-4 dark:border-[#475569] dark:bg-[#111827]">
      <div className="flex h-full min-w-0 items-center">
        <div className="flex h-full items-center justify-center border-r border-white/20 px-3 sm:px-4 dark:border-[#475569]">
          <BotaoGrelha rotulo={recolhido ? t.menu.expandir : t.menu.recolher} onClick={aoAlternarRecolhido} className="hidden lg:flex" />
          <BotaoGrelha rotulo={t.menu.abrir} onClick={aoAbrirMenuMovel} className="flex lg:hidden" />
        </div>
        <div className="flex h-full min-w-0 items-center gap-3 px-3 sm:px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-white/10">
            <Icon name="verified_user" size="lg" />
          </span>
          <span className="truncate text-lg tracking-wide">{t.marca.produto}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <AlternarTema />
        <MenuConta aoAbrirConta={aoAbrirConta} />
      </div>
    </header>
  );
}

function MenuConta({ aoAbrirConta }: { aoAbrirConta: () => void }) {
  const { t } = useTextos();
  const { conta, terminar } = useSessao();
  const [aberto, setAberto] = useState(false);
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fora = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  return (
    <div className="relative ml-1" ref={ref}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="menu"
        className="flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] px-2 py-1 transition-colors hover:bg-white/10 dark:hover:bg-slate-800"
      >
        <Iniciais nome={conta.nome} className="h-8 w-8 !rounded-full bg-[var(--primary-500)] text-xs text-white" />
        <span className="hidden max-w-40 truncate text-sm font-medium sm:inline-block">{conta.nome}</span>
        <Icon name="expand_more" size="md" className={cn("hidden opacity-80 transition-transform sm:inline-flex", aberto && "rotate-180")} />
      </button>

      {aberto && (
        <div role="menu" className="pm-surgir absolute right-0 z-[var(--z-dropdown)] mt-2 w-72 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-pop dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]">
          <div className="flex items-center gap-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 dark:border-[#334155] dark:bg-[#0F172A]">
            <Iniciais nome={conta.nome} className="h-10 w-10 !rounded-full bg-[var(--primary-500)] text-sm text-white" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{conta.nome}</p>
              <p className="truncate text-xs text-[var(--text-muted)]">{conta.email}</p>
              {conta.papeis && <p className="mt-0.5 truncate text-xs font-medium text-[var(--primary-600)] dark:text-[#60A5FA]">{conta.papeis}</p>}
            </div>
          </div>
          <div className="border-b border-[var(--border-color)] px-3 py-2 sm:hidden dark:border-[#334155]">
            <SeletorIdioma claroSobreEscuro={false} />
          </div>
          <nav className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => { setAberto(false); aoAbrirConta(); }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-[var(--bg-secondary)] dark:hover:bg-[#334155]"
            >
              <Icon name="manage_accounts" size="md" className="text-[var(--text-secondary)]" />
              {t.menu.conta}
            </button>
          </nav>
          <div className="border-t border-[var(--border-color)] py-1 dark:border-[#334155]">
            <button
              type="button"
              role="menuitem"
              onClick={() => { setAberto(false); setConfirmarSaida(true); }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-[var(--text-danger)] transition-colors hover:bg-[var(--status-danger-bg)] dark:hover:bg-red-950/40"
            >
              <Icon name="logout" size="md" />
              {t.menu.sair}
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmarSaida}
        title={t.menu.sairTitulo}
        message={t.menu.sairMensagem}
        confirmLabel={t.menu.sair}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aProcessar}
        variant="warning"
        onCancel={() => setConfirmarSaida(false)}
        onConfirm={async () => { await comDuracaoMinima(terminar()); }}
      />
    </div>
  );
}

function MenuLateral({ pagina, recolhido, movelAberto, aoFecharMovel, aoNavegar }: {
  pagina: PaginaPainel;
  recolhido: boolean;
  movelAberto: boolean;
  aoFecharMovel: () => void;
  aoNavegar: (p: PaginaPainel) => void;
}) {
  const { t } = useTextos();
  const { pode } = useSessao();
  const compacto = recolhido && !movelAberto;
  const itens: ItemMenu[] = [
    { chave: "utilizadores", rotulo: t.menu.utilizadores, icone: "group", permissao: "users.read" },
    { chave: "perfis", rotulo: t.menu.perfis, icone: "admin_panel_settings", permissao: "roles.read" },
    { chave: "conta", rotulo: t.menu.conta, icone: "manage_accounts" },
  ];
  const visiveis = itens.filter((i) => !i.permissao || pode(i.permissao));

  return (
    <>
      {movelAberto && <div onClick={aoFecharMovel} aria-hidden="true" className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-[3px] lg:hidden" />}
      <aside
        className={cn(
          "no-scrollbar flex h-full shrink-0 flex-col overflow-y-auto border-r border-[var(--border-color)] bg-[var(--bg-primary)] transition-all duration-300 dark:border-[#334155] dark:bg-[#111827]",
          recolhido ? "w-16" : "w-64",
          "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-72",
          movelAberto ? "max-lg:translate-x-0 max-lg:shadow-pop" : "max-lg:-translate-x-full",
        )}
      >
        {movelAberto && (
          <div className="flex h-[61px] shrink-0 items-center justify-between border-b border-white/15 bg-[var(--brand-navy)] px-4 text-white lg:hidden dark:bg-[#111827]">
            <span className="truncate font-semibold">{t.marca.produto}</span>
            <button type="button" onClick={aoFecharMovel} aria-label={t.menu.fechar} className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] hover:bg-white/10">
              <Icon name="close" size="xl" />
            </button>
          </div>
        )}
        <nav className="flex-1 p-2.5" aria-label={t.menu.navegacao}>
          {!compacto && <p className="mb-2 px-3 pt-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">{t.marca.lema}</p>}
          <ul className="space-y-1">
            {visiveis.map((item) => {
              const activo = pagina === item.chave;
              return (
                <li key={item.chave}>
                  <button
                    type="button"
                    onClick={() => aoNavegar(item.chave)}
                    aria-current={activo ? "page" : undefined}
                    title={compacto ? item.rotulo : undefined}
                    className={cn(
                      "flex min-h-10 w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150",
                      "text-[var(--text-primary)] hover:bg-[var(--primary-50)] hover:text-[var(--primary-600)] dark:text-slate-100 dark:hover:bg-slate-800/80 dark:hover:text-[#3B82F6]",
                      compacto && "justify-center px-0",
                      activo && "border-l-2 border-[var(--primary-600)] bg-[var(--primary-50)] font-semibold text-[var(--primary-600)] dark:border-[#3B82F6] dark:bg-blue-600/15 dark:text-[#3B82F6]",
                    )}
                  >
                    <Icon name={item.icone} size="lg" filled={activo} className={activo ? "text-[var(--primary-600)] dark:text-[#3B82F6]" : "text-[var(--text-secondary)] dark:text-slate-400"} />
                    {!compacto && <span className="truncate">{item.rotulo}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
