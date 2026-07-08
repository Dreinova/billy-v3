"use server";

import { auth } from "@/auth";
import { updateNotificationStatus } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";

export async function markNotificationReadAction(
  documentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await updateNotificationStatus(documentId, "read", jwt);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Error al actualizar la notificación" };
  }
}

export async function dismissNotificationAction(
  documentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await updateNotificationStatus(documentId, "dismissed", jwt);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Error al descartar la notificación" };
  }
}
