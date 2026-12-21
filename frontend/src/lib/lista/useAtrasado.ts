"use client";

import { useEffect, useState } from "react";

/** Debounce: o valor só muda depois de ms sem alterações (a pesquisa não pede à API a cada tecla). */
export function useAtrasado<T>(valor: T, ms = 300): T {
  const [v, setV] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setV(valor), ms);
    return () => clearTimeout(id);
  }, [valor, ms]);
  return v;
}
