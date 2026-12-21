"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BarraFiltros, FiltroSelect } from "@/components/partilhado/BarraFiltros";
import { EstadoLista } from "@/components/partilhado/EstadoLista";
import { CartaoGrelha } from "@/components/listas/CartaoGrelha";
import { CartaoLista } from "@/components/listas/CartaoLista";
import type { DescricaoItem } from "@/components/listas/tipos";
import { Button } from "@/components/ui/buttons/Button";
import { ConfirmDialog, type ConfirmVariant } from "@/components/ui/feedback/ConfirmDialog";
import { useToast } from "@/components/ui/feedback/Toast";
import Icon from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/layout/PageHeader";
import { Modal } from "@/components/ui/modals/Modal";
import { api, comDuracaoMinima, mensagemErro } from "@/lib/api/cliente";
import type { OpcaoPapel, Pagina, Utilizador } from "@/lib/api/tipos";
import { cn } from "@/lib/cn";
import { tempoRelativo, formatarData } from "@/lib/formatar";
import { formatar } from "@/lib/i18n/dicionarios";
import { useTextos } from "@/lib/i18n/cliente";
import { useAtrasado } from "@/lib/lista/useAtrasado";
import { useModoVista } from "@/lib/lista/useModoVista";
import { useSessao } from "@/lib/sessao";
import { FormularioUtilizador } from "./FormularioUtilizador";

const LIMITE = 12;
// "estado" junta o estado da conta e a eliminação (são mutuamente exclusivos): "" | ACTIVO | SUSPENSO | ELIMINADO.
const FILTROS_INICIAIS = { estado: "", papelId: "", departamento: "", ordem: "NOME" };
type Filtros = typeof FILTROS_INICIAIS;
/** Converte o filtro único de estado nos parâmetros da API (estado da conta + eliminação). */
function parametrosEstado(estado: string): { estado: string; eliminado: string } {
  if (estado === "ELIMINADO") return { estado: "", eliminado: "SIM" };
  if (estado) return { estado, eliminado: "NAO" }; // activos/suspensos não incluem eliminados
  return { estado: "", eliminado: "TODOS" };
}

type TipoConfirmacao = "suspender" | "reactivar" | "eliminar" | "restaurar";

/** Utilizadores: pesquisa, filtros (estado, perfil, departamento), ordenação, paginação e gestão. */
export function PaginaUtilizadores() {
  const { t, idioma } = useTextos();
  const { push } = useToast();
  const { conta, pode } = useSessao();
  const podeGerir = pode("users.write");
  const [vista, setVista] = useModoVista("utilizadores");

  const [busca, setBusca] = useState("");
  const buscaAtrasada = useAtrasado(busca.trim(), 350);
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIAIS);
  const [pagina, setPagina] = useState(1);

  const [dados, setDados] = useState<Pagina<Utilizador> | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [papeis, setPapeis] = useState<OpcaoPapel[]>([]);
  const [departamentos, setDepartamentos] = useState<string[]>([]);

  const [formulario, setFormulario] = useState<{ aberto: boolean; utilizador: Utilizador | null }>({ aberto: false, utilizador: null });
  const [detalhe, setDetalhe] = useState<Utilizador | null>(null);
  const [confirmacao, setConfirmacao] = useState<{ tipo: TipoConfirmacao; utilizador: Utilizador } | null>(null);
  const pedido = useRef(0);

  const carregarLista = useCallback(async () => {
    const id = ++pedido.current;
    setACarregar(true);
    setErro(null);
    try {
      const r = await api<Pagina<Utilizador>>("/users", {
        consulta: {
          pagina, limite: LIMITE, busca: buscaAtrasada, ...parametrosEstado(filtros.estado),
          papelId: filtros.papelId, departamento: filtros.departamento, ordem: filtros.ordem,
        },
      });
      if (id !== pedido.current) return; // chegou um pedido mais recente
      // Se a página ficou vazia (ex.: depois de eliminar o último), recua uma página.
      if (r.itens.length === 0 && pagina > 1) { setPagina(pagina - 1); return; }
      setDados(r);
    } catch (e) {
      if (id === pedido.current) { setErro(mensagemErro(e, t.comum)); setDados(null); }
    } finally {
      if (id === pedido.current) setACarregar(false);
    }
  }, [pagina, buscaAtrasada, filtros, t.comum]);

  const carregarApoio = useCallback(async () => {
    const [p, d] = await Promise.allSettled([
      api<OpcaoPapel[]>("/roles/options"),
      api<string[]>("/users/departments"),
    ]);
    if (p.status === "fulfilled") setPapeis(p.value);
    if (d.status === "fulfilled") setDepartamentos(d.value);
  }, []);

  useEffect(() => { void carregarLista(); }, [carregarLista]);
  useEffect(() => { void carregarApoio(); }, [carregarApoio]);
  // A pesquisa (com atraso) volta à primeira página; os filtros fazem-no em mudarFiltro.
  useEffect(() => { setPagina(1); }, [buscaAtrasada]);

  const recarregarTudo = () => { void carregarLista(); void carregarApoio(); };
  const mudarFiltro = (k: keyof Filtros, v: string) => { setFiltros((f) => ({ ...f, [k]: v })); setPagina(1); };
  const limparFiltros = () => { setBusca(""); setFiltros(FILTROS_INICIAIS); setPagina(1); };
  const activos = [filtros.estado, filtros.papelId, filtros.departamento].filter(Boolean).length + (filtros.ordem !== "NOME" ? 1 : 0);

  async function confirmar() {
    if (!confirmacao) return;
    const { tipo, utilizador: u } = confirmacao;
    try {
      if (tipo === "eliminar") await comDuracaoMinima(api(`/users/${u.id}`, { metodo: "DELETE" }));
      else if (tipo === "restaurar") await comDuracaoMinima(api(`/users/${u.id}/restore`, { metodo: "POST" }));
      else await comDuracaoMinima(api(`/users/${u.id}/status`, { metodo: "POST", corpo: { estado: tipo === "suspender" ? "SUSPENSO" : "ACTIVO" } }));
      const msg = { suspender: t.utilizadores.tSuspenso, reactivar: t.utilizadores.tReactivado, eliminar: t.utilizadores.tEliminado, restaurar: t.utilizadores.tRestaurado }[tipo];
      push("success", formatar(msg, { nome: u.nome }));
      setConfirmacao(null);
      recarregarTudo();
    } catch (e) {
      push("danger", mensagemErro(e, t.comum));
      setConfirmacao(null);
    }
  }

  function descrever(u: Utilizador): DescricaoItem {
    const eu = u.id === conta.id;
    const accoes: DescricaoItem["accoes"] = [];
    if (podeGerir && !u.eliminado) {
      accoes.push({ chave: "editar", rotulo: t.accoes.editar, icone: "edit", aoClicar: () => setFormulario({ aberto: true, utilizador: u }) });
      if (!eu) {
        accoes.push(u.estado === "ACTIVO"
          ? { chave: "suspender", rotulo: t.accoes.suspender, icone: "person_off", tom: "aviso", aoClicar: () => setConfirmacao({ tipo: "suspender", utilizador: u }) }
          : { chave: "reactivar", rotulo: t.accoes.reactivar, icone: "how_to_reg", tom: "sucesso", aoClicar: () => setConfirmacao({ tipo: "reactivar", utilizador: u }) });
        accoes.push({ chave: "eliminar", rotulo: t.accoes.eliminar, icone: "delete", tom: "perigo", separar: true, aoClicar: () => setConfirmacao({ tipo: "eliminar", utilizador: u }) });
      }
    }
    if (podeGerir && u.eliminado) {
      accoes.push({ chave: "restaurar", rotulo: t.accoes.restaurar, icone: "restore_from_trash", tom: "sucesso", aoClicar: () => setConfirmacao({ tipo: "restaurar", utilizador: u }) });
    }
    const funcao = [u.cargo, u.departamento].filter(Boolean).join(" · ");
    return {
      id: u.id,
      titulo: eu ? `${u.nome} (${t.utilizadores.voce})` : u.nome,
      subtitulo: u.email,
      detalhes: [
        funcao || t.comum.nenhum,
        u.papel?.nome ?? t.utilizadores.semPerfil,
        u.eliminado
          ? formatar(t.utilizadores.eliminadoEm, { data: formatarData(u.eliminadoEm, idioma) })
          : u.ultimoAcessoEm ? formatar(t.utilizadores.ultimoAcesso, { data: tempoRelativo(u.ultimoAcessoEm, idioma) }) : t.utilizadores.nuncaEntrou,
      ],
      icone: u.eliminado ? "person_remove" : u.estado === "ACTIVO" ? "person" : "person_off",
      semente: u.id,
      etiqueta: u.papel?.nome,
      estado: u.eliminado
        ? { rotulo: t.estados.ELIMINADO, tom: "perigo" }
        : { rotulo: t.estados[u.estado], tom: u.estado === "ACTIVO" ? "sucesso" : "aviso" },
      esbatido: u.eliminado || u.estado === "SUSPENSO",
      rodape: formatar(t.utilizadores.criadoEm, { data: formatarData(u.criadoEm, idioma) }),
      accoes,
      aoAbrir: () => setDetalhe(u),
    };
  }

  const itens = dados?.itens ?? [];
  const c = confirmacao;
  const textosConfirmacao: Record<TipoConfirmacao, { titulo: string; msg: string; rotulo: string; variante: ConfirmVariant }> = {
    suspender: { titulo: t.utilizadores.cSuspenderTitulo, msg: t.utilizadores.cSuspenderMsg, rotulo: t.accoes.suspender, variante: "warning" },
    reactivar: { titulo: t.utilizadores.cReactivarTitulo, msg: t.utilizadores.cReactivarMsg, rotulo: t.accoes.reactivar, variante: "success" },
    eliminar: { titulo: t.utilizadores.cEliminarTitulo, msg: t.utilizadores.cEliminarMsg, rotulo: t.accoes.eliminar, variante: "danger" },
    restaurar: { titulo: t.utilizadores.cRestaurarTitulo, msg: t.utilizadores.cRestaurarMsg, rotulo: t.accoes.restaurar, variante: "info" },
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.utilizadores.titulo}
        description={t.utilizadores.descricao}
        actions={podeGerir && (
          <Button onClick={() => setFormulario({ aberto: true, utilizador: null })} leftIcon={<Icon name="person_add" size="md" />}>
            {t.utilizadores.novo}
          </Button>
        )}
      />

      <BarraFiltros
        busca={busca}
        aoBuscar={setBusca}
        placeholder={t.utilizadores.pesquisarPh}
        activos={activos}
        aoLimpar={limparFiltros}
        resultado={dados ? formatar(t.lista.resultados, { n: itens.length, total: dados.total }) : undefined}
        filtros={
          <>
            <FiltroSelect rotulo={t.utilizadores.filtroEstado} icone="toggle_on" valor={filtros.estado} aoMudar={(v) => mudarFiltro("estado", v)} opcoes={[
              { valor: "", rotulo: `${t.utilizadores.filtroEstado}: ${t.lista.todos}` },
              { valor: "ACTIVO", rotulo: t.estados.ACTIVO },
              { valor: "SUSPENSO", rotulo: t.estados.SUSPENSO },
              { valor: "ELIMINADO", rotulo: t.estados.ELIMINADO },
            ]} />
            <FiltroSelect rotulo={t.utilizadores.filtroPerfil} icone="admin_panel_settings" valor={filtros.papelId} aoMudar={(v) => mudarFiltro("papelId", v)} opcoes={[
              { valor: "", rotulo: `${t.utilizadores.filtroPerfil}: ${t.lista.todos}` },
              { valor: "0", rotulo: t.utilizadores.semPerfil },
              ...papeis.map((p) => ({ valor: String(p.id), rotulo: p.nome })),
            ]} />
            <FiltroSelect rotulo={t.utilizadores.filtroDepartamento} icone="apartment" valor={filtros.departamento} aoMudar={(v) => mudarFiltro("departamento", v)} opcoes={[
              { valor: "", rotulo: `${t.utilizadores.filtroDepartamento}: ${t.lista.todos}` },
              ...departamentos.map((d) => ({ valor: d, rotulo: d })),
            ]} />
            <FiltroSelect rotulo={t.utilizadores.ordenar} icone="sort" valor={filtros.ordem === "NOME" ? "" : filtros.ordem} aoMudar={(v) => mudarFiltro("ordem", v || "NOME")} opcoes={[
              { valor: "", rotulo: t.utilizadores.ordemNome },
              { valor: "RECENTES", rotulo: t.utilizadores.ordemRecentes },
              { valor: "ACESSO", rotulo: t.utilizadores.ordemAcesso },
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
        aoTentarNovamente={() => void carregarLista()}
        aoLimparFiltros={limparFiltros}
        vazio={{
          icone: "group_add", titulo: t.utilizadores.vazio, dica: t.utilizadores.vazioDica,
          accao: podeGerir ? <Button onClick={() => setFormulario({ aberto: true, utilizador: null })} leftIcon={<Icon name="person_add" size="md" />}>{t.utilizadores.novo}</Button> : undefined,
        }}
        grelha={vista === "grelha"}
        pagina={dados?.pagina ?? pagina}
        totalPaginas={dados?.totalPaginas ?? 1}
        aoMudarPagina={setPagina}
      >
        {vista === "lista"
          ? <div className="grid gap-3">{itens.map((u) => <CartaoLista key={u.id} item={descrever(u)} />)}</div>
          : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{itens.map((u) => <CartaoGrelha key={u.id} item={descrever(u)} />)}</div>}
      </EstadoLista>

      <FormularioUtilizador
        aberto={formulario.aberto}
        utilizador={formulario.utilizador}
        proprio={formulario.utilizador?.id === conta.id}
        papeis={papeis}
        departamentos={departamentos}
        aoFechar={() => setFormulario({ aberto: false, utilizador: null })}
        aoGuardar={() => { setFormulario({ aberto: false, utilizador: null }); recarregarTudo(); }}
      />

      <Modal open={Boolean(detalhe)} onClose={() => setDetalhe(null)} title={detalhe?.nome} description={detalhe?.email} size="lg" footer={<><Button variant="secondary" onClick={() => { if (detalhe) setFormulario({ aberto: true, utilizador: detalhe }); setDetalhe(null); }} disabled={!podeGerir || Boolean(detalhe?.eliminado)} leftIcon={<Icon name="edit" size="sm" />}>{t.accoes.editar}</Button><Button onClick={() => setDetalhe(null)}>{t.comum.fechar}</Button></>}>
        {detalhe && <dl className="grid grid-cols-2 gap-5 px-6 py-5 text-sm">{[[t.utilizadores.telefone, detalhe.telefone], [t.utilizadores.cargo, detalhe.cargo], [t.utilizadores.departamento, detalhe.departamento], [t.utilizadores.perfil, detalhe.papel?.nome], [t.utilizadores.estado, detalhe.eliminado ? t.estados.ELIMINADO : t.estados[detalhe.estado]], [t.utilizadores.ultimoAcesso, detalhe.ultimoAcessoEm ? tempoRelativo(detalhe.ultimoAcessoEm, idioma) : t.utilizadores.nuncaEntrou]].map(([k,v]) => <div key={k}><dt className="text-[var(--text-muted)]">{k}</dt><dd className="mt-1 font-medium">{v || "—"}</dd></div>)}</dl>}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(c)}
        title={c ? textosConfirmacao[c.tipo].titulo : undefined}
        message={c ? formatar(textosConfirmacao[c.tipo].msg, { nome: c.utilizador.nome }) : ""}
        confirmLabel={c ? textosConfirmacao[c.tipo].rotulo : undefined}
        cancelLabel={t.comum.cancelar}
        processingLabel={t.comum.aProcessar}
        variant={c ? textosConfirmacao[c.tipo].variante : "default"}
        onCancel={() => setConfirmacao(null)}
        onConfirm={confirmar}
      />
    </div>
  );
}

/** Botões lista/grelha. */
export function AlternarVista({ vista, aoMudar }: { vista: "lista" | "grelha"; aoMudar: (v: "lista" | "grelha") => void }) {
  const { t } = useTextos();
  const botao = (v: "lista" | "grelha", icone: string, rotulo: string) => (
    <button
      type="button"
      onClick={() => aoMudar(v)}
      aria-pressed={vista === v}
      aria-label={rotulo}
      title={rotulo}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border transition-colors",
        vista === v
          ? "border-[var(--primary-400)] bg-[var(--primary-50)] text-[var(--primary-600)] dark:text-[#60A5FA]"
          : "border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]",
      )}
    >
      <Icon name={icone} size="lg" />
    </button>
  );
  return (
    <div role="group" aria-label={t.lista.modoVista} className="flex gap-1">
      {botao("lista", "view_list", t.lista.vistaLista)}
      {botao("grelha", "grid_view", t.lista.vistaGrelha)}
    </div>
  );
}

