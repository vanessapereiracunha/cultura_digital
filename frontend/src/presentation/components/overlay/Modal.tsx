import { type ReactNode, useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  showCloseButton?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
}: ModalProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      <div
        className={`relative z-10 w-full ${sizeClasses[size]} overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xl`}
      >
        <div
          className="flex items-start justify-between border-b border-slate-200 p-5 md:p-6"
        >
          <h3 className="text-xl font-bold text-deep-blue">{title}</h3>
          {showCloseButton ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-600"
              aria-label="Fechar modal"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          ) : null}
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 md:p-6">
            {children}
        </div>
      </div>
    </div>
  );
}