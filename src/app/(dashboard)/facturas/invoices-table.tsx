"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Table, TableHead, TableBody, TableRow,
  Th, Td, TableEmpty,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { deleteInvoiceAction } from "@/app/actions/invoices";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import type { Invoice, StrapiMeta } from "@/types";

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

interface InvoicesTableProps {
  invoices: Invoice[];
  pagination: StrapiMeta["pagination"];
}

export function InvoicesTable({ invoices, pagination }: InvoicesTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();

  const goToPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleDelete = async (inv: Invoice) => {
    const ok = await confirm({
      title: "Eliminar factura",
      message: `¿Seguro que quieres eliminar la factura "${inv.number}"? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteInvoiceAction(inv.documentId);
      if (result.success) {
        success("Factura eliminada");
        router.refresh();
      } else {
        error(result.error ?? "Error al eliminar la factura");
      }
    });
  };

  return (
    <div>
      <Table>
        <TableHead>
          <tr>
            <Th>N° Factura</Th>
            <Th>Deudor</Th>
            <Th align="right">Monto</Th>
            <Th>Vencimiento</Th>
            <Th>Etapa</Th>
            <Th>Estado</Th>
            <Th>Creada</Th>
            <Th>Acciones</Th>
          </tr>
        </TableHead>
        <TableBody>
          {invoices.length === 0 ? (
            <TableEmpty
              colSpan={8}
              message="No hay facturas con los filtros seleccionados"
            />
          ) : (
            invoices.map((inv) => (
              <TableRow key={inv.id}>
                <Td className="font-mono text-sm font-semibold text-dark">
                  <Link href={`/facturas/${inv.documentId}`} className="hover:text-primary transition-colors">
                    {inv.number}
                  </Link>
                </Td>
                <Td>
                  {inv.client ? (
                    <Link
                      href={`/deudores/${inv.client.documentId}`}
                      className="text-primary hover:text-primary-dark font-medium transition-colors"
                    >
                      {inv.client.name}
                    </Link>
                  ) : (
                    <span className="text-grey">—</span>
                  )}
                </Td>
                <Td align="right" className="font-semibold tabular-nums">
                  {formatCurrency(inv.amount)}
                </Td>
                <Td className="text-grey text-sm">
                  {formatDate(inv.due_date)}
                </Td>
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
                <Td className="text-grey text-sm">{formatDate(inv.createdAt)}</Td>
                <Td>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/facturas/${inv.documentId}`}
                      className="text-primary text-xs font-semibold hover:text-primary-dark transition-colors"
                    >
                      Ver →
                    </Link>
                    <button
                      onClick={() => handleDelete(inv)}
                      disabled={isPending}
                      className="text-grey hover:text-error transition-colors disabled:opacity-50"
                      aria-label={`Eliminar factura ${inv.number}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Td>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <ConfirmDialog {...dialogProps} loading={isPending} />

      {pagination.pageCount > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-light/30">
          <p className="text-xs text-grey">
            {pagination.total} facturas · página {pagination.page} de {pagination.pageCount}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => goToPage(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="p-1.5 rounded-lg hover:bg-pale-bg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Página anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => goToPage(pagination.page + 1)}
              disabled={pagination.page >= pagination.pageCount}
              className="p-1.5 rounded-lg hover:bg-pale-bg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Página siguiente"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
