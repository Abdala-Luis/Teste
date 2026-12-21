import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ErroAplicacao } from '../erros/erro-aplicacao';

/** Converte erros do class-validator em { campo, regras[] } (sem mensagens em inglês fixas). */
function achatar(erros: ValidationError[], prefixo = ''): { campo: string; regras: string[] }[] {
  return erros.flatMap((e) => {
    const campo = prefixo ? `${prefixo}.${e.property}` : e.property;
    const proprios = e.constraints ? [{ campo, regras: Object.keys(e.constraints) }] : [];
    return [...proprios, ...achatar(e.children ?? [], campo)];
  });
}

export function criarPipeValidacao() {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    stopAtFirstError: false,
    exceptionFactory: (erros) => new ErroAplicacao('VALIDACAO_FALHOU', { campos: achatar(erros) }),
  });
}
