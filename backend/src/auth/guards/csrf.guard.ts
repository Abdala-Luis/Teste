import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { ErroAplicacao } from '../../partilhado/erros/erro-aplicacao';

@Injectable()
export class CsrfGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
    // Sem refresh cookie não há credencial de browser a proteger; deixa a rota responder 401.
    if (req.method === 'POST' && req.originalUrl.split('?')[0] === '/api/auth/refresh' && !req.cookies?.pm_refresh) return true;
    if (req.method === 'POST' && ['/api/auth/login', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/resend-verification', '/api/auth/verify-email'].includes(req.originalUrl.split('?')[0])) return true;

    const cookie = req.cookies?.pm_csrf;
    const header = req.header('x-csrf-token');
    if (!cookie || !header) return this.rejeitar(req);
    const a = Buffer.from(String(cookie));
    const b = Buffer.from(String(header));
    if (a.length !== b.length || !timingSafeEqual(a, b)) return this.rejeitar(req);

    const origin = req.header('origin');
    if (origin && process.env.APP_URL) {
      try {
        if (new URL(origin).origin !== new URL(process.env.APP_URL).origin) return this.rejeitar(req);
      } catch (error) {
        if (error instanceof ErroAplicacao) throw error;
        return this.rejeitar(req);
      }
    }
    return true;
  }

  private async rejeitar(_req: Request): Promise<never> {
    throw new ErroAplicacao('CSRF_INVALIDO');
  }
}
