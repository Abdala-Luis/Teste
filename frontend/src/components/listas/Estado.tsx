import { cn } from "@/lib/cn";
import type { TomEstado } from "./tipos";

const TONS: Record<TomEstado, string> = {
  sucesso: "text-[var(--text-success)] bg-[var(--status-success-bg)]",
  aviso: "text-[var(--status-warning-strong)] bg-[var(--status-warning-bg)]",
  perigo: "text-[var(--text-danger)] bg-[var(--status-danger-bg)]",
  info: "text-[var(--text-info)] bg-[var(--status-info-bg)]",
  neutro: "text-[var(--text-secondary)] bg-[var(--bg-tertiary)]",
};

/** Etiqueta de estado "● Activa" usada nos cards. */
export function EtiquetaEstado({ rotulo, tom, className }: { rotulo: string; tom: TomEstado; className?: string }) {
  return (
    <span className={cn("shrink-0 text-xs font-medium px-1.5 py-0.5 rounded-[var(--radius-xs)]", TONS[tom], className)}>
      ● {rotulo}
    </span>
  );
}
