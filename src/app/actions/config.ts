"use server";

import { auth } from "@/auth";
import { updateBillyConfig, createBillyConfig, uploadMedia } from "@/lib/billy-sdk";
import { triggerWebhook } from "@/lib/webhook";
import { revalidatePath } from "next/cache";
import type { BillyConfig, StrapiMedia } from "@/types";

export async function saveConfigAction(
  configId: string | undefined,
  userId: string,
  data: Partial<BillyConfig>
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    if (configId) {
      await updateBillyConfig(configId, data, jwt);
    } else {
      await createBillyConfig({ ...data, userId }, jwt);
    }

    revalidatePath("/configuracion");
    return { success: true };
  } catch {
    return { success: false, error: "Error al guardar la configuración" };
  }
}

export async function toggleBillyActiveAction(
  configId: string | undefined,
  userId: string,
  active: boolean
): Promise<{ success: boolean; error?: string }> {
  const result = await saveConfigAction(configId, userId, { billy_active: active });
  if (result.success) {
    await triggerWebhook({ event: "config.system_toggled", userId, active });
  }
  return result;
}

export async function manualSendAction(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  try {
    await triggerWebhook({ event: "config.manual_send", userId });
    return { success: true };
  } catch {
    return { success: false, error: "Error al disparar el envío manual" };
  }
}

export async function testSendAction(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  try {
    await triggerWebhook({ event: "config.test_send", userId });
    return { success: true };
  } catch {
    return { success: false, error: "Error al disparar el envío de prueba" };
  }
}

type ImageField = "avatar_billy" | "cabecera_correo" | "firma_correo";

export async function uploadConfigImageAction(
  field: ImageField,
  formData: FormData,
  configId: string | undefined,
  userId: string
): Promise<{ success: boolean; error?: string; media?: StrapiMedia }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const file = formData.get("file") as File | null;
  if (!file) return { success: false, error: "Archivo no encontrado" };

  try {
    const media = await uploadMedia(file, jwt);

    if (configId) {
      await updateBillyConfig(configId, { [field]: media.id } as Partial<BillyConfig>, jwt);
    } else {
      await createBillyConfig({ [field]: media.id, userId } as Partial<BillyConfig> & { userId: string }, jwt);
    }

    revalidatePath("/configuracion");
    return { success: true, media };
  } catch {
    return { success: false, error: "Error al subir la imagen" };
  }
}
