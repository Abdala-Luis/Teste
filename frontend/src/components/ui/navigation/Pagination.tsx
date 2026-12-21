"use client";

import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

/** Paginação numérica uniforme, responsiva e acessível. */
export function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  const pages = getPageRange(page, totalPages);

  return (
    <nav
      aria-label="Paginação"
      className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="inline-flex h-9 w-9 max-sm:min-h-10 max-sm:min-w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
        aria-label="Página anterior"
      >
        <Icon name="chevron_left" size="md" />
      </button>

      {pages.map((p, i) =>
        p === "..." ? (
          <span
            key={i}
            className="px-2 text-sm text-[var(--text-muted)]"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={i}
            type="button"
            aria-current={page === p ? "page" : undefined}
            onClick={() => onChange(p as number)}
            className={cn(
              "h-9 min-w-9 max-sm:min-h-10 max-sm:min-w-10 rounded-[var(--radius-md)] px-2.5 text-sm font-medium transition-colors cursor-pointer",
              page === p
                ? "bg-[var(--primary-500)] text-[var(--text-inverse)] border border-transparent shadow-xs"
                : "border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="inline-flex h-9 w-9 max-sm:min-h-10 max-sm:min-w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
        aria-label="Página seguinte"
      >
        <Icon name="chevron_right" size="md" />
      </button>
    </nav>
  );
}

function getPageRange(page: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page, page - 1, page + 1]);
  const arr = Array.from(set)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out: (number | "...")[] = [];
  arr.forEach((p, i) => {
    if (i > 0 && p - (arr[i - 1] as number) > 1) out.push("...");
    out.push(p);
  });
  return out;
}
