"use server";

import { auth } from "@/auth";
import { updateUserProfile } from "@/lib/billy-sdk";

export async function updateProfileAction(data: {
  username?: string;
  email?: string;
  nit?: string;
  razon_social?: string;
}): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    await updateUserProfile(
      documentId,
      {
        name: data.username,
        email: data.email,
        nit: data.nit,
        razon_social: data.razon_social,
      },
      jwt
    );
    return { success: true };
  } catch {
    return { success: false, error: "Error al actualizar el perfil" };
  }
}
