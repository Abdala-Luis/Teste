/** Formato de resposta da API. */
export type RespostaApi<T> =
  | { sucesso: true; dados: T }
  | { sucesso: false; erro: { codigo: string; mensagem: string; detalhes?: unknown } };

/** Página de uma listagem paginada no backend. */
export interface Pagina<T> {
  itens: T[];
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
}

export type EstadoUtilizador = "ACTIVO" | "SUSPENSO";
export type Idioma = "pt" | "en";

/** GET /auth/me */
export interface Conta {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  fotoPerfil: string | null;
  estado: EstadoUtilizador;
  idioma: Idioma;
  criadoEm: string;
  actualizadoEm: string;
  ultimoAcessoEm: string | null;
  papeis: string | null;
  permissoes: string[];
}

/** GET /users */
export interface Utilizador {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  estado: EstadoUtilizador;
  eliminado: boolean;
  idioma: Idioma;
  criadoEm: string;
  actualizadoEm: string;
  ultimoAcessoEm: string | null;
  eliminadoEm: string | null;
  papel: { id: number; nome: string } | null;
}

/** GET /users/summary */
export interface ResumoUtilizadores {
  total: number;
  activos: number;
  suspensos: number;
  nuncaEntraram: number;
  eliminados: number;
}

/** GET /roles */
export interface Papel {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  sistema: boolean;
  criadoEm: string;
  actualizadoEm: string;
  totalUtilizadores: number;
  permissoes: string[];
}

/** GET /roles/options */
export interface OpcaoPapel {
  id: number;
  codigo: string;
  nome: string;
  sistema: boolean;
}

/** GET /roles/permissions */
export interface Permissao {
  codigo: string;
  nome: string;
  grupo: string;
}
