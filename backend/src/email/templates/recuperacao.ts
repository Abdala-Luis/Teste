import type { IdiomaEmail, MensagemEmail } from './tipos';

export function templateRecuperacao(d: { nome: string; link: string; validadeMin: number; idioma: IdiomaEmail }): MensagemEmail {
  return d.idioma === 'en'
    ? { assunto: 'Project Master — password reset', texto: `Hello ${d.nome},\n\nUse this link within ${d.validadeMin} minutes to set a new password:\n${d.link}\n\nIf you did not request this, ignore this email.` }
    : { assunto: 'Project Master — recuperação de senha', texto: `Olá ${d.nome},\n\nUse este link nos próximos ${d.validadeMin} minutos para definir uma nova senha:\n${d.link}\n\nSe não pediu a recuperação, ignore este email.` };
}
