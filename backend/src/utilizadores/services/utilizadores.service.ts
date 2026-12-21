import { Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { gerarHashSenha } from '../../auth/senha';
import { EmailService } from '../../email/email.service';
import { AuthService } from '../../auth/auth.service';
import type { UtilizadorAutenticado } from '../../auth/tipos';
import { DatabaseService } from '../../database/database.service';
import { ErroAplicacao } from '../../partilhado/erros/erro-aplicacao';
import { montarPagina, Pagina, parametrosPagina } from '../../partilhado/paginacao';
import type { ConsultaUtilizadoresDto, CriarUtilizadorDto, GuardarUtilizadorDto } from '../dto/utilizadores.dto';
import { LinhaUtilizador, mapearUtilizador, ResumoUtilizadores, Utilizador } from '../types/utilizadores.tipos';

/** Gestão de utilizadores. Permissões, validações e regras vivem em pro_gerenciar_utilizador. */
@Injectable()
export class UtilizadoresService {
  constructor(private readonly bd: DatabaseService, private readonly email: EmailService, private readonly auth: AuthService) {}

  async listar(u: UtilizadorAutenticado, c: ConsultaUtilizadoresDto): Promise<Pagina<Utilizador>> {
    const linhas = await this.bd.gerirLista<LinhaUtilizador>('utilizador', 'LISTAR', {
      utilizadorId: u.id,
      dados: {
        busca: c.busca ?? '', filtroEstado: c.estado ?? '', filtroEliminado: c.eliminado ?? 'TODOS', filtroDepartamento: c.departamento ?? '',
        ordem: c.ordem ?? 'NOME', ...parametrosPagina(c),
        // Omisso = todos os perfis (0 = sem perfil).
        ...(c.papelId !== undefined ? { filtroPapelId: c.papelId } : {}),
      },
    });
    return montarPagina(linhas, c, mapearUtilizador);
  }

  async resumo(u: UtilizadorAutenticado): Promise<ResumoUtilizadores> {
    const l = await this.bd.gerirUm<Record<string, unknown>>('utilizador', 'RESUMO', { utilizadorId: u.id });
    return {
      total: Number(l?.total ?? 0), activos: Number(l?.activos ?? 0), suspensos: Number(l?.suspensos ?? 0),
      nuncaEntraram: Number(l?.nunca_entraram ?? 0), eliminados: Number(l?.eliminados ?? 0),
    };
  }

  async departamentos(u: UtilizadorAutenticado): Promise<string[]> {
    const linhas = await this.bd.gerirLista<{ departamento: string }>('utilizador', 'DEPARTAMENTOS', { utilizadorId: u.id });
    return linhas.map((l) => l.departamento);
  }

  async obter(u: UtilizadorAutenticado, id: number): Promise<Utilizador> {
    const l = await this.bd.gerirUm<LinhaUtilizador>('utilizador', 'OBTER', { utilizadorId: u.id, id });
    if (!l) throw new ErroAplicacao('UTILIZADOR_NAO_ENCONTRADO');
    return mapearUtilizador(l);
  }

  async criar(u: UtilizadorAutenticado, d: CriarUtilizadorDto): Promise<Utilizador> {
    const senha = randomBytes(18).toString('base64url');
    const r = await this.bd.gerirUm<{ id: number }>('utilizador', 'CRIAR', {
      utilizadorId: u.id, dados: { ...this.dados(d), estado: d.estado ?? 'ACTIVO', senhaHash: await gerarHashSenha(senha) },
    });
    await this.email.enviarAcesso(d.email, d.nome, senha);
    await this.auth.enviarVerificacaoEmail(Number(r?.id));
    return this.obter(u, Number(r?.id));
  }

  async actualizar(u: UtilizadorAutenticado, id: number, d: GuardarUtilizadorDto): Promise<Utilizador> {
    const anterior = await this.obter(u, id);
    await this.bd.gerir('utilizador', 'ACTUALIZAR', { utilizadorId: u.id, id, dados: this.dados(d) });
    if (anterior.email.toLowerCase() !== d.email.toLowerCase()) await this.auth.enviarVerificacaoEmail(id);
    return this.obter(u, id);
  }

  async alterarEstado(u: UtilizadorAutenticado, id: number, estado: 'ACTIVO' | 'SUSPENSO'): Promise<Utilizador> {
    await this.bd.gerir('utilizador', 'ESTADO', { utilizadorId: u.id, id, dados: { estado } });
    return this.obter(u, id);
  }

  async eliminar(u: UtilizadorAutenticado, id: number): Promise<void> {
    await this.bd.gerir('utilizador', 'ELIMINAR', { utilizadorId: u.id, id });
  }

  async restaurar(u: UtilizadorAutenticado, id: number): Promise<Utilizador> {
    await this.bd.gerir('utilizador', 'RESTAURAR', { utilizadorId: u.id, id });
    return this.obter(u, id);
  }

  private dados(d: GuardarUtilizadorDto) {
    return {
      nome: d.nome, email: d.email, telefone: d.telefone ?? '', cargo: d.cargo ?? '',
      departamento: d.departamento ?? '', papelId: d.papelId ?? 0,
    };
  }
}
