"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { createAudienceAction, updateAudienceAction, deleteAudienceAction } from "@/app/actions/audiences";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import type { Audience, AudienceFilter, AudienceFilterField, AudienceFilterOperator } from "@/types";

const FIELD_LABELS: Record<AudienceFilterField, string> = {
  debtAmount: "Monto de deuda",
  daysUnpaid: "Días sin pagar",
  overdueAmount: "Monto vencido",
  totalPurchases: "Total de compras",
  lastPurchaseDate: "Fecha de última compra",
};

const OPERATOR_LABELS: Record<AudienceFilterOperator, string> = {
  gt: "Mayor que",
  lt: "Menor que",
  eq: "Igual a",
  gte: "Mayor o igual que",
  lte: "Menor o igual que",
  between: "Entre",
};

const EMPTY_FILTER: AudienceFilter = {
  field: "debtAmount",
  operator: "gt",
  value: "",
  logic: "and",
};

interface AudienceFormProps {
  mode: "create" | "edit";
  audience?: Audience;
}

export function AudienceForm({ mode, audience }: AudienceFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();

  const [name, setName] = useState(audience?.name ?? "");
  const [description, setDescription] = useState(audience?.description ?? "");
  const [filters, setFilters] = useState<AudienceFilter[]>(
    audience?.filters?.length ? audience.filters : [{ ...EMPTY_FILTER }]
  );

  const updateFilter = (index: number, patch: Partial<AudienceFilter>) => {
    setFilters((cur) => cur.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const addFilter = () => setFilters((cur) => [...cur, { ...EMPTY_FILTER, logic: "and" }]);
  const removeFilter = (index: number) => setFilters((cur) => cur.filter((_, i) => i !== index));

  const handleSubmit = () => {
    startTransition(async () => {
      const input = { name, description: description || undefined, filters };
      const result =
        mode === "create"
          ? await createAudienceAction(input)
          : await updateAudienceAction(audience!.documentId, input);

      if (result.success) {
        success(mode === "create" ? "Audiencia creada" : "Audiencia actualizada");
        router.push("/campanas");
        router.refresh();
      } else {
        error(result.error ?? "Error al guardar la audiencia");
      }
    });
  };

  const handleDelete = async () => {
    if (!audience) return;
    const ok = await confirm({
      title: "Eliminar audiencia",
      message: `¿Seguro que quieres eliminar "${audience.name}"? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteAudienceAction(audience.documentId);
      if (result.success) {
        success("Audiencia eliminada");
        router.push("/campanas");
      } else {
        error(result.error ?? "Error al eliminar la audiencia");
      }
    });
  };

  const valid = name.trim().length > 0;

  return (
    <>
      <Link href="/campanas" className="flex items-center gap-1.5 text-sm text-grey hover:text-dark transition-colors w-fit">
        <ArrowLeft size={14} aria-hidden />
        Volver a campañas
      </Link>

      <Card>
        <h1 className="text-lg font-bold text-dark mb-5">
          {mode === "create" ? "Nueva audiencia" : "Editar audiencia"}
        </h1>

        <div className="space-y-4 max-w-lg">
          <Input label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
          <div>
            <label className="block text-sm font-semibold text-grey-dark mb-1">
              Descripción <span className="text-grey font-normal">(opcional)</span>
            </label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-semibold text-grey-dark mb-3">Filtros</label>
          <div className="space-y-3">
            {filters.map((f, i) => (
              <div key={i} className="p-3 rounded-xl border border-light/40 space-y-2">
                {i > 0 && (
                  <Select
                    value={f.logic ?? "and"}
                    onChange={(e) => updateFilter(i, { logic: e.target.value as "and" | "or" })}
                    className="w-24 mb-1"
                  >
                    <option value="and">Y</option>
                    <option value="or">O</option>
                  </Select>
                )}
                <div className="grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-start">
                  <Select
                    value={f.field}
                    onChange={(e) => updateFilter(i, { field: e.target.value as AudienceFilterField })}
                  >
                    {Object.entries(FIELD_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </Select>
                  <Select
                    value={f.operator}
                    onChange={(e) => updateFilter(i, { operator: e.target.value as AudienceFilterOperator })}
                  >
                    {Object.entries(OPERATOR_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </Select>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Valor"
                      value={f.value}
                      onChange={(e) => updateFilter(i, { value: e.target.value })}
                    />
                    {f.operator === "between" && (
                      <Input
                        placeholder="y..."
                        value={f.value_to ?? ""}
                        onChange={(e) => updateFilter(i, { value_to: e.target.value })}
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFilter(i)}
                    disabled={filters.length === 1}
                    className="p-2 text-grey hover:text-error transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Eliminar filtro"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addFilter}
            className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            <Plus size={14} aria-hidden />
            Agregar filtro
          </button>
        </div>

        <div className="flex items-center justify-between mt-6 pt-5 border-t border-light/30">
          {mode === "edit" ? (
            <Button variant="danger" onClick={handleDelete} loading={isPending}>
              <Trash2 size={14} className="mr-1.5" aria-hidden />
              Eliminar audiencia
            </Button>
          ) : <span />}
          <Button onClick={handleSubmit} loading={isPending} disabled={!valid}>
            Guardar audiencia
          </Button>
        </div>
      </Card>

      <ConfirmDialog {...dialogProps} loading={isPending} />
    </>
  );
}
