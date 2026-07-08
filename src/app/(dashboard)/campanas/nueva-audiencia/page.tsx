import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AudienceForm } from "../audience-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nueva audiencia" };

export default async function NewAudiencePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      <AudienceForm mode="create" />
    </div>
  );
}
