import type { CSSProperties } from "react";

/**
 * Tamanhos de ícone do design system. Cada nome corresponde a uma variável CSS (--icon-<nome>)
 * definida em app/globals.css, com ajustes para tablet e telemóvel. Para mudar o tamanho de um
 * nível em todo o projecto, altere só a variável.
 */
export type TamanhoIcone = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

/**
 * Ícone do design system a partir da fonte local Material Symbols Outlined
 * (`public/fonts/material-symbols-outlined.woff2`, declarada em `app/globals.css`).
 * Não depende de nenhuma biblioteca: o `name` é o nome do símbolo, por exemplo
 * "person", "lock", "visibility" ou "progress_activity" (este roda sozinho).
 * Lista de nomes: https://fonts.google.com/icons
 *
 * Uso:  import Icon from "@/components/ui/Icon";
 *       <Icon name="group" size="md" />
 */
export interface IconProps {
  name: string;
  /** Nível da escala (--icon-*). Por omissão "lg". */
  size?: TamanhoIcone;
  className?: string;
  /** Versão preenchida do símbolo. */
  filled?: boolean;
  /** Espessura do traço (100–700). */
  weight?: number;
  /** Ênfase (-25 a 200). */
  grade?: number;
  /** Ícones com significado próprio (sem texto ao lado) devem ter rótulo. */
  label?: string;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}

export function Icon({ name, size = "lg", className = "", filled = false, weight = 400, grade = 0, label, style }: IconProps) {
  const rodar = name === "progress_activity" && !className.includes("animate-") ? " animate-spin" : "";
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      translate="no"
      className={`material-symbols-outlined notranslate inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle leading-none${rodar} ${className}`}
      style={{
        fontSize: `var(--icon-${size})`,
        width: "1em",
        height: "1em",
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}`,
        ...style,
      }}
    >
      {name}
    </span>
  );
}

export default Icon;
