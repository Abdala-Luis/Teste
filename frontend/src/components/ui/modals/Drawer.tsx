"use client";

import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { useEffect } from "react";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  side?: "left" | "right";
  className?: string;
}

/** Painel lateral deslizante (drawer), responsivo e acessível por teclado. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  side = "right",
  className,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className={cn("fixed inset-0 z-[var(--z-modal)]", !open && "pointer-events-none")}>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity",
          open ? "opacity-100" : "opacity-0"
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || "Painel lateral"}
        className={cn(
          "absolute top-0 h-full w-full max-w-md border-l border-[var(--border-color)] bg-[var(--bg-primary)] p-6 shadow-pop overflow-y-auto transition-transform duration-200",
          side === "right" ? "right-0" : "left-0 border-l-0 border-r",
          open ? "translate-x-0" : side === "right" ? "translate-x-full" : "-translate-x-full",
          className
        )}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
          {title && (
            <h2 className="text-[length:var(--heading-subtitle)] font-semibold text-[var(--text-primary)]">
              {title}
            </h2>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Fechar"
          >
            <Icon name="close" size="md" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
