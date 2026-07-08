import { auth } from "@/auth";
import { getRecords } from "@/lib/billy-sdk";
import { channelName } from "@/types";
import type { NextRequest } from "next/server";

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function toRow(cols: (string | number | undefined | null)[]): string {
  return cols.map((c) => escapeCSV(String(c ?? ""))).join(",");
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const sp = req.nextUrl.searchParams;

  const amountMin = sp.get("amount_min");
  const amountMax = sp.get("amount_max");

  const { data: records } = await getRecords(documentId, jwt, {
    from:           sp.get("from") ?? undefined,
    to:             sp.get("to") ?? undefined,
    channelName:    sp.get("canal") ?? undefined,
    clientEmail:    sp.get("client_email") ?? undefined,
    invoiceNumber:  sp.get("invoice_number") ?? undefined,
    amountMin:      amountMin ? Number(amountMin) : undefined,
    amountMax:      amountMax ? Number(amountMax) : undefined,
    page:     1,
    pageSize: 500,
  });

  const HEADERS = [
    "Fecha",
    "Deudor",
    "Email deudor",
    "Canal",
    "Factura",
    "Monto",
    "Etapa",
  ];

  const rows = records.map((r) =>
    toRow([
      r.date ? new Date(r.date).toLocaleDateString("es-CO") : "",
      r.invoice?.client?.name,
      r.invoice?.client?.email,
      channelName(r.channel),
      r.invoice?.number,
      r.invoice?.amount,
      r.invoice?.etapa?.name,
    ])
  );

  const csv = [toRow(HEADERS), ...rows].join("\r\n");
  const filename = `cobros-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
