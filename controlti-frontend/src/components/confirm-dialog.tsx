"use client";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

function AlertIcon() {
  return (
    <svg
      className="confirm-dialog-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    </svg>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="confirm-dialog-backdrop" role="presentation">
      <section
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        aria-modal="true"
        className="confirm-dialog-card"
        role="dialog"
      >
        <div className="confirm-dialog-head">
          <span className="confirm-dialog-mark">
            <AlertIcon />
          </span>
          <div>
            <p className="confirm-dialog-kicker">Confirmação</p>
            <h2 id="confirm-dialog-title" className="confirm-dialog-title">
              {title}
            </h2>
          </div>
        </div>

        <p id="confirm-dialog-description" className="confirm-dialog-copy">
          {description}
        </p>

        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? "Excluindo..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
