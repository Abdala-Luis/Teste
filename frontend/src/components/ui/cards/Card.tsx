import { cn } from "../../../lib/cn";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
}

/** Cartão padronizado do design system com borda subtil, sombra e superfície consistente. */
export function Card({ children, className, padding = "md", hoverable }: CardProps) {
  const paddings = { none: "", sm: "p-4", md: "p-5", lg: "p-6 sm:p-7" };
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-card",
        hoverable &&
          "transition-all duration-150 hover:border-[var(--border-color-strong)] hover:shadow-soft",
        paddings[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
