import type { IdiomaEmail, MensagemEmail } from './tipos';

export function templateDispositivo(d: { nome: string; navegador: string; sistema: string; link: string; idioma: IdiomaEmail }): MensagemEmail {
  return d.idioma === 'en'
    ? { assunto: 'Project Master — verify this device', texto: `Hello ${d.nome},\n\nA new device (${d.navegador}, ${d.sistema}) tried to sign in. Open this one-time link in the same browser where you started signing in:\n${d.link}\n\nIf this was not you, change your password.` }
    : { assunto: 'Project Master — confirme este dispositivo', texto: `Olá ${d.nome},\n\nUm novo dispositivo (${d.navegador}, ${d.sistema}) tentou iniciar sessão. Abra este link único no mesmo navegador onde iniciou a sessão:\n${d.link}\n\nSe não foi você, altere a sua senha.` };
}
