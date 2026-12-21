import { cn } from "@/lib/cn";

/** Iniciais de um nome ("Escola Demonstração 1" → "ED"). Usado até as escolas terem logótipo (Fase 1). */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter((p) => /^\p{L}/u.test(p));
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export function Iniciais({ nome, className }: { nome: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-[var(--radius-md)] font-semibold select-none",
        className,
      )}
    >
      {iniciais(nome)}
    </span>
  );
}
