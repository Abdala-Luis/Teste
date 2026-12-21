"use client";

import React from "react";
import Icon from "@/components/ui/Icon";

export type ViewMode = "list" | "grid";

interface ViewModeToggleProps {
  mode?: ViewMode;
  viewMode?: ViewMode;
  onChange?: (mode: ViewMode) => void;
  onViewModeChange?: (mode: ViewMode) => void;
  className?: string;
}

export function ViewModeToggle({
  mode,
  viewMode,
  onChange,
  onViewModeChange,
  className = "",
}: ViewModeToggleProps) {
  const currentMode = mode || viewMode || "list";
  const handleChange = (newMode: ViewMode) => {
    if (onChange) onChange(newMode);
    if (onViewModeChange) onViewModeChange(newMode);
  };

  return (
    <div
      className={`inline-flex items-center bg-[var(--bg-secondary)] p-1 rounded-[var(--radius-md)] border border-[var(--border-color)] shrink-0 ${className}`}
      role="group"
      aria-label="Modo de visualização"
    >
      <button
        type="button"
        aria-pressed={currentMode === "list"}
        onClick={() => handleChange("list")}
        title="Visualização em Lista"
        className={`flex items-center gap-1.5 px-3 py-1.5 max-sm:min-h-9 rounded-[var(--radius-sm)] text-sm font-medium transition-all shrink-0 whitespace-nowrap cursor-pointer ${
          currentMode === "list"
            ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xs border border-[var(--border-color)] font-semibold"
            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 border border-transparent"
        }`}
      >
        <Icon name="view_list" size="xs" className="shrink-0" />
        <span className="hidden xl:inline">Lista</span>
      </button>

      <button
        type="button"
        aria-pressed={currentMode === "grid"}
        onClick={() => handleChange("grid")}
        title="Visualização em Grelha"
        className={`flex items-center gap-1.5 px-3 py-1.5 max-sm:min-h-9 rounded-[var(--radius-sm)] text-sm font-medium transition-all shrink-0 whitespace-nowrap cursor-pointer ${
          currentMode === "grid"
            ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xs border border-[var(--border-color)] font-semibold"
            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 border border-transparent"
        }`}
      >
        <Icon name="grid_view" size="xs" className="shrink-0" />
        <span className="hidden xl:inline">Grelha</span>
      </button>
    </div>
  );
}
