import { cn } from "../../../lib/cn";

export interface StatGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

/** Grelha responsiva para StatCard num dashboard. */
export function StatGrid({ children, columns = 4, className }: StatGridProps) {
  const cols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  };
  return <div className={cn("grid grid-cols-1 gap-4", cols[columns], className)}>{children}</div>;
}
