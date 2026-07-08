"use server";

import { auth } from "@/auth";
import { createCredit } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";
import type { Credit } from "@/types";

export async function createCreditAction(
  amount: number,
  expirationDate: string
): Promise<{ success: boolean; error?: string; credit?: Credit }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const credit = await createCredit({ userId: documentId, amount, expiration_date: expirationDate }, jwt);
    revalidatePath("/perfil");
    revalidatePath("/mi-plan");
    return { success: true, credit };
  } catch {
    return { success: false, error: "Error al registrar los créditos" };
  }
}
