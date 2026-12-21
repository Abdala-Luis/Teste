import { Injectable } from '@nestjs/common';
import { AuthService } from '../../auth/auth.service';
import type { UtilizadorAutenticado } from '../../auth/tipos';
import { DatabaseService } from '../../database/database.service';
import type { ActualizarContaDto } from '../dto/conta.dto';
import type { Conta, LinhaConta, LinhaPermissao } from '../types/conta.tipos';

/** Funções da conta pessoal, agregadas ao módulo de utilizadores. */
@Injectable()
export class ContaService {
  constructor(private readonly bd: DatabaseService, private readonly auth: AuthService) {}

  async obter(u: UtilizadorAutenticado): Promise<Conta> {
    const linha = await this.bd.gerirUm<LinhaConta>('utilizador', 'EU', { utilizadorId: u.id });
    if (!linha) throw new Error('Conta autenticada não encontrada.');
    const permissoes = await this.bd.gerirLista<LinhaPermissao>('utilizador', 'PERMISSOES', { utilizadorId: u.id });
    return {
      id: Number(linha.id), nome: linha.nome, email: linha.email, telefone: linha.telefone,
      cargo: linha.cargo, departamento: linha.departamento, fotoPerfil: linha.foto_perfil,
      estado: linha.estado, idioma: linha.idioma, criadoEm: linha.criado_em,
      actualizadoEm: linha.actualizado_em, ultimoAcessoEm: linha.ultimo_acesso_em,
      papeis: linha.papeis, permissoes: permissoes.map((p) => p.codigo),
    };
  }

  async actualizar(u: UtilizadorAutenticado, d: ActualizarContaDto): Promise<Conta> {
    await this.bd.gerir('utilizador', 'ACTUALIZAR_CONTA', {
      utilizadorId: u.id,
      dados: {
        nome: d.nome, telefone: d.telefone ?? '',
        ...(d.idioma ? { idioma: d.idioma } : {}), ...(d.fotoPerfil ? { fotoPerfil: d.fotoPerfil } : {}),
      },
    });
    return this.obter(u);
  }

  async pedirAlteracaoSenha(u: UtilizadorAutenticado) { await this.auth.pedirAlteracaoSenha(u.id); }
}
