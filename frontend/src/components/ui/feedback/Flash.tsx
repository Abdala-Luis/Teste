"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

export type FlashType = "success" | "error" | "warning" | "info" | "loading";

export interface FlashProps {
  message: string;
  type?: FlashType;
  duration?: number; // ms, 0 = não some sozinho
  onClose?: () => void;
  /** Opcional: título em semibold acima da mensagem */
  title?: string;
}

interface FlashStyle {
  iconBox: string;
  bar: string;
}

const STYLES: Record<FlashType, FlashStyle> = {
  success: {
    iconBox: "bg-[var(--status-success-bg)] text-[var(--text-success)]",
    bar: "bg-[var(--status-success)]",
  },
  error: {
    iconBox: "bg-[var(--status-danger-bg)] text-[var(--text-danger)]",
    bar: "bg-[var(--status-danger)]",
  },
  warning: {
    iconBox: "bg-[var(--status-warning-bg)] text-[var(--status-warning-strong)]",
    bar: "bg-[var(--status-warning)]",
  },
  info: {
    iconBox: "bg-[var(--status-info-bg)] text-[var(--text-info)]",
    bar: "bg-[var(--status-info)]",
  },
  loading: {
    iconBox: "bg-[var(--bg-secondary)] text-[var(--text-secondary)]",
    bar: "bg-[var(--primary-500)]",
  },
};

function FlashIcon({ type }: { type: FlashType }) {
  switch (type) {
    case "success":
      return <Icon name="check_circle" size="lg" />;
    case "error":
      return <Icon name="cancel" size="lg" />;
    case "warning":
      return <Icon name="warning" size="lg" />;
    case "loading":
      return <Icon name="progress_activity" size="lg" className="animate-spin" />;
    default:
      return <Icon name="info" size="lg" />;
  }
}

export function Flash({
  message,
  type = "info",
  duration,
  title,
  onClose,
}: FlashProps) {
  const effectiveDuration = duration ?? (type === "loading" ? 0 : 4000);

  const [visible, setVisible] = useState(true);
  const [running, setRunning] = useState(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (effectiveDuration <= 0) return;

    const raf = requestAnimationFrame(() => setRunning(true));
    const timer = setTimeout(() => {
      setVisible(false);
      onCloseRef.current?.();
    }, effectiveDuration);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [effectiveDuration]);

  if (!visible) return null;

  const s = STYLES[type];

  return (
    <div
      role={type === "error" || type === "warning" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className="w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-pop"
    >
      <div className="flex items-start gap-3 p-4">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] ${s.iconBox}`}
        >
          <FlashIcon type={type} />
        </div>

        <div className="min-w-0 flex-1 self-center">
          {title && (
            <h4 className="break-words text-sm font-semibold leading-snug text-[var(--text-primary)]">
              {title}
            </h4>
          )}
          <p
            className={`break-words leading-normal ${
              title
                ? "mt-0.5 text-xs text-[var(--text-secondary)]"
                : "text-sm text-[var(--text-primary)]"
            }`}
          >
            {message}
          </p>
        </div>

        <button
          type="button"
          aria-label="Fechar mensagem"
          onClick={() => {
            setVisible(false);
            onCloseRef.current?.();
          }}
          className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Icon name="close" size="sm" />
        </button>
      </div>

      {effectiveDuration > 0 && (
        <div className="h-0.5 w-full bg-[var(--bg-secondary)]">
          <div
            className={`h-full ${s.bar}`}
            style={{
              width: running ? "0%" : "100%",
              transition: `width ${effectiveDuration}ms linear`,
            }}
          />
        </div>
      )}
    </div>
  );
}
