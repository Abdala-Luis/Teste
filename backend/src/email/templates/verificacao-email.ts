import type { IdiomaEmail, MensagemEmail } from './tipos';

export function templateVerificacaoEmail(d: { nome: string; link: string; validadeMin: number; idioma: IdiomaEmail }): MensagemEmail {
  return d.idioma === 'en'
    ? { assunto: 'Project Master — verify your email', texto: `Hello ${d.nome},\n\nVerify your email within ${d.validadeMin} minutes:\n${d.link}` }
    : { assunto: 'Project Master — confirme o seu email', texto: `Olá ${d.nome},\n\nConfirme o seu email nos próximos ${d.validadeMin} minutos:\n${d.link}` };
}
