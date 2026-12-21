"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { ConfirmDialog, type ConfirmVariant } from "@/components/ui/feedback/ConfirmDialog";
import { useTextos } from "@/lib/i18n/cliente";

export interface PedidoConfirmacao {
  titulo: string;
  mensagem: string;
  rotuloConfirmar?: string;
  variante?: ConfirmVariant;
  /** Se indicada, corre com o diálogo aberto ("A processar…") e fecha no fim. */
  accao?: () => Promise<unknown>;
}

type Confirmar = (p: PedidoConfirmacao) => Promise<boolean>;
const Contexto = createContext<Confirmar | null>(null);

/**
 * Regra do projecto: toda a acção que altera dados é confirmada antes.
 *   const confirmar = useConfirmar();
 *   if (await confirmar({ titulo, mensagem, variante: "danger", accao: () => api(...) })) toast(...)
 * Devolve true se o utilizador confirmou e a acção (se houver) terminou sem erro.
 * Se a acção falhar, o erro é relançado para quem chamou.
 */
export function ProvedorConfirmacao({ children }: { children: ReactNode }) {
  const { t } = useTextos();
  const [pedido, setPedido] = useState<PedidoConfirmacao | null>(null);
  const [aProcessar, setAProcessar] = useState(false);
  const resolver = useRef<{ ok: (v: boolean) => void; falha: (e: unknown) => void } | null>(null);

  const confirmar = useCallback<Confirmar>((p) => {
    setPedido(p);
    return new Promise<boolean>((ok, falha) => {
      resolver.current = { ok, falha };
    });
  }, []);

  const terminar = (fn: (r: NonNullable<typeof resolver.current>) => void) => {
    const r = resolver.current;
    resolver.current = null;
    setPedido(null);
    setAProcessar(false);
    if (r) fn(r);
  };

  return (
    <Contexto.Provider value={confirmar}>
      {children}
      <ConfirmDialog
        isOpen={pedido !== null}
        title={pedido?.titulo}
        message={pedido?.mensagem ?? ""}
        confirmLabel={pedido?.rotuloConfirmar ?? t.confirmar.confirmar}
        cancelLabel={t.confirmar.cancelar}
        processingLabel={t.confirmar.aProcessar}
        variant={pedido?.variante}
        isProcessing={aProcessar}
        onCancel={() => !aProcessar && terminar((r) => r.ok(false))}
        onConfirm={async () => {
          if (!pedido?.accao) return terminar((r) => r.ok(true));
          setAProcessar(true);
          try {
            await pedido.accao();
            terminar((r) => r.ok(true));
          } catch (e) {
            terminar((r) => r.falha(e));
          }
        }}
      />
    </Contexto.Provider>
  );
}

export function useConfirmar(): Confirmar {
  const c = useContext(Contexto);
  if (!c) throw new Error("useConfirmar tem de ser usado dentro de <ProvedorConfirmacao>");
  return c;
}
