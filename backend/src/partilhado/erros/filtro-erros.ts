import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CATALOGO_ERROS, eCodigoConhecido } from './catalogo';
import { ErroAplicacao } from './erro-aplicacao';
import { idiomaDoPedido } from '../i18n/idioma';

const CODIGO_POR_ESTADO_HTTP: Record<number, string> = {
  400: 'OPERACAO_INVALIDA',
  401: 'NAO_AUTENTICADO',
  403: 'PERMISSAO_NEGADA',
  404: 'NAO_ENCONTRADO',
};

/**
 * Resposta de erro única para toda a API:
 *   { sucesso: false, erro: { codigo, mensagem, detalhes? } }
 * Detalhes técnicos (SQL, stack) ficam só nos logs.
 */
@Catch()
export class FiltroErros implements ExceptionFilter {
  private readonly logger = new Logger('Erros');

  catch(excecao: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const idioma = idiomaDoPedido(req);

    let estado = 500;
    let codigo = 'ERRO_INTERNO';
    let detalhes: unknown;

    if (excecao instanceof ErroAplicacao) {
      estado = excecao.estado;
      codigo = excecao.codigo;
      detalhes = excecao.detalhes;
      if (!eCodigoConhecido(codigo)) this.logger.warn(`Código de erro sem tradução no catálogo: ${codigo}`);
    } else if (excecao instanceof HttpException) {
      estado = excecao.getStatus();
      codigo = CODIGO_POR_ESTADO_HTTP[estado] ?? (estado >= 500 ? 'ERRO_INTERNO' : 'OPERACAO_INVALIDA');
    }

    if (estado >= 500) {
      const e = excecao as Error;
      this.logger.error(`${req.method} ${req.originalUrl}: ${e?.message}`, e?.stack);
    }

    const def = eCodigoConhecido(codigo) ? CATALOGO_ERROS[codigo] : CATALOGO_ERROS.OPERACAO_INVALIDA;
    res.status(estado).json({
      sucesso: false,
      erro: { codigo, mensagem: def[idioma], ...(detalhes !== undefined ? { detalhes } : {}) },
    });
  }
}
