import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { DatabaseService } from '../../database/database.service';
import { ErroAplicacao } from '../../partilhado/erros/erro-aplicacao';
import { META_PERMISSOES, META_PUBLICO } from '../decoradores';
import type { PayloadToken } from '../tipos';
import { isObservable, lastValueFrom } from 'rxjs';

/** Guard global: toda a rota exige sessÃ£o vÃ¡lida, excepto as marcadas com @Publico(). */
@Injectable()
export class SessaoGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) { super(); }

  async canActivate(ctx: ExecutionContext) {
    const publico = this.reflector.getAllAndOverride<boolean>(META_PUBLICO, [ctx.getHandler(), ctx.getClass()]);
    if (publico) return true;
    try {
      const resultado = super.canActivate(ctx);
      return isObservable(resultado) ? await lastValueFrom(resultado) : await resultado;
    } catch {
      throw new ErroAplicacao('NAO_AUTENTICADO');
    }
  }
}

/**
 * Guard global de autorizaÃ§Ã£o: verifica as permissÃµes de @Permissao() antes de chegar ao serviÃ§o.
 * A autorizaÃ§Ã£o Ã© declarada nas rotas com @Permissao() e verificada aqui antes do serviÃ§o.
 */
@Injectable()
export class PermissoesGuard {
  constructor(private readonly reflector: Reflector, private readonly bd: DatabaseService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const exigidas = this.reflector.getAllAndOverride<string[]>(META_PERMISSOES, [ctx.getHandler(), ctx.getClass()]);
    if (!exigidas?.length) return true;
    const payload = ctx.switchToHttp().getRequest<{ user?: PayloadToken }>().user;
    if (!payload?.sub) throw new ErroAplicacao('NAO_AUTENTICADO');
    const linhas = await this.bd.gerirLista<{ codigo: string }>('utilizador', 'PERMISSOES', { utilizadorId: Number(payload.sub) });
    const tem = new Set(linhas.map((l) => l.codigo));
    if (!exigidas.every((p) => tem.has(p))) throw new ErroAplicacao('PERMISSAO_NEGADA');
    return true;
  }
}
