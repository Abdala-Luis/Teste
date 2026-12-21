"use client";

import { Modal } from "@/components/ui/modals/Modal";
import { Button } from "@/components/ui/buttons/Button";

export interface ConfirmDialogProps {
  open: boolean;
  onCancel?: () => void;
  onClose?: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmText?: string;
  cancelLabel?: string;
  cancelText?: string;
  danger?: boolean;
  loading?: boolean;
}

/** Diálogo de confirmação de ação padronizado. */
export function ConfirmDialog({
  open,
  onCancel,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmar",
  confirmText,
  cancelLabel = "Cancelar",
  cancelText,
  danger,
  loading,
}: ConfirmDialogProps) {
  const handleCancel = onCancel || onClose || (() => {});
  const finalConfirmText = confirmText || confirmLabel;
  const finalCancelText = cancelText || cancelLabel;

  return (
    <Modal
      open={open}
      onClose={handleCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={handleCancel} disabled={loading}>
            {finalCancelText}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {finalConfirmText}
          </Button>
        </>
      }
    >
      {description ? (
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>
      ) : null}
    </Modal>
  );
}
