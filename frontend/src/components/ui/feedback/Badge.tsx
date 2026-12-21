import { cn } from "../../../lib/cn";

export type BadgeTone = "success" | "warning" | "danger" | "neutral" | "info";

export type BadgeStatusType =
  | "activo"
  | "ativo"
  | "inactivo"
  | "inativo"
  | "pendente"
  | "aprovado"
  | "rejeitado"
  | "em_analise"
  | "cancelado"
  | "concluido";

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  /** Alias de compatibilidade para chamadas legadas (`variant="..."`). */
  variant?:
    | BadgeTone
    | "default"
    | "secondary"
    | "destructive"
    | "error"
    | "outline"
    | string;
  dot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  success:
    "bg-[var(--status-success-bg)] text-[var(--text-success)] border-[var(--status-success-border)]",
  warning:
    "bg-[var(--status-warning-bg)] text-[var(--status-warning-strong)] border-[var(--status-warning-border)]",
  danger:
    "bg-[var(--status-danger-bg)] text-[var(--status-danger-hover)] border-[var(--status-danger-border)]",
  info:
    "bg-[var(--status-info-bg)] text-[var(--text-info)] border-[var(--status-info-border)]",
  neutral:
    "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)]",
};

const dotTones: Record<BadgeTone, string> = {
  success: "bg-[var(--status-success)]",
  warning: "bg-[var(--status-warning)]",
  danger: "bg-[var(--status-danger)]",
  info: "bg-[var(--status-info)]",
  neutral: "bg-[var(--text-muted)]",
};

function resolveBadgeTone(tone?: BadgeTone, variant?: string): BadgeTone {
  if (tone) return tone;
  if (!variant) return "neutral";
  if (
    variant === "success" ||
    variant === "warning" ||
    variant === "danger" ||
    variant === "info" ||
    variant === "neutral"
  ) {
    return variant;
  }
  if (variant === "destructive" || variant === "error") return "danger";
  return "neutral";
}

/** Rótulo de estado padronizado com contraste WCAG AA. */
export function Badge({
  children,
  tone,
  variant,
  dot = false,
  icon,
  className,
}: BadgeProps) {
  const effectiveTone = resolveBadgeTone(tone, variant);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap",
        tones[effectiveTone],
        className
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotTones[effectiveTone])}
          aria-hidden="true"
        />
      )}
      {icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}

const STATUS_MAP: Record<BadgeStatusType, { tone: BadgeTone; label: string }> = {
  activo: { tone: "success", label: "Activo" },
  ativo: { tone: "success", label: "Activo" },
  inactivo: { tone: "neutral", label: "Inactivo" },
  inativo: { tone: "neutral", label: "Inactivo" },
  pendente: { tone: "warning", label: "Pendente" },
  aprovado: { tone: "success", label: "Aprovado" },
  rejeitado: { tone: "danger", label: "Rejeitado" },
  em_analise: { tone: "info", label: "Em análise" },
  cancelado: { tone: "danger", label: "Cancelado" },
  concluido: { tone: "success", label: "Concluído" },
};

export interface StatusBadgeProps {
  status: BadgeStatusType | string;
  label?: string;
  className?: string;
}

/**
 * Badge semântico para estados de processos e registos da aplicação.
 * Combina indicador visual + texto descritivo (não depende exclusivamente da cor).
 */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const normalized = status
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_") as BadgeStatusType;

  const mapped = STATUS_MAP[normalized] ?? {
    tone: "neutral" as BadgeTone,
    label: status,
  };

  return (
    <Badge tone={mapped.tone} dot className={className}>
      {label ?? mapped.label}
    </Badge>
  );
}
