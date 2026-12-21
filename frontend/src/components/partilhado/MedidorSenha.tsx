"use client";

import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { avaliarSenha } from "@/lib/formularios/validacao";
import { useTextos } from "@/lib/i18n/cliente";

const CORES = ["bg-[var(--bg-tertiary)]", "bg-[var(--status-danger)]", "bg-[var(--status-warning)]", "bg-[var(--status-info)]", "bg-[var(--status-success)]"];

/** Barra de força e lista de regras da senha, actualizadas enquanto se escreve. */
export function MedidorSenha({ senha }: { senha: string }) {
  const { t } = useTextos();
  const { regras, pontos } = avaliarSenha(senha);
  const rotulos = [t.senha.muitoFraca, t.senha.fraca, t.senha.razoavel, t.senha.forte, t.senha.muitoForte];
  const itens: [boolean, string][] = [
    [regras.tamanho, t.senha.regraTamanho],
    [regras.letra, t.senha.regraLetra],
    [regras.numero, t.senha.regraNumero],
    [regras.misto, t.senha.regraMisto],
    [regras.simbolo, t.senha.regraSimbolo],
  ];

  return (
    <div className="space-y-2.5" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={cn("h-1.5 rounded-full transition-colors duration-300", pontos >= n ? CORES[pontos] : CORES[0])} />
          ))}
        </div>
        <span className="min-w-20 text-right text-xs font-medium text-[var(--text-secondary)]">
          {senha ? rotulos[pontos] : t.senha.forca}
        </span>
      </div>
      <ul className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
        {itens.map(([ok, texto]) => (
          <li key={texto} className={cn("flex items-center gap-1.5 text-xs transition-colors", ok ? "text-[var(--text-success)]" : "text-[var(--text-muted)]")}>
            <Icon name={ok ? "check_circle" : "radio_button_unchecked"} size="xs" filled={ok} />
            {texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
