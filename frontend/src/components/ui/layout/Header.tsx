"use client";

import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/utilities/Avatar";

export interface HeaderProps {
  onMenuClick?: () => void;
  onSearchClick?: () => void;
  userName?: string;
  userImageUrl?: string;
  notificationCount?: number;
  rightSlot?: React.ReactNode;
  className?: string;
}

/** Barra superior fixa: menu mobile, pesquisa, notificações e utilizador. Sem bordas. */
export function Header({
  onMenuClick,
  onSearchClick,
  userName = "Utilizador",
  userImageUrl,
  notificationCount = 0,
  rightSlot,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center gap-3 bg-surface/90 backdrop-blur px-4 py-3 shadow-soft",
        className
      )}
    >
      <button
        onClick={onMenuClick}
        className="rounded-[2px] p-2 text-ink-700 hover:bg-canvas lg:hidden"
        aria-label="Abrir menu"
      >
        <Icon name="menu" size="lg" />
      </button>

      <button
        onClick={onSearchClick}
        className="hidden sm:flex flex-1 max-w-md items-center gap-2 rounded-[2px] bg-canvas px-3 py-2 text-sm text-ink-400 hover:text-ink-500"
      >
        <Icon name="search" size="sm" />
        <span>Pesquisar...</span>
        <kbd className="ml-auto rounded-[2px] bg-surface px-1.5 py-0.5 text-xs text-ink-400 shadow-soft">⌘K</kbd>
      </button>

      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-2 ml-auto">
        {rightSlot}
        <button className="relative rounded-[2px] p-2 text-ink-700 hover:bg-canvas" aria-label="Notificações">
          <Icon name="notifications" size="lg" />
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-[2px] bg-red-500" />
          )}
        </button>
        <div className="flex items-center gap-2 pl-1">
          <Avatar name={userName} src={userImageUrl} size="sm" />
          <span className="hidden md:inline text-sm font-medium text-ink-700">{userName}</span>
        </div>
      </div>
    </header>
  );
}
