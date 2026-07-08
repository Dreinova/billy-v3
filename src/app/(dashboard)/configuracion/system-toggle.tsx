"use client";

import { useState, useTransition } from "react";
import { Toggle } from "@/components/ui/toggle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { toggleBillyActiveAction, manualSendAction, testSendAction } from "@/app/actions/config";
import { AlertTriangle } from "lucide-react";
import type { BillyConfig } from "@/types";

interface SystemToggleProps {
  config: BillyConfig | null;
  userId: string;
}

export function SystemToggle({ config, userId }: SystemToggleProps) {
  const [active, setActive] = useState(config?.billy_active ?? true);
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();

  const handleToggle = async (checked: boolean) => {
    if (!checked) {
      const ok = await confirm({
        title: "Desactivar Billy",
        message: "Billy dejará de enviar cobros automáticos hasta que lo actives de nuevo. ¿Confirmas?",
        confirmLabel: "Desactivar",
        variant: "danger",
      });
      if (!ok) return;
    }

    startTransition(async () => {
      const result = await toggleBillyActiveAction(config?.documentId, userId, checked);
      if (result.success) {
        setActive(checked);
        success(checked ? "Billy activado" : "Billy desactivado");
      } else {
        error(result.error ?? "Error al actualizar");
      }
    });
  };

  const handleManualSend = () => {
    startTransition(async () => {
      const result = await manualSendAction(userId);
      result.success ? success("Envío manual iniciado") : error(result.error ?? "Error al iniciar el envío");
    });
  };

  const handleTestSend = () => {
    startTransition(async () => {
      const result = await testSendAction(userId);
      result.success ? success("Envío de prueba iniciado") : error(result.error ?? "Error al iniciar el envío");
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 bg-white rounded-xl border border-light/40 px-3.5 py-2.5">
          <Toggle checked={active} onChange={handleToggle} label="Activar o desactivar Billy" disabled={isPending} />
          <span className="text-sm font-semibold text-dark">
            {active ? "Billy activo" : "Billy desactivado"}
          </span>
        </div>
        <Button size="sm" variant="outline" onClick={handleTestSend} loading={isPending}>
          Envío de prueba
        </Button>
        <Button size="sm" variant="secondary" onClick={handleManualSend} loading={isPending}>
          Envío manual
        </Button>
      </div>

      {!active && (
        <div className="flex items-center gap-2 rounded-xl bg-warning-bg text-warning px-4 py-2.5 text-sm font-medium">
          <AlertTriangle size={16} className="shrink-0" aria-hidden />
          Billy está desactivado — no se enviarán cobros automáticos hasta que lo actives.
        </div>
      )}

      <ConfirmDialog {...dialogProps} loading={isPending} />
    </div>
  );
}
