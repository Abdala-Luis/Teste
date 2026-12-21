"use client";

import { cn } from "@/lib/cn";
import { useState } from "react";

export interface TabItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

/** Navegação por separadores acessível, com scroll horizontal em ecrãs pequenos. */
export function Tabs({ items, defaultValue, value, onChange, className }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const active = value ?? internal;

  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };

  return (
    <div
      role="tablist"
      className={cn(
        "flex gap-1 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1 no-scrollbar",
        className
      )}
    >
      {items.map((item) => {
        const isSelected = active === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => select(item.value)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] px-4 py-2 text-sm font-medium transition-all shrink-0 cursor-pointer",
              "max-sm:min-h-10",
              isSelected
                ? "bg-[var(--bg-primary)] text-[var(--primary-600)] font-semibold shadow-xs border border-[var(--border-color)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 border border-transparent"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge}
          </button>
        );
      })}
    </div>
  );
}
