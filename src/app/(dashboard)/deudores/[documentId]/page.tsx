import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { getClient, getClientInvoices, getClientRecords } from "@/lib/billy-sdk";
import { ClientDetail } from "./client-detail";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ documentId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { documentId } = await params;
  return { title: `Deudor ${documentId}` };
}

export default async function DeudorPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const { documentId } = await params;

  let client, invoices, recordsRes;

  try {
    [client, invoices, recordsRes] = await Promise.all([
      getClient(documentId, jwt),
      getClientInvoices(documentId, jwt),
      getClientRecords(documentId, jwt, { pageSize: 50 }),
    ]);
  } catch {
    notFound();
  }

  return (
    <div className="px-6 py-6 pl-8 max-w-3xl">
      <div className="mb-6">
        <Link
          href="/deudores"
          className="inline-flex items-center gap-1.5 text-sm text-grey hover:text-dark transition-colors mb-4"
        >
          <ArrowLeft size={14} aria-hidden />
          Volver a Deudores
        </Link>
        <h1 className="text-2xl font-bold text-dark">{client.name}</h1>
      </div>

      <ClientDetail
        client={client}
        invoices={invoices}
        records={recordsRes.data}
      />
    </div>
  );
}
