/** Conteúdo do token de sessão (cookie pm_session). */
export interface PayloadToken {
  sub: number;
  jti: string;
  sid?: number;
}

/** Utilizador do pedido, injectado com @UtilizadorActual(). Vem sempre do token, nunca do cliente. */
export interface UtilizadorAutenticado {
  id: number;
  sessaoId?: number;
  /** Identificador da sessão (para terminar só esta sessão). */
  jti: string;
}
