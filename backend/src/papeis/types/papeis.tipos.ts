/** Linha devolvida por pro_gerenciar_papel('LISTAR'). */
export interface LinhaPapel {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  sistema: number;
  criado_em: Date;
  actualizado_em: Date;
  total_utilizadores: number;
  /** JSON_ARRAYAGG: o driver devolve já um array (ou texto JSON, conforme a versão). */
  permissoes: string[] | string | null;
  total?: number;
}

/** Papel (perfil) como a API o devolve. */
export interface Papel {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  sistema: boolean;
  criadoEm: Date;
  actualizadoEm: Date;
  totalUtilizadores: number;
  permissoes: string[];
}

export interface OpcaoPapel { id: number; codigo: string; nome: string; sistema: boolean }
export interface Permissao { codigo: string; nome: string; grupo: string }

function lerPermissoes(valor: LinhaPapel['permissoes']): string[] {
  const lista = typeof valor === 'string' ? (JSON.parse(valor) as unknown) : valor;
  return Array.isArray(lista) ? lista.filter((p): p is string => typeof p === 'string') : [];
}

export function mapearPapel(l: LinhaPapel): Papel {
  return {
    id: Number(l.id), codigo: l.codigo, nome: l.nome, descricao: l.descricao, sistema: Number(l.sistema) === 1,
    criadoEm: l.criado_em, actualizadoEm: l.actualizado_em, totalUtilizadores: Number(l.total_utilizadores ?? 0),
    permissoes: lerPermissoes(l.permissoes),
  };
}
