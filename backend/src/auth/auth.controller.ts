import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req, Res } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { ok } from '../partilhado/resposta';
import { ConcluirVerificacaoDispositivoDto, LoginDto, RecuperarSenhaDto, RedefinirSenhaDto, VerificarTokenDto } from './auth.dto';
import { AuthService, duracaoRefreshSeg, duracaoSessaoSeg } from './auth.service';
import { Permissao, Publico, UtilizadorActual } from './decoradores';
import { metadadosSessao } from './metadados-sessao';
import type { UtilizadorAutenticado } from './tipos';

const COOKIE_SESSAO = 'pm_session';
const COOKIE_REFRESH = 'pm_refresh';
const COOKIE_CSRF = 'pm_csrf';
const COOKIE_DISPOSITIVO = 'pm_device';
const opcoesCookie = () => ({
  httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/',
});
const criarCsrf = () => randomBytes(32).toString('base64url');

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Publico()
  @Post('login')
  @HttpCode(200)
  async login(@Body() d: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (!req.cookies?.[COOKIE_CSRF]) res.cookie(COOKIE_CSRF, criarCsrf(), { ...opcoesCookie(), httpOnly: false });
    const r = await this.auth.login(d.email, d.password, metadadosSessao(req));
    this.definirCookiesSessao(res, r.token, r.refreshToken);
    return ok({ autenticado: true, utilizador: r.utilizador });
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@UtilizadorActual() u: UtilizadorAutenticado, @Res({ passthrough: true }) res: Response) {
    await this.auth.terminarSessao(u);
    this.limparCookies(res);
    return ok(null);
  }

  @Publico()
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const r = await this.auth.renovar(req.cookies?.[COOKIE_REFRESH], metadadosSessao(req));
    res.cookie(COOKIE_SESSAO, r.token, { ...opcoesCookie(), maxAge: duracaoSessaoSeg() * 1000 });
    res.cookie(COOKIE_REFRESH, r.refreshToken, { ...opcoesCookie(), maxAge: duracaoRefreshSeg() * 1000 });
    res.cookie(COOKIE_CSRF, criarCsrf(), { ...opcoesCookie(), httpOnly: false });
    return ok(null);
  }

  @Get('sessions')
  @Permissao('account.sessions')
  async sessoes(@UtilizadorActual() u: UtilizadorAutenticado) { return ok(await this.auth.listarSessoes(u)); }

  @Delete('sessions/:id')
  @Permissao('account.sessions')
  async revogarSessao(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number, @Res({ passthrough: true }) res: Response) {
    const actual = (await this.auth.listarSessoes(u)).some((s: { id: number; actual: boolean }) => Number(s.id) === id && Boolean(s.actual));
    await this.auth.revogarSessao(u, id);
    if (actual) this.limparCookies(res);
    return ok(null);
  }

  @Post('sessions/terminate-others')
  @HttpCode(200)
  @Permissao('account.sessions')
  async revogarOutras(@UtilizadorActual() u: UtilizadorAutenticado) {
    return ok(await this.auth.revogarOutrasSessoes(u));
  }

  @Get('devices')
  @Permissao('account.devices')
  async dispositivos(@UtilizadorActual() u: UtilizadorAutenticado, @Req() req: Request) {
    return ok(await this.auth.listarDispositivos(u, req.cookies?.[COOKIE_DISPOSITIVO] ?? ''));
  }

  @Delete('devices/:id')
  @Permissao('account.devices')
  async revogarDispositivo(@UtilizadorActual() u: UtilizadorAutenticado, @Param('id', ParseIntPipe) id: number, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const actual = (await this.auth.listarDispositivos(u, req.cookies?.[COOKIE_DISPOSITIVO] ?? '')).some((d: { id: number; actual: boolean }) => Number(d.id) === id && Boolean(d.actual));
    await this.auth.revogarDispositivo(u, id);
    if (actual) this.limparCookies(res);
    return ok(null);
  }

  @Post('devices/revoke-all')
  @HttpCode(200)
  @Permissao('account.devices')
  async revogarDispositivos(@UtilizadorActual() u: UtilizadorAutenticado, @Res({ passthrough: true }) res: Response) {
    const resultado = await this.auth.revogarDispositivos(u);
    this.limparCookies(res);
    return ok(resultado);
  }

  @Publico()
  @Post('forgot-password')
  @HttpCode(200)
  async recuperar(@Body() d: RecuperarSenhaDto) {
    await this.auth.pedirRecuperacao(d.email);
    return ok(null); // igual exista ou não a conta
  }

  @Publico()
  @Post('reset-password')
  @HttpCode(200)
  async redefinir(@Body() d: RedefinirSenhaDto) {
    await this.auth.redefinirSenha(d.token, d.password);
    return ok(null);
  }

  @Publico()
  @Post('resend-verification')
  @HttpCode(200)
  async reenviarVerificacao(@Body() d: RecuperarSenhaDto) {
    await this.auth.enviarVerificacaoEmail(null, d.email);
    return ok(null);
  }

  @Publico()
  @Post('verify-email')
  @HttpCode(200)
  async verificarEmail(@Body() d: VerificarTokenDto) {
    await this.auth.verificarEmail(d.token);
    return ok(null);
  }

  @Publico()
  @Post('verify-device/check')
  @HttpCode(200)
  async verificarLinkDispositivo(@Body() d: VerificarTokenDto, @Req() req: Request) {
    await this.auth.validarLinkDispositivo(d.token, req.cookies?.[COOKIE_DISPOSITIVO]);
    return ok({ valido: true });
  }

  @Publico()
  @Post('verify-device')
  @HttpCode(200)
  async verificarDispositivo(@Body() d: ConcluirVerificacaoDispositivoDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const r = await this.auth.concluirLoginDispositivo(d.token, req.cookies?.[COOKIE_DISPOSITIVO], d.confiar, metadadosSessao(req));
    this.definirCookiesSessao(res, r.token, r.refreshToken);
    if (!d.confiar) res.clearCookie(COOKIE_DISPOSITIVO, opcoesCookie());
    return ok({ autenticado: true, utilizador: r.utilizador });
  }

  private definirCookiesSessao(res: Response, token: string, refreshToken: string) {
    res.cookie(COOKIE_SESSAO, token, { ...opcoesCookie(), maxAge: duracaoSessaoSeg() * 1000 });
    res.cookie(COOKIE_REFRESH, refreshToken, { ...opcoesCookie(), maxAge: duracaoRefreshSeg() * 1000 });
    res.cookie(COOKIE_CSRF, criarCsrf(), { ...opcoesCookie(), httpOnly: false });
  }

  private limparCookies(res: Response) {
    res.clearCookie(COOKIE_SESSAO, opcoesCookie());
    res.clearCookie(COOKIE_REFRESH, opcoesCookie());
    res.clearCookie(COOKIE_CSRF, { ...opcoesCookie(), httpOnly: false });
  }
}
