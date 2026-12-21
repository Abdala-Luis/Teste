import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { ErroAplicacao } from '../partilhado/erros/erro-aplicacao';
import { EmailService } from '../email/email.service';
import { compararSenha, gerarHashSenha, hashToken } from './senha';
import type { PayloadToken, UtilizadorAutenticado } from './tipos';

interface LinhaCredenciais { id: number; nome: string; email: string; senha_hash: string; estado: string; idioma: 'pt' | 'en'; email_verificado_em: Date | null }
export interface LinhaRecuperacao { utilizador_id: number; nome: string; email: string; idioma: 'pt' | 'en' }
interface Destinatario { utilizador_id: number; nome: string; email: string; idioma: 'pt' | 'en' }
interface LoginDispositivo { utilizador_id: number; nome: string; email: string; idioma: 'pt' | 'en'; dispositivo_id: number | null }

/** DuraÃ§Ã£o da sessÃ£o (segundos), igual no cookie, no token e na BD. */
export const duracaoSessaoSeg = () => Math.min(Math.max(Number(process.env.AUTH_ACESSO_SEG || 900), 60), 900);
export const duracaoRefreshSeg = () => Number(process.env.AUTH_REFRESH_SEG || 2592000);
const VALIDADE_RECUPERACAO_MIN = 30;

/** Login, sessÃµes e recuperaÃ§Ã£o de senha. Todas as operaÃ§Ãµes passam pelas procedures autenticacao/sessao. */
@Injectable()
export class AuthService {
  constructor(private readonly bd: DatabaseService, private readonly jwt: JwtService, private readonly email: EmailService) {}

  async login(email: string, senha: string, meta: MetaSessao) {
    const conta = await this.bd.gerirUm<LinhaCredenciais>('autenticacao', 'CREDENCIAIS', {
      utilizadorId: null, dados: { email },
    });
    // Compara sempre (mesmo sem conta) para o tempo de resposta nÃ£o revelar se o email existe.
    const senhaCerta = await compararSenha(senha, conta?.senha_hash);
    if (!conta || !senhaCerta) {
      throw new ErroAplicacao('CREDENCIAIS_INVALIDAS');
    }
    if (conta.estado !== 'ACTIVO') {
      throw new ErroAplicacao('CONTA_SUSPENSA');
    }
    if (!conta.email_verificado_em) {
      throw new ErroAplicacao('EMAIL_NAO_VERIFICADO');
    }
    const sessao = await this.criarSessao(conta, meta);
    return { autenticado: true as const, ...sessao };
  }

  private async criarSessao(conta: Pick<LinhaCredenciais, 'id' | 'nome' | 'email' | 'idioma'>, meta: MetaSessao) {
    const jti = randomUUID();
    const refreshToken = randomBytes(48).toString('base64url');
    const linha = await this.bd.gerirUm<{ id: number }>('sessao', 'CRIAR', {
      utilizadorId: Number(conta.id), dados: {
        jtiHash: hashToken(jti), refreshHash: hashToken(refreshToken), refreshDuracaoSeg: duracaoRefreshSeg(), ...meta,
      },
    });
    if (!linha) throw new ErroAplicacao('SESSAO_INVALIDA');
    const payload: PayloadToken = { sub: Number(conta.id), jti, sid: Number(linha.id) };
    const token = await this.jwt.signAsync(payload);
    return { token, refreshToken, sessaoId: Number(linha.id), utilizador: { id: payload.sub, nome: conta.nome, email: conta.email, idioma: conta.idioma } };
  }


  async sessaoActiva(utilizadorId: number, jti: string): Promise<boolean> {
    if (!utilizadorId || !jti) return false;
    const linhas = await this.bd.gerirLista('sessao', 'VALIDAR', { utilizadorId, dados: { jtiHash: hashToken(jti) } });
    return linhas.length > 0;
  }

  async terminarSessao(u: UtilizadorAutenticado) {
    await this.bd.gerir('sessao', 'TERMINAR', { utilizadorId: u.id, dados: { jtiHash: hashToken(u.jti) } });
  }

  async renovar(refreshToken: string | undefined, meta: MetaSessao = {}) {
    if (!refreshToken) throw new ErroAplicacao('SESSAO_INVALIDA');
    const jti = randomUUID();
    const refreshNovo = randomBytes(48).toString('base64url');
    const linha = await this.bd.gerirUm<{ utilizador_id: number; id: number }>('sessao', 'RENOVAR', {
      utilizadorId: null,
      dados: { refreshHash: hashToken(refreshToken), refreshNovoHash: hashToken(refreshNovo), jtiNovoHash: hashToken(jti), refreshDuracaoSeg: duracaoRefreshSeg(), ...meta },
    });
    if (!linha) throw new ErroAplicacao('SESSAO_INVALIDA');
    const token = await this.jwt.signAsync({ sub: Number(linha.utilizador_id), jti, sid: Number(linha.id) } satisfies PayloadToken);
    return { token, refreshToken: refreshNovo };
  }

  async validarLinkDispositivo(token: string, dispositivo: string) {
    if (!token || !dispositivo) throw new ErroAplicacao('VERIFICACAO_INVALIDA');
    const validacao = await this.bd.gerirUm<{ valido: number }>('dispositivo', 'VALIDAR_LINK', {
      utilizadorId: null, dados: { tokenHash: hashToken(token), deviceHash: hashToken(dispositivo) },
    });
    if (!validacao?.valido) throw new ErroAplicacao('VERIFICACAO_INVALIDA');
  }

  async concluirLoginDispositivo(token: string, dispositivo: string, confiar: boolean, meta: MetaSessao) {
    if (!token || !dispositivo) throw new ErroAplicacao('VERIFICACAO_INVALIDA');
    const jti = randomUUID();
    const refreshToken = randomBytes(48).toString('base64url');
    const conta = await this.bd.gerirUm<LoginDispositivo & { id: number }>('sessao', 'CRIAR_DISPOSITIVO', {
      utilizadorId: null,
      dados: {
        tokenHash: hashToken(token), deviceHash: hashToken(dispositivo), confiar: confiar ? 1 : 0,
        jtiHash: hashToken(jti), refreshHash: hashToken(refreshToken), refreshDuracaoSeg: duracaoRefreshSeg(), ...meta,
      },
    });
    if (!conta) throw new ErroAplicacao('VERIFICACAO_INVALIDA');
    const payload: PayloadToken = { sub: Number(conta.utilizador_id), jti, sid: Number(conta.id) };
    const sessao = {
      token: await this.jwt.signAsync(payload), refreshToken, sessaoId: Number(conta.id),
      utilizador: { id: payload.sub, nome: conta.nome, email: conta.email, idioma: conta.idioma },
    };
    return sessao;
  }

  async listarDispositivos(u: UtilizadorAutenticado, dispositivo: string) {
    return this.bd.gerirLista<{ id: number; actual: boolean }>('dispositivo', 'LISTAR', { utilizadorId: u.id, dados: { deviceHash: hashToken(dispositivo) } });
  }

  async revogarDispositivo(u: UtilizadorAutenticado, id: number) {
    return this.bd.gerir('dispositivo', 'REVOGAR', { utilizadorId: u.id, id });
  }

  async revogarDispositivos(u: UtilizadorAutenticado) {
    return this.bd.gerirUm<{ revogadas: number }>('dispositivo', 'REVOGAR_TODOS', { utilizadorId: u.id });
  }

  async listarSessoes(u: UtilizadorAutenticado) {
    return this.bd.gerirLista<{ id: number; actual: boolean }>('sessao', 'LISTAR', { utilizadorId: u.id, dados: { jtiHash: hashToken(u.jti) } });
  }

  async revogarSessao(u: UtilizadorAutenticado, id: number) {
    await this.bd.gerir('sessao', 'REVOGAR', { utilizadorId: u.id, id });
  }

  async revogarOutrasSessoes(u: UtilizadorAutenticado) {
    return this.bd.gerirUm<{ terminadas: number }>('sessao', 'REVOGAR_OUTRAS', { utilizadorId: u.id, dados: { jtiHash: hashToken(u.jti) } });
  }

  /** Responde sempre da mesma forma, exista ou nÃ£o a conta. O email vai na lÃ­ngua da conta. */
  async pedirRecuperacao(email: string) {
    const segredo = randomBytes(32).toString('hex');
    const conta = await this.bd.gerirUm<LinhaRecuperacao>('autenticacao', 'RECUPERACAO_CRIAR', {
      utilizadorId: null, dados: { email, tokenHash: hashToken(segredo), validadeMin: VALIDADE_RECUPERACAO_MIN },
    });
    if (!conta) return;
    await this.email.enviarRecuperacao(conta, this.linkEmail('token', segredo), VALIDADE_RECUPERACAO_MIN);
  }

  async pedirAlteracaoSenha(utilizadorId: number) {
    const segredo = randomBytes(32).toString('hex');
    const conta = await this.bd.gerirUm<LinhaRecuperacao>('autenticacao', 'RECUPERACAO_CRIAR_ID', {
      utilizadorId, dados: { tokenHash: hashToken(segredo), validadeMin: VALIDADE_RECUPERACAO_MIN },
    });
    if (!conta) throw new ErroAplicacao('NAO_AUTENTICADO');
    await this.email.enviarRecuperacao(conta, this.linkEmail('token', segredo), VALIDADE_RECUPERACAO_MIN);
  }

  async redefinirSenha(token: string, senha: string) {
    await this.bd.gerir('autenticacao', 'RECUPERACAO_CONSUMIR', {
      utilizadorId: null, dados: { tokenHash: hashToken(token), senhaHash: await gerarHashSenha(senha) },
    });
  }

  async enviarVerificacaoEmail(utilizadorId: number | null, email?: string) {
    const token = randomBytes(32).toString('base64url');
    const destinatario = await this.bd.gerirUm<Destinatario>('autenticacao', 'VERIFICACAO_CRIAR', {
      utilizadorId, dados: { email, tokenHash: hashToken(token) },
    });
    if (destinatario) await this.email.enviarVerificacaoEmail(destinatario, this.linkEmail('email_token', token), 30);
  }

  async verificarEmail(token: string) {
    await this.bd.gerir('autenticacao', 'VERIFICACAO_CONSUMIR', { utilizadorId: null, dados: { tokenHash: hashToken(token) } });
  }

  private linkEmail(parametro: string, token: string) {
    const base = process.env.APP_URL;
    if (!base) throw new Error('APP_URL tem de estar configurado para gerar links de verificaÃ§Ã£o.');
    const url = new URL(base);
    // Fragmentos nÃ£o sÃ£o enviados ao servidor web nem aparecem nos logs de acesso.
    const fragmento = new URLSearchParams();
    fragmento.set(parametro, token);
    url.hash = fragmento.toString();
    return url.toString();
  }
}

export interface MetaSessao { ip?: string; userAgent?: string; navegador?: string; sistema?: string; dispositivoId?: number }
