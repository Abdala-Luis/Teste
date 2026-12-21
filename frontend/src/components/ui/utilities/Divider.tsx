import { cn } from "@/lib/cn";

export interface DividerProps {
  label?: string;
  className?: string;
  orientation?: "horizontal" | "vertical";
}

/** Separador de secções sem usar `border` — usa um bloco fino de cor. */
export function Divider({ label, className, orientation = "horizontal" }: DividerProps) {
  if (orientation === "vertical") {
    return <span className={cn("inline-block w-px self-stretch bg-canvas", className)} />;
  }
  if (!label) {
    return <div className={cn("h-px w-full bg-canvas", className)} />;
  }
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="h-px flex-1 bg-canvas" />
      <span className="text-xs font-medium text-ink-400">{label}</span>
      <span className="h-px flex-1 bg-canvas" />
    </div>
  );
}
