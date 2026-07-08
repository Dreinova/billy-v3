"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import {
  type HTMLAttributes,
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useRef,
} from "react";

interface DialogContextValue {
  onClose: () => void;
}

const DialogContext = createContext<DialogContextValue>({ onClose: () => {} });

interface DialogProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
}

const maxWidthClasses = {
  sm:  "max-w-sm",
  md:  "max-w-md",
  lg:  "max-w-lg",
  xl:  "max-w-xl",
};

export function Dialog({ open, onClose, children, maxWidth = "md" }: DialogProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <DialogContext.Provider value={{ onClose }}>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      >
        <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" aria-hidden />
        <div
          role="dialog"
          aria-modal="true"
          className={cn(
            "relative z-10 w-full rounded-2xl bg-white shadow-lg",
            "animate-in fade-in-0 zoom-in-95 duration-200",
            maxWidthClasses[maxWidth]
          )}
        >
          {children}
        </div>
      </div>
    </DialogContext.Provider>
  );
}

export function DialogHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { onClose } = useContext(DialogContext);
  return (
    <div
      className={cn("flex items-start justify-between gap-3 p-6 pb-0", className)}
      {...props}
    >
      <div className="flex-1">{children}</div>
      <button
        onClick={onClose}
        className="shrink-0 rounded-lg p-1.5 text-grey hover:bg-grey-dark/10 hover:text-dark transition-colors"
        aria-label="Cerrar"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export function DialogTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 className={cn("text-lg font-bold text-dark", className)} {...props}>
      {children}
    </h2>
  );
}

export function DialogBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function DialogFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 px-6 pb-6 pt-0",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ── Confirm Dialog ───────────────────────────────────────── */
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirmar",
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "primary",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <p className="text-sm text-grey-dark leading-relaxed">{message}</p>
      </DialogBody>
      <DialogFooter>
        <button
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-sm font-semibold rounded-lg text-grey-dark hover:bg-grey-dark/10 transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={cn(
            "px-4 py-2 text-sm font-semibold rounded-lg text-white transition-colors",
            "disabled:opacity-50",
            variant === "danger"
              ? "bg-error hover:bg-error/90"
              : "bg-primary hover:bg-primary-dark"
          )}
        >
          {loading ? "Procesando..." : confirmLabel}
        </button>
      </DialogFooter>
    </Dialog>
  );
}
