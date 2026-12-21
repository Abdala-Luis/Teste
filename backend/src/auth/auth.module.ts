import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { EmailModule } from '../email/email.module';
import { AuthController } from './auth.controller';
import { AuthService, duracaoSessaoSeg } from './auth.service';
import { PermissoesGuard, SessaoGuard } from './guards/auth.guards';
import { CsrfGuard } from './guards/csrf.guard';
import { JwtStrategy } from './jwt.strategy';

/** Login, sessões e recuperação de senha. Regista os guards globais de sessão e de permissões. */
@Module({
  imports: [
    EmailModule,
    PassportModule,
    JwtModule.register({ secret: process.env.JWT_SEGREDO, signOptions: { expiresIn: `${duracaoSessaoSeg()}s` } }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService, JwtStrategy,
    { provide: APP_GUARD, useClass: SessaoGuard },
    { provide: APP_GUARD, useClass: PermissoesGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
