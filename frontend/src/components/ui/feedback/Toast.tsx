"use client";

import { cn } from "../../../lib/cn";
import Icon from "@/components/ui/Icon";
import { createContext, useCallback, useContext, useState } from "react";

export interface ToastMessage {
  id: number;
  tone: "success" | "danger" | "warning" | "info";
  title: string;
}

interface ToastContextValue {
  push: (tone: ToastMessage["tone"], title: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const icons = {
  success: "check_circle",
  danger: "cancel",
  warning: "warning",
  info: "info",
};

const colors = {
  success: "text-[var(--status-success)]",
  danger: "text-[var(--status-danger)]",
  warning: "text-[var(--status-warning)]",
  info: "text-[var(--status-info)]",
};

/** Fornecedor de notificações "toast" flutuantes padronizadas. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const push = useCallback((tone: ToastMessage["tone"], title: string) => {
    const id = Date.now();
    setMessages((m) => [...m, { id, tone, title }]);
    setTimeout(() => setMessages((m) => m.filter((msg) => msg.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[var(--z-feedback)] flex flex-col gap-2.5 w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      >
        {messages.map((m) => {
          return (
            <div
              key={m.id}
              role={m.tone === "danger" ? "alert" : "status"}
              className="pointer-events-auto flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 shadow-pop"
            >
              <Icon name={icons[m.tone]} size="lg" className={cn("shrink-0", colors[m.tone])} />
              <p className="flex-1 text-sm font-medium text-[var(--text-primary)]">
                {m.title}
              </p>
              <button
                type="button"
                onClick={() => setMessages((mm) => mm.filter((x) => x.id !== m.id))}
                className="rounded-[var(--radius-sm)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Fechar notificação"
              >
                <Icon name="close" size="xs" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/** Hook para disparar toasts: const { push } = useToast(); push("success", "Guardado!"); */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider>");
  return ctx;
}
