"use client";

import { useState } from "react";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TutorialButton } from "@/components/ui/tutorial-button";
import { Download } from "lucide-react";
import type { Channel } from "@/types";

type Preset = "" | "today" | "7" | "30" | "month";

function presetToRange(preset: Preset): { from: string; to: string } {
  const today = new Date();
  const toStr = (d: Date) => d.toISOString().slice(0, 10);
  const to = toStr(today);

  switch (preset) {
    case "today":
      return { from: to, to };
    case "7": {
      const from = new Date(today);
      from.setDate(from.getDate() - 7);
      return { from: toStr(from), to };
    }
    case "30": {
      const from = new Date(today);
      from.setDate(from.getDate() - 30);
      return { from: toStr(from), to };
    }
    case "month": {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);
      return { from: toStr(from), to };
    }
    default:
      return { from: "", to: "" };
  }
}

export function ExportReportsDialog({ channels }: { channels: Channel[] }) {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<Preset>("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [canal, setCanal] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");

  const applyPreset = (p: Preset) => {
    setPreset(p);
    if (p) {
      const range = presetToRange(p);
      setFrom(range.from);
      setTo(range.to);
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (canal) params.set("canal", canal);
    if (clientEmail) params.set("client_email", clientEmail);
    if (invoiceNumber) params.set("invoice_number", invoiceNumber);
    if (amountMin) params.set("amount_min", amountMin);
    if (amountMax) params.set("amount_max", amountMax);

    window.location.href = `/api/exports/records?${params.toString()}`;
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-grey-light hover:bg-white/10 hover:text-white transition-colors w-full"
      >
        <Download size={22} aria-hidden className="shrink-0" />
        <span className="text-sm font-medium whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200 delay-100">
          Exportar Reportes
        </span>
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Exportar Reportes
            <TutorialButton src="/tutorials/exportaciones.mp4" label="Tutorial de exportaciones" />
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <Select label="¿Qué deseas exportar?" value="records" disabled>
            <option value="records">Cobros</option>
          </Select>

          <Select
            label="Periodo rápido"
            value={preset}
            onChange={(e) => applyPreset(e.target.value as Preset)}
          >
            <option value="">Personalizado</option>
            <option value="today">Hoy</option>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="month">Este mes</option>
          </Select>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Desde"
              type="date"
              value={from}
              onChange={(e) => { setPreset(""); setFrom(e.target.value); }}
            />
            <Input
              label="Hasta"
              type="date"
              value={to}
              onChange={(e) => { setPreset(""); setTo(e.target.value); }}
            />
          </div>

          <Select label="Canal" value={canal} onChange={(e) => setCanal(e.target.value)}>
            <option value="">Todos</option>
            {channels.map((ch) => (
              <option key={ch.documentId} value={ch.name}>{ch.name}</option>
            ))}
          </Select>

          <Input
            label="Email cliente"
            type="search"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="cliente@empresa.com"
          />
          <Input
            label="Número factura"
            type="search"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Monto mínimo"
              type="number"
              value={amountMin}
              onChange={(e) => setAmountMin(e.target.value)}
            />
            <Input
              label="Monto máximo"
              type="number"
              value={amountMax}
              onChange={(e) => setAmountMax(e.target.value)}
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport}>
            <Download size={14} className="mr-1.5" aria-hidden />
            Exportar CSV
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
