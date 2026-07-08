import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { getCampaign, getAudiences, getChannels } from "@/lib/billy-sdk";
import { CampaignDetail } from "./campaign-detail";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Campaña" };

interface CampaignPageProps {
  params: Promise<{ documentId: string }>;
}

export default async function CampaignPage({ params }: CampaignPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;
  const { documentId: campaignDocumentId } = await params;

  let campaign;
  try {
    campaign = await getCampaign(campaignDocumentId, jwt);
  } catch {
    notFound();
  }
  if (!campaign) notFound();

  const [audiences, channels] = await Promise.all([
    getAudiences(documentId, jwt),
    getChannels(jwt),
  ]);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <CampaignDetail campaign={campaign} audiences={audiences} channels={channels} />
    </div>
  );
}
