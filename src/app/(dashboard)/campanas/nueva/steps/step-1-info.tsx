"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CampaignTone } from "@/types";
import type { WizardInfo } from "../wizard";

const TONES: { key: CampaignTone; label: string; desc: string; emoji: string }[] = [
  { key: "amigable", label: "Amigable",  desc: "Cercano, empático y respetuoso",  emoji: "😊" },
  { key: "formal",   label: "Formal",    desc: "Profesional, serio y puntual",    emoji: "💼" },
  { key: "exigente", label: "Exigente",  desc: "Firme, directo y urgente",        emoji: "⚡" },
];

interface Step1InfoProps {
  info: WizardInfo;
  onChange: (partial: Partial<WizardInfo>) => void;
  onNext: () => void;
}

export function Step1Info({ info, onChange, onNext }: Step1InfoProps) {
  const canContinue = info.name.trim().length >= 3;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-bold text-dark mb-1">Información de la campaña</h2>
        <p className="text-sm text-grey">Define el nombre, tono y fechas de esta campaña.</p>
      </div>

      <Input
        label="Nombre de la campaña"
        value={info.name}
        onChange={(e) => onChange({ name: e.target.value })}
        placeholder="Cobros Septiembre 2025"
        required
        error={info.name.length > 0 && info.name.length < 3 ? "Mínimo 3 caracteres" : undefined}
      />

      <div>
        <label className="block text-sm font-semibold text-grey-dark mb-1">
          Descripción <span className="text-grey font-normal">(opcional)</span>
        </label>
        <textarea
          rows={2}
          value={info.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Campaña de cobros para clientes con facturas vencidas..."
          className="w-full rounded-lg border border-light hover:border-grey-light focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none px-3 py-2 text-sm text-dark placeholder:text-grey-light transition-colors resize-none"
        />
      </div>

      {/* Tone selector */}
      <div>
        <label className="block text-sm font-semibold text-grey-dark mb-3">
          Tono de comunicación
        </label>
        <div className="grid grid-cols-3 gap-3">
          {TONES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onChange({ tone: t.key })}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-sm font-semibold transition-all",
                info.tone === t.key
                  ? "border-primary bg-primary-light text-primary"
                  : "border-light text-grey-dark hover:border-primary/40 hover:bg-pale-bg/50"
              )}
              aria-pressed={info.tone === t.key}
            >
              <span className="text-2xl" aria-hidden>{t.emoji}</span>
              <span>{t.label}</span>
              <span className="text-xs font-normal text-center leading-tight">{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Fecha de inicio"
          type="date"
          value={info.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
        />
        <Input
          label="Fecha de fin"
          type="date"
          value={info.endDate}
          onChange={(e) => onChange({ endDate: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-grey-dark mb-1">
            Frecuencia (días)
          </label>
          <input
            type="number"
            min={1}
            max={30}
            value={info.frequencyDays}
            onChange={(e) => onChange({ frequencyDays: Number(e.target.value) })}
            className="w-full rounded-lg border border-light hover:border-grey-light focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none px-3 py-2 text-sm text-dark transition-colors"
          />
        </div>
        <Input
          label="Hora de envío"
          type="time"
          value={info.sendTime}
          onChange={(e) => onChange({ sendTime: e.target.value })}
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button onClick={onNext} disabled={!canContinue}>
          Continuar →
        </Button>
      </div>
    </div>
  );
}
