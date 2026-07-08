"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  Table, TableHead, TableBody, TableRow, Th, Td, TableEmpty,
} from "@/components/ui/table";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { deleteInvoiceAction } from "@/app/actions/invoices";
import { RecordMessageButton } from "@/components/record-message-button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft, Trash2 } from "lucide-react";
import type { Invoice, CobrosRecord } from "@/types";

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

interface InvoiceDetailProps {
  invoice: Invoice;
  records: CobrosRecord[];
}

export function InvoiceDetail({ invoice, records }: InvoiceDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();

  const handleDelete = async () => {
    const ok = await confirm({
      title: "Eliminar factura",
      message: `¿Seguro que quieres eliminar la factura "${invoice.number}"? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteInvoiceAction(invoice.documentId);
      if (result.success) {
        success("Factura eliminada");
        router.push("/facturas");
      } else {
        error(result.error ?? "Error al eliminar la factura");
      }
    });
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <Link href="/facturas" className="flex items-center gap-1.5 text-sm text-grey hover:text-dark transition-colors">
          <ArrowLeft size={14} aria-hidden />
          Volver a facturas
        </Link>
        <Button variant="danger" size="sm" onClick={handleDelete} loading={isPending}>
          <Trash2 size={14} aria-hidden className="mr-1.5" />
          Eliminar factura
        </Button>
      </div>

      <Card>
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-dark font-mono">{invoice.number}</h1>
            {invoice.client && (
              <Link
                href={`/deudores/${invoice.client.documentId}`}
                className="text-sm text-primary hover:text-primary-dark font-medium transition-colors"
              >
                {invoice.client.name}
              </Link>
            )}
          </div>
          <Badge variant={STATUS_VARIANT[invoice.status]}>{STATUS_LABELS[invoice.status]}</Badge>
        </div>

        <dl className="grid sm:grid-cols-3 gap-x-8 gap-y-4 text-sm">
          <div>
            <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Monto</dt>
            <dd className="text-dark font-semibold mt-0.5">{formatCurrency(invoice.amount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Vencimiento</dt>
            <dd className="text-dark mt-0.5">{formatDate(invoice.due_date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Etapa</dt>
            <dd className="mt-0.5">
              {invoice.etapa?.name ? <Badge variant="default">{invoice.etapa.name}</Badge> : "—"}
            </dd>
          </div>
          {invoice.days_outstanding != null && (
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Días vencida</dt>
              <dd className="text-dark mt-0.5">{invoice.days_outstanding}</dd>
            </div>
          )}
          {invoice.collection_fees != null && (
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Honorarios de cobro</dt>
              <dd className="text-dark mt-0.5">{formatCurrency(invoice.collection_fees)}</dd>
            </div>
          )}
          <div>
            <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Creada</dt>
            <dd className="text-dark mt-0.5">{formatDate(invoice.createdAt)}</dd>
          </div>
        </dl>
      </Card>

      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark text-sm">Historial de cobros enviados</h2>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Fecha</Th>
              <Th>Canal</Th>
            </tr>
          </TableHead>
          <TableBody>
            {records.length === 0 ? (
              <TableEmpty colSpan={2} message="Aún no se han enviado cobros para esta factura" />
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <Td className="text-grey text-sm">{formatDate(r.date)}</Td>
                  <Td><RecordMessageButton record={r} /></Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog {...dialogProps} loading={isPending} />
    </>
  );
}
