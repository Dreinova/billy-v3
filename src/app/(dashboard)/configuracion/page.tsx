import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getBillyConfig, getEtapas } from "@/lib/billy-sdk";
import { Settings } from "lucide-react";
import { ConfigTabs } from "./config-tabs";
import { SystemToggle } from "./system-toggle";
import { TutorialButton } from "@/components/ui/tutorial-button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Configuración" };

interface ConfigPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function ConfigPage({ searchParams }: ConfigPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [config, etapas, { tab }] = await Promise.all([
    getBillyConfig(documentId, jwt),
    getEtapas(jwt),
    searchParams,
  ]);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
            <Settings size={20} className="text-white" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dark flex items-center gap-2">
              Configuración
              <TutorialButton src="/tutorials/ConfiguracionInicial.mp4" label="Tutorial de configuración inicial" />
            </h1>
            <p className="text-sm text-grey mt-0.5">Personaliza Billy para tu empresa</p>
          </div>
        </div>
        <SystemToggle config={config} userId={documentId} />
      </div>

      <ConfigTabs config={config} jwt={jwt} userId={documentId} initialTab={tab} etapas={etapas} />
    </div>
  );
}
