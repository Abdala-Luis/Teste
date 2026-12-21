import { FORMATO_CODIGO } from '../../partilhado/erros/catalogo';
import { ErroAplicacao } from '../../partilhado/erros/erro-aplicacao';

interface ErroMysql {
  errno?: number;
  sqlState?: string;
  sqlMessage?: string;
  code?: string;
}

const ER_SIGNAL_EXCEPTION = 1644;
const ER_DUP_ENTRY = 1062;
const ER_ROW_IS_REFERENCED = 1451;
const ER_NO_REFERENCED_ROW = 1452;

const ERROS_DE_LIGACAO = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR',
]);

/**
 * Traduz um erro do driver MySQL num ErroAplicacao seguro para o cliente.
 * Devolve `null` quando o erro é técnico (deve ser registado e respondido como ERRO_INTERNO).
 */
export function traduzirErroMysql(erro: unknown): ErroAplicacao | null {
  // O TypeORM (QueryFailedError) guarda o erro original do driver em driverError.
  const e = ((erro as { driverError?: ErroMysql })?.driverError ?? erro) as ErroMysql;
  if (!e || typeof e !== 'object') return null;

  if (e.errno === ER_SIGNAL_EXCEPTION && e.sqlState === '45000') {
    const codigo = String(e.sqlMessage ?? '').trim();
    return FORMATO_CODIGO.test(codigo) ? new ErroAplicacao(codigo) : null;
  }
  if (e.errno === ER_DUP_ENTRY) return new ErroAplicacao('REGISTO_DUPLICADO');
  if (e.errno === ER_ROW_IS_REFERENCED || e.errno === ER_NO_REFERENCED_ROW) {
    return new ErroAplicacao('REFERENCIA_INVALIDA');
  }
  if (e.code && ERROS_DE_LIGACAO.has(e.code)) return new ErroAplicacao('SERVICO_INDISPONIVEL');
  return null;
}
