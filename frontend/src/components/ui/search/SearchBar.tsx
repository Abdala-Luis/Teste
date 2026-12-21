"use client";

import { cn } from "./../../../lib/cn";
import Icon from "@/components/ui/Icon";
import { InputHTMLAttributes, forwardRef } from "react";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

/** Campo de pesquisa padronizado (texto 16px, borda uniforme, botão limpar acessível). */
export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, onClear, className, placeholder = "Pesquisar...", ...props },
  ref
) {
  return (
    <div className={cn("relative flex-1", className)}>
      <Icon name="search"
        size="md"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-[var(--control-height-md)] w-full rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] pl-10 pr-9",
          "text-base text-[var(--text-primary)] placeholder:text-[var(--text-disabled)]",
          "shadow-xs transition-all duration-150",
          "hover:border-[var(--border-color-strong)]",
          "focus:border-[var(--status-info)] focus:outline-none focus:ring-2 focus:ring-[var(--status-info)]/20"
        )}
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[var(--radius-sm)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label="Limpar pesquisa"
        >
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
});

SearchBar.displayName = "SearchBar";
