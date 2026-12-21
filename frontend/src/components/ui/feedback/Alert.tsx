import { cn } from "../../../lib/cn";
import Icon from "@/components/ui/Icon";

export interface AlertProps {
  tone?: "success" | "warning" | "danger" | "info";
  title: string;
  description?: string;
  onClose?: () => void;
  className?: string;
}

const config = {
  success: {
    icon: "check_circle",
    container: "bg-[var(--status-success-bg)] border-[var(--status-success-border)]",
    title: "text-[var(--text-success)]",
    desc: "text-[var(--text-primary)]",
    iconColor: "text-[var(--status-success)]",
  },
  warning: {
    icon: "warning",
    container: "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)]",
    title: "text-[var(--status-warning-strong)]",
    desc: "text-[var(--text-primary)]",
    iconColor: "text-[var(--status-warning)]",
  },
  danger: {
    icon: "cancel",
    container: "bg-[var(--status-danger-bg)] border-[var(--status-danger-border)]",
    title: "text-[var(--text-danger)]",
    desc: "text-[var(--text-primary)]",
    iconColor: "text-[var(--status-danger)]",
  },
  info: {
    icon: "info",
    container: "bg-[var(--status-info-bg)] border-[var(--status-info-border)]",
    title: "text-[var(--text-info)]",
    desc: "text-[var(--text-primary)]",
    iconColor: "text-[var(--status-info)]",
  },
};

/** Mensagem de alerta acessível com ícone, cor de estado e texto descritivo. */
export function Alert({
  tone = "info",
  title,
  description,
  onClose,
  className,
}: AlertProps) {
  const c = config[tone];
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-[var(--radius-md)] border p-4",
        c.container,
        className
      )}
    >
      <Icon name={c.icon} size="lg" className={cn("shrink-0 mt-0.5", c.iconColor)} />
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-semibold", c.title)}>{title}</p>
        {description && (
          <p className={cn("mt-1 text-sm leading-relaxed", c.desc)}>
            {description}
          </p>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-[var(--radius-sm)] p-1 text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          aria-label="Fechar alerta"
        >
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
}
