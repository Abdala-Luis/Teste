"use client";

import { cn } from "./../../../lib/cn";
import Icon, { type TamanhoIcone } from "@/components/ui/Icon";
import {
  ButtonHTMLAttributes,
  forwardRef,
  isValidElement,
  cloneElement,
  ReactElement,
} from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "ghost"
  | "outline"
  | "white";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** @deprecated use `leftIcon` instead */
  icon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: [
    "bg-[var(--primary-500)] text-[var(--text-inverse)]",
    "hover:bg-[var(--primary-600)]",
    "active:bg-[var(--primary-700)]",
    "border border-transparent shadow-xs",
  ].join(" "),

  secondary: [
    "bg-[var(--bg-secondary)] text-[var(--text-primary)]",
    "border border-[var(--border-color)]",
    "hover:bg-[var(--primary-50)] hover:text-[var(--primary-600)] hover:border-[var(--primary-200)]",
    "active:bg-[var(--primary-100)]",
  ].join(" "),

  success: [
    "bg-[var(--status-success)] text-[var(--text-inverse)]",
    "hover:bg-[var(--status-success-hover)]",
    "active:brightness-95",
    "border border-transparent shadow-xs",
  ].join(" "),

  danger: [
    "bg-[var(--status-danger)] text-[var(--text-inverse)]",
    "hover:bg-[var(--status-danger-hover)]",
    "active:brightness-95",
    "border border-transparent shadow-xs",
  ].join(" "),

  warning: [
    "bg-[var(--status-warning-strong)] text-[var(--text-inverse)]",
    "hover:brightness-95",
    "active:brightness-90",
    "border border-transparent shadow-xs",
  ].join(" "),

  info: [
    "bg-[var(--status-info)] text-[var(--text-inverse)]",
    "hover:bg-[var(--status-info-hover)]",
    "active:brightness-95",
    "border border-transparent shadow-xs",
  ].join(" "),

  ghost: [
    "bg-transparent text-[var(--text-secondary)]",
    "border border-transparent",
    "hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]",
    "active:bg-[var(--bg-tertiary)]",
  ].join(" "),

  outline: [
    "bg-[var(--bg-primary)] text-[var(--text-primary)]",
    "border border-[var(--border-color-strong)]",
    "hover:bg-[var(--bg-secondary)] hover:border-[var(--text-muted)]",
    "active:bg-[var(--bg-tertiary)]",
  ].join(" "),

  white: [
    "bg-[var(--bg-primary)] text-[var(--text-primary)] font-semibold",
    "border border-[var(--border-color)] shadow-xs",
    "hover:bg-[var(--bg-secondary)] hover:border-[var(--border-color-strong)] hover:shadow-sm",
    "active:bg-[var(--bg-tertiary)] active:shadow-none",
  ].join(" "),
};

const sizes: Record<ButtonSize, { container: string; iconSize: TamanhoIcone }> = {
  sm: {
    container:
      "h-[var(--control-height-sm)] max-sm:min-h-[44px] min-w-9 px-3 text-sm gap-1.5",
    iconSize: "xs",
  },
  md: {
    container:
      "h-[var(--control-height-md)] max-sm:min-h-[44px] min-w-10 px-4 text-sm gap-2",
    iconSize: "sm",
  },
  lg: {
    container:
      "h-[var(--control-height-lg)] min-w-12 px-6 text-base gap-2.5",
    iconSize: "md",
  },
};

/**
 * Utilitário interno: um <Icon> sem tamanho recebe o tamanho do botão (variável --icon-*).
 */
function renderIcon(icon: React.ReactNode, tamanho: TamanhoIcone) {
  if (!icon) return null;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      {isValidElement(icon)
        ? cloneElement(
            icon as ReactElement<{ size?: TamanhoIcone; className?: string }>,
            {
              size: (icon.props as { size?: TamanhoIcone }).size ?? tamanho,
            }
          )
        : icon}
    </span>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      leftIcon,
      icon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) {
    const effectiveLeftIcon = leftIcon || icon;
    const currentSizeConfig = sizes[size];
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex items-center justify-center",
          "font-medium leading-none",
          "whitespace-nowrap select-none",
          "rounded-[var(--radius-md)]",
          "transition-all duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-info)] focus-visible:ring-offset-2",
          "disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none",
          variants[variant],
          currentSizeConfig.container,
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? (
          <Icon name="progress_activity"
            size={currentSizeConfig.iconSize}
            className="shrink-0 animate-spin"
            aria-hidden="true"
          />
        ) : (
          renderIcon(effectiveLeftIcon, currentSizeConfig.iconSize)
        )}

        {children && (
          <span className="inline-flex items-center">{children}</span>
        )}

        {!loading && renderIcon(rightIcon, currentSizeConfig.iconSize)}
      </button>
    );
  }
);

Button.displayName = "Button";

