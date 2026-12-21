"use client";

import { useEffect, useState } from "react";
import { AlternarTema } from "@/components/partilhado/AlternarTema";
import { CampoSenha } from "@/components/partilhado/CampoSenha";
import { MedidorSenha } from "@/components/partilhado/MedidorSenha";
import { SeletorIdioma } from "@/components/partilhado/SeletorIdioma";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback/Alert";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Input } from "@/components/ui/forms/Input";
import Icon from "@/components/ui/Icon";
import { api, comDuracaoMinima, ErroApi, mensagemErro } from "@/lib/api/cliente";
import { avaliarSenha, REGEX_EMAIL } from "@/lib/formularios/validacao";
import { useFormulario } from "@/lib/formularios/useFormulario";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

type Etapa = "entrar" | "recuperar" | "enviado" | "definir";
const CHAVE_EMAIL = "pm-email-lembrado";

/** Ecrã sem sessão: entrar, pedir recuperação de senha e definir nova senha (link ?token=). */
export function EcraEntrada({ aoEntrar, aviso }: { aoEntrar: () => Promise<void>; aviso?: string | null }) {
  const { t } = useTextos();
  const [etapa, setEtapa] = useState<Etapa>("entrar");
  const [token, setToken] = useState("");
  const [emailEnviado, setEmailEnviado] = useState("");
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.slice(1));
    const tk = url.searchParams.get("token") ?? hashParams.get("token");
    if (tk) {
      url.searchParams.delete("token");
      hashParams.delete("token");
      if (url.hash.includes("token=")) url.hash = hashParams.toString() ? `#${hashParams}` : "";
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
      setToken(tk);
      setEtapa("definir");
    }
  }, []);

  function irPara(e: Etapa) {
    setSucesso(null);
    setEtapa(e);
  }

  return (
    <div className="relative min-h-dvh bg-[var(--bg-secondary)]">
      <div className="relative flex min-h-dvh flex-col px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[var(--text-primary)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-500)] text-white">
              <Icon name="verified_user" size="xl" />
            </span>
            <span className="text-lg font-semibold tracking-wide">{t.marca.produto}</span>
          </div>
          <div className="flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-1 shadow-xs">
            <SeletorIdioma claroSobreEscuro={false} />
            <span className="h-5 w-px bg-[var(--border-color)]" aria-hidden="true" />
            <AlternarTema claroSobreEscuro={false} />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <section
            key={etapa}
            className="pm-surgir w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 shadow-[0_18px_40px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] sm:p-9 dark:shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
          >
            {etapa === "entrar" && (
              <FormEntrar aoEntrar={aoEntrar} aviso={sucesso ?? aviso ?? null} avisoSucesso={Boolean(sucesso)} aoEsquecer={() => irPara("recuperar")} />
            )}
            {etapa === "recuperar" && (
              <FormRecuperar
                aoVoltar={() => irPara("entrar")}
                aoEnviar={(email) => { setEmailEnviado(email); setEtapa("enviado"); }}
              />
            )}
            {etapa === "enviado" && <EmailEnviado email={emailEnviado} aoVoltar={() => irPara("entrar")} aoReenviar={() => irPara("recuperar")} />}
            {etapa === "definir" && (
              <FormDefinir
                token={token}
                aoVoltar={() => irPara("entrar")}
                aoDefinir={() => {
                  window.history.replaceState(null, "", window.location.pathname);
                  setToken("");
                  setEtapa("entrar");
                  setSucesso(t.entrar.definidaMsg);
                }}
              />
            )}
          </section>
        </main>

        <p className="pb-1 pt-3 text-center text-xs text-[var(--text-muted)]">
          {formatar(t.entrar.direitos, { ano: new Date().getFullYear() })}
        </p>
      </div>
    </div>
  );
}

function Cabecalho({ icone, titulo, subtitulo }: { icone: string; titulo: string; subtitulo: string }) {
  return (
    <div className="mb-7 space-y-3">
      <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-50)] text-[var(--primary-600)] ring-1 ring-[var(--primary-100)] dark:text-[#60A5FA]">
        <Icon name={icone} size="2xl" />
      </span>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">{titulo}</h1>
        <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{subtitulo}</p>
      </div>
    </div>
  );
}

function FormEntrar({ aoEntrar, aviso, avisoSucesso, aoEsquecer }: { aoEntrar: () => Promise<void>; aviso: string | null; avisoSucesso: boolean; aoEsquecer: () => void }) {
  const { t } = useTextos();
  const [lembrar, setLembrar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [aEnviar, setAEnviar] = useState(false);
  const [podeReenviar, setPodeReenviar] = useState(false);
  const [aReenviar, setAReenviar] = useState(false);
  const [avisoVerificacao, setAvisoVerificacao] = useState<string | null>(null);
  const f = useFormulario({ email: "", senha: "" }, (v) => ({
    email: !v.email.trim() ? t.validacao.obrigatorio : !REGEX_EMAIL.test(v.email.trim()) ? t.validacao.email : undefined,
    senha: !v.senha ? t.validacao.obrigatorio : undefined,
  }));

  useEffect(() => {
    const guardado = localStorage.getItem(CHAVE_EMAIL);
    if (guardado) {
      f.definir("email", guardado);
      setLembrar(true);
    }
    // Só no arranque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entrar = f.submeter(async (v) => {
    setErro(null);
    setAvisoVerificacao(null);
    setPodeReenviar(false);
    setAEnviar(true);
    try {
      await comDuracaoMinima(api("/auth/login", { metodo: "POST", corpo: { email: v.email.trim(), password: v.senha }, silencioso401: true }), 600);
      if (lembrar) localStorage.setItem(CHAVE_EMAIL, v.email.trim());
      else localStorage.removeItem(CHAVE_EMAIL);
      await aoEntrar();
    } catch (e) {
      setErro(mensagemErro(e, t.comum));
      setPodeReenviar(e instanceof ErroApi && e.codigo === "EMAIL_NAO_VERIFICADO");
      setTentativa((n) => n + 1);
      // Limpa o segredo sem deixar a validação de campo vazio sobrepor a mensagem da API.
      f.reiniciar({ email: v.email.trim(), senha: "" });
    } finally {
      setAEnviar(false);
    }
  });

  async function reenviarVerificacao() {
    const email = f.valores.email.trim();
    if (!REGEX_EMAIL.test(email)) { setErro(t.validacao.email); return; }
    setAReenviar(true);
    try {
      await api('/auth/resend-verification', { metodo: 'POST', corpo: { email }, silencioso401: true });
      setAvisoVerificacao(t.entrar.verificacaoReenviada);
      setPodeReenviar(false);
    } catch (e) { setErro(mensagemErro(e, t.comum)); }
    finally { setAReenviar(false); }
  }

  return (
    <form onSubmit={entrar} onChange={() => { setErro(null); setPodeReenviar(false); setAvisoVerificacao(null); }} noValidate className="space-y-5">
      <Cabecalho icone="waving_hand" titulo={t.entrar.titulo} subtitulo={t.entrar.subtitulo} />
      {aviso && !erro && <Alert tone={avisoSucesso ? "success" : "info"} title={aviso} />}
      {avisoVerificacao && <Alert tone="success" title={avisoVerificacao} />}
      {erro && <div key={tentativa} className="pm-abanar"><Alert tone="danger" title={erro} /></div>}
      {podeReenviar && <button type="button" disabled={aReenviar} onClick={() => void reenviarVerificacao()} className="text-sm font-medium text-[var(--primary-500)] hover:underline disabled:opacity-60">{aReenviar ? t.comum.aProcessar : t.entrar.reenviarVerificacao}</button>}
      <Input
        {...f.campo("email")}
        type="email"
        label={t.entrar.email}
        placeholder={t.entrar.emailPh}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus
        required
        leftIcon={<Icon name="mail" size="md" />}
      />
      <CampoSenha {...f.campo("senha")} label={t.entrar.senha} placeholder={t.entrar.senhaPh} required />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Checkbox label={t.entrar.lembrar} checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
        <button type="button" onClick={aoEsquecer} className="text-sm font-medium text-[var(--primary-500)] hover:underline dark:text-[var(--primary-400)]">
          {t.entrar.esqueceu}
        </button>
      </div>
      <Button type="submit" size="lg" fullWidth loading={aEnviar} rightIcon={!aEnviar ? <Icon name="arrow_forward" size="md" /> : undefined}>
        {aEnviar ? t.entrar.aEntrar : t.entrar.entrar}
      </Button>
    </form>
  );
}

function FormRecuperar({ aoVoltar, aoEnviar }: { aoVoltar: () => void; aoEnviar: (email: string) => void }) {
  const { t } = useTextos();
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);
  const f = useFormulario({ email: typeof window !== "undefined" ? localStorage.getItem(CHAVE_EMAIL) ?? "" : "" }, (v) => ({
    email: !v.email.trim() ? t.validacao.obrigatorio : !REGEX_EMAIL.test(v.email.trim()) ? t.validacao.email : undefined,
  }));

  const enviar = f.submeter(async (v) => {
    setErro(null);
    setAEnviar(true);
    try {
      await comDuracaoMinima(api("/auth/forgot-password", { metodo: "POST", corpo: { email: v.email.trim() }, silencioso401: true }));
      aoEnviar(v.email.trim());
    } catch (e) {
      setErro(mensagemErro(e, t.comum));
    } finally {
      setAEnviar(false);
    }
  });

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <Cabecalho icone="lock_reset" titulo={t.entrar.recuperarTitulo} subtitulo={t.entrar.recuperarSub} />
      {erro && <Alert tone="danger" title={erro} />}
      <Input {...f.campo("email")} type="email" label={t.entrar.email} placeholder={t.entrar.emailPh} autoComplete="username" autoFocus required leftIcon={<Icon name="mail" size="md" />} />
      <Button type="submit" size="lg" fullWidth loading={aEnviar} leftIcon={!aEnviar ? <Icon name="send" size="md" /> : undefined}>
        {aEnviar ? t.entrar.aEnviar : t.entrar.enviarLink}
      </Button>
      <BotaoVoltar aoVoltar={aoVoltar} />
    </form>
  );
}

function EmailEnviado({ email, aoVoltar, aoReenviar }: { email: string; aoVoltar: () => void; aoReenviar: () => void }) {
  const { t } = useTextos();
  return (
    <div className="space-y-6 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)] ring-8 ring-[var(--status-success-bg)]/50">
        <Icon name="mark_email_read" size="3xl" />
      </span>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t.entrar.enviadoTitulo}</h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{formatar(t.entrar.enviadoMsg, { email })}</p>
      </div>
      <Button size="lg" fullWidth onClick={aoVoltar} leftIcon={<Icon name="login" size="md" />}>{t.entrar.voltarEntrar}</Button>
      <button type="button" onClick={aoReenviar} className="text-sm font-medium text-[var(--primary-500)] hover:underline dark:text-[var(--primary-400)]">
        {t.entrar.reenviar}
      </button>
    </div>
  );
}

function FormDefinir({ token, aoVoltar, aoDefinir }: { token: string; aoVoltar: () => void; aoDefinir: () => void }) {
  const { t } = useTextos();
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);
  const f = useFormulario({ senha: "", confirmar: "" }, (v) => ({
    senha: !v.senha ? t.validacao.obrigatorio : !avaliarSenha(v.senha).aceite ? t.validacao.senhaFraca : undefined,
    confirmar: !v.confirmar ? t.validacao.obrigatorio : v.confirmar !== v.senha ? t.validacao.senhasDiferentes : undefined,
  }));

  const definir = f.submeter(async (v) => {
    setErro(null);
    setAEnviar(true);
    try {
      await comDuracaoMinima(api("/auth/reset-password", { metodo: "POST", corpo: { token, password: v.senha }, silencioso401: true }));
      aoDefinir();
    } catch (e) {
      setErro(mensagemErro(e, t.comum));
    } finally {
      setAEnviar(false);
    }
  });

  return (
    <form onSubmit={definir} noValidate className="space-y-5">
      <Cabecalho icone="password" titulo={t.entrar.definirTitulo} subtitulo={t.entrar.definirSub} />
      {erro && <Alert tone="danger" title={erro} />}
      <CampoSenha {...f.campo("senha")} label={t.entrar.novaSenha} autoComplete="new-password" autoFocus required />
      <MedidorSenha senha={f.valores.senha} />
      <CampoSenha {...f.campo("confirmar")} label={t.entrar.confirmarSenha} autoComplete="new-password" required />
      <Button type="submit" size="lg" fullWidth loading={aEnviar} leftIcon={!aEnviar ? <Icon name="check" size="md" /> : undefined}>
        {aEnviar ? t.entrar.aDefinir : t.entrar.definir}
      </Button>
      <BotaoVoltar aoVoltar={aoVoltar} />
    </form>
  );
}

function BotaoVoltar({ aoVoltar }: { aoVoltar: () => void }) {
  const { t } = useTextos();
  return (
    <button type="button" onClick={aoVoltar} className="mx-auto flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary-500)]">
      <Icon name="arrow_back" size="md" />
      {t.entrar.voltarEntrar}
    </button>
  );
}
