import { cn } from "../../../lib/cn";

export interface ButtonGroupProps {
  children: React.ReactNode;
  className?: string;
  /** Empilha verticalmente em ecrãs pequenos. */
  responsive?: boolean;
}

/** Agrupa botões de ação com espaçamento consistente. */
export function ButtonGroup({ children, className, responsive = true }: ButtonGroupProps) {
  return (
    <div
      className={cn(
        "flex gap-2",
        responsive && "flex-col sm:flex-row",
        className
      )}
    >
      {children}
    </div>
  );
}
