import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getPlatforms, getIntegrations } from "@/lib/billy-sdk";
import { Puzzle } from "lucide-react";
import { IntegrationsList } from "./integrations-list";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Integraciones" };

export default async function IntegrationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [platforms, integrations] = await Promise.all([
    getPlatforms(jwt),
    getIntegrations(documentId, jwt),
  ]);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
          <Puzzle size={20} className="text-white" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-dark">Integraciones</h1>
          <p className="text-sm text-grey mt-0.5">
            Conecta Billy con tus plataformas de facturación y contabilidad
          </p>
        </div>
      </div>

      <IntegrationsList platforms={platforms} integrations={integrations} />
    </div>
  );
}
