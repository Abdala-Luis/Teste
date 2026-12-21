"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback/Alert";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import { useToast } from "@/components/ui/feedback/Toast";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import Icon from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/layout/PageHeader";
import { Tabs } from "@/components/ui/navigation/Tabs";
import { api, comDuracaoMinima, mensagemErro } from "@/lib/api/cliente";
import type { Conta } from "@/lib/api/tipos";
import { formatarData, formatarDataHora, tempoRelativo } from "@/lib/formatar";
import { avaliarSenha, REGEX_TELEFONE } from "@/lib/formularios/validacao";
import { useFormulario } from "@/lib/formularios/useFormulario";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";
import { useSessao } from "@/lib/sessao";
import { GestaoSessoesDispositivos } from "./GestaoSessoesDispositivos";

type Separador = "dados" | "seguranca" | "acessos";

/** "Minha conta": resumo da conta, dados pessoais, senha e permissões recebidas. */
export function PaginaConta() {
  const { t } = useTextos();
  const { conta, terminar } = useSessao();
  const [separador, setSeparador] = useState<Separador>("dados");

  return (
    <div className="space-y-6">
      <PageHeader title={t.conta.titulo} description={t.conta.descricao} />
      <CartaoIdentidade conta={conta} />
      <Tabs
        value={separador}
        onChange={(v) => setSeparador(v as Separador)}
        items={[
          { value: "dados", label: t.conta.separadorDados, icon: <Icon name="badge" size="md" /> },
          { value: "seguranca", label: t.conta.separadorSeguranca, icon: <Icon name="lock" size="md" /> },
          { value: "acessos", label: t.conta.separadorAcessos, icon: <Icon name="key" size="md" /> },
        ]}
      />
      <div key={separador} className="pm-surgir">
        {separador === "dados" && <DadosPessoais />}
        {separador === "seguranca" && <Seguranca />}
        {separador === "acessos" && <Acessos />}
      </div>
    </div>
  );
}

function CartaoIdentidade({ conta }: { conta: Conta }) {
  const { t, idioma } = useTextos();
  const { recarregar } = useSessao();
  const { push } = useToast();
  const fotoInput = useRef<HTMLInputElement>(null);
  const [aGuardarFoto, setAGuardarFoto] = useState(false);
  // Foto escolhida (data URL) à espera de confirmação.
  const [fotoPendente, setFotoPendente] = useState<string | null>(null);
  const meta: [string, string, string, string | undefined][] = [
    ["calendar_month", t.conta.membroDesde, formatarData(conta.criadoEm, idioma), undefined],
    ["login", t.conta.ultimoAcesso, conta.ultimoAcessoEm ? tempoRelativo(conta.ultimoAcessoEm, idioma) : "—", formatarDataHora(conta.ultimoAcessoEm, idioma)],
    ["history", t.conta.actualizadoEm, tempoRelativo(conta.actualizadoEm, idioma), formatarDataHora(conta.actualizadoEm, idioma)],
  ];

  function selecionarFoto(file?: File) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 900_000) {
      push('danger', t.conta.fotoInvalida);
      if (fotoInput.current) fotoInput.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setFotoPendente(String(reader.result));
    reader.readAsDataURL(file);
  }

  function cancelarFoto() {
    setFotoPendente(null);
    if (fotoInput.current) fotoInput.current.value = '';
  }

  async function guardarFoto() {
    if (!fotoPendente) return;
    setAGuardarFoto(true);
    try {
      await api('/auth/me', { metodo: 'PATCH', corpo: {
        nome: conta.nome, telefone: conta.telefone ?? '', idioma: conta.idioma, fotoPerfil: fotoPendente,
      } });
      await recarregar();
      push('success', t.conta.fotoGuardada);
    } catch (e) {
      push('danger', mensagemErro(e, t.comum));
    } finally {
      setAGuardarFoto(false);
      cancelarFoto();
    }
  }

  return (
    <section className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-xs">
      <div className="h-24 bg-[var(--brand-navy)]" />
      <div className="flex flex-col gap-5 px-5 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="relative -mt-12 h-24 w-24 shrink-0">
            {conta.fotoPerfil ? <img src={conta.fotoPerfil} alt={conta.nome} className="h-24 w-24 rounded-full bg-[var(--bg-secondary)] object-cover ring-4 ring-[var(--bg-primary)] shadow-md" /> : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)] ring-4 ring-[var(--bg-primary)] shadow-md"><Icon name="person" size="4xl" /></span>}
            <input ref={fotoInput} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => selecionarFoto(e.target.files?.[0])} />
            <button type="button" onClick={() => fotoInput.current?.click()} disabled={aGuardarFoto} aria-label={t.conta.fotoAlterar} title={t.conta.fotoAlterar} className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--primary-700)] shadow-md transition-colors hover:bg-[var(--primary-50)] disabled:opacity-60 dark:text-[#93C5FD]">
              {aGuardarFoto ? <Icon name="progress_activity" size="md" className="animate-spin" /> : <Icon name="photo_camera" size="md" />}
            </button>
          </div>
          <div className="min-w-0 pt-0.5">
            <h2 className="truncate text-xl font-bold text-[var(--text-primary)]">{conta.nome}</h2>
            <p className="truncate text-sm text-[var(--text-secondary)]">{conta.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-bg)] px-2 py-0.5 text-2xs font-semibold text-[var(--text-success)]">
                <Icon name="check_circle" size="2xs" filled />{t.estados[conta.estado]}
              </span>
              {conta.papeis && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-50)] px-2 py-0.5 text-2xs font-semibold text-[var(--primary-600)] dark:text-[#60A5FA]">
                  <Icon name="admin_panel_settings" size="2xs" />{conta.papeis}
                </span>
              )}
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3 pt-3 sm:gap-6">
          {meta.map(([icone, rotulo, valor, titulo]) => (
            <div key={rotulo} className="min-w-0" title={titulo}>
              <dt className="flex items-center gap-1 text-2xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                <Icon name={icone} size="xs" />{rotulo}
              </dt>
              <dd className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ConfirmDialog
        isOpen={Boolean(fotoPendente)}
        title={t.conta.cFotoTitulo}
        message={t.conta.cFotoMsg}
        confirmLabel={t.comum.guardar}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aGuardar}
        onCancel={cancelarFoto}
        onConfirm={guardarFoto}
      >
        {fotoPendente && (
          <div className="flex items-center justify-center gap-4">
            {conta.fotoPerfil && <img src={conta.fotoPerfil} alt="" className="h-16 w-16 rounded-full object-cover opacity-60" />}
            {conta.fotoPerfil && <Icon name="arrow_forward" size="md" className="text-[var(--text-muted)]" />}
            <img src={fotoPendente} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--primary-400)]" />
          </div>
        )}
      </ConfirmDialog>
    </section>
  );
}

/** Linha "rótulo / valor" do modo de leitura. */
function Campo({ icone, rotulo, valor }: { icone: string; rotulo: string; valor?: string | null }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--bg-secondary)] text-[var(--text-muted)]">
        <Icon name={icone} size="md" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-[var(--text-muted)]">{rotulo}</dt>
        <dd className={"mt-0.5 break-words text-sm " + (valor ? "font-medium text-[var(--text-primary)]" : "text-[var(--text-disabled)]")}>{valor || "—"}</dd>
      </div>
    </div>
  );
}

/**
 * Dados pessoais: abre em modo de leitura; "Editar" torna editáveis só as informações básicas
 * (nome, telefone, idioma). Email, cargo e departamento são geridos pelo administrador.
 * A foto altera-se no cartão de identidade, no topo da página.
 */
function DadosPessoais() {
  const { t, mudarIdioma } = useTextos();
  const { push } = useToast();
  const { conta, recarregar } = useSessao();
  const [aEditar, setAEditar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [pendente, setPendente] = useState<{ nome: string; telefone: string; idioma: string } | null>(null);
  const inicial = () => ({ nome: conta.nome, telefone: conta.telefone ?? "", idioma: String(conta.idioma) });
  const f = useFormulario(inicial(), (v) => ({
    nome: !v.nome.trim() ? t.validacao.obrigatorio : v.nome.trim().length < 2 || v.nome.trim().length > 160 ? formatar(t.validacao.nome, { n: 160 }) : undefined,
    telefone: v.telefone.trim() && !REGEX_TELEFONE.test(v.telefone.trim()) ? t.validacao.telefone : undefined,
  }));

  // Quando a conta é relida (depois de guardar), os valores guardados passam a ser a nova base.
  useEffect(() => {
    f.reiniciar(inicial());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conta]);

  function cancelar() {
    f.reiniciar(inicial());
    setErro(null);
    setAEditar(false);
  }

  // Submeter só valida e pede confirmação; gravar é chamado ao confirmar.
  const guardar = f.submeter(async (v) => { setErro(null); setPendente(v); });

  async function gravar(v: { nome: string; telefone: string; idioma: string }) {
    setErro(null);
    setAGuardar(true);
    try {
      await comDuracaoMinima(api("/auth/me", {
        metodo: "PATCH",
        corpo: { nome: v.nome.trim(), telefone: v.telefone.trim(), idioma: v.idioma },
      }));
      await recarregar();
      if (v.idioma === "pt" || v.idioma === "en") mudarIdioma(v.idioma);
      push("success", t.conta.tGuardado);
      setAEditar(false);
    } catch (e) {
      const marcado = f.aplicarErroApi(e, t.validacao.invalido);
      setErro(marcado ? t.validacao.corrigir : mensagemErro(e, t.comum));
    } finally {
      setPendente(null);
      setAGuardar(false);
    }
  }

  const camposAlterados = (v: { nome: string; telefone: string; idioma: string }) => {
    const antes = inicial();
    const rotulos = { nome: t.utilizadores.nome, telefone: t.utilizadores.telefone, idioma: t.conta.idioma };
    return (Object.keys(rotulos) as (keyof typeof rotulos)[]).filter((k) => v[k].trim() !== antes[k]).map((k) => rotulos[k]);
  };

  const idiomaRotulo = conta.idioma === "en" ? t.idioma.en : t.idioma.pt;
  const cartao = "rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-xs sm:p-6";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <form onSubmit={guardar} noValidate className={cartao + " space-y-5"}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">{t.conta.grupoBasico}</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.conta.grupoBasicoSub}</p>
          </div>
          {!aEditar && (
            <Button variant="secondary" onClick={() => setAEditar(true)} leftIcon={<Icon name="edit" size="md" />}>
              {t.comum.editar}
            </Button>
          )}
        </div>

        {aEditar ? (
          <>
            {erro && <Alert tone="danger" title={erro} />}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input {...f.campo("nome")} label={t.utilizadores.nome} placeholder={t.utilizadores.nomePh} required maxLength={160} autoFocus leftIcon={<Icon name="person" size="md" />} />
              </div>
              <Input {...f.campo("telefone")} type="tel" label={t.utilizadores.telefone} placeholder={t.utilizadores.telefonePh} maxLength={30} leftIcon={<Icon name="call" size="md" />} />
              <Select {...f.campo("idioma")} label={t.conta.idioma} options={[{ value: "pt", label: t.idioma.pt }, { value: "en", label: t.idioma.en }]} />
              <div className="sm:col-span-2">
                <Input name="email" value={conta.email} label={t.utilizadores.email} disabled readOnly hint={t.conta.emailAjuda} leftIcon={<Icon name="mail" size="md" />} />
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border-color)] pt-4 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={cancelar} disabled={aGuardar}>{t.comum.cancelar}</Button>
              <Button type="submit" loading={aGuardar} disabled={!f.alterado} leftIcon={!aGuardar ? <Icon name="check" size="md" /> : undefined}>
                {aGuardar ? t.comum.aGuardar : t.comum.guardar}
              </Button>
            </div>
          </>
        ) : (
          <dl className="grid gap-5 sm:grid-cols-2">
            <Campo icone="person" rotulo={t.utilizadores.nome} valor={conta.nome} />
            <Campo icone="mail" rotulo={t.utilizadores.email} valor={conta.email} />
            <Campo icone="call" rotulo={t.utilizadores.telefone} valor={conta.telefone} />
            <Campo icone="translate" rotulo={t.conta.idioma} valor={idiomaRotulo} />
          </dl>
        )}
      </form>

      <section className={cartao + " space-y-5"}>
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            {t.conta.grupoProfissional}
            <Icon name="lock" size="sm" className="text-[var(--text-muted)]" />
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.conta.grupoProfissionalSub}</p>
        </div>
        <dl className="grid gap-5">
          <Campo icone="work" rotulo={t.utilizadores.cargo} valor={conta.cargo} />
          <Campo icone="apartment" rotulo={t.utilizadores.departamento} valor={conta.departamento} />
          <Campo icone="admin_panel_settings" rotulo={t.conta.perfil} valor={conta.papeis} />
        </dl>
      </section>

      <ConfirmDialog
        isOpen={Boolean(pendente)}
        title={t.conta.cGuardarTitulo}
        message={pendente ? formatar(t.conta.cGuardarMsg, { campos: camposAlterados(pendente).join(", ") }) : ""}
        confirmLabel={t.comum.guardar}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aGuardar}
        onCancel={() => setPendente(null)}
        onConfirm={async () => { if (pendente) await gravar(pendente); }}
      />
    </div>
  );
}

function Seguranca() {
  const { t } = useTextos();
  const { push } = useToast();
  const { pode } = useSessao();
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const f = useFormulario({ nova: "", confirmar: "" }, (v) => ({
    nova: !v.nova ? t.validacao.obrigatorio : !avaliarSenha(v.nova).aceite ? t.validacao.senhaFraca : undefined,
    confirmar: !v.confirmar ? t.validacao.obrigatorio : v.confirmar !== v.nova ? t.validacao.senhasDiferentes : undefined,
  }));

  async function pedirLink() {
    setErro(null);
    setAGuardar(true);
    try {
      await comDuracaoMinima(api("/auth/change-password", { metodo: "POST" }));
      f.reiniciar();
      push("success", t.conta.linkSenhaEnviado);
    } catch (e) {
      setErro(mensagemErro(e, t.comum));
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <form onSubmit={(e) => { e.preventDefault(); void pedirLink(); }} noValidate className="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-xs sm:p-6">
        <div>
          <h3 className="text-lg font-semibold">{t.conta.senhaTitulo}</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.conta.senhaSub}</p>
        </div>
        {!pode("account.password") ? (
          <Alert tone="info" title={t.conta.semPermissaoSenha} />
        ) : (
          <>
            {erro && <Alert tone="danger" title={erro} />}
            <div className="flex justify-end border-t border-[var(--border-color)] pt-4">
              <Button type="submit" loading={aGuardar} leftIcon={!aGuardar ? <Icon name="mail" size="md" /> : undefined}>
                {aGuardar ? t.comum.aGuardar : t.conta.enviarLinkSenha}
              </Button>
            </div>
          </>
        )}
      </form>
      <aside className="space-y-3 rounded-[var(--radius-md)] border border-[var(--status-info-border)] bg-[var(--status-info-bg)] p-5 text-sm">
        <Icon name="tips_and_updates" size="2xl" className="text-[var(--status-info)]" />
        <ul className="space-y-2 text-[var(--text-secondary)]">
          <li className="flex gap-2"><Icon name="check" size="sm" className="mt-0.5 text-[var(--status-info)]" />{t.senha.regraTamanho}</li>
          <li className="flex gap-2"><Icon name="check" size="sm" className="mt-0.5 text-[var(--status-info)]" />{t.senha.regraMisto}</li>
          <li className="flex gap-2"><Icon name="check" size="sm" className="mt-0.5 text-[var(--status-info)]" />{t.senha.regraSimbolo}</li>
        </ul>
      </aside>
      <GestaoSessoesDispositivos />
    </section>
  );
}

function Acessos() {
  const { t } = useTextos();
  const { conta } = useSessao();
  return (
    <section className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-xs sm:p-6">
      <div>
        <h3 className="text-lg font-semibold">{conta.papeis ?? t.utilizadores.semPerfil}</h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.conta.acessosSub}</p>
      </div>
      {conta.permissoes.length === 0 ? (
        <Alert tone="info" title={t.conta.semPermissoes} />
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {conta.permissoes.map((c) => (
            <li key={c} className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--status-success-bg)] text-[var(--status-success)]">
                <Icon name="verified" size="md" filled />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{t.perfis.nomesPermissoes[c] ?? c}</span>
                <span className="block font-mono text-2xs text-[var(--text-muted)]">{c}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
