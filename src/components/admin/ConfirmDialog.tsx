"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  busy = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} closeLabel={cancelLabel}>
      <p className="text-espresso/75 text-sm leading-relaxed">{description}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="border-espresso/55 text-espresso hover:bg-espresso/5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-sm border bg-transparent px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <Button
          variant="primary"
          onClick={onConfirm}
          disabled={busy}
          className="gap-2"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{confirmLabel}</span>
        </Button>
      </div>
    </Modal>
  );
}
