/** Linha devolvida pelas acções EU e PERMISSOES de pro_gerenciar_utilizador. */
export interface LinhaConta {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  foto_perfil: string | null;
  estado: 'ACTIVO' | 'SUSPENSO';
  idioma: 'pt' | 'en';
  criado_em: Date;
  actualizado_em: Date;
  ultimo_acesso_em: Date | null;
  papeis: string | null;
}

export interface LinhaPermissao { codigo: string; nome: string }

export interface Conta {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  fotoPerfil: string | null;
  estado: 'ACTIVO' | 'SUSPENSO';
  idioma: 'pt' | 'en';
  criadoEm: Date;
  actualizadoEm: Date;
  ultimoAcessoEm: Date | null;
  papeis: string | null;
  permissoes: string[];
}
