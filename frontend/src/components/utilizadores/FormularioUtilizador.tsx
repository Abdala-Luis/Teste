"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback/Alert";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import { useToast } from "@/components/ui/feedback/Toast";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import Icon from "@/components/ui/Icon";
import { Modal } from "@/components/ui/modals/Modal";
import { api, comDuracaoMinima, mensagemErro } from "@/lib/api/cliente";
import type { OpcaoPapel, Utilizador } from "@/lib/api/tipos";
import { REGEX_EMAIL, REGEX_TELEFONE } from "@/lib/formularios/validacao";
import { useFormulario } from "@/lib/formularios/useFormulario";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

const ID_FORM = "form-utilizador";

interface Props {
  aberto: boolean;
  /** null = novo utilizador. */
  utilizador: Utilizador | null;
  /** É a conta de quem está a editar (o perfil fica bloqueado; a API também o impede). */
  proprio: boolean;
  papeis: OpcaoPapel[];
  departamentos: string[];
  aoFechar: () => void;
  aoGuardar: () => void;
}

const vazio = { nome: "", email: "", telefone: "", cargo: "", departamento: "", papelId: "", estado: "ACTIVO" };

/** Criar ou editar um utilizador. As regras finais são da API (DTO) e da procedure. */
export function FormularioUtilizador({ aberto, utilizador, proprio, papeis, departamentos, aoFechar, aoGuardar }: Props) {
  const { t } = useTextos();
  const { push } = useToast();
  const novo = utilizador === null;
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  // Valores validados à espera de confirmação do utilizador.
  const [pendente, setPendente] = useState<typeof vazio | null>(null);

  const f = useFormulario(vazio, (v) => ({
    nome: !v.nome.trim() ? t.validacao.obrigatorio : v.nome.trim().length < 2 || v.nome.trim().length > 160 ? formatar(t.validacao.nome, { n: 160 }) : undefined,
    email: !v.email.trim() ? t.validacao.obrigatorio : !REGEX_EMAIL.test(v.email.trim()) ? t.validacao.email : undefined,
    telefone: v.telefone.trim() && !REGEX_TELEFONE.test(v.telefone.trim()) ? t.validacao.telefone : undefined,
    cargo: v.cargo.trim().length > 100 ? formatar(t.validacao.textoLongo, { n: 100 }) : undefined,
    departamento: v.departamento.trim().length > 100 ? formatar(t.validacao.textoLongo, { n: 100 }) : undefined,
  }));

  // Ao abrir, carrega os dados do utilizador (ou limpa para um novo).
  useEffect(() => {
    if (!aberto) return;
    setErro(null);
    setPendente(null);
    f.reiniciar(utilizador ? {
      ...vazio,
      nome: utilizador.nome, email: utilizador.email, telefone: utilizador.telefone ?? "", cargo: utilizador.cargo ?? "",
      departamento: utilizador.departamento ?? "", papelId: utilizador.papel ? String(utilizador.papel.id) : "",
    } : vazio);
    // f.reiniciar é estável o suficiente; só reage à abertura e ao registo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, utilizador]);

  // Submeter só valida e pede confirmação; gravar é chamado ao confirmar.
  const guardar = f.submeter(async (v) => { setErro(null); setPendente(v); });

  async function gravar(v: typeof vazio) {
    setErro(null);
    setAGuardar(true);
    const dados = {
      nome: v.nome.trim(), email: v.email.trim(), telefone: v.telefone.trim(), cargo: v.cargo.trim(),
      departamento: v.departamento.trim(), papelId: v.papelId ? Number(v.papelId) : 0,
    };
    try {
      if (!utilizador) {
        await comDuracaoMinima(api("/users", { metodo: "POST", corpo: { ...dados, estado: v.estado } }));
        push("success", formatar(t.utilizadores.tCriado, { nome: dados.nome }));
      } else {
        await comDuracaoMinima(api(`/users/${utilizador.id}`, { metodo: "PUT", corpo: dados }));
        push("success", formatar(t.utilizadores.tGuardado, { nome: dados.nome }));
      }
      setPendente(null);
      aoGuardar();
    } catch (e) {
      setPendente(null);
      // Erros de campos concretos aparecem junto ao campo; os restantes no topo do formulário.
      const marcado = f.aplicarErroApi(e, t.validacao.invalido, { EMAIL_EM_USO: "email" });
      setErro(marcado ? t.validacao.corrigir : mensagemErro(e, t.comum));
    } finally {
      setAGuardar(false);
    }
  }

  // Campos alterados (para a mensagem de confirmação de uma edição).
  const camposAlterados = (v: typeof vazio) => {
    if (!utilizador) return [];
    const antes = { nome: utilizador.nome, email: utilizador.email, telefone: utilizador.telefone ?? "", cargo: utilizador.cargo ?? "",
      departamento: utilizador.departamento ?? "", papelId: utilizador.papel ? String(utilizador.papel.id) : "" };
    const rotulos = { nome: t.utilizadores.nome, email: t.utilizadores.email, telefone: t.utilizadores.telefone, cargo: t.utilizadores.cargo,
      departamento: t.utilizadores.departamento, papelId: t.utilizadores.perfil };
    return (Object.keys(antes) as (keyof typeof antes)[]).filter((k) => v[k].trim() !== antes[k]).map((k) => rotulos[k]);
  };
  const emailMudou = Boolean(utilizador && pendente && pendente.email.trim().toLowerCase() !== utilizador.email.toLowerCase());
  const mensagemConfirmacao = !pendente ? "" : novo
    ? formatar(t.utilizadores.cCriarMsg, { nome: pendente.nome.trim(), email: pendente.email.trim() })
    : formatar(t.utilizadores.cGuardarMsg, { nome: utilizador?.nome ?? "", campos: camposAlterados(pendente).join(", ") }) + (emailMudou ? t.utilizadores.cAvisoEmail : "");

  const opcoesPapel = [{ value: "", label: t.utilizadores.semPerfil }, ...papeis.map((p) => ({ value: String(p.id), label: p.nome }))];

  return (
    <>
    <Modal
      open={aberto}
      onClose={aGuardar ? undefined : aoFechar}
      title={novo ? t.utilizadores.novo : t.utilizadores.editar}
      description={utilizador?.email}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={aoFechar} disabled={aGuardar}>{t.comum.cancelar}</Button>
          <Button type="submit" form={ID_FORM} loading={aGuardar} disabled={!novo && !f.alterado} leftIcon={!aGuardar ? <Icon name="check" size="md" /> : undefined}>
            {aGuardar ? t.comum.aGuardar : t.comum.guardar}
          </Button>
        </>
      }
    >
      <form id={ID_FORM} onSubmit={guardar} noValidate className="space-y-6 px-6 py-5">
        {erro && <Alert tone="danger" title={erro} />}

        <fieldset className="space-y-4">
          <legend className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            <Icon name="badge" size="md" />{t.utilizadores.seccaoPessoal}
          </legend>
          <Input {...f.campo("nome")} label={t.utilizadores.nome} placeholder={t.utilizadores.nomePh} required autoFocus maxLength={160} leftIcon={<Icon name="person" size="md" />} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input {...f.campo("email")} type="email" label={t.utilizadores.email} placeholder={t.utilizadores.emailPh} required maxLength={254} autoComplete="off" leftIcon={<Icon name="mail" size="md" />} />
            <Input {...f.campo("telefone")} type="tel" label={t.utilizadores.telefone} placeholder={t.utilizadores.telefonePh} maxLength={30} leftIcon={<Icon name="call" size="md" />} />
            <Input {...f.campo("cargo")} label={t.utilizadores.cargo} placeholder={t.utilizadores.cargoPh} maxLength={100} leftIcon={<Icon name="work" size="md" />} />
            <Input {...f.campo("departamento")} label={t.utilizadores.departamento} placeholder={t.utilizadores.departamentoPh} maxLength={100} list="pm-departamentos" leftIcon={<Icon name="apartment" size="md" />} />
            <datalist id="pm-departamentos">{departamentos.map((d) => <option key={d} value={d} />)}</datalist>
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-[var(--border-color)] pt-5">
          <legend className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            <Icon name="key" size="md" />{t.utilizadores.seccaoAcesso}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select {...f.campo("papelId")} label={t.utilizadores.perfil} options={opcoesPapel} disabled={proprio} />
            {novo && (
              <Select {...f.campo("estado")} label={t.utilizadores.estado} options={[{ value: "ACTIVO", label: t.estados.ACTIVO }, { value: "SUSPENSO", label: t.estados.SUSPENSO }]} />
            )}
          </div>
          {proprio && <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]"><Icon name="info" size="xs" />{t.utilizadores.proprioAjuda}</p>}

          {novo && <p className="text-sm text-[var(--text-muted)]">A senha temporária será enviada para o email indicado.</p>}
        </fieldset>
      </form>
    </Modal>

    <ConfirmDialog
      isOpen={Boolean(pendente)}
      title={novo ? t.utilizadores.cCriarTitulo : t.utilizadores.cGuardarTitulo}
      message={mensagemConfirmacao}
      confirmLabel={novo ? t.comum.criar : t.comum.guardar}
      cancelLabel={t.comum.cancelar}
      processingLabel={t.comum.aGuardar}
      variant={emailMudou ? "warning" : "default"}
      onCancel={() => setPendente(null)}
      onConfirm={async () => { if (pendente) await gravar(pendente); }}
    />
    </>
  );
}
