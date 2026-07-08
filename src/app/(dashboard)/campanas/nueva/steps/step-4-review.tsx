"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import type { Channel } from "@/types";

interface ReviewState {
  info: {
    name: string;
    description: string;
    tone: string;
    startDate: string;
    endDate: string;
    frequencyDays: number;
    sendTime: string;
  };
  audience: {
    name: string;
    clientsCount: number;
    totalDebt: number;
  } | null;
  channels: string[];
}

interface Step4ReviewProps {
  state: ReviewState;
  channels: Channel[];
  onSubmit: () => void;
  onPrev: () => void;
  submitting: boolean;
  submitError: string | null;
}

const TONE_LABELS: Record<string, string> = {
  amigable: "Amigable 😊",
  formal:   "Formal 💼",
  exigente: "Exigente ⚡",
};

export function Step4Review({
  state,
  channels,
  onSubmit,
  onPrev,
  submitting,
  submitError,
}: Step4ReviewProps) {
  const selectedChannelNames = state.channels
    .map((id) => channels.find((c) => c.documentId === id)?.name)
    .filter(Boolean);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-lg font-bold text-dark mb-1">Revisión final</h2>
        <p className="text-sm text-grey">Confirma los detalles antes de crear la campaña.</p>
      </div>

      {/* Summary cards */}
      <div className="space-y-3">
        {/* Info */}
        <div className="rounded-xl border border-light p-4 space-y-2">
          <p className="text-xs font-bold text-grey uppercase tracking-wide">Campaña</p>
          <p className="font-bold text-dark">{state.info.name}</p>
          {state.info.description && (
            <p className="text-sm text-grey">{state.info.description}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="info">{TONE_LABELS[state.info.tone] ?? state.info.tone}</Badge>
            {state.info.startDate && (
              <Badge variant="default">Desde {formatDate(state.info.startDate)}</Badge>
            )}
            {state.info.endDate && (
              <Badge variant="default">Hasta {formatDate(state.info.endDate)}</Badge>
            )}
            <Badge variant="default">Cada {state.info.frequencyDays} día(s)</Badge>
            <Badge variant="default">{state.info.sendTime}</Badge>
          </div>
        </div>

        {/* Audience */}
        <div className="rounded-xl border border-light p-4">
          <p className="text-xs font-bold text-grey uppercase tracking-wide mb-2">Audiencia</p>
          {state.audience ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-dark text-sm">{state.audience.name}</p>
                <p className="text-xs text-grey">{state.audience.clientsCount} deudores</p>
              </div>
              {state.audience.totalDebt > 0 && (
                <p className="text-sm font-bold text-primary-dark">
                  {formatCurrency(state.audience.totalDebt)}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-grey">Todos los clientes activos</p>
          )}
        </div>

        {/* Channels */}
        <div className="rounded-xl border border-light p-4">
          <p className="text-xs font-bold text-grey uppercase tracking-wide mb-2">Canales</p>
          {selectedChannelNames.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {selectedChannelNames.map((name) => (
                <Badge key={name} variant="success">{name}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-grey">Sin canales seleccionados</p>
          )}
        </div>

        {/* Impact callout */}
        {state.audience && state.audience.clientsCount > 0 && (
          <div className="rounded-xl border border-primary/30 bg-primary-light/60 p-4 flex items-center gap-3">
            <span className="text-2xl" aria-hidden>📣</span>
            <div>
              <p className="text-sm text-dark">
                <strong className="text-primary">{state.audience.clientsCount} deudores</strong> recibirán
                esta campaña a través de <strong>{selectedChannelNames.join(", ")}</strong>.
              </p>
            </div>
          </div>
        )}
      </div>

      {submitError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-error-bg text-error text-sm font-semibold" role="alert">
          <AlertCircle size={16} aria-hidden />
          {submitError}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onPrev} disabled={submitting}>
          ← Atrás
        </Button>
        <Button onClick={onSubmit} loading={submitting}>
          {submitting ? "Creando campaña..." : "Crear campaña"}
        </Button>
      </div>
    </div>
  );
}
