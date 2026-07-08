"use server";

import { auth } from "@/auth";
import { createInvoice, deleteInvoice } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";
import type { Invoice } from "@/types";

export async function createInvoiceAction(data: {
  number: string;
  amount: number;
  due_date: string;
  status?: Invoice["status"];
  clientDocumentId?: string;
}): Promise<{ success: boolean; error?: string; invoice?: Invoice }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const invoice = await createInvoice({ ...data, userId: documentId }, jwt);
    revalidatePath("/facturas");
    return { success: true, invoice };
  } catch {
    return { success: false, error: "Error al crear la factura" };
  }
}

export async function deleteInvoiceAction(
  invoiceDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await deleteInvoice(invoiceDocumentId, jwt);
    revalidatePath("/facturas");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar la factura" };
  }
}
