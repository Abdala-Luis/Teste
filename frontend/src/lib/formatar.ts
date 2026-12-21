import type { Idioma } from "@/lib/i18n/dicionarios";

const local = (idioma: Idioma) => (idioma === "pt" ? "pt-PT" : "en-GB");

/** 17 nov. 2026 */
export function formatarData(iso: string | null | undefined, idioma: Idioma): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(local(idioma), { day: "2-digit", month: "short", year: "numeric" });
}

/** 17 nov. 2026, 09:59 */
export function formatarDataHora(iso: string | null | undefined, idioma: Idioma): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(local(idioma), { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** "há 5 minutos", "ontem", "há 3 meses" */
export function tempoRelativo(iso: string | null | undefined, idioma: Idioma): string {
  if (!iso) return "—";
  const segundos = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(local(idioma), { numeric: "auto" });
  const unidades: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60],
  ];
  for (const [unidade, s] of unidades) {
    if (Math.abs(segundos) >= s) return rtf.format(Math.round(segundos / s), unidade);
  }
  return rtf.format(segundos, "second");
}
