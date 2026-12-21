import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { ErroAplicacao } from '../partilhado/erros/erro-aplicacao';
import type { PayloadToken, UtilizadorAutenticado } from './tipos';

export const META_PUBLICO = 'auth:publico';
export const META_PERMISSOES = 'auth:permissoes';

/** Rota sem sessão (login, recuperação de senha). Por omissão, tudo exige sessão. */
export const Publico = () => SetMetadata(META_PUBLICO, true);

/** Exige TODAS as permissões indicadas (verificadas no backend; o frontend só esconde botões). */
export const Permissao = (...codigos: string[]) => SetMetadata(META_PERMISSOES, codigos);

/** Injeta o utilizador autenticado. */
export const UtilizadorActual = createParamDecorator((_: unknown, ctx: ExecutionContext): UtilizadorAutenticado => {
  const payload = ctx.switchToHttp().getRequest<{ user?: PayloadToken }>().user;
  if (!payload?.sub || !payload.jti) throw new ErroAplicacao('NAO_AUTENTICADO');
  return { id: Number(payload.sub), jti: payload.jti, sessaoId: payload.sid ? Number(payload.sid) : undefined };
});
