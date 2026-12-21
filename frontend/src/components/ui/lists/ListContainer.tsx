import { cn } from "../../../lib/cn";

export interface ListContainerProps {
  children: React.ReactNode;
  className?: string;
  /** Espaçamento entre cartões da lista. */
  gap?: "sm" | "md";
}

/** Empilha EntityListCard (ou outros cartões) verticalmente — nunca usa tabela. */
export function ListContainer({ children, className, gap = "md" }: ListContainerProps) {
  return (
    <div className={cn("flex flex-col", gap === "md" ? "gap-3" : "gap-2", className)}>
      {children}
    </div>
  );
}
