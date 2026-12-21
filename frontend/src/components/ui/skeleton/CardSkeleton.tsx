import { cn } from "@/lib/cn";
import { Skeleton } from "./Skeleton";

interface CardSkeletonProps {
  /** número de linhas de "texto" a simular no corpo do card */
  linhas?: number;
  /** mostra um bloco quadrado a simular um ícone/avatar no cabeçalho */
  comIcone?: boolean;
  className?: string;
}

/** Skeleton genérico de um card (mesmas bordas e espaçamentos dos cards reais). */
export function CardSkeleton({ linhas = 3, comIcone = true, className }: CardSkeletonProps) {
  return (
    <div className={cn("space-y-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-4", className)}>
      <div className="flex items-center gap-3">
        {comIcone && <Skeleton className="h-10 w-10 shrink-0" />}
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="space-y-2">
        {Array.from({ length: linhas }).map((_, i) => (
          <Skeleton key={i} className={cn("h-3", i === linhas - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

/** Skeleton de um card de lista (igual a CartaoLista: avatar, 3 linhas e menu). */
export function CartaoListaSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 sm:px-4">
      <Skeleton className="h-11 w-11 shrink-0 sm:h-[76px] sm:w-[76px]" />
      <div className="flex-1 space-y-2.5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-40 max-w-[50%]" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-3 w-56 max-w-[70%]" />
        <Skeleton className="hidden h-3 w-72 max-w-[80%] sm:block" />
      </div>
      <Skeleton className="h-9 w-9 shrink-0" />
    </div>
  );
}

/** Vários skeletons enquanto a lista carrega (no modo lista ou grelha). */
export function ListaSkeleton({ quantidade = 6, grelha = false }: { quantidade?: number; grelha?: boolean }) {
  return (
    <div role="status" aria-busy="true" className={grelha ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-3"}>
      {Array.from({ length: quantidade }).map((_, i) =>
        grelha ? <CardSkeleton key={i} linhas={3} /> : <CartaoListaSkeleton key={i} />,
      )}
    </div>
  );
}
