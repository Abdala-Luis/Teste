"use client";

import { createContext, useContext } from "react";
import type { Conta } from "@/lib/api/tipos";

export interface ValorSessao {
  conta: Conta;
  /** Volta a ler a conta (depois de alterar os dados pessoais). */
  recarregar: () => Promise<void>;
  /** Termina a sessão neste dispositivo e volta ao login. */
  terminar: () => Promise<void>;
  /**
   * Só para mostrar ou esconder botões. A autorização real é feita pela API e pelas procedures:
   * esconder um botão nunca dá nem tira acesso.
   */
  pode: (permissao: string) => boolean;
}

const ContextoSessao = createContext<ValorSessao | null>(null);
export const ProvedorSessao = ContextoSessao.Provider;

export function useSessao(): ValorSessao {
  const v = useContext(ContextoSessao);
  if (!v) throw new Error("useSessao tem de ser usado dentro de <ProvedorSessao>");
  return v;
}
