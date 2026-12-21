import { cn } from "../../../lib/cn";

export interface EmptyListProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/** Estado vazio para listas, sem bordas. */
export function EmptyList({ icon, title, description, action, className }: EmptyListProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-[2px] bg-surface px-6 py-14 text-center shadow-card", className)}>
      {icon && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] bg-canvas text-ink-400">{icon}</div>}
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
