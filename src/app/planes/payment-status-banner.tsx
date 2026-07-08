"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTENT: Record<string, { title: string; message: string; icon: typeof CheckCircle2; className: string }> = {
  success: {
    title: "¡Pago exitoso!",
    message: "Tu pago fue procesado correctamente. Gracias por tu compra.",
    icon: CheckCircle2,
    className: "bg-success-bg text-success-text",
  },
  failure: {
    title: "Error en el pago",
    message: "Tu pago no pudo ser procesado. Por favor, intenta nuevamente.",
    icon: XCircle,
    className: "bg-error-bg text-error-text",
  },
  pending: {
    title: "Pago pendiente",
    message: "Estamos esperando la confirmación de tu pago. Te notificaremos pronto.",
    icon: Clock,
    className: "bg-warning-bg text-warning",
  },
};

export function PaymentStatusBanner({ status, error }: { status: string; error?: string }) {
  const [dismissed, setDismissed] = useState(false);
  const content = CONTENT[status];
  if (!content || dismissed) return null;

  const Icon = content.icon;

  return (
    <div className={cn("flex items-start gap-3 rounded-xl px-4 py-3 mb-6", content.className)}>
      <Icon size={20} className="shrink-0 mt-0.5" aria-hidden />
      <div className="flex-1">
        <p className="font-semibold text-sm">{content.title}</p>
        <p className="text-sm mt-0.5">{error ?? content.message}</p>
      </div>
      <button onClick={() => setDismissed(true)} aria-label="Cerrar" className="shrink-0">
        <X size={16} />
      </button>
    </div>
  );
}
