import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { ErroAplicacao } from '../partilhado/erros/erro-aplicacao';
import { traduzirErroMysql } from './errors/mysql-errors';
import { databaseConfig } from './database.config';

/** Entidades com procedure própria: pro_gerenciar_<entidade>. */
export type Entidade = 'autenticacao' | 'sessao' | 'utilizador' | 'papel' | 'dispositivo';

/** Alvo de uma operação na convenção pro_gerenciar_<entidade>(accao, utilizador, id, dados). */
export interface AlvoOperacao {
  /** Do token de sessão (null nas operações sem sessão). Nunca do pedido do cliente. */
  utilizadorId: number | null;
  id?: number | null;
  dados?: Record<string, unknown> | null;
}

/**
 * Único ponto de acesso à BD. Executa SÓ stored procedures pro_gerenciar_*, sempre através de um
 * QueryRunner do TypeORM.
 *
 *  - gerir(entidade, accao, alvo) : chama a procedure da entidade.
 *  - gerirLista / gerirUm         : primeiro conjunto de resultados / primeira linha.
 *
 * O utilizador MySQL da aplicação só tem EXECUTE: SQL directo sobre tabelas falharia de qualquer forma.
 */
@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly source = new DataSource(databaseConfig);

  async onModuleInit() { await this.source.initialize(); }
  async onModuleDestroy() { if (this.source.isInitialized) await this.source.destroy().catch(() => undefined); }

  /** pro_gerenciar_<entidade>(accao, utilizador_id, id, dados JSON) → todos os conjuntos de resultados. */
  async gerir<T = Record<string, unknown>>(entidade: Entidade, accao: string, alvo: AlvoOperacao): Promise<T[][]> {
    const parametros = [
      accao,
      alvo.utilizadorId ?? null,
      alvo.id ?? null,
      alvo.dados === undefined || alvo.dados === null ? null : JSON.stringify(alvo.dados),
    ];
    const procedure = `pro_gerenciar_${entidade}`;

    const runner = this.source.createQueryRunner();
    try {
      await runner.connect();
      return await this.executar<T>(runner, procedure, parametros);
    } catch (erro) {
      throw this.converterErro(erro, procedure);
    } finally {
      await runner.release().catch((e: Error) => this.logger.error(`Falha a libertar ligação: ${e.message}`));
    }
  }

  /** Primeiro conjunto de resultados (listagens). */
  async gerirLista<T = Record<string, unknown>>(entidade: Entidade, accao: string, alvo: AlvoOperacao): Promise<T[]> {
    return (await this.gerir<T>(entidade, accao, alvo))[0] ?? [];
  }

  /** Primeira linha do primeiro conjunto, ou null. */
  async gerirUm<T = Record<string, unknown>>(entidade: Entidade, accao: string, alvo: AlvoOperacao): Promise<T | null> {
    return (await this.gerirLista<T>(entidade, accao, alvo))[0] ?? null;
  }

  private async executar<T>(runner: QueryRunner, procedure: string, parametros: unknown[]): Promise<T[][]> {
    const resultado: unknown = await runner.query(`CALL ${procedure}(?, ?, ?, ?)`, parametros);
    return extrairConjuntos<T>(resultado);
  }

  private converterErro(erro: unknown, origem: string): Error {
    if (erro instanceof ErroAplicacao) return erro;
    const traduzido = traduzirErroMysql(erro);
    if (traduzido) return traduzido;
    const e = erro as { message?: string; code?: string; errno?: number; sqlState?: string; sqlMessage?: string; driverError?: Record<string, unknown> };
    const d = (e?.driverError ?? e) as typeof e;
    const detalhe = [d?.code, d?.errno, d?.sqlState, d?.sqlMessage || e?.message].filter(Boolean).join(' | ');
    this.logger.error(`Erro técnico em ${origem}: ${detalhe || String(erro)}`);
    return new ErroAplicacao('ERRO_INTERNO');
  }
}

/** Remove os OkPacket/ResultSetHeader que o MySQL acrescenta ao resultado de um CALL. */
export function extrairConjuntos<T>(resultado: unknown): T[][] {
  if (!Array.isArray(resultado)) return [];
  return (resultado as unknown[]).filter((r): r is T[] => Array.isArray(r)) as T[][];
}
