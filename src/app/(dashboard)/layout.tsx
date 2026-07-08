import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { getTotalClients, getTotalInvoices, getChannels, getNotifications } from "@/lib/billy-sdk";
import type { StrapiUser } from "@/types";
import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as unknown as StrapiUser & { jwt: string };
  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [totalClients, totalInvoices, channels, notifications] = await Promise.all([
    getTotalClients(documentId, jwt),
    getTotalInvoices(documentId, jwt),
    getChannels(jwt),
    getNotifications(documentId, jwt),
  ]);

  return (
    <div className="min-h-screen">
      <Sidebar totalClients={totalClients} totalInvoices={totalInvoices} channels={channels} />

      <div className="pl-[86px] transition-all duration-300">
        <Header user={user} notifications={notifications} />
        <main className="pt-16 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
