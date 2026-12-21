/**
 * Descrição de um registo para os cards de lista e de grelha.
 * Cada ecrã descreve os seus registos uma vez; os dois modos de vista usam a mesma descrição.
 */
export type TomAccao = "normal" | "perigo" | "sucesso" | "aviso";
export type TomEstado = "sucesso" | "aviso" | "perigo" | "neutro" | "info";

export interface AccaoItem {
  chave: string;
  rotulo: string;
  icone: string;
  tom?: TomAccao;
  /** Linha separadora antes desta acção (ex.: antes de Eliminar). */
  separar?: boolean;
  desactivada?: boolean;
  aoClicar: () => void;
}

export interface DescricaoItem {
  id: string | number;
  titulo: string;
  /** 2.ª linha (lista) / linha de informação (grelha). */
  subtitulo?: string;
  /** 3.ª linha na lista, separada por "|" (ex.: criado por, actualizado em). */
  detalhes?: string[];
  /** Ícone do avatar (nome do design system). */
  icone: string;
  /** Escolhe o gradiente do avatar (normalmente o id). */
  semente?: number;
  /** Chip no topo do card de grelha (ex.: "#12" ou o código). */
  etiqueta?: string;
  estado?: { rotulo: string; tom: TomEstado };
  /** Aspecto esbatido (inactivo, eliminado, suspenso). */
  esbatido?: boolean;
  /** Texto no rodapé do card de grelha. */
  rodape?: string;
  accoes: AccaoItem[];
  /** Clique no card (normalmente "ver detalhes"). */
  aoAbrir?: () => void;
}
