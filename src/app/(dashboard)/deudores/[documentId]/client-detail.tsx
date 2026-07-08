"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { updateClientAction } from "@/app/actions/clients";
import { RecordMessageButton } from "@/components/record-message-button";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Table, TableHead, TableBody, TableRow, Th, Td, TableEmpty,
} from "@/components/ui/table";
import { Edit3, X, CheckCircle2 } from "lucide-react";
import type { Client, Invoice, CobrosRecord } from "@/types";

const STATUS_VARIANT: Record<Invoice["status"], "success" | "info" | "warning"> = {
  recuperada: "success",
  parcial:    "info",
  pendiente:  "warning",
};

const STATUS_LABELS: Record<Invoice["status"], string> = {
  recuperada: "Recuperada",
  parcial:    "Parcial",
  pendiente:  "Pendiente",
};

interface ClientDetailProps {
  client: Client;
  invoices: Invoice[];
  records: CobrosRecord[];
}

export function ClientDetail({ client, invoices, records }: ClientDetailProps) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { success, error } = useToast();

  const [name, setName] = useState(client.name);
  const [email, setEmail] = useState(client.email ?? "");

  const totalDebt = invoices
    .filter((i) => i.status === "pendiente")
    .reduce((sum, i) => sum + i.amount, 0);

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateClientAction(client.documentId, {
        name,
        email: email || undefined,
      });

      if (result.success) {
        success("Cliente actualizado");
        setEditing(false);
      } else {
        error(result.error ?? "Error al guardar");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Client info card */}
      <Card>
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-dark">{client.name}</h2>
            {client.email && (
              <p className="text-sm text-grey mt-0.5">{client.email}</p>
            )}
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-1.5 text-xs text-grey hover:text-dark transition-colors"
          >
            {editing ? <X size={14} aria-hidden /> : <Edit3 size={14} aria-hidden />}
            {editing ? "Cancelar" : "Editar"}
          </button>
        </div>

        {editing ? (
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="sm:col-span-2 flex justify-end">
              <Button onClick={handleSave} loading={isPending}>
                <CheckCircle2 size={15} aria-hidden className="mr-1.5" />
                Guardar cambios
              </Button>
            </div>
          </div>
        ) : (
          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {[
              ["Email", client.email],
              ["Cliente desde", formatDate(client.createdAt)],
            ].map(([label, value]) =>
              value ? (
                <div key={label as string}>
                  <dt className="text-xs text-grey font-semibold uppercase tracking-wide">{label}</dt>
                  <dd className="text-dark mt-0.5">{value}</dd>
                </div>
              ) : null
            )}
          </dl>
        )}

        {/* Stats chips */}
        <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-light/30">
          <div className="px-3 py-2 bg-pale-bg rounded-lg text-center">
            <p className="text-xs text-grey">Facturas</p>
            <p className="text-sm font-bold text-dark">{invoices.length}</p>
          </div>
          <div className="px-3 py-2 bg-pale-bg rounded-lg text-center">
            <p className="text-xs text-grey">Cobros enviados</p>
            <p className="text-sm font-bold text-dark">{records.length}</p>
          </div>
          {totalDebt > 0 && (
            <div className="px-3 py-2 bg-error-bg rounded-lg text-center">
              <p className="text-xs text-grey">Deuda pendiente</p>
              <p className="text-sm font-bold text-error">{formatCurrency(totalDebt)}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Invoices */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h3 className="font-bold text-dark text-sm">Facturas</h3>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>N° Factura</Th>
              <Th align="right">Monto</Th>
              <Th>Vencimiento</Th>
              <Th>Etapa</Th>
              <Th>Estado</Th>
            </tr>
          </TableHead>
          <TableBody>
            {invoices.length === 0 ? (
              <TableEmpty colSpan={5} message="Sin facturas registradas" />
            ) : (
              invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <Td className="font-mono text-sm font-semibold">
                    <Link href={`/facturas/${inv.documentId}`} className="text-primary hover:text-primary-dark transition-colors">
                      {inv.number}
                    </Link>
                  </Td>
                  <Td align="right" className="tabular-nums font-semibold">
                    {formatCurrency(inv.amount)}
                  </Td>
                  <Td className="text-grey text-sm">{formatDate(inv.due_date)}</Td>
                  <Td>
                    {inv.etapa?.name
                      ? <Badge variant="default">{inv.etapa.name}</Badge>
                      : <span className="text-grey">—</span>}
                  </Td>
                  <Td>
                    <Badge variant={STATUS_VARIANT[inv.status]}>
                      {STATUS_LABELS[inv.status]}
                    </Badge>
                  </Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Cobros history */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h3 className="font-bold text-dark text-sm">Historial de cobros</h3>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Fecha</Th>
              <Th>Canal</Th>
              <Th>Factura</Th>
              <Th>Etapa</Th>
              <Th>Monto</Th>
            </tr>
          </TableHead>
          <TableBody>
            {records.length === 0 ? (
              <TableEmpty colSpan={5} message="Sin cobros enviados aún" />
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <Td className="text-grey text-sm">{formatDate(r.date)}</Td>
                  <Td>
                    <RecordMessageButton record={r} />
                  </Td>
                  <Td className="font-mono text-sm">
                    {r.invoice ? (
                      <Link
                        href={`/facturas/${r.invoice.documentId}`}
                        className="text-primary hover:text-primary-dark transition-colors"
                      >
                        {r.invoice.number}
                      </Link>
                    ) : "—"}
                  </Td>
                  <Td>
                    {r.invoice?.etapa?.name
                      ? <Badge variant="info">{r.invoice.etapa.name}</Badge>
                      : <span className="text-grey">—</span>}
                  </Td>
                  <Td className="tabular-nums">
                    {r.invoice?.amount != null ? formatCurrency(r.invoice.amount) : "—"}
                  </Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
