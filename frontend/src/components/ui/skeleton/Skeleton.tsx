import { cn } from "@/lib/cn";

interface SkeletonProps {
  className?: string;
}

/** Bloco de carregamento com brilho a deslizar (classe .pm-esqueleto em globals.css). */
export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn("pm-esqueleto rounded-[var(--radius-sm)]", className)} />;
}
