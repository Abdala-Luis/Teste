import type { RespostaApi } from "./tipos";

/** Erro devolvido pela API (a mensagem já vem na língua do utilizador, lida do cookie `idioma`). */
export class ErroApi extends Error {
  constructor(
    readonly codigo: string,
    mensagem: string,
    readonly estado: number,
    readonly detalhes?: unknown,
  ) {
    super(mensagem);
    this.name = "ErroApi";
  }

  /** Campos rejeitados pela validação da API (VALIDACAO_FALHOU), ex.: ["email", "telefone"]. */
  get camposInvalidos(): string[] {
    const campos = (this.detalhes as { campos?: { campo: string }[] } | undefined)?.campos;
    return Array.isArray(campos) ? campos.map((c) => c.campo) : [];
  }
}

/** Código usado quando o pedido nem chegou ao servidor (rede em baixo). */
export const SEM_LIGACAO = "SEM_LIGACAO";

/** Evento emitido quando a sessão deixa de ser válida: o ecrã volta ao login. */
export const EVENTO_SESSAO_TERMINADA = "pm:sessao-terminada";
let renovacaoActiva: Promise<boolean> | null = null;

interface Opcoes {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  corpo?: unknown;
  /** Parâmetros de consulta; valores vazios, null ou undefined são omitidos. */
  consulta?: Record<string, string | number | null | undefined>;
  /** Não anunciar o fim da sessão em 401 (usado no próprio login e no arranque). */
  silencioso401?: boolean;
}

function montarConsulta(consulta?: Opcoes["consulta"]): string {
  if (!consulta) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(consulta)) {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Chamada à API a partir do browser (via proxy /api do Next). Devolve `dados` da resposta. */
export async function api<T = unknown>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { metodo = "GET", corpo, consulta, silencioso401 = false } = opcoes;

  let r: Response;
  try {
    const url = `/api${caminho}${montarConsulta(consulta)}`;
    const executar = () => fetch(url, {
      method: metodo,
      headers: {
        ...(corpo !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(metodo !== "GET" ? csrfHeader() : {}),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
    r = await executar();
    const podeRenovar = r.status === 401 && !caminho.startsWith('/auth/login') &&
      !caminho.startsWith('/auth/refresh') && !caminho.startsWith('/auth/forgot-password') &&
      !caminho.startsWith('/auth/reset-password');
    if (podeRenovar) {
      if (!renovacaoActiva) {
        renovacaoActiva = fetch('/api/auth/refresh', {
          method: 'POST', headers: csrfHeader(), credentials: 'same-origin', cache: 'no-store',
        }).then((res) => res.ok).catch(() => false).finally(() => { renovacaoActiva = null; });
      }
      if (await renovacaoActiva) r = await executar();
    }
  } catch {
    throw new ErroApi(SEM_LIGACAO, "", 0);
  }

  const json = (await r.json().catch(() => null)) as RespostaApi<T> | null;

  if (!json) throw new ErroApi(r.ok ? "RESPOSTA_INVALIDA" : "ERRO_INTERNO", "", r.status);
  if (!json.sucesso) {
    if (r.status === 401 && !silencioso401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event(EVENTO_SESSAO_TERMINADA));
    }
    throw new ErroApi(json.erro.codigo, json.erro.mensagem, r.status, json.erro.detalhes);
  }
  return json.dados;
}

function csrfHeader(): Record<string, string> {
  if (typeof document === 'undefined') return {};
  const valor = document.cookie.split('; ').find((c) => c.startsWith('pm_csrf='))?.slice('pm_csrf='.length);
  return valor ? { 'X-CSRF-Token': decodeURIComponent(valor) } : {};
}

/** Mensagem para mostrar ao utilizador a partir de qualquer erro. */
export function mensagemErro(erro: unknown, textos: { semLigacao: string; erroInesperado: string }): string {
  if (erro instanceof ErroApi) {
    if (erro.codigo === SEM_LIGACAO) return textos.semLigacao;
    return erro.message || textos.erroInesperado;
  }
  return textos.erroInesperado;
}

/**
 * Garante que uma operação demora pelo menos `ms`: o estado "A processar…" fica visível
 * e o utilizador percebe que a acção aconteceu, mesmo quando a API responde de imediato.
 */
export async function comDuracaoMinima<T>(operacao: Promise<T>, ms = 700): Promise<T> {
  const [resultado] = await Promise.all([operacao, new Promise((r) => setTimeout(r, ms))]);
  return resultado;
}
