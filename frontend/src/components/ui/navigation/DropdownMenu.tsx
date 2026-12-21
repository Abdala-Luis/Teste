"use client";

import { cn } from "@/lib/cn";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

export interface DropdownAction {
  label: string;
  icon?: React.ReactNode | string;
  onClick?: () => void;
  onSelect?: () => void;
  danger?: boolean;
}

export interface DropdownOption {
  label: string;
  value?: string;
  icon?: React.ReactNode | string;
  danger?: boolean;
  onSelect?: () => void;
  onClick?: () => void;
}

export interface DropdownMenuProps {
  trigger?: React.ReactNode;
  triggerIcon?: React.ReactNode;
  options?: DropdownOption[];
  actions?: DropdownAction[];
  align?: "left" | "right";
  className?: string;
}

/** Menu dropdown contextual padronizado e acessível por teclado (Escape). */
export function DropdownMenu({
  trigger,
  triggerIcon,
  options,
  actions,
  align = "right",
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const finalTrigger = trigger || triggerIcon;
  const rawList = options || actions || [];

  const items = rawList.map((item) => ({
    label: item.label,
    icon: item.icon,
    danger: item.danger,
    action: item.onClick || item.onSelect || (() => {}),
  }));

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative inline-block" ref={ref}>
      <div
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className="cursor-pointer"
      >
        {finalTrigger}
      </div>
      {open && (
        <div
          role="menu"
          className={cn(
            "absolute z-[var(--z-dropdown)] mt-1.5 min-w-[190px] rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-1.5 shadow-pop",
            align === "right" ? "right-0" : "left-0",
            className
          )}
        >
          {items.map((opt, i) => (
            <button
              key={i}
              type="button"
              role="menuitem"
              onClick={(e) => {
                e.stopPropagation();
                opt.action();
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-left transition-colors cursor-pointer",
                opt.danger
                  ? "text-[var(--text-danger)] hover:bg-[var(--status-danger-bg)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              )}
            >
              {typeof opt.icon === "string" ? <Icon name={opt.icon} size="xs" /> : opt.icon}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
