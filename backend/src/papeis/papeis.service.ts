import { Injectable } from '@nestjs/common';
import type { UtilizadorAutenticado } from '../auth/tipos';
import { DatabaseService } from '../database/database.service';
import { montarPagina, Pagina, parametrosPagina } from '../partilhado/paginacao';
import type { ActualizarPapelDto, ConsultaPapeisDto, CriarPapelDto } from './dto/papeis.dto';
import { LinhaPapel, mapearPapel, OpcaoPapel, Papel, Permissao } from './types/papeis.tipos';

/** Papéis (perfis) e catálogo de permissões. Regras e permissões vivem em pro_gerenciar_papel. */
@Injectable()
export class PapeisService {
  constructor(private readonly bd: DatabaseService) {}

  async listar(u: UtilizadorAutenticado, c: ConsultaPapeisDto): Promise<Pagina<Papel>> {
    const linhas = await this.bd.gerirLista<LinhaPapel>('papel', 'LISTAR', {
      utilizadorId: u.id,
      dados: { busca: c.busca ?? '', filtroTipo: c.tipo ?? '', filtroPermissao: c.permissao ?? '', ...parametrosPagina(c) },
    });
    return montarPagina(linhas, c, mapearPapel);
  }

  async opcoes(u: UtilizadorAutenticado): Promise<OpcaoPapel[]> {
    const linhas = await this.bd.gerirLista<{ id: number; codigo: string; nome: string; sistema: number }>('papel', 'OPCOES', { utilizadorId: u.id });
    return linhas.map((l) => ({ id: Number(l.id), codigo: l.codigo, nome: l.nome, sistema: Number(l.sistema) === 1 }));
  }

  async catalogo(u: UtilizadorAutenticado): Promise<Permissao[]> {
    const linhas = await this.bd.gerirLista<{ codigo: string; nome: string }>('papel', 'CATALOGO_PERMISSOES', { utilizadorId: u.id });
    return linhas.map((l) => ({ codigo: l.codigo, nome: l.nome, grupo: l.codigo.split('.')[0] || 'geral' }));
  }

  async criar(u: UtilizadorAutenticado, d: CriarPapelDto): Promise<{ id: number }> {
    const r = await this.bd.gerirUm<{ id: number }>('papel', 'CRIAR', {
      utilizadorId: u.id, dados: { codigo: d.codigo, nome: d.nome, descricao: d.descricao ?? '', permissoes: d.permissoes },
    });
    return { id: Number(r?.id) };
  }

  async actualizar(u: UtilizadorAutenticado, id: number, d: ActualizarPapelDto): Promise<{ id: number }> {
    await this.bd.gerir('papel', 'ACTUALIZAR', {
      utilizadorId: u.id, id,
      dados: { nome: d.nome, descricao: d.descricao ?? '', ...(d.permissoes ? { permissoes: d.permissoes } : {}) },
    });
    return { id };
  }

  async eliminar(u: UtilizadorAutenticado, id: number): Promise<void> {
    await this.bd.gerir('papel', 'ELIMINAR', { utilizadorId: u.id, id });
  }
}
