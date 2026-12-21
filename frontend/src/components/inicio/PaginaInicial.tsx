'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { EcraEntrada } from '@/components/auth/EcraEntrada';
import { PaginaConta } from '@/components/conta/PaginaConta';
import { CascaPainel, type PaginaPainel } from '@/components/painel/CascaPainel';
import { PaginaPerfis } from '@/components/perfis/PaginaPerfis';
import { ToastProvider } from '@/components/ui/feedback/Toast';
import Icon from '@/components/ui/Icon';
import { api, EVENTO_SESSAO_TERMINADA, mensagemErro } from '@/lib/api/cliente';
import type { Conta } from '@/lib/api/tipos';
import { useTextos } from '@/lib/i18n/cliente';
import { ProvedorSessao, type ValorSessao } from '@/lib/sessao';
import { PaginaUtilizadores } from '@/components/utilizadores/PaginaUtilizadores';
import { Alert } from '@/components/ui/feedback/Alert';
import { Button } from '@/components/ui/buttons/Button';
import { PortalAchaAqui } from '@/components/inicio/PortalAchaAqui';

const PAGINAS: PaginaPainel[] = ['utilizadores', 'perfis', 'conta'];
const PERMISSAO_DA_PAGINA: Record<PaginaPainel, string | null> = { utilizadores: 'users.read', perfis: 'roles.read', conta: null };

type Estado = 'a-carregar' | 'sem-sessao' | 'com-sessao';

/** Ponto de entrada: confirma a sessão na API e mostra o login ou o painel. */
export function PaginaInicial() {
  return (
    <ToastProvider>
      <Aplicacao />
    </ToastProvider>
  );
}

function Aplicacao() {
  const { t } = useTextos();
  const [estado, setEstado] = useState<Estado>('a-carregar');
  const [conta, setConta] = useState<Conta | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pagina, setPagina] = useState<PaginaPainel>('utilizadores');
  const [mostrarEntrada, setMostrarEntrada] = useState(false);

  const carregarConta = useCallback(async () => {
    try {
      const c = await api<Conta>('/auth/me', { silencioso401: true });
      setConta(c);
      setAviso(null);
      setEstado('com-sessao');
    } catch {
      setConta(null);
      setEstado('sem-sessao');
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashTexto = window.location.hash.slice(1);
    const hashParams = new URLSearchParams(hashTexto);
    const hashTinhaToken = hashParams.has('email_token');
    const emailToken = params.get('email_token') ?? hashParams.get('email_token');
    if (!emailToken) { void carregarConta(); return; }
    params.delete('email_token');
    const query = params.toString();
    hashParams.delete('email_token');
    const hashSerializado = hashParams.toString();
    const hashRemanescente = hashTinhaToken
      ? (hashSerializado ? `#${hashSerializado}` : '')
      : window.location.hash;
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${hashRemanescente}`);
    if (!emailToken) return;
    void (async () => {
      let mensagem: string;
      try {
        await api('/auth/verify-email', { metodo: 'POST', corpo: { token: emailToken }, silencioso401: true });
        mensagem = t.conta.emailVerificado;
      } catch (erro) { mensagem = mensagemErro(erro, t.comum); }
      await carregarConta();
      setAviso(mensagem);
    })();
  }, [carregarConta, t]);

  // Uma resposta 401 em qualquer pedido (sessão expirada ou revogada) devolve ao login.
  useEffect(() => {
    const terminou = () => {
      setConta(null);
      setEstado('sem-sessao');
      setAviso(t.menu.sessaoTerminada);
    };
    window.addEventListener(EVENTO_SESSAO_TERMINADA, terminou);
    return () => window.removeEventListener(EVENTO_SESSAO_TERMINADA, terminou);
  }, [t.menu.sessaoTerminada]);

  const pode = useCallback((p: string) => Boolean(conta?.permissoes.includes(p)), [conta]);

  // Página pedida no endereço (#utilizadores, #perfis, #conta); se não tiver acesso, a primeira permitida.
  useEffect(() => {
    if (!conta) return;
    const permitida = (p: PaginaPainel) => { const perm = PERMISSAO_DA_PAGINA[p]; return !perm || pode(perm); };
    const pedida = window.location.hash.replace('#', '') as PaginaPainel;
    setPagina(PAGINAS.includes(pedida) && permitida(pedida) ? pedida : PAGINAS.find(permitida) ?? 'conta');
  }, [conta, pode]);

  const navegar = useCallback((p: PaginaPainel) => {
    setPagina(p);
    window.history.replaceState(null, '', `#${p}`);
  }, []);

  const sessao = useMemo<ValorSessao | null>(() => conta && {
    conta,
    pode,
    recarregar: carregarConta,
    terminar: async () => {
      await api('/auth/logout', { metodo: 'POST', silencioso401: true }).catch(() => undefined);
      setConta(null);
      setEstado('sem-sessao');
      window.history.replaceState(null, '', window.location.pathname);
    },
  }, [conta, pode, carregarConta]);

  if (estado === 'a-carregar') return <EcraArranque texto={t.comum.carregando} />;
  if (estado === 'sem-sessao' || !sessao) return mostrarEntrada
    ? <><button onClick={() => setMostrarEntrada(false)} className="fixed left-4 top-4 z-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm">← Voltar ao AchaAqui</button><EcraEntrada aoEntrar={carregarConta} aviso={aviso} /></>
    : <PortalAchaAqui aoEntrar={() => setMostrarEntrada(true)} />;

  return (
    <ProvedorSessao value={sessao}>
      <CascaPainel pagina={pagina} aoNavegar={navegar}>
        {pagina === 'utilizadores' && <PaginaUtilizadores />}
        {pagina === 'perfis' && <PaginaPerfis />}
        {pagina === 'conta' && <PaginaConta />}
      </CascaPainel>
    </ProvedorSessao>
  );
}

/** Enquanto a sessão é confirmada (evita mostrar o login por um instante a quem já entrou). */
function EcraArranque({ texto }: { texto: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#E9EEF6] dark:bg-[#0F172A]">
      <span className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-500)] text-white shadow-pop">
        <Icon name="verified_user" size="3xl" />
      </span>
      <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Icon name="progress_activity" size="md" />
        {texto}
      </span>
    </div>
  );
}
