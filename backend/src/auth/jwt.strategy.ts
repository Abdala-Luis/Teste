import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';
import type { PayloadToken } from './tipos';

/** Lê o token do cookie httpOnly pm_session e confirma na BD que a sessão continua activa. */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly auth: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([(r: { cookies?: Record<string, string> }) => r?.cookies?.pm_session ?? null]),
      secretOrKey: process.env.JWT_SEGREDO as string,
      ignoreExpiration: false,
    });
  }

  async validate(payload: PayloadToken): Promise<PayloadToken | null> {
    return (await this.auth.sessaoActiva(Number(payload.sub), payload.jti)) ? payload : null;
  }
}
