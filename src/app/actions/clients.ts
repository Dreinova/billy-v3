"use server";

import { auth } from "@/auth";
import { createClient, updateClient, deleteClient } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";
import type { Client } from "@/types";

function getSession() {
  return auth();
}

export async function createClientAction(
  data: Partial<Client>
): Promise<{ success: boolean; error?: string; client?: Client }> {
  const session = await getSession();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const client = await createClient({ ...data, userId: documentId }, jwt);
    revalidatePath("/deudores");
    return { success: true, client };
  } catch {
    return { success: false, error: "Error al crear el cliente" };
  }
}

export async function updateClientAction(
  clientDocumentId: string,
  data: Partial<Client>
): Promise<{ success: boolean; error?: string; client?: Client }> {
  const session = await getSession();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    const client = await updateClient(clientDocumentId, data, jwt);
    revalidatePath("/deudores");
    revalidatePath(`/deudores/${clientDocumentId}`);
    return { success: true, client };
  } catch {
    return { success: false, error: "Error al actualizar el cliente" };
  }
}

export async function deleteClientAction(
  clientDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSession();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await deleteClient(clientDocumentId, jwt);
    revalidatePath("/deudores");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar el cliente" };
  }
}
