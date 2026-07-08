import { auth } from "@/auth";
import { createInvoice } from "@/lib/billy-sdk";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const STRAPI_API_URL = process.env.STRAPI_API_URL ?? "https://billyadmin.oblicua.co/api";

interface CSVRow {
  number: string;
  amount: string;
  due_date: string;
  cliente_email: string;
}

async function findClientByEmail(email: string, userId: string) {
  if (!email) return null;
  const res = await fetch(
    `${STRAPI_API_URL}/clients?filters[billy_user][documentId][$eq]=${userId}&filters[email][$eq]=${encodeURIComponent(email)}&pagination[pageSize]=1`
  );
  if (!res.ok) return null;
  const json = await res.json();
  return json.data?.[0] ?? null;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  let rows: CSVRow[];
  try {
    const body = await req.json();
    rows = body.rows ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  let created = 0;
  const errors: Array<{ row: number; message: string }> = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    try {
      const amount = Number(row.amount);
      if (isNaN(amount) || amount <= 0) {
        errors.push({ row: rowNum, message: "Monto inválido" });
        continue;
      }

      const client = await findClientByEmail(row.cliente_email, documentId);

      await createInvoice(
        {
          number: row.number,
          amount,
          due_date: row.due_date,
          status: "pendiente",
          clientDocumentId: client?.documentId,
          userId: documentId,
        },
        jwt
      );

      created++;
    } catch (e) {
      errors.push({
        row: rowNum,
        message: e instanceof Error ? e.message : "Error desconocido",
      });
    }
  }

  return NextResponse.json({ created, errors });
}
