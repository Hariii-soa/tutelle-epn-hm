import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const SIZES = { md: "max-w-md", xl: "max-w-4xl" } as const;

export function Modal({ title, size = "md", onClose, children }: { title: string; size?: keyof typeof SIZES; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Portail vers <body> : un ancêtre avec backdrop-filter / transform devient le bloc conteneur
  // d'un enfant `fixed` et le tronque.
  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-brand-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${SIZES[size]} rounded-2xl bg-white p-6 shadow-2xl`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Fermer" className="rounded-md p-1 text-neutral-500 hover:text-neutral-900">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}