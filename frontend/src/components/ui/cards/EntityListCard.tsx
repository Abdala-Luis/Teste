"use client";

import { ReactNode } from "react";
import { cn } from "./../../../lib/cn";
import Icon from "../Icon";

export interface ActionItem {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

export interface EntityListCardProps {
  title: string;
  iconOrImage?: ReactNode;
  children?: ReactNode;
  actions?: ActionItem[];
  isMenuOpen?: boolean;
  onToggleMenu?: () => void;
  onClick?: () => void;
  className?: string;
}

export default function EntityListCard({
  title,
  iconOrImage,
  children,
  actions,
  isMenuOpen = false,
  onToggleMenu,
  onClick,
  className,
}: EntityListCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center justify-between bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 transition-all duration-150 rounded-[var(--radius-md)] relative shadow-xs",
        "hover:border-[var(--border-color-strong)] hover:shadow-soft",
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Esquerda: Ícone/Imagem + Conteúdo Genérico */}
      <div className="flex items-center gap-4 min-w-0 flex-1">
        {iconOrImage && (
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-color)] shrink-0 font-semibold text-base rounded-[var(--radius-md)] overflow-hidden">
            {iconOrImage}
          </div>
        )}

        <div className="flex flex-col min-w-0 gap-1 flex-1">
          <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
            {title}
          </h3>

          {children && <div className="min-w-0">{children}</div>}
        </div>
      </div>

      {/* Direita: Menu de Ações (3 Pontos) */}
      {actions && actions.length > 0 && (
        <div className="relative shrink-0 ml-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMenu?.();
            }}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            className="flex h-9 w-9 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-[var(--radius-md)] cursor-pointer"
            aria-label="Opções"
          >
            <Icon name="more_vert" size="lg" />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-10 z-30 w-48 bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-pop rounded-[var(--radius-md)] py-1"
              onClick={(e) => e.stopPropagation()}
            >
              {actions.map((action, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    action.onClick();
                    onToggleMenu?.();
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2.5 text-sm font-medium transition-colors block cursor-pointer",
                    action.danger
                      ? "text-[var(--text-danger)] hover:bg-[var(--status-danger-bg)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  )}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
