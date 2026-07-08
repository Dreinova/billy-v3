"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createCreditAction } from "@/app/actions/credits";
import { Plus } from "lucide-react";

/** Manual credit registration (e.g. after an offline/bank-transfer payment) — no payment processing involved. */
export function AddCreditDialog() {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [isPending, startTransition] = useTransition();
  const { success, error } = useToast();
  const router = useRouter();

  const close = () => {
    setOpen(false);
    setAmount("");
    setExpirationDate("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await createCreditAction(Number(amount), expirationDate);
      if (result.success) {
        success("Créditos registrados");
        close();
        router.refresh();
      } else {
        error(result.error ?? "Error al registrar los créditos");
      }
    });
  };

  const valid = Number(amount) > 0 && expirationDate;

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus size={14} className="mr-1.5" aria-hidden />
        Agregar créditos
      </Button>

      <Dialog open={open} onClose={close}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Agregar créditos</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <p className="text-xs text-grey">
              Registra créditos ya pagados por fuera de la plataforma (ej. transferencia manual). No procesa ningún cobro.
            </p>
            <Input
              label="Cantidad de créditos"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              label="Fecha de vencimiento"
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              required
            />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={close}>
              Cancelar
            </Button>
            <Button type="submit" loading={isPending} disabled={!valid}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
