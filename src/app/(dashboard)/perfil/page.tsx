import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserProfile, getCredits } from "@/lib/billy-sdk";
import { isExpiringSoon } from "@/lib/utils";
import { ProfileForm } from "./profile-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [profile, credits] = await Promise.all([
    getUserProfile(documentId, jwt),
    getCredits(documentId, jwt),
  ]);

  const creditsWithExpiry = credits.map((c) => ({
    ...c,
    expiringSoon: c.status && isExpiringSoon(c.expiration_date),
  }));

  return (
    <div className="px-6 py-6 pl-8 max-w-xl">
      <ProfileForm profile={profile} credits={creditsWithExpiry} />
    </div>
  );
}
