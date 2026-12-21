import type { Request } from 'express';
import type { MetaSessao } from './auth.service';

export function metadadosSessao(req: Request): MetaSessao {
  const ua = String(req.headers['user-agent'] ?? '').slice(0, 500);
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Desconhecido';
  const system = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iOS/.test(ua) ? 'iOS' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Desconhecido';
  // A API não confia em X-Forwarded-For enviado pelo cliente; req.ip é o peer observado pelo servidor.
  return { ip: (req.ip || '').slice(0, 45), userAgent: ua, navegador: browser, sistema: system };
}
