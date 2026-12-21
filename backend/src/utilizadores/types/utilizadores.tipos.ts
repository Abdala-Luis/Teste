/** Linha devolvida por pro_gerenciar_utilizador('LISTAR' | 'OBTER'). */
export interface LinhaUtilizador {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  estado: 'ACTIVO' | 'SUSPENSO';
  idioma: 'pt' | 'en';
  criado_em: Date;
  actualizado_em: Date;
  ultimo_acesso_em: Date | null;
  eliminado_em: Date | null;
  papel_id: number | null;
  papel_nome: string | null;
  total?: number;
}

/** Utilizador como a API o devolve. */
export interface Utilizador {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  estado: 'ACTIVO' | 'SUSPENSO';
  eliminado: boolean;
  idioma: 'pt' | 'en';
  criadoEm: Date;
  actualizadoEm: Date;
  ultimoAcessoEm: Date | null;
  eliminadoEm: Date | null;
  papel: { id: number; nome: string } | null;
}

export interface ResumoUtilizadores {
  total: number;
  activos: number;
  suspensos: number;
  nuncaEntraram: number;
  eliminados: number;
}

export function mapearUtilizador(l: LinhaUtilizador): Utilizador {
  return {
    id: Number(l.id), nome: l.nome, email: l.email, telefone: l.telefone, cargo: l.cargo, departamento: l.departamento,
    estado: l.estado, eliminado: l.eliminado_em !== null, idioma: l.idioma, criadoEm: l.criado_em,
    actualizadoEm: l.actualizado_em, ultimoAcessoEm: l.ultimo_acesso_em, eliminadoEm: l.eliminado_em,
    papel: l.papel_id ? { id: Number(l.papel_id), nome: l.papel_nome ?? '' } : null,
  };
}
