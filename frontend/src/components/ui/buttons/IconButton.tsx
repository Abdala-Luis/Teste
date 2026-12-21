"use client";

import { cn } from "../../../lib/cn";
import { ButtonHTMLAttributes, forwardRef } from "react";

export type IconButtonVariant = "solid" | "soft" | "ghost" | "outline" | "danger";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  variant?: IconButtonVariant;
  size?: "sm" | "md" | "lg";
  "aria-label": string;
}

const variants: Record<IconButtonVariant, string> = {
  solid:
    "bg-[var(--primary-500)] text-[var(--text-inverse)] hover:bg-[var(--primary-600)] active:bg-[var(--primary-700)] shadow-xs",
  soft:
    "bg-[var(--primary-50)] text-[var(--primary-600)] hover:bg-[var(--primary-100)] active:bg-[var(--primary-200)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] active:bg-[var(--bg-tertiary)]",
  outline:
    "bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]",
  danger:
    "bg-[var(--status-danger-bg)] text-[var(--text-danger)] border border-[var(--status-danger-border)] hover:bg-[var(--status-danger)] hover:text-[var(--text-inverse)]",
};

const sizes = {
  sm: "h-[var(--control-height-sm)] w-[var(--control-height-sm)] max-sm:min-h-10 max-sm:min-w-10",
  md: "h-[var(--control-height-md)] w-[var(--control-height-md)]",
  lg: "h-[var(--control-height-lg)] w-[var(--control-height-lg)]",
};

/** Botão apenas com ícone, acessível e com área de toque confortável. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, variant = "ghost", size = "md", type = "button", className, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center shrink-0 rounded-[var(--radius-md)] cursor-pointer transition-colors duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-info)] focus-visible:ring-offset-2",
        "disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {icon}
    </button>
  );
});

IconButton.displayName = "IconButton";
