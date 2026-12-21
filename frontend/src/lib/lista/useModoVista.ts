"use client";

import { useEffect, useState } from "react";

/** Modo de apresentação das listagens. */
export type ModoVista = "lista" | "grelha";

/** Lembra o modo lista/grelha escolhido em cada ecrã (só neste browser). */
export function useModoVista(ecra: string): [ModoVista, (m: ModoVista) => void] {
  const chave = `vista:${ecra}`;
  const [modo, setModo] = useState<ModoVista>("lista");

  useEffect(() => {
    try {
      const v = localStorage.getItem(chave);
      if (v === "lista" || v === "grelha") setModo(v);
    } catch {
      /* sem armazenamento: fica em lista */
    }
  }, [chave]);

  return [
    modo,
    (m) => {
      setModo(m);
      try {
        localStorage.setItem(chave, m);
      } catch {
        /* ignora */
      }
    },
  ];
}
