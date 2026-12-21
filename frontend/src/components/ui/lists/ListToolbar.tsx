import { cn } from "../../../lib/cn";

export interface ListToolbarProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
  count?: number;
  countLabel?: string;
  className?: string;
}

/** Barra acima da lista: pesquisa/filtros à esquerda, total de registos e ações à direita. */
export function ListToolbar({ left, right, count, countLabel = "registo(s)", className }: ListToolbarProps) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        {left}
        {typeof count === "number" && (
          <span className="text-sm text-ink-500 whitespace-nowrap">
            Total: <strong className="text-ink-900">{count}</strong> {countLabel}
          </span>
        )}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}
