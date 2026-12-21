import type { IdiomaEmail, MensagemEmail } from './tipos';

export function templateAcesso(d: { nome: string; email: string; senhaTemporaria: string; idioma: IdiomaEmail }): MensagemEmail {
  return d.idioma === 'en'
    ? { assunto: 'Project Master — account access', texto: `Hello ${d.nome}, your account has been created.\n\nEmail: ${d.email}\nTemporary password: ${d.senhaTemporaria}\nChange your password after signing in.` }
    : { assunto: 'Project Master — acesso à conta', texto: `Olá ${d.nome}, a sua conta foi criada.\n\nEmail: ${d.email}\nSenha temporária: ${d.senhaTemporaria}\nAltere a senha após entrar.` };
}
