import { cn } from "./../../../lib/cn";
import { SearchBar, SearchBarProps } from "./../search/SearchBar";

export interface SearchWithFiltersProps {
  searchProps: SearchBarProps;
  filters?: React.ReactNode;
  className?: string;
}

/** Combina pesquisa + filtros numa barra responsiva (empilha em mobile). */
export function SearchWithFilters({ searchProps, filters, className }: SearchWithFiltersProps) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center", className)}>
      <SearchBar {...searchProps} />
      {filters && <div className="flex flex-col gap-3 sm:flex-row sm:items-center">{filters}</div>}
    </div>
  );
}
