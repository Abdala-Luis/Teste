"use client";

import { cn } from "../../../lib/cn";
import { InputHTMLAttributes, forwardRef, useId } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: boolean | string;
  hint?: string;
}

/** Campo de entrada padronizado: label 14px, texto 16px, bordas uniformes e foco acessível. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, leftIcon, rightIcon, error, hint, id, required, className, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasError = Boolean(error);
  const errorMessage = typeof error === "string" ? error : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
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
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-[var(--text-muted)] inline-flex items-center"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={hasError || undefined}
          className={cn(
            "h-[var(--control-height-md)] w-full rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5",
            "text-base text-[var(--text-primary)] placeholder:text-[var(--text-disabled)]",
            "shadow-xs transition-all duration-150",
            "hover:border-[var(--border-color-strong)]",
            "focus:border-[var(--status-info)] focus:outline-none focus:ring-2 focus:ring-[var(--status-info)]/20",
            "disabled:cursor-not-allowed disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] disabled:border-[var(--border-color)]",
            Boolean(leftIcon) && "pl-10",
            Boolean(rightIcon) && "pr-10",
            hasError &&
              "border-[var(--status-danger)] bg-[var(--status-danger-bg)]/40 focus:border-[var(--status-danger)] focus:ring-[var(--status-danger)]/20",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <span className="absolute right-3.5 text-[var(--text-muted)] inline-flex items-center">
            {rightIcon}
          </span>
        )}
      </div>
      {hint && !errorMessage && (
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      )}
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-[var(--text-danger)]">
          {errorMessage}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";
