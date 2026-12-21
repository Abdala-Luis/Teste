import { cn } from "../../../lib/cn";
export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartProps {
  data: BarChartDatum[];
  height?: number;
  color?: string;
  className?: string;
}

/** Gráfico de barras simples em SVG (sem dependências externas), sem bordas. */
export function BarChart({ data, height = 220, color = "#3366e6", className }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-end gap-3" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="w-full rounded-[2px] transition-all"
              style={{ height: `${(d.value / max) * 100}%`, backgroundColor: color, minHeight: 4 }}
              title={`${d.label}: ${d.value}`}
            />
            <span className="text-xs text-ink-500 truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
