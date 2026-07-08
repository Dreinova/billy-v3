import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { getInvoice, getInvoiceRecords } from "@/lib/billy-sdk";
import { InvoiceDetail } from "./invoice-detail";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Factura" };

interface InvoicePageProps {
  params: Promise<{ documentId: string }>;
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const { documentId } = await params;

  let invoice;
  try {
    invoice = await getInvoice(documentId, jwt);
  } catch {
    notFound();
  }
  if (!invoice) notFound();

  const records = await getInvoiceRecords(documentId, jwt);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <InvoiceDetail invoice={invoice} records={records} />
    </div>
  );
}
