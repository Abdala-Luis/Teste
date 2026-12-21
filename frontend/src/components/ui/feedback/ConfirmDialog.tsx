"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/ui/Icon";
import { Button, ButtonVariant } from "@/components/ui/buttons/Button";

export type ConfirmVariant =
  | "default"
  | "danger"
  | "warning"
  | "info"
  | "success";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  /** Estilo do botão de confirmar, útil p/ ações destrutivas */
  variant?: ConfirmVariant;
  /** Força o estado de processamento (controlado pelo pai) */
  isProcessing?: boolean;
  /** Texto do botão durante o processamento */
  processingLabel?: string;
  /** Conteúdo extra por baixo da mensagem (ex.: pré-visualização). */
  children?: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const VARIANTS: Record<
  ConfirmVariant,
  { iconBox: string; buttonVariant: ButtonVariant; icon: string }
> = {
  default: {
    iconBox: "bg-[var(--primary-50)] text-[var(--primary-600)] border-[var(--primary-200)]",
    buttonVariant: "primary",
    icon: "help",
  },
  danger: {
    iconBox:
      "bg-[var(--status-danger-bg)] text-[var(--text-danger)] border-[var(--status-danger-border)]",
    buttonVariant: "danger",
    icon: "delete",
  },
  warning: {
    iconBox:
      "bg-[var(--status-warning-bg)] text-[var(--status-warning-strong)] border-[var(--status-warning-border)]",
    buttonVariant: "warning",
    icon: "warning",
  },
  info: {
    iconBox:
      "bg-[var(--status-info-bg)] text-[var(--text-info)] border-[var(--status-info-border)]",
    buttonVariant: "info",
    icon: "info",
  },
  success: {
    iconBox:
      "bg-[var(--status-success-bg)] text-[var(--text-success)] border-[var(--status-success-border)]",
    buttonVariant: "success",
    icon: "check_circle",
  },
};

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
  variant = "default",
  isProcessing = false,
  processingLabel = "A processar...",
  children,
}: ConfirmDialogProps) {
  const titleId = useId();
  const msgId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const mountedRef = useRef(true);
  const [internalProcessing, setInternalProcessing] = useState(false);

  const processing = isProcessing || internalProcessing;
  const processingRef = useRef(processing);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    processingRef.current = processing;
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) setInternalProcessing(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const node = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    (cancelRef.current ?? node?.querySelector<HTMLElement>(FOCUSABLE))?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (!processingRef.current) onCancelRef.current();
        return;
      }
      if (e.key !== "Tab" || !node) return;

      const items = node.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  async function handleConfirm() {
    if (processing) return;
    try {
      const result = onConfirm();
      if (result && typeof (result as Promise<void>).then === "function") {
        setInternalProcessing(true);
        await result;
      }
    } finally {
      if (mountedRef.current) setInternalProcessing(false);
    }
  }

  if (!isOpen) return null;

  const v = VARIANTS[variant];

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-confirm)] flex items-end justify-center bg-slate-950/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={msgId}
        aria-busy={processing}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[var(--radius-lg)] border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-pop sm:max-h-[calc(100dvh-2rem)] sm:max-w-md sm:rounded-[var(--radius-md)]"
      >
        <div className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto overscroll-contain px-6 pb-4 pt-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border ${v.iconBox}`}
            aria-hidden="true"
          >
            <Icon name={v.icon} size="xl" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            {title && (
              <h2
                id={titleId}
                className="break-words text-[length:var(--heading-subtitle)] font-semibold leading-snug text-[var(--text-primary)]"
              >
                {title}
              </h2>
            )}
            <p
              id={msgId}
              className="break-words text-sm leading-relaxed text-[var(--text-secondary)]"
            >
              {message}
            </p>
            {children && <div className="mt-4">{children}</div>}
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4 sm:flex-row sm:justify-end">
          <Button
            ref={cancelRef}
            variant="secondary"
            onClick={onCancel}
            disabled={processing}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={v.buttonVariant}
            onClick={handleConfirm}
            loading={processing}
          >
            {processing ? processingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
