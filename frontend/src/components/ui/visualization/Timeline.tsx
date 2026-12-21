import { cn } from "../../../lib/cn";

export interface TimelineEvent {
  title: string;
  description?: string;
  time: string;
  icon?: React.ReactNode;
  tone?: "primary" | "success" | "warning" | "danger";
}

export interface TimelineProps {
  events: TimelineEvent[];
  className?: string;
}

const dotTones = {
  primary: "bg-primary-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
};

/** Linha do tempo vertical de eventos/atividade, sem bordas. */
export function Timeline({ events, className }: TimelineProps) {
  return (
    <ol className={cn("relative pl-6", className)}>
      <span className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-canvas" />
      {events.map((ev, i) => (
        <li key={i} className="relative pb-6 last:pb-0">
          <span className={cn("absolute -left-6 top-1.5 h-3.5 w-3.5 rounded-[2px] ring-4 ring-surface", dotTones[ev.tone ?? "primary"])} />
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink-900">{ev.title}</p>
            <span className="shrink-0 text-xs text-ink-400">{ev.time}</span>
          </div>
          {ev.description && <p className="mt-0.5 text-sm text-ink-500">{ev.description}</p>}
        </li>
      ))}
    </ol>
  );
}
