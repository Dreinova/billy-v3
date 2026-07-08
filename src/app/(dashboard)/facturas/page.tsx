import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getInvoicesPaginated, getClients } from "@/lib/billy-sdk";
import { Card } from "@/components/ui/card";
import { InvoiceFilters } from "./invoice-filters";
import { InvoicesTable } from "./invoices-table";
import { CSVImport } from "./csv-import";
import { AddInvoiceDialog } from "./add-invoice-dialog";
import { FileText } from "lucide-react";
import type { Metadata } from "next";
import type { InvoiceFilterParams } from "@/types";

export const metadata: Metadata = { title: "Facturas" };

interface PageProps {
  searchParams: Promise<Record<string, string | string[]>>;
}

export default async function FacturasPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const sp = await searchParams;
  const page = Number(sp.page ?? 1);

  const filters: InvoiceFilterParams = {
    search:   sp.search as string | undefined,
    status:   sp.status as InvoiceFilterParams["status"],
    clientId: sp.clientId as string | undefined,
    from:     sp.from as string | undefined,
    to:       sp.to as string | undefined,
  };

  const [{ data: invoices, meta }, clients] = await Promise.all([
    getInvoicesPaginated(documentId, jwt, { ...filters, page, pageSize: 25 }),
    getClients(documentId, jwt),
  ]);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Facturas</h1>
          <p className="text-sm text-grey mt-0.5">
            {meta.pagination.total} factura{meta.pagination.total !== 1 ? "s" : ""} en total
          </p>
        </div>
        <div className="flex gap-2">
          <AddInvoiceDialog clients={clients} />
          <CSVImport />
        </div>
      </div>

      {/* Card with filters + table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30 flex items-center gap-3">
          <FileText size={16} className="text-primary shrink-0" aria-hidden />
          <InvoiceFilters />
        </div>
        <InvoicesTable invoices={invoices} pagination={meta.pagination} />
      </Card>
    </div>
  );
}
