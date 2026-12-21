'use client';
import { useCallback, useEffect, useState } from 'react';
import { ProvedorI18n } from '@/lib/i18n/cliente';
import type { Idioma } from '@/lib/i18n/dicionarios';

const CHAVE_IDIOMA = 'pm-lang';

/** Raiz do cliente: guarda o idioma escolhido e mantém o tema guardado no browser. */
export function Providers({ children }: { children: React.ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>('pt');

  useEffect(() => {
    const guardado = localStorage.getItem(CHAVE_IDIOMA);
    if (guardado === 'pt' || guardado === 'en') setIdioma(guardado);
    // Sem escolha guardada, mantém a decisão do script do layout (preferência do sistema).
    const tema = localStorage.getItem('theme');
    if (tema) document.documentElement.classList.toggle('dark', tema === 'dark');
  }, []);

  useEffect(() => {
    document.documentElement.lang = idioma === 'pt' ? 'pt-MZ' : 'en';
    document.cookie = `idioma=${idioma}; path=/; max-age=31536000; samesite=lax`;
  }, [idioma]);

  const mudar = useCallback((novo: Idioma) => {
    setIdioma(novo);
    localStorage.setItem(CHAVE_IDIOMA, novo);
  }, []);

  return <ProvedorI18n idioma={idioma} aoMudarIdioma={mudar}>{children}</ProvedorI18n>;
}
