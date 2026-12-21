import { cn } from "../../../lib/cn";

export interface DashboardWidgetProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Quantas colunas ocupa numa grelha de 12, em desktop. */
  span?: 4 | 6 | 8 | 12;
}

const spans = {
  4: "lg:col-span-4",
  6: "lg:col-span-6",
  8: "lg:col-span-8",
  12: "lg:col-span-12",
};

/** Painel/widget de dashboard com cabeçalho e ação opcional. */
export function DashboardWidget({
  title,
  action,
  children,
  className,
  span = 6,
}: DashboardWidgetProps) {
  return (
    <div
      className={cn(
        "col-span-1 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-card",
        spans[span],
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}
