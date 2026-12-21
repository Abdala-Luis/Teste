"use client";

import { ConfirmDialog } from "@/components/ui/modals/ConfirmDialog";

interface Props {
  aberto: boolean;
  titulo: string;
  descricao: string;
  carregando?: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}

/** Wrapper compatível reutilizando o ConfirmDialog padronizado do Design System. */
export function ConfirmarAcaoModal({
  aberto,
  titulo,
  descricao,
  carregando,
  onCancelar,
  onConfirmar,
}: Props) {
  return (
    <ConfirmDialog
      open={aberto}
      title={titulo}
      description={descricao}
      loading={carregando}
      danger
      onCancel={onCancelar}
      onConfirm={onConfirmar}
    />
  );
}
