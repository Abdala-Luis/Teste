/**
 * Catálogo de códigos de erro de negócio.
 * As procedures lançam `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CODIGO'`
 * e a API traduz o código para a língua do utilizador.
 * Ao criar um código novo numa procedure, acrescentá-lo aqui.
 */
export type Idioma = 'pt' | 'en';

export interface DefinicaoErro {
  estado: number; // HTTP status
  pt: string;
  en: string;
}

export const CATALOGO_ERROS = {
  // Genéricos
  ERRO_INTERNO: { estado: 500, pt: 'Ocorreu um erro inesperado. Tente novamente.', en: 'An unexpected error occurred. Please try again.' },
  VALIDACAO_FALHOU: { estado: 400, pt: 'Os dados enviados são inválidos.', en: 'The submitted data is invalid.' },
  NAO_ENCONTRADO: { estado: 404, pt: 'Recurso não encontrado.', en: 'Resource not found.' },
  OPERACAO_INVALIDA: { estado: 400, pt: 'Operação inválida.', en: 'Invalid operation.' },
  ACCAO_INVALIDA: { estado: 400, pt: 'Operação inválida.', en: 'Invalid operation.' },
  REGISTO_DUPLICADO: { estado: 409, pt: 'Já existe um registo com estes dados.', en: 'A record with this data already exists.' },
  REFERENCIA_INVALIDA: { estado: 409, pt: 'O registo está relacionado com outros dados.', en: 'The record is linked to other data.' },
  SERVICO_INDISPONIVEL: { estado: 503, pt: 'Serviço temporariamente indisponível.', en: 'Service temporarily unavailable.' },
  ESTADO_INVALIDO: { estado: 400, pt: 'Estado inválido.', en: 'Invalid status.' },
  ESTADO_INALTERADO: { estado: 409, pt: 'O registo já está nesse estado.', en: 'The record is already in that status.' },

  // Autenticação e permissões
  NAO_AUTENTICADO: { estado: 401, pt: 'Sessão inválida ou expirada. Inicie sessão novamente.', en: 'Invalid or expired session. Please sign in again.' },
  PERMISSAO_NEGADA: { estado: 403, pt: 'Não tem permissão para esta operação.', en: 'You do not have permission for this operation.' },
  CSRF_INVALIDO: { estado: 403, pt: 'Pedido de segurança inválido. Actualize a página e tente novamente.', en: 'Invalid security request. Refresh the page and try again.' },
  SESSAO_INVALIDA: { estado: 401, pt: 'Sessão inválida ou expirada. Inicie sessão novamente.', en: 'Invalid or expired session. Please sign in again.' },
  EMAIL_NAO_VERIFICADO: { estado: 403, pt: 'Confirme o seu email antes de iniciar sessão.', en: 'Verify your email before signing in.' },
  DISPOSITIVO_NAO_AUTORIZADO: { estado: 403, pt: 'Enviámos um link de autorização para o seu email. Abra-o neste dispositivo e tente entrar novamente.', en: 'We sent an authorization link to your email. Open it on this device and sign in again.' },
  LIMITE_DISPOSITIVO: { estado: 429, pt: 'Já foi pedido um link de autorização recentemente. Verifique o seu email e tente novamente; se não recebeu o link, aguarde antes de pedir outro.', en: 'A device authorization link was requested recently. Check your email and try again; if you did not receive it, wait before requesting another.' },
  VERIFICACAO_INVALIDA: { estado: 400, pt: 'O link é inválido, expirou ou já foi utilizado.', en: 'This link is invalid, expired, or already used.' },
  LIMITE_VERIFICACAO: { estado: 429, pt: 'Aguarde antes de pedir outro email de verificação.', en: 'Wait before requesting another verification email.' },
  EMAIL_INDISPONIVEL: { estado: 503, pt: 'Não foi possível enviar o email agora. Verifique a configuração SMTP e tente novamente.', en: 'The email could not be sent right now. Check the SMTP settings and try again.' },
  CREDENCIAIS_INVALIDAS: { estado: 401, pt: 'Email ou senha incorrectos.', en: 'The email or password is incorrect.' },
  CONTA_SUSPENSA: { estado: 403, pt: 'Esta conta está suspensa. Contacte um administrador.', en: 'This account is suspended. Please contact an administrator.' },
  CONFIGURACAO_CONCLUIDA: { estado: 409, pt: 'A configuração inicial já foi concluída.', en: 'Initial setup has already been completed.' },
  SENHA_FRACA: { estado: 400, pt: 'A senha deve ter pelo menos 10 caracteres, com letras e números.', en: 'The password must be at least 10 characters long and contain letters and numbers.' },
  SENHA_ACTUAL_INVALIDA: { estado: 400, pt: 'A senha actual está incorrecta.', en: 'The current password is incorrect.' },
  SENHA_IGUAL: { estado: 400, pt: 'A nova senha tem de ser diferente da actual.', en: 'The new password must be different from the current one.' },
  RECUPERACAO_INVALIDA: { estado: 400, pt: 'O link de recuperação expirou ou já foi utilizado. Peça um novo.', en: 'The recovery link has expired or was already used. Request a new one.' },

  // Utilizadores
  UTILIZADOR_NAO_ENCONTRADO: { estado: 404, pt: 'Utilizador não encontrado.', en: 'User not found.' },
  EMAIL_EM_USO: { estado: 409, pt: 'Já existe uma conta com este email.', en: 'An account with this email already exists.' },
  UTILIZADOR_PROPRIO: { estado: 400, pt: 'Não pode alterar o perfil, o estado nem eliminar a sua própria conta.', en: 'You cannot change the role or status of, or delete, your own account.' },

  // Papéis e permissões
  PAPEL_NAO_ENCONTRADO: { estado: 404, pt: 'Perfil não encontrado.', en: 'Role not found.' },
  PAPEL_SISTEMA: { estado: 400, pt: 'Um perfil de sistema não pode ser eliminado nem ter as permissões alteradas.', en: 'A system role cannot be deleted or have its permissions changed.' },
  PAPEL_EM_USO: { estado: 409, pt: 'O perfil está atribuído a utilizadores. Mude-lhes o perfil antes de o eliminar.', en: 'The role is assigned to users. Change their role before deleting it.' },
  CODIGO_EM_USO: { estado: 409, pt: 'Já existe um perfil com este código.', en: 'A role with this code already exists.' },
  NOME_EM_USO: { estado: 409, pt: 'Já existe um perfil com este nome.', en: 'A role with this name already exists.' },
  PERMISSAO_INVALIDA: { estado: 400, pt: 'Uma das permissões escolhidas não existe.', en: 'One of the selected permissions does not exist.' },
  PERMISSOES_OBRIGATORIAS: { estado: 400, pt: 'Escolha pelo menos uma permissão.', en: 'Choose at least one permission.' },
} satisfies Record<string, DefinicaoErro>;

export type CodigoErro = keyof typeof CATALOGO_ERROS;

/** Formato de um código lançado por uma procedure (evita expor mensagens técnicas). */
export const FORMATO_CODIGO = /^[A-Z][A-Z0-9_]{2,59}$/;

export function eCodigoConhecido(codigo: string): codigo is CodigoErro {
  return Object.prototype.hasOwnProperty.call(CATALOGO_ERROS, codigo);
}
