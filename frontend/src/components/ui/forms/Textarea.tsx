"use client";

import { cn } from "@/lib/cn";
import { TextareaHTMLAttributes, forwardRef, useId } from "react";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: boolean | string;
}

/** Área de texto multi-linha padronizada (label 14px, texto 16px, borda uniforme). */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, id, required, className, rows = 4, ...props },
  ref
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hasError = Boolean(error);
  const errorMessage = typeof error === "string" ? error : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-[var(--text-primary)] leading-snug"
        >
          {label}
          {required && (
            <span className="ml-1 text-[var(--text-danger)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={hasError || undefined}
        className={cn(
          "w-full resize-y rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5",
          "text-base text-[var(--text-primary)] leading-relaxed placeholder:text-[var(--text-disabled)]",
          "shadow-xs transition-all duration-150",
          "hover:border-[var(--border-color-strong)]",
          "focus:border-[var(--status-info)] focus:outline-none focus:ring-2 focus:ring-[var(--status-info)]/20",
          "disabled:cursor-not-allowed disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)]",
          hasError &&
            "border-[var(--status-danger)] bg-[var(--status-danger-bg)]/40 focus:border-[var(--status-danger)] focus:ring-[var(--status-danger)]/20",
          className
        )}
        {...props}
      />
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-[var(--text-danger)]">
          {errorMessage}
        </p>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";
