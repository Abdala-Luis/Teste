"use client";

import { cn } from "./../../../lib/cn";
import Icon from "@/components/ui/Icon";
import { SelectHTMLAttributes, forwardRef, useId } from "react";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: boolean | string;
}

/** Select nativo estilizado segundo o design system (label 14px, texto 16px). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, placeholder, error, id, required, className, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hasError = Boolean(error);
  const errorMessage = typeof error === "string" ? error : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={selectId}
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
      <div className="relative w-full">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={hasError || undefined}
          className={cn(
            "h-[var(--control-height-md)] w-full appearance-none rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 pr-10",
            "text-base text-[var(--text-primary)] font-normal shadow-xs transition-all duration-150",
            "hover:border-[var(--border-color-strong)]",
            "focus:border-[var(--status-info)] focus:outline-none focus:ring-2 focus:ring-[var(--status-info)]/20",
            "disabled:cursor-not-allowed disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] disabled:border-[var(--border-color)]",
            hasError &&
              "border-[var(--status-danger)] bg-[var(--status-danger-bg)]/40 focus:border-[var(--status-danger)] focus:ring-[var(--status-danger)]/20",
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" className="text-[var(--text-muted)] bg-[var(--bg-primary)]">
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="text-[var(--text-primary)] bg-[var(--bg-primary)] py-1"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <Icon name="expand_more"
          size="sm"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          aria-hidden="true"
        />
      </div>
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-[var(--text-danger)]">
          {errorMessage}
        </p>
      )}
    </div>
  );
});

Select.displayName = "Select";
