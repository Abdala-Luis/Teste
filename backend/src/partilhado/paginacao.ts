import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

/** Máximo de registos devolvidos por pedido. */
export const LIMITE_MAXIMO = 50;

/** Parâmetros comuns das listagens: ?pagina=1&limite=20&busca=texto */
export class ConsultaPaginada {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000)
  pagina: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(LIMITE_MAXIMO)
  limite: number = 20;

  @IsOptional() @IsString() @MaxLength(100)
  busca?: string;
}

/** Página de uma listagem. `total` é o número de registos com os filtros aplicados. */
export interface Pagina<T> {
  itens: T[];
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
}

/** Parâmetros de paginação para a procedure. */
export function parametrosPagina(c: ConsultaPaginada): { limite: number; deslocamento: number } {
  return { limite: c.limite, deslocamento: (c.pagina - 1) * c.limite };
}

/** Monta a página a partir das linhas da procedure (cada linha traz `total`, de COUNT(*) OVER ()). */
export function montarPagina<L extends { total?: unknown }, T>(linhas: L[], c: ConsultaPaginada, mapear: (l: L) => T): Pagina<T> {
  const total = linhas.length ? Number(linhas[0].total ?? 0) : 0;
  return {
    itens: linhas.map(mapear),
    pagina: c.pagina,
    limite: c.limite,
    total,
    totalPaginas: Math.max(1, Math.ceil(total / c.limite)),
  };
}
