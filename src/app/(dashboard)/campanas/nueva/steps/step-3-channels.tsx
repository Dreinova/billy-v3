"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Channel } from "@/types";

const CHANNEL_META: Record<string, { emoji: string; desc: string }> = {
  Email:    { emoji: "📧", desc: "Correo electrónico personalizado" },
  SMS:      { emoji: "💬", desc: "Mensaje de texto directo al celular" },
  WhatsApp: { emoji: "📱", desc: "Mensaje por WhatsApp" },
};

interface Step3ChannelsProps {
  channels: Channel[];
  selected: string[];
  onToggle: (documentId: string) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step3Channels({
  channels,
  selected,
  onToggle,
  onNext,
  onPrev,
}: Step3ChannelsProps) {
  const activeChannels = channels; // Channel schema has no active flag — all returned channels are usable
  const canContinue = selected.length > 0;

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-lg font-bold text-dark mb-1">Canales de comunicación</h2>
        <p className="text-sm text-grey">
          Elige por dónde enviarás los mensajes de cobro. Puedes seleccionar más de uno.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {activeChannels.map((ch) => {
          const meta = CHANNEL_META[ch.name] ?? { emoji: "📣", desc: ch.name };
          const isSelected = selected.includes(ch.documentId);

          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onToggle(ch.documentId)}
              className={cn(
                "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all",
                isSelected
                  ? "border-primary bg-primary-light shadow-sm"
                  : "border-light hover:border-primary/30 hover:bg-pale-bg/40"
              )}
              aria-pressed={isSelected}
            >
              <span className="text-3xl" aria-hidden>{meta.emoji}</span>
              <div className="text-center">
                <p className={cn("font-bold text-sm", isSelected ? "text-primary" : "text-dark")}>
                  {ch.name}
                </p>
                <p className="text-xs text-grey mt-0.5 leading-tight">{meta.desc}</p>
              </div>
              {isSelected && (
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <svg viewBox="0 0 12 12" className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M2 6l3 3 5-5" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}

        {activeChannels.length === 0 && (
          <p className="col-span-3 text-center text-sm text-grey py-8">
            No hay canales activos. Actívalos en Configuración.
          </p>
        )}
      </div>

      {!canContinue && activeChannels.length > 0 && (
        <p className="text-xs text-warning font-medium" role="alert">
          Selecciona al menos un canal para continuar
        </p>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onPrev}>
          ← Atrás
        </Button>
        <Button onClick={onNext} disabled={!canContinue}>
          Continuar →
        </Button>
      </div>
    </div>
  );
}
