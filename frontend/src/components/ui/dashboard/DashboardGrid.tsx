import { cn } from "../../../lib/cn";
export interface DashboardGridProps {
  children: React.ReactNode;
  className?: string;
}

/** Grelha base de 12 colunas para organizar DashboardWidget. */
export function DashboardGrid({ children, className }: DashboardGridProps) {
  return <div className={cn("grid grid-cols-1 lg:grid-cols-12 gap-4", className)}>{children}</div>;
}
