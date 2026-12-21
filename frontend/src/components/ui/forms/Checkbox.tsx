"use client";

import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { InputHTMLAttributes, forwardRef, useId } from "react";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

/** Caixa de verificação acessível com foco de teclado visível e contraste adequado. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, id, disabled, ...props },
  ref
) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "inline-flex items-center gap-2.5 min-h-7 cursor-pointer select-none",
        disabled && "opacity-55 cursor-not-allowed",
        className
      )}
    >
      <span className="relative inline-flex h-5 w-5 shrink-0">
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />
        <span
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-color-strong)] bg-[var(--bg-primary)] transition-all",
            "peer-hover:border-[var(--primary-500)]",
            "peer-checked:border-[var(--primary-500)] peer-checked:bg-[var(--primary-500)] peer-checked:[&>span]:opacity-100",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--status-info)] peer-focus-visible:ring-offset-2"
          )}
          aria-hidden="true"
        >
          <Icon name="check" size="2xs" className="text-white opacity-0 transition-opacity" weight={600} />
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

Checkbox.displayName = "Checkbox";
