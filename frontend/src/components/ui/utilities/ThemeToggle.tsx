"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";

/** Alternador de tema claro/escuro (aplica a classe "dark" ao <html>). */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Após montar no cliente, sincroniza com o valor real já aplicado pelo script do layout.
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  // Aplica/persiste sempre que o utilizador alterna, mas só depois de montado.
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // localStorage pode falhar em modo privado; ignora silenciosamente.
    }
  }, [dark, mounted]);

  const toggleTheme = () => setDark((prev) => !prev);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] text-slate-300 hover:bg-white/10 dark:hover:bg-slate-800 transition-colors cursor-pointer select-none"
      aria-label={mounted && dark ? "Mudar para modo claro" : "Mudar para modo escuro"}
      title={mounted && dark ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
    >
      {mounted && dark ? (
        <Icon name="light_mode" size="lg" className="text-amber-400" />
      ) : (
        <Icon name="dark_mode" size="lg" className="text-slate-200" />
      )}
    </button>
  );
}
