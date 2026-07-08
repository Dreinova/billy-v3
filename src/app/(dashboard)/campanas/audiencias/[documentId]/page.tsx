import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { getAudience } from "@/lib/billy-sdk";
import { AudienceForm } from "../../audience-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Editar audiencia" };

interface AudiencePageProps {
  params: Promise<{ documentId: string }>;
}

export default async function AudiencePage({ params }: AudiencePageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const { documentId } = await params;

  let audience;
  try {
    audience = await getAudience(documentId, jwt);
  } catch {
    notFound();
  }
  if (!audience) notFound();

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <AudienceForm mode="edit" audience={audience} />
    </div>
  );
}
