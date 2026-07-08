"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createInvoiceAction } from "@/app/actions/invoices";
import { Plus } from "lucide-react";
import type { Client, Invoice } from "@/types";

const STATUS_OPTIONS: { value: Invoice["status"]; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "parcial", label: "Parcial" },
  { value: "recuperada", label: "Recuperada" },
];

export function AddInvoiceDialog({ clients }: { clients: Client[] }) {
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<Invoice["status"]>("pendiente");
  const [clientId, setClientId] = useState("");
  const [isPending, startTransition] = useTransition();
  const { success, error } = useToast();
  const router = useRouter();

  const close = () => {
    setOpen(false);
    setNumber(""); setAmount(""); setDueDate(""); setStatus("pendiente"); setClientId("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await createInvoiceAction({
        number,
        amount: Number(amount),
        due_date: dueDate,
        status,
        clientDocumentId: clientId || undefined,
      });
      if (result.success) {
        success("Factura creada");
        close();
        router.refresh();
      } else {
        error(result.error ?? "Error al crear la factura");
      }
    });
  };

  const valid = number.trim() && amount && dueDate;

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden />
        Nueva factura
      </Button>

      <Dialog open={open} onClose={close}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Nueva factura</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <Input label="N° de factura" value={number} onChange={(e) => setNumber(e.target.value)} required />
            <Input
              label="Monto"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              label="Fecha de vencimiento"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
            <Select label="Estado" value={status} onChange={(e) => setStatus(e.target.value as Invoice["status"])}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </Select>
            <Select label="Deudor" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Sin asignar</option>
              {clients.map((c) => (
                <option key={c.documentId} value={c.documentId}>{c.name}</option>
              ))}
            </Select>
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
