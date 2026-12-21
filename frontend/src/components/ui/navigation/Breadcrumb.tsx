import Link from "next/link";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/** Trilha de navegação acessível (ex: Início / Académico / Departamentos). */
export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]",
        className
      )}
      aria-label="Navegação estrutural"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="inline-flex items-center gap-1.5">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:text-[var(--primary-600)] hover:underline transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn(
                    last
                      ? "font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <Icon name="chevron_right" size="xs" className="text-[var(--text-disabled)] shrink-0" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
