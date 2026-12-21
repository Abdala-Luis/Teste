import { cn } from "../../../lib/cn";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: { value: string; positive?: boolean };
  className?: string;
}

/** Cartão de indicador numérico para dashboards, padronizado segundo o design system. */
export function StatCard({ label, value, icon, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 shadow-card transition-all duration-150 hover:border-[var(--border-color-strong)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </p>
        {icon && (
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-50)] text-[var(--primary-600)]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 text-[length:var(--heading-page)] font-bold leading-tight text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
      {trend && (
        <p
          className={cn(
            "mt-1.5 text-xs font-medium",
            trend.positive ? "text-[var(--text-success)]" : "text-[var(--text-danger)]"
          )}
        >
          {trend.value}
        </p>
      )}
    </div>
  );
}
