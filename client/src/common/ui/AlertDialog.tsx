import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

export function AlertDialog({ title = "Une erreur est survenue", onClose, onRetry, children }: {
  title?: string;
  onClose: () => void;
  onRetry?: () => void;
  children: ReactNode;
}) {
  return (
    <ConfirmDialog
      tone="danger"
      icon={AlertCircle}
      title={title}
      confirmLabel={onRetry ? "Réessayer" : "Compris"}
      cancelLabel={onRetry ? "Fermer" : undefined}
      onConfirm={onRetry ?? onClose}
      onClose={onClose}
    >
      {children}
    </ConfirmDialog>
  );
}