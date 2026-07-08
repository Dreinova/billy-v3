"use server";

import { auth } from "@/auth";
import { createIntegration, updateIntegration, deleteIntegration } from "@/lib/billy-sdk";
import { revalidatePath } from "next/cache";

export async function saveIntegrationAction(
  platformId: string,
  data_connection: Record<string, string>,
  existingIntegrationDocumentId?: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    if (existingIntegrationDocumentId) {
      await updateIntegration(existingIntegrationDocumentId, data_connection, jwt);
    } else {
      await createIntegration({ userId: documentId, platformId, data_connection }, jwt);
    }
    revalidatePath("/integraciones");
    return { success: true };
  } catch {
    return { success: false, error: "Error al guardar las credenciales" };
  }
}

export async function deleteIntegrationAction(
  integrationDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await deleteIntegration(integrationDocumentId, jwt);
    revalidatePath("/integraciones");
    return { success: true };
  } catch {
    return { success: false, error: "Error al desconectar la integración" };
  }
}

/**
 * Lightweight credential validation against the real platform APIs — mirrors V2's
 * per-platform `validators` in js/main.js. This only checks auth, it does NOT pull
 * or sync any invoice data (that sync automation is explicitly out of scope here).
 */
export async function testIntegrationConnectionAction(
  platformName: string,
  values: Record<string, string>
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const name = platformName.toLowerCase();

  const get = (...keys: string[]): string | undefined => {
    for (const key of keys) {
      const found = Object.entries(values).find(([k]) => k.toLowerCase() === key.toLowerCase());
      if (found?.[1]) return found[1];
    }
    return undefined;
  };

  try {
    if (name.includes("siigo")) {
      const username = get("username", "email");
      const accessKey = get("access_key", "accesskey");
      if (!username || !accessKey) return { success: false, error: "Completa usuario y access key" };

      const res = await fetch("https://api.siigo.com/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, access_key: accessKey }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.access_token) {
        return { success: false, error: "Credenciales de Siigo inválidas" };
      }
      return { success: true };
    }

    if (name.includes("q10")) {
      const apiKey = get("api_key", "apikey");
      if (!apiKey) return { success: false, error: "Completa el API key" };

      const res = await fetch("https://api.q10.com/v1/periodos", {
        headers: { "Api-Key": apiKey, Accept: "application/json" },
      });
      if (!res.ok) return { success: false, error: "Credenciales de Q10 inválidas" };
      return { success: true };
    }

    if (name.includes("cuenti")) {
      const idEmpresa = get("idempresa", "id_empresa");
      const token = get("token");
      if (!idEmpresa || !token) return { success: false, error: "Completa idEmpresa y token" };

      const res = await fetch(
        "https://api.cuenti.co/jServerj4ErpPro/com/j4ErpPro/server/transacion/consultarTransacionPendientesLink",
        { headers: { "x-auth-token-empresa": idEmpresa, Authorization: token } }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.type === 0) {
        return { success: false, error: "Token de Cuenti inválido" };
      }
      return { success: true };
    }

    return { success: false, error: "No hay una validación disponible para esta plataforma" };
  } catch {
    return { success: false, error: "No se pudo validar la conexión" };
  }
}
