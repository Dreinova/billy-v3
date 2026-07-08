"use client";

import { useState } from "react";
import { X, Settings, Users, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: Settings,
    label: "Configura tu remitente y tono de cobro",
    href: "/configuracion",
    linkLabel: "Ir a Configuración",
  },
  {
    icon: Users,
    label: "Importa o crea tus deudores",
    href: "/deudores",
    linkLabel: "Ir a Deudores",
  },
  {
    icon: FileText,
    label: "Carga tus facturas y activa una campaña",
    href: "/facturas",
    linkLabel: "Ir a Facturas",
  },
];

const DISMISSED_KEY = "billy_onboarding_v3_dismissed";

export function OnboardingBanner() {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(DISMISSED_KEY) === "1";
  });

  if (dismissed) return null;

  return (
    <div className={cn(
      "rounded-2xl border border-primary/30 bg-primary-light/60",
      "flex items-start gap-4 p-5",
    )}>
      <div className="shrink-0 text-3xl" aria-hidden>👋</div>

      <div className="flex-1 min-w-0">
        <p className="font-bold text-primary-dark mb-3">
          ¡Bienvenido a Billy! Sigue estos pasos para empezar a cobrar.
        </p>
        <ol className="flex flex-col gap-2">
          {STEPS.map(({ icon: Icon, label, href, linkLabel }, i) => (
            <li key={href} className="flex items-center gap-3 text-sm text-grey-dark">
              <span className="w-6 h-6 rounded-full border-2 border-primary/40 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                {i + 1}
              </span>
              <Icon size={15} className="text-primary shrink-0" aria-hidden />
              <span className="flex-1">{label}</span>
              <a
                href={href}
                className="text-primary hover:text-primary-dark text-xs font-semibold underline underline-offset-2 transition-colors whitespace-nowrap"
              >
                {linkLabel} →
              </a>
            </li>
          ))}
        </ol>
      </div>

      <button
        onClick={() => {
          localStorage.setItem(DISMISSED_KEY, "1");
          setDismissed(true);
        }}
        className="shrink-0 rounded-lg p-1.5 text-grey hover:bg-primary/10 hover:text-dark transition-colors"
        aria-label="Cerrar banner de bienvenida"
      >
        <X size={16} />
      </button>
    </div>
  );
}
