import { cn } from "../../../lib/cn";

export interface SimpleListItemProps {
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

/** Item de lista simples (ex: notificações, resultados de pesquisa), sem bordas. */
export function SimpleListItem({ leading, title, subtitle, trailing, onClick, className }: SimpleListItemProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-[2px] px-3 py-2.5 transition-colors",
        onClick && "cursor-pointer hover:bg-canvas",
        className
      )}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-900">{title}</p>
        {subtitle && <p className="truncate text-xs text-ink-500">{subtitle}</p>}
      </div>
      {trailing}
    </div>
  );
}
