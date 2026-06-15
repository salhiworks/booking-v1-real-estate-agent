import { X } from "lucide-react";
import { useEffect } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "md" | "lg";
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center px-4 py-8 overflow-y-auto">
      <div
        className="fixed inset-0 bg-ink-950/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${
          size === "lg" ? "max-w-2xl" : "max-w-md"
        } animate-fade-up`}
      >
        <div className="card overflow-hidden">
          <div className="flex items-start justify-between gap-4 p-6 border-b border-ink-100">
            <div>
              <h2 className="font-display text-xl text-ink-950">{title}</h2>
              {description && (
                <p className="text-sm text-ink-600 mt-1">{description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="h-9 w-9 rounded-full hover:bg-ink-100 flex items-center justify-center"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6">{children}</div>

          {footer && (
            <div className="px-6 py-4 bg-sand-50/60 border-t border-ink-100 flex items-center justify-end gap-2">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
