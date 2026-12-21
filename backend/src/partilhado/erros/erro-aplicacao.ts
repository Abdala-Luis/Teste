import { CATALOGO_ERROS, CodigoErro, eCodigoConhecido } from './catalogo';

/**
 * Erro de negócio com código estável. A mensagem é resolvida no filtro, conforme o idioma.
 * `detalhes` deve conter apenas informação segura para mostrar ao utilizador.
 */
export class ErroAplicacao extends Error {
  readonly estado: number;

  constructor(
    readonly codigo: CodigoErro | string,
    readonly detalhes?: unknown,
    estado?: number,
  ) {
    super(codigo);
    this.name = 'ErroAplicacao';
    this.estado = estado ?? (eCodigoConhecido(codigo) ? CATALOGO_ERROS[codigo].estado : 400);
  }
}
