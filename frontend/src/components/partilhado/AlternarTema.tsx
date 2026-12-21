"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useTextos } from "@/lib/i18n/cliente";

/** Alterna o modo claro/escuro (classe "dark" no <html>), guardando a escolha no browser. */
export function AlternarTema({ claroSobreEscuro = true }: { claroSobreEscuro?: boolean }) {
  const { t } = useTextos();
  const [escuro, setEscuro] = useState<boolean | null>(null);

  useEffect(() => setEscuro(document.documentElement.classList.contains("dark")), []);

  function alternar() {
    const novo = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", novo);
    try {
      localStorage.setItem("theme", novo ? "dark" : "light");
    } catch {
      /* modo privado: a escolha vale só para esta página */
    }
    setEscuro(novo);
  }

  const rotulo = escuro ? t.tema.claro : t.tema.escuro;
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={rotulo}
      title={rotulo}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] transition-colors cursor-pointer",
        claroSobreEscuro
          ? "text-slate-200 hover:bg-white/10 dark:hover:bg-slate-800"
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] dark:text-slate-300 dark:hover:bg-slate-800",
      )}
    >
      {escuro ? <Icon name="light_mode" className="text-amber-400" /> : <Icon name="dark_mode" />}
    </button>
  );
}
