"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback/Alert";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import Icon from "@/components/ui/Icon";
import { api } from "@/lib/api/cliente";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

interface Sessao { id: number; navegador: string | null; ip_origem: string | null; criado_em: string; ultimo_acesso_em: string | null; expira_em: string; actual: boolean }
interface Dispositivo { id: number; nome: string; navegador: string | null; autorizado_em: string; ultimo_acesso_em: string | null; expira_em: string; revogado_em: string | null; actual: boolean }

function data(valor?: string | null) { return valor ? new Date(valor).toLocaleString() : "—"; }

export function GestaoSessoesDispositivos() {
  const { t } = useTextos();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [dispositivos, setDispositivos] = useState<Dispositivo[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const carregar = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([api<Sessao[]>("/auth/sessions"), api<Dispositivo[]>("/auth/devices")]);
      setSessoes(s); setDispositivos(d); setErro(null);
    } catch (e) { setErro(e instanceof Error ? e.message : t.comum.erroInesperado); }
  }, [t.comum.erroInesperado]);
  useEffect(() => { void carregar(); }, [carregar]);

  // Acção à espera de confirmação (terminar/revogar não se desfaz).
  const [pendente, setPendente] = useState<{ rota: string; metodo: "POST" | "DELETE"; titulo: string; msg: string; rotulo: string; perigo: boolean } | null>(null);

  async function executar(rota: string, metodo: "POST" | "DELETE") {
    setErro(null);
    try { await api(rota, { metodo }); await carregar(); }
    catch (e) { setErro(e instanceof Error ? e.message : t.comum.erroInesperado); }
    finally { setPendente(null); }
  }

  return (
    <div className="space-y-5 lg:col-span-2">
      {erro && <Alert tone="danger" title={erro} />}
      <section className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-lg font-semibold">{t.conta.sessoesTitulo}</h3><p className="text-sm text-[var(--text-secondary)]">{t.conta.sessoesDescricao}</p></div>
          <Button variant="secondary" onClick={() => setPendente({ rota: "/auth/sessions/terminate-others", metodo: "POST", titulo: t.conta.cTerminarOutrasTitulo, msg: t.conta.cTerminarOutrasMsg, rotulo: t.conta.terminarOutras, perigo: true })}>{t.conta.terminarOutras}</Button>
        </div>
        {sessoes.length === 0 ? <p className="text-sm text-[var(--text-muted)]">{t.conta.semSessoes}</p> : <ul className="divide-y divide-[var(--border-color)]">
          {sessoes.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-start gap-3"><Icon name="devices" size="lg" className="mt-1 text-[var(--text-secondary)]" /><div><p className="font-medium">{s.navegador || t.comum.nenhum} {s.actual && <span className="ml-1 rounded-full bg-[var(--status-success-bg)] px-2 py-0.5 text-xs text-[var(--status-success)]">{t.conta.sessaoActual}</span>}</p><p className="text-xs text-[var(--text-secondary)]">IP {s.ip_origem || "—"} · {t.conta.sessaoCriada}: {data(s.criado_em)} · {t.conta.ultimoAcesso}: {data(s.ultimo_acesso_em)} · {t.conta.sessaoExpira}: {data(s.expira_em)}</p></div></div>
            <Button variant="secondary" onClick={() => setPendente({ rota: `/auth/sessions/${s.id}`, metodo: "DELETE", titulo: t.conta.cTerminarSessaoTitulo, msg: formatar(t.conta.cTerminarSessaoMsg, { dispositivo: `${s.navegador || t.comum.nenhum}` }), rotulo: t.conta.terminarSessao, perigo: true })}>{t.conta.terminarSessao}</Button>
          </li>)}
        </ul>}
      </section>
      <section className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-lg font-semibold">{t.conta.dispositivosTitulo}</h3><p className="text-sm text-[var(--text-secondary)]">{t.conta.dispositivosDescricao}</p></div>
          <Button variant="secondary" onClick={() => setPendente({ rota: "/auth/devices/revoke-all", metodo: "POST", titulo: t.conta.cRevogarTodosTitulo, msg: t.conta.cRevogarTodosMsg, rotulo: t.conta.revogarDispositivos, perigo: true })}>{t.conta.revogarDispositivos}</Button>
        </div>
        {dispositivos.length === 0 ? <p className="text-sm text-[var(--text-muted)]">{t.conta.semDispositivos}</p> : <ul className="divide-y divide-[var(--border-color)]">
          {dispositivos.map((d) => <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-start gap-3"><Icon name="verified_user" size="lg" className="mt-1 text-[var(--text-secondary)]" /><div><p className="font-medium">{d.nome} {d.actual && <span className="ml-1 rounded-full bg-[var(--status-success-bg)] px-2 py-0.5 text-xs text-[var(--status-success)]">{t.conta.dispositivoActual}</span>}</p><p className="text-xs text-[var(--text-secondary)]">{t.conta.autorizadoEm}: {data(d.autorizado_em)} · {t.conta.ultimoAcesso}: {data(d.ultimo_acesso_em)} · {t.conta.dispositivoExpira}: {data(d.expira_em)}{d.revogado_em ? ` · ${t.conta.dispositivoRevogado}` : ""}</p></div></div>
            {!d.revogado_em && <Button variant="secondary" onClick={() => setPendente({ rota: `/auth/devices/${d.id}`, metodo: "DELETE", titulo: t.conta.cRevogarTitulo, msg: formatar(t.conta.cRevogarMsg, { dispositivo: d.nome }), rotulo: t.conta.revogarDispositivo, perigo: true })}>{t.conta.revogarDispositivo}</Button>}
          </li>)}
        </ul>}
      </section>
      <ConfirmDialog
        isOpen={Boolean(pendente)}
        title={pendente?.titulo}
        message={pendente?.msg ?? ""}
        confirmLabel={pendente?.rotulo}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aProcessar}
        variant={pendente?.perigo ? "danger" : "default"}
        onCancel={() => setPendente(null)}
        onConfirm={async () => { if (pendente) await executar(pendente.rota, pendente.metodo); }}
      />
    </div>
  );
}
