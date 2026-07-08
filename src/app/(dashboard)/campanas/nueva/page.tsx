import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAudiences, getChannels } from "@/lib/billy-sdk";
import { Card } from "@/components/ui/card";
import { CampaignWizard } from "./wizard";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nueva campaña" };

export default async function NuevaCampanaPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [audiences, channels] = await Promise.all([
    getAudiences(documentId, jwt),
    getChannels(jwt),
  ]);

  return (
    <div className="px-6 py-6 pl-8 max-w-2xl">
      <div className="mb-6">
        <Link
          href="/campanas"
          className="inline-flex items-center gap-1.5 text-sm text-grey hover:text-dark transition-colors mb-4"
        >
          <ArrowLeft size={14} aria-hidden />
          Volver a Campañas
        </Link>
        <h1 className="text-2xl font-bold text-dark">Nueva campaña</h1>
      </div>

      <Card>
        <CampaignWizard audiences={audiences} channels={channels} />
      </Card>
    </div>
  );
}
