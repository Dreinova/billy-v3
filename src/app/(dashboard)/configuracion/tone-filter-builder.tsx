"use client";

import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";
import type { Etapa, ToneFilterCondition, ToneFilterField, ToneFilterGroup, ToneFilterOperator } from "@/types";

const FIELD_LABELS: Record<ToneFilterField, string> = {
  etapa: "Etapa",
  dias_mora: "Días en mora",
  cobros_historicos: "Cobros históricos",
  monto: "Monto",
  cliente: "Cliente",
};

const OPERATOR_LABELS: Record<ToneFilterOperator, string> = {
  equal: "Igual a",
  not_equal: "Distinto de",
  greater_than: "Mayor que",
  less_than: "Menor que",
};

const EMPTY_CONDITION: ToneFilterCondition = { campo: "etapa", operator: "equal", valor: "" };

interface ToneFilterBuilderProps {
  groups: ToneFilterGroup[];
  onChange: (groups: ToneFilterGroup[]) => void;
  etapas: Etapa[];
  disabled?: boolean;
}

export function ToneFilterBuilder({ groups, onChange, etapas, disabled }: ToneFilterBuilderProps) {
  const addGroup = () => onChange([...groups, [{ ...EMPTY_CONDITION }]]);

  const removeGroup = (gi: number) => onChange(groups.filter((_, i) => i !== gi));

  const addCondition = (gi: number) =>
    onChange(groups.map((g, i) => (i === gi ? [...g, { ...EMPTY_CONDITION }] : g)));

  const removeCondition = (gi: number, ci: number) =>
    onChange(groups.map((g, i) => (i === gi ? g.filter((_, j) => j !== ci) : g)));

  const updateCondition = (gi: number, ci: number, patch: Partial<ToneFilterCondition>) =>
    onChange(
      groups.map((g, i) =>
        i === gi ? g.map((c, j) => (j === ci ? { ...c, ...patch } : c)) : g
      )
    );

  return (
    <div className="space-y-3">
      {groups.length === 0 && (
        <p className="text-xs text-grey">Sin condiciones — este tono aplica a todos los envíos.</p>
      )}

      {groups.map((group, gi) => (
        <div key={gi}>
          {gi > 0 && (
            <div className="flex items-center gap-2 my-2">
              <div className="flex-1 h-px bg-light/50" />
              <span className="text-[10px] font-bold text-grey uppercase tracking-wide">O</span>
              <div className="flex-1 h-px bg-light/50" />
            </div>
          )}
          <div className="p-3 rounded-xl border border-light/40 bg-pale-bg/40 space-y-2">
            {group.map((cond, ci) => (
              <div key={ci} className="grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-start">
                <Select
                  disabled={disabled}
                  value={cond.campo}
                  onChange={(e) => updateCondition(gi, ci, { campo: e.target.value as ToneFilterField, valor: "" })}
                >
                  {Object.entries(FIELD_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </Select>
                <Select
                  disabled={disabled}
                  value={cond.operator}
                  onChange={(e) => updateCondition(gi, ci, { operator: e.target.value as ToneFilterOperator })}
                >
                  {Object.entries(OPERATOR_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </Select>
                {cond.campo === "etapa" ? (
                  <Select
                    disabled={disabled}
                    value={cond.valor}
                    onChange={(e) => updateCondition(gi, ci, { valor: e.target.value })}
                  >
                    <option value="">Selecciona una etapa</option>
                    {etapas.map((et) => (
                      <option key={et.documentId} value={et.name}>{et.name}</option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    disabled={disabled}
                    placeholder="Valor"
                    value={cond.valor}
                    onChange={(e) => updateCondition(gi, ci, { valor: e.target.value })}
                  />
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeCondition(gi, ci)}
                  className="p-2 text-grey hover:text-error transition-colors disabled:opacity-30"
                  aria-label="Eliminar condición"
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                disabled={disabled}
                onClick={() => addCondition(gi)}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors disabled:opacity-40"
              >
                <Plus size={12} aria-hidden />
                Agregar condición (Y)
              </button>
              {groups.length > 1 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeGroup(gi)}
                  className="text-xs font-semibold text-error hover:text-error/80 transition-colors disabled:opacity-40"
                >
                  Eliminar grupo
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addGroup}
        className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors disabled:opacity-40"
      >
        <Plus size={12} aria-hidden />
        Agregar grupo de reglas (O)
      </button>
    </div>
  );
}
