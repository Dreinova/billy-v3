"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Users } from "lucide-react";
import type { Audience } from "@/types";
import type { WizardAudience } from "../wizard";

interface Step2AudienceProps {
  audiences: Audience[];
  selected: WizardAudience | null;
  onSelect: (a: WizardAudience | null) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step2Audience({
  audiences,
  selected,
  onSelect,
  onNext,
  onPrev,
}: Step2AudienceProps) {
  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-lg font-bold text-dark mb-1">Selecciona una audiencia</h2>
        <p className="text-sm text-grey">
          La audiencia define qué deudores recibirán los mensajes de cobro.
        </p>
      </div>

      {audiences.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Users size={40} className="mx-auto text-grey" aria-hidden />
          <p className="text-sm text-dark font-semibold">No tienes audiencias creadas</p>
          <p className="text-xs text-grey">
            Crea una audiencia primero desde la página de Campañas.
          </p>
          <Link
            href="/campanas/nueva-audiencia"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
          >
            Crear audiencia
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Option: no audience */}
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl border-2 transition-all text-sm",
              selected === null
                ? "border-primary bg-primary-light"
                : "border-light hover:border-primary/30 hover:bg-pale-bg/40"
            )}
            aria-pressed={selected === null}
          >
            <p className="font-semibold text-dark">Sin audiencia específica</p>
            <p className="text-xs text-grey mt-0.5">Se enviará a todos los clientes activos</p>
          </button>

          {audiences.map((a) => {
            const isSelected = selected?.documentId === a.documentId;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() =>
                  onSelect({
                    documentId: a.documentId,
                    name: a.name,
                    clientsCount: a.client_count_cache ?? 0,
                    totalDebt: a.total_debt_cache ?? 0,
                  })
                }
                className={cn(
                  "w-full text-left px-4 py-4 rounded-xl border-2 transition-all",
                  isSelected
                    ? "border-primary bg-primary-light"
                    : "border-light hover:border-primary/30 hover:bg-pale-bg/40"
                )}
                aria-pressed={isSelected}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-dark text-sm">{a.name}</p>
                    {a.description && (
                      <p className="text-xs text-grey mt-0.5 line-clamp-2">{a.description}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-grey">{a.client_count_cache ?? 0} deudores</p>
                    {a.total_debt_cache != null && (
                      <p className="text-xs font-semibold text-primary-dark">
                        {formatCurrency(a.total_debt_cache)}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onPrev}>
          ← Atrás
        </Button>
        <Button onClick={onNext}>
          Continuar →
        </Button>
      </div>
    </div>
  );
}
