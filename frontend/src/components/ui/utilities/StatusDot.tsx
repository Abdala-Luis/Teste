import { cn } from "@/lib/cn";

export interface StatusDotProps {
  tone?: "success" | "warning" | "danger" | "info" | "neutral";
  pulse?: boolean;
  className?: string;
}

const tones = {
  success: "bg-[var(--status-success)]",
  warning: "bg-[var(--status-warning)]",
  danger: "bg-[var(--status-danger)]",
  info: "bg-[var(--status-info)]",
  neutral: "bg-[var(--text-disabled)]",
};

/** Indicador de estado compacto (online/offline, activo/inactivo). */
export function StatusDot({ tone = "neutral", pulse, className }: StatusDotProps) {
  return (
    <span className={cn("relative inline-flex h-2.5 w-2.5 shrink-0", className)} aria-hidden="true">
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
            tones[tone]
          )}
        />
      )}
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", tones[tone])} />
    </span>
  );
}
