import type { Request } from 'express';
import type { Idioma } from '../erros/catalogo';

/** Idioma do pedido: cookie `idioma` (definido pelo frontend) > cabeçalho Accept-Language > pt. */
export function idiomaDoPedido(req: Request, padrao: Idioma = 'pt'): Idioma {
  const cookie = (req as Request & { cookies?: Record<string, string> }).cookies?.idioma;
  if (cookie === 'pt' || cookie === 'en') return cookie;
  const aceitar = String(req.headers['accept-language'] ?? '').trim().toLowerCase();
  if (aceitar.startsWith('en')) return 'en';
  if (aceitar.startsWith('pt')) return 'pt';
  return padrao;
}
