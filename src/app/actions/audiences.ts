"use server";

import { auth } from "@/auth";
import { createAudience, updateAudience, deleteAudience } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";
import type { Audience, AudienceFilter } from "@/types";

export interface AudienceInput {
  name: string;
  description?: string;
  filters: AudienceFilter[];
}

export async function createAudienceAction(
  input: AudienceInput
): Promise<{ success: boolean; error?: string; audience?: Audience }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const audience = await createAudience(
      { ...input, status: "active", userId: documentId },
      jwt
    );
    revalidatePath("/campanas");
    return { success: true, audience };
  } catch {
    return { success: false, error: "Error al crear la audiencia" };
  }
}

export async function updateAudienceAction(
  audienceDocumentId: string,
  input: AudienceInput
): Promise<{ success: boolean; error?: string; audience?: Audience }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    const audience = await updateAudience(audienceDocumentId, input, jwt);
    revalidatePath("/campanas");
    revalidatePath(`/campanas/audiencias/${audienceDocumentId}`);
    return { success: true, audience };
  } catch {
    return { success: false, error: "Error al actualizar la audiencia" };
  }
}

export async function deleteAudienceAction(
  audienceDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await deleteAudience(audienceDocumentId, jwt);
    revalidatePath("/campanas");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar la audiencia" };
  }
}
