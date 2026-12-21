import { Injectable, Logger } from '@nestjs/common';
import { carregarEmailConfig } from './config/email.config';
import nodemailer from 'nodemailer';
import { ErroAplicacao } from '../partilhado/erros/erro-aplicacao';
import { templateAcesso } from './templates/acesso';
import { templateDispositivo } from './templates/dispositivo';
import { templateRecuperacao } from './templates/recuperacao';
import { templateVerificacaoEmail } from './templates/verificacao-email';
import type { IdiomaEmail } from './templates/tipos';

interface DestinatarioEmail { nome: string; email: string; idioma: 'pt' | 'en' }
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async enviarRecuperacao(conta: DestinatarioEmail, link: string, validadeMin: number) {
    const m = templateRecuperacao({ ...conta, link, validadeMin });
    return this.enviar(conta.email, m.assunto, m.texto);
  }

  async enviarAcesso(destino: string, nome: string, senha: string, idioma: 'pt' | 'en' = 'pt') {
    const m = templateAcesso({ email: destino, nome, senhaTemporaria: senha, idioma });
    return this.enviar(destino, m.assunto, m.texto);
  }

  async enviarVerificacaoEmail(conta: DestinatarioEmail, link: string, validadeMin: number) {
    const m = templateVerificacaoEmail({ ...conta, link, validadeMin });
    return this.enviar(conta.email, m.assunto, m.texto);
  }

  async enviarVerificacaoDispositivo(conta: DestinatarioEmail, navegador: string, sistema: string, link: string) {
    const m = templateDispositivo({ ...conta, navegador, sistema, link });
    return this.enviar(conta.email, m.assunto, m.texto);
  }

  private async enviar(destino: string, assunto: string, texto: string) {
    const config = carregarEmailConfig();
    if (config.modo === 'log') { this.logger.log(`EMAIL (conteúdo omitido no modo log): ${assunto}`); return; }
    if (!config.remetente) throw new Error('EMAIL_REMETENTE tem de estar configurado para usar SMTP.');
    const { host, porta: port, seguro, utilizador, senha } = config.smtp;
    const transporter = nodemailer.createTransport({ host, port, secure: seguro, auth: utilizador ? { user: utilizador, pass: senha } : undefined });
    try {
      await transporter.sendMail({ from: config.remetente, to: destino, subject: assunto, text: texto });
    } catch (error) {
      const codigo = (error as { code?: string }).code ?? 'SMTP_ERROR';
      this.logger.error(`Falha de ligação ao SMTP ${host}:${port} (${codigo}).`);
      throw new ErroAplicacao('EMAIL_INDISPONIVEL');
    }
  }
}
