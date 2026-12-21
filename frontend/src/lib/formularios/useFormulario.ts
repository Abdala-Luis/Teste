"use client";

import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import { ErroApi } from "@/lib/api/cliente";

type Valores = Record<string, string>;
export type Erros<V extends Valores> = Partial<Record<keyof V, string>>;

/**
 * Estado de um formulário: valores, erros por campo e submissão.
 *  - Os erros só aparecem depois de o campo ser visitado ou de uma tentativa de submissão.
 *  - Na submissão, o foco vai para o primeiro campo com erro.
 *  - `aplicarErroApi` mostra nos campos certos os erros de validação devolvidos pela API.
 */
export function useFormulario<V extends Valores>(inicial: V, validar: (v: V) => Erros<V>) {
  const [base, setBase] = useState<V>(inicial);
  const [valores, setValores] = useState<V>(inicial);
  const [tocados, setTocados] = useState<Partial<Record<keyof V, boolean>>>({});
  const [submetido, setSubmetido] = useState(false);
  const [errosApi, setErrosApi] = useState<Erros<V>>({});

  const errosLocais = validar(valores);
  const erros: Erros<V> = { ...errosLocais, ...errosApi };
  const erroDe = (k: keyof V) => (tocados[k] || submetido ? erros[k] : undefined);
  const alterado = (Object.keys(valores) as (keyof V)[]).some((k) => valores[k] !== base[k]);

  const definir = useCallback((k: keyof V, v: string) => {
    setValores((x) => ({ ...x, [k]: v }));
    setErrosApi((e) => {
      if (!e[k]) return e;
      const n = { ...e };
      delete n[k];
      return n;
    });
  }, []);

  /** Propriedades para ligar um Input/Select/Textarea: <Input {...campo("email")} /> */
  function campo(k: keyof V) {
    return {
      name: String(k),
      value: valores[k],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => definir(k, e.target.value),
      onBlur: () => setTocados((t) => ({ ...t, [k]: true })),
      error: erroDe(k),
    };
  }

  function submeter(accao: (v: V) => Promise<void> | void) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSubmetido(true);
      const primeiro = (Object.keys(errosLocais) as (keyof V)[]).find((k) => errosLocais[k]);
      if (primeiro) {
        e.currentTarget.querySelector<HTMLElement>(`[name="${String(primeiro)}"]`)?.focus();
        return;
      }
      await accao(valores);
    };
  }

  /** Repõe o formulário (por omissão, nos valores iniciais); os novos valores passam a ser a base. */
  function reiniciar(v: V = inicial) {
    setBase(v);
    setValores(v);
    setTocados({});
    setSubmetido(false);
    setErrosApi({});
  }

  /**
   * Se a API recusou campos concretos (VALIDACAO_FALHOU) ou um campo conhecido (ex.: EMAIL_EM_USO → email),
   * marca-os com a mensagem dada. Devolve true quando algum campo foi marcado.
   */
  function aplicarErroApi(erro: unknown, mensagemCampo: string, porCodigo: Partial<Record<string, keyof V>> = {}): boolean {
    if (!(erro instanceof ErroApi)) return false;
    const marcados: Erros<V> = {};
    const alvo = porCodigo[erro.codigo];
    if (alvo) marcados[alvo] = erro.message;
    for (const c of erro.camposInvalidos) if (c in valores) marcados[c as keyof V] = mensagemCampo;
    if (!Object.keys(marcados).length) return false;
    setErrosApi(marcados);
    setSubmetido(true);
    return true;
  }

  return { valores, definir, campo, erros, erroDe, submeter, reiniciar, aplicarErroApi, alterado, valido: !Object.values(errosLocais).some(Boolean) };
}
