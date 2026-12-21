"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BarraFiltros, FiltroSelect } from "@/components/partilhado/BarraFiltros";
import { EstadoLista } from "@/components/partilhado/EstadoLista";
import { Button } from "@/components/ui/buttons/Button";
import { ConfirmDialog } from "@/components/ui/feedback/ConfirmDialog";
import { Modal } from "@/components/ui/modals/Modal";
import { useToast } from "@/components/ui/feedback/Toast";
import Icon from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/layout/PageHeader";
import { api, comDuracaoMinima, mensagemErro } from "@/lib/api/cliente";
import type { Pagina, Papel, Permissao } from "@/lib/api/tipos";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";
import { useAtrasado } from "@/lib/lista/useAtrasado";
import { useSessao } from "@/lib/sessao";
import { useModoVista } from "@/lib/lista/useModoVista";
import { AlternarVista } from "@/components/utilizadores/PaginaUtilizadores";
import { FormularioPerfil } from "./FormularioPerfil";
import { CartaoLista } from "@/components/listas/CartaoLista";
import { CartaoGrelha } from "@/components/listas/CartaoGrelha";
import type { DescricaoItem } from "@/components/listas/tipos";

const LIMITE = 9;

/** Perfis e permissões: pesquisa e filtros (aplicados pela API), paginação, criação, edição e eliminação. */
export function PaginaPerfis() {
  const { t } = useTextos();
  const { push } = useToast();
  const { pode } = useSessao();
  const podeGerir = pode("roles.write");
  const [vista, setVista] = useModoVista("perfis");

  const [busca, setBusca] = useState("");
  const buscaAtrasada = useAtrasado(busca.trim(), 350);
  const [tipo, setTipo] = useState("");
  const [permissao, setPermissao] = useState("");
  const [pagina, setPagina] = useState(1);

  const [dados, setDados] = useState<Pagina<Papel> | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [catalogo, setCatalogo] = useState<Permissao[]>([]);
  const [formulario, setFormulario] = useState<{ aberto: boolean; papel: Papel | null }>({ aberto: false, papel: null });
  const [aEliminar, setAEliminar] = useState<Papel | null>(null);
  const [detalhe, setDetalhe] = useState<Papel | null>(null);
  const pedido = useRef(0);

  const carregar = useCallback(async () => {
    const id = ++pedido.current;
    setACarregar(true);
    setErro(null);
    try {
      const r = await api<Pagina<Papel>>("/roles", { consulta: { pagina, limite: LIMITE, busca: buscaAtrasada, tipo, permissao } });
      if (id !== pedido.current) return;
      if (r.itens.length === 0 && pagina > 1) { setPagina(pagina - 1); return; }
      setDados(r);
    } catch (e) {
      if (id === pedido.current) { setErro(mensagemErro(e, t.comum)); setDados(null); }
    } finally {
      if (id === pedido.current) setACarregar(false);
    }
  }, [pagina, buscaAtrasada, tipo, permissao, t.comum]);

  useEffect(() => { void carregar(); }, [carregar]);
  useEffect(() => { setPagina(1); }, [buscaAtrasada]);
  useEffect(() => {
    api<Permissao[]>("/roles/permissions").then(setCatalogo).catch(() => setCatalogo([]));
  }, []);

  const activos = [tipo, permissao].filter(Boolean).length;
  const limpar = () => { setBusca(""); setTipo(""); setPermissao(""); setPagina(1); };
  const nomePermissao = (codigo: string) => t.perfis.nomesPermissoes[codigo] ?? catalogo.find((p) => p.codigo === codigo)?.nome ?? codigo;
  const descrever = (p: Papel): DescricaoItem => ({
    id: p.id,
    titulo: p.nome,
    subtitulo: p.codigo,
    detalhes: [p.descricao || t.perfis.semDescricao, formatar(t.perfis.utilizadores, { n: p.totalUtilizadores })],
    icone: p.sistema ? "shield_lock" : "shield_person",
    semente: p.id,
    etiqueta: p.sistema ? t.perfis.sistema : t.perfis.personalizado,
    accoes: [
      { chave: "ver", rotulo: t.accoes.ver, icone: "visibility", aoClicar: () => setDetalhe(p) },
      ...(podeGerir ? [{ chave: "editar", rotulo: t.accoes.editar, icone: "edit", aoClicar: () => setFormulario({ aberto: true, papel: p }) }] : []),
      ...(podeGerir && !p.sistema ? [{ chave: "eliminar", rotulo: t.accoes.eliminar, icone: "delete", tom: "perigo" as const, separar: true, aoClicar: () => setAEliminar(p) }] : []),
    ],
    aoAbrir: () => setDetalhe(p),
  });

  async function eliminar() {
    if (!aEliminar) return;
    try {
      await comDuracaoMinima(api(`/roles/${aEliminar.id}`, { metodo: "DELETE" }));
      push("success", formatar(t.perfis.tEliminado, { nome: aEliminar.nome }));
      void carregar();
    } catch (e) {
      push("danger", mensagemErro(e, t.comum));
    } finally {
      setAEliminar(null);
    }
  }

  const itens = dados?.itens ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.perfis.titulo}
        description={t.perfis.descricao}
        actions={podeGerir && (
          <Button onClick={() => setFormulario({ aberto: true, papel: null })} leftIcon={<Icon name="add_moderator" size="md" />}>{t.perfis.novo}</Button>
        )}
      />

      <BarraFiltros
        busca={busca}
        aoBuscar={setBusca}
        placeholder={t.perfis.pesquisarPh}
        activos={activos}
        aoLimpar={limpar}
        resultado={dados ? formatar(t.lista.resultados, { n: itens.length, total: dados.total }) : undefined}
        filtros={
          <>
            <FiltroSelect rotulo={t.perfis.filtroTipo} icone="category" valor={tipo} aoMudar={(v) => { setTipo(v); setPagina(1); }} opcoes={[
              { valor: "", rotulo: `${t.perfis.filtroTipo}: ${t.lista.todos}` },
              { valor: "SISTEMA", rotulo: t.perfis.sistema },
              { valor: "PERSONALIZADO", rotulo: t.perfis.personalizado },
            ]} />
            <FiltroSelect rotulo={t.perfis.filtroPermissao} icone="key" valor={permissao} aoMudar={(v) => { setPermissao(v); setPagina(1); }} opcoes={[
              { valor: "", rotulo: `${t.perfis.filtroPermissao}: ${t.lista.todos}` },
              ...catalogo.map((p) => ({ valor: p.codigo, rotulo: nomePermissao(p.codigo) })),
            ]} />
          </>
        }
        extra={<AlternarVista vista={vista} aoMudar={setVista} />}
      />

      <EstadoLista
        aCarregar={aCarregar}
        erro={erro}
        quantidade={itens.length}
        comFiltros={activos > 0 || buscaAtrasada !== ""}
        aoTentarNovamente={() => void carregar()}
        aoLimparFiltros={limpar}
        vazio={{
          icone: "shield", titulo: t.perfis.vazio, dica: t.perfis.vazioDica,
          accao: podeGerir ? <Button onClick={() => setFormulario({ aberto: true, papel: null })} leftIcon={<Icon name="add_moderator" size="md" />}>{t.perfis.novo}</Button> : undefined,
        }}
        grelha={vista === "grelha"}
        pagina={dados?.pagina ?? pagina}
        totalPaginas={dados?.totalPaginas ?? 1}
        aoMudarPagina={setPagina}
      >
        {vista === "lista"
          ? <div className="grid gap-3">{itens.map((p) => <CartaoLista key={p.id} item={descrever(p)} />)}</div>
          : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{itens.map((p) => <CartaoGrelha key={p.id} item={descrever(p)} />)}</div>}
      </EstadoLista>

      <FormularioPerfil
        aberto={formulario.aberto}
        papel={formulario.papel}
        catalogo={catalogo}
        aoFechar={() => setFormulario({ aberto: false, papel: null })}
        aoGuardar={() => { setFormulario({ aberto: false, papel: null }); void carregar(); }}
      />
      <Modal open={Boolean(detalhe)} onClose={() => setDetalhe(null)} title={detalhe?.nome} description={detalhe?.codigo} size="lg" footer={<><Button variant="secondary" onClick={() => { if (detalhe) setFormulario({ aberto: true, papel: detalhe }); setDetalhe(null); }} disabled={!podeGerir} leftIcon={<Icon name="edit" size="sm" />}>{t.accoes.editar}</Button><Button onClick={() => setDetalhe(null)}>{t.comum.fechar}</Button></>}>
        {detalhe && <div className="px-6 py-5"><p className="text-sm text-[var(--text-secondary)]">{detalhe.descricao || t.perfis.semDescricao}</p><p className="mt-3 text-sm">{detalhe.sistema ? t.perfis.sistema : t.perfis.personalizado} · {formatar(t.perfis.utilizadores, { n: detalhe.totalUtilizadores })}</p><h3 className="mt-5 font-semibold">{t.perfis.permissoes} ({detalhe.permissoes.length})</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{detalhe.permissoes.map((c) => <li key={c} className="rounded border border-[var(--border-color)] p-2 text-sm">{nomePermissao(c)} <span className="block font-mono text-xs text-[var(--text-muted)]">{c}</span></li>)}</ul></div>}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(aEliminar)}
        title={t.perfis.cEliminarTitulo}
        message={formatar(t.perfis.cEliminarMsg, { nome: aEliminar?.nome ?? "" })}
        confirmLabel={t.accoes.eliminar}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aProcessar}
        variant="danger"
        onCancel={() => setAEliminar(null)}
        onConfirm={eliminar}
      />
    </div>
  );
}
