"use client";

import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { useEffect, useId } from "react";
import { createPortal } from "react-dom";

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

/** Janela modal centrada e responsiva, padronizada pelo design system. */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: ModalProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  if (typeof document === "undefined") return null;
  return createPortal((
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Fundo de sobreposição estático */}
      <div
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] select-none"
        aria-hidden="true"
      />

      {/* Painel da Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        className={cn(
          "relative flex w-full flex-col rounded-t-[var(--radius-lg)] sm:rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-pop overflow-hidden",
          "max-h-[92dvh]",
          sizes[size],
          className
        )}
      >
        {title && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-6 py-4">
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="text-[length:var(--heading-subtitle)] font-semibold leading-snug text-[var(--text-primary)]"
              >
                {title}
              </h2>
              {description && (
                <p
                  id={descId}
                  className="mt-1 text-sm text-[var(--text-secondary)] leading-normal"
                >
                  {description}
                </p>
              )}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="-mr-1.5 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Icon name="close" size="md" />
              </button>
            )}
          </div>
        )}

        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain",
            Boolean(title) &&
              "[&>:not([class*='p-']):not([class*='px-']):not(form[class*='p-'])]:px-6 [&>:not([class*='p-']):not([class*='py-']):not([class*='pb-']):not(form[class*='p-'])]:py-5"
          )}
        >
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  ), document.body);
}
