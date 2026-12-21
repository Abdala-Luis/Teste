"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { DICIONARIOS, type Dicionario, type Idioma } from "./dicionarios";

interface ValorI18n {
  idioma: Idioma;
  t: Dicionario;
  mudarIdioma: (idioma: Idioma) => void;
}

const ContextoI18n = createContext<ValorI18n | null>(null);

/**
 * Textos da interface. O idioma é guardado pelo `Shell` (estado + localStorage) e num cookie
 * `idioma`, que a API também lê para traduzir as mensagens de erro.
 */
export function ProvedorI18n({ idioma, aoMudarIdioma, children }: { idioma: Idioma; aoMudarIdioma: (i: Idioma) => void; children: ReactNode }) {
  const mudarIdioma = useCallback(
    (novo: Idioma) => {
      document.cookie = `idioma=${novo}; path=/; max-age=31536000; samesite=lax`;
      aoMudarIdioma(novo);
    },
    [aoMudarIdioma],
  );
  return (
    <ContextoI18n.Provider value={{ idioma, t: DICIONARIOS[idioma], mudarIdioma }}>{children}</ContextoI18n.Provider>
  );
}

export function useTextos(): ValorI18n {
  const v = useContext(ContextoI18n);
  if (!v) throw new Error("useTextos tem de ser usado dentro de <ProvedorI18n>");
  return v;
}
