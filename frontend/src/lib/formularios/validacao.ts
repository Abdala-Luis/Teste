/**
 * Verificações de FORMATO para dar retorno imediato nos formulários.
 * Não decidem nada: a API (DTOs) e as procedures validam tudo de novo e são a autoridade.
 * As expressões espelham as do backend para que o utilizador não seja surpreendido.
 */
export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const REGEX_TELEFONE = /^\+?[0-9][0-9 ]{6,19}$/;
export const REGEX_CODIGO_PAPEL = /^[a-z][a-z0-9_.-]{2,59}$/;
export const SENHA_MINIMO = 10;

export interface RegrasSenha {
  tamanho: boolean;
  letra: boolean;
  numero: boolean;
  misto: boolean;
  simbolo: boolean;
}

/** Regras cumpridas e pontuação (0–4) para o medidor de força. */
export function avaliarSenha(s: string): { regras: RegrasSenha; pontos: number; aceite: boolean } {
  const regras: RegrasSenha = {
    tamanho: s.length >= SENHA_MINIMO,
    letra: /[A-Za-zÀ-ÿ]/.test(s),
    numero: /\d/.test(s),
    misto: /[a-z]/.test(s) && /[A-Z]/.test(s),
    simbolo: /[^A-Za-z0-9À-ÿ\s]/.test(s),
  };
  const aceite = regras.tamanho && regras.letra && regras.numero;
  let pontos = 0;
  if (s.length > 0) pontos = 1;
  if (aceite) pontos = 2;
  if (aceite && (regras.misto || regras.simbolo)) pontos = 3;
  if (aceite && regras.misto && regras.simbolo && s.length >= 14) pontos = 4;
  return { regras, pontos, aceite };
}

/** Senha aleatória com maiúsculas, minúsculas, números e símbolos (crypto do browser). */
export function gerarSenhaSegura(tamanho = 16): string {
  const grupos = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%&*?"];
  const todos = grupos.join("");
  const aleatorio = (n: number) => {
    const v = new Uint32Array(1);
    crypto.getRandomValues(v);
    return v[0] % n;
  };
  const chars = grupos.map((g) => g[aleatorio(g.length)]);
  while (chars.length < tamanho) chars.push(todos[aleatorio(todos.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
