"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback/Alert";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import { useToast } from "@/components/ui/feedback/Toast";
import { Input } from "@/components/ui/forms/Input";
import { Textarea } from "@/components/ui/forms/Textarea";
import Icon from "@/components/ui/Icon";
import { Modal } from "@/components/ui/modals/Modal";
import { api, comDuracaoMinima, ErroApi, mensagemErro } from "@/lib/api/cliente";
import type { Papel, Permissao } from "@/lib/api/tipos";
import { cn } from "@/lib/cn";
import { REGEX_CODIGO_PAPEL } from "@/lib/formularios/validacao";
import { useFormulario } from "@/lib/formularios/useFormulario";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";

const ID_FORM = "form-perfil";

interface Props {
  aberto: boolean;
  /** null = novo perfil. */
  papel: Papel | null;
  catalogo: Permissao[];
  aoFechar: () => void;
  aoGuardar: () => void;
}

/** Sugestão de código a partir do nome ("Gestor de Projectos" → "gestor.de.projectos"). */
function sugerirCodigo(nome: string): string {
  return nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, ".").replace(/^[.\d]+|\.+$/g, "").slice(0, 60);
}

/** Criar ou editar um perfil. As regras finais (código único, perfil de sistema…) são da procedure. */
export function FormularioPerfil({ aberto, papel, catalogo, aoFechar, aoGuardar }: Props) {
  const { t } = useTextos();
  const { push } = useToast();
  const novo = papel === null;
  const sistema = papel?.sistema ?? false;
  const [permissoes, setPermissoes] = useState<string[]>([]);
  const [erroPermissoes, setErroPermissoes] = useState<string | null>(null);
  const [codigoManual, setCodigoManual] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [pendente, setPendente] = useState<{ nome: string; codigo: string; descricao: string } | null>(null);

  const f = useFormulario({ codigo: "", nome: "", descricao: "" }, (v) => ({
    codigo: !novo ? undefined : !v.codigo.trim() ? t.validacao.obrigatorio : !REGEX_CODIGO_PAPEL.test(v.codigo.trim()) ? t.validacao.codigo : undefined,
    nome: !v.nome.trim() ? t.validacao.obrigatorio : v.nome.trim().length < 2 || v.nome.trim().length > 100 ? formatar(t.validacao.nome, { n: 100 }) : undefined,
    descricao: v.descricao.trim().length > 300 ? formatar(t.validacao.textoLongo, { n: 300 }) : undefined,
  }));

  useEffect(() => {
    if (!aberto) return;
    setErro(null);
    setErroPermissoes(null);
    setCodigoManual(false);
    setPendente(null);
    setPermissoes(papel?.permissoes ?? []);
    f.reiniciar({ codigo: papel?.codigo ?? "", nome: papel?.nome ?? "", descricao: papel?.descricao ?? "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, papel]);

  const grupos = catalogo.reduce<Record<string, Permissao[]>>((acc, p) => {
    (acc[p.grupo] ??= []).push(p);
    return acc;
  }, {});
  const permissoesAlteradas = !novo && [...permissoes].sort().join() !== [...(papel?.permissoes ?? [])].sort().join();

  function alternar(codigo: string, marcar: boolean) {
    setErroPermissoes(null);
    setPermissoes((ps) => (marcar ? Array.from(new Set([...ps, codigo])) : ps.filter((p) => p !== codigo)));
  }

  async function gravar(v: { nome: string; codigo: string; descricao: string }) {
    setErro(null);
    setAGuardar(true);
    try {
      if (!papel) {
        await comDuracaoMinima(api("/roles", { metodo: "POST", corpo: { codigo: v.codigo.trim(), nome: v.nome.trim(), descricao: v.descricao.trim(), permissoes } }));
        push("success", formatar(t.perfis.tCriado, { nome: v.nome.trim() }));
      } else {
        // Nos perfis de sistema as permissões não se enviam: são fixas (a API recusaria).
        await comDuracaoMinima(api(`/roles/${papel.id}`, { metodo: "PUT", corpo: { nome: v.nome.trim(), descricao: v.descricao.trim(), ...(sistema ? {} : { permissoes }) } }));
        push("success", formatar(t.perfis.tGuardado, { nome: v.nome.trim() }));
      }
      setPendente(null);
      aoGuardar();
    } catch (e) {
      setPendente(null);
      if (e instanceof ErroApi && e.codigo === "PERMISSOES_OBRIGATORIAS") { setErroPermissoes(e.message); return; }
      const marcado = f.aplicarErroApi(e, t.validacao.invalido, { CODIGO_EM_USO: "codigo", NOME_EM_USO: "nome" });
      setErro(marcado ? t.validacao.corrigir : mensagemErro(e, t.comum));
    } finally {
      setAGuardar(false);
    }
  }

  const submeter = f.submeter(async (v) => {
    if (!sistema && permissoes.length === 0) {
      setErroPermissoes(t.validacao.permissoes);
      return;
    }
    // Criar ou guardar pede sempre confirmação (a mensagem avisa se o perfil já está em uso).
    setPendente(v);
  });
  const emUso = Boolean(papel && papel.totalUtilizadores > 0);

  const podeGuardar = novo || f.alterado || permissoesAlteradas;

  return (
    <>
      <Modal
        open={aberto}
        onClose={aGuardar ? undefined : aoFechar}
        title={novo ? t.perfis.novo : t.perfis.editar}
        description={papel ? papel.codigo : undefined}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={aoFechar} disabled={aGuardar}>{t.comum.cancelar}</Button>
            <Button type="submit" form={ID_FORM} loading={aGuardar && !pendente} disabled={!podeGuardar} leftIcon={!aGuardar ? <Icon name="check" size="md" /> : undefined}>
              {aGuardar ? t.comum.aGuardar : t.comum.guardar}
            </Button>
          </>
        }
      >
        <form id={ID_FORM} onSubmit={submeter} noValidate className="space-y-5 px-6 py-5">
          {erro && <Alert tone="danger" title={erro} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              {...f.campo("nome")}
              onChange={(e) => {
                f.definir("nome", e.target.value);
                if (novo && !codigoManual) f.definir("codigo", sugerirCodigo(e.target.value));
              }}
              label={t.perfis.nome}
              placeholder={t.perfis.nomePh}
              required
              autoFocus
              maxLength={100}
              leftIcon={<Icon name="label" size="md" />}
            />
            <Input
              {...f.campo("codigo")}
              onChange={(e) => { setCodigoManual(true); f.definir("codigo", e.target.value.toLowerCase()); }}
              label={t.perfis.codigo}
              placeholder={t.perfis.codigoPh}
              hint={novo ? t.perfis.codigoAjuda : undefined}
              disabled={!novo}
              required={novo}
              maxLength={60}
              spellCheck={false}
              className="font-mono"
              leftIcon={<Icon name="tag" size="md" />}
            />
          </div>

          <div className="space-y-1">
            <Textarea {...f.campo("descricao")} label={t.perfis.descricaoCampo} placeholder={t.perfis.descricaoPh} rows={3} maxLength={300} />
            <p className="text-right text-xs text-[var(--text-muted)]">{f.valores.descricao.length}/300</p>
          </div>

          <fieldset className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="flex items-center gap-2 text-sm font-semibold">
                <Icon name="key" size="md" className="text-[var(--text-muted)]" />{t.perfis.permissoes}
              </legend>
              <span className="text-xs text-[var(--text-muted)]">
                {formatar(t.perfis.seleccionadas, { n: permissoes.length, total: catalogo.length })}
              </span>
            </div>

            {sistema && <Alert tone="info" title={t.perfis.sistemaAviso} />}
            {erroPermissoes && <p role="alert" className="pm-abanar text-xs font-medium text-[var(--text-danger)]">{erroPermissoes}</p>}

            <div className={cn("grid gap-3 sm:grid-cols-2", erroPermissoes && "rounded-[var(--radius-md)] ring-2 ring-[var(--status-danger)]/30")}>
              {Object.entries(grupos).map(([grupo, lista]) => {
                const marcadas = lista.filter((p) => permissoes.includes(p.codigo)).length;
                const todas = marcadas === lista.length;
                return (
                  <div key={grupo} className="rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <label className={cn("flex items-center justify-between gap-2 border-b border-[var(--border-color)] px-3 py-2.5", !sistema && "cursor-pointer")}>
                      <span className="text-sm font-semibold">{t.perfis.grupos[grupo] ?? grupo}</span>
                      <span className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        {t.perfis.seleccionarTodas}
                        <input
                          type="checkbox"
                          disabled={sistema}
                          checked={todas}
                          ref={(el) => { if (el) el.indeterminate = marcadas > 0 && !todas; }}
                          onChange={(e) => lista.forEach((p) => alternar(p.codigo, e.target.checked))}
                          className="h-4 w-4 cursor-pointer accent-[var(--primary-500)] disabled:cursor-not-allowed"
                        />
                      </span>
                    </label>
                    <ul className="space-y-0.5 p-2">
                      {lista.map((p) => (
                        <li key={p.codigo}>
                          <label className={cn("flex items-start gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 transition-colors", sistema ? "opacity-75" : "cursor-pointer hover:bg-[var(--bg-primary)]")}>
                            <input
                              type="checkbox"
                              disabled={sistema}
                              checked={permissoes.includes(p.codigo)}
                              onChange={(e) => alternar(p.codigo, e.target.checked)}
                              className="mt-0.5 h-4 w-4 cursor-pointer accent-[var(--primary-500)] disabled:cursor-not-allowed"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm">{t.perfis.nomesPermissoes[p.codigo] ?? p.nome}</span>
                              <span className="block font-mono text-2xs text-[var(--text-muted)]">{p.codigo}</span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </fieldset>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendente)}
        title={novo ? t.perfis.cCriarTitulo : t.perfis.cGuardarTitulo}
        message={novo
          ? formatar(t.perfis.cCriarMsg, { nome: pendente?.nome.trim() ?? "", n: permissoes.length })
          : formatar(emUso ? t.perfis.cGuardarMsg : t.perfis.cGuardarSimplesMsg, { nome: papel?.nome ?? "", n: papel?.totalUtilizadores ?? 0 })}
        confirmLabel={novo ? t.comum.criar : t.comum.guardar}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aGuardar}
        variant={emUso ? "warning" : "default"}
        onCancel={() => setPendente(null)}
        onConfirm={async () => { if (pendente) await gravar(pendente); }}
      />
    </>
  );
}
