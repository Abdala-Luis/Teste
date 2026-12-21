"use client";

import { cn } from "@/lib/cn";
import { InputHTMLAttributes, forwardRef, useId } from "react";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

/** Botão de opção (rádio) acessível com foco de teclado visível e contraste adequado. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, className, id, disabled, ...props },
  ref
) {
  const generatedId = useId();
  const radioId = id ?? generatedId;

  return (
    <label
      htmlFor={radioId}
      className={cn(
        "inline-flex items-center gap-2.5 min-h-7 cursor-pointer select-none",
        disabled && "opacity-55 cursor-not-allowed",
        className
      )}
    >
      <span className="relative inline-flex h-5 w-5 shrink-0">
        <input
          ref={ref}
          type="radio"
          id={radioId}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />
        <span
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-color-strong)] bg-[var(--bg-primary)] transition-all",
            "peer-hover:border-[var(--primary-500)]",
            "peer-checked:border-[var(--primary-500)] peer-checked:[&>span]:opacity-100",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--status-info)] peer-focus-visible:ring-offset-2"
          )}
          aria-hidden="true"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary-500)] opacity-0 transition-opacity" />
        </span>
      </span>
      {label && (
        <span className="text-sm text-[var(--text-primary)] leading-snug">
          {label}
        </span>
      )}
    </label>
  );
});

Radio.displayName = "Radio";
