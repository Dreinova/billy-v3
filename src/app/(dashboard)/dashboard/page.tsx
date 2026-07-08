import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  getTotalRecords,
  getRecordsByChannel,
  getRecords,
  getTotalClients,
  getTotalInvoices,
  getEtapas,
  getClients,
} from "@/lib/billy-sdk";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RecordsTable } from "./records-table";
import { DashboardFilters } from "./dashboard-filters";
import { OnboardingBanner } from "./onboarding-banner";
import { TutorialButton } from "@/components/ui/tutorial-button";
import { BarChart2, Send, Wallet, TrendingUp } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

interface DashboardPageProps {
  searchParams: Promise<{ search?: string; stage?: string; clientId?: string; from?: string; to?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;
  const filters = await searchParams;

  const [
    totalRecords,
    recordsByChannel,
    recentRecords,
    totalClients,
    totalInvoices,
    etapas,
    clients,
  ] = await Promise.all([
    getTotalRecords(documentId, jwt),
    getRecordsByChannel(documentId, jwt),
    getRecords(documentId, jwt, { ...filters, pageSize: 10 }),
    getTotalClients(documentId, jwt),
    getTotalInvoices(documentId, jwt),
    getEtapas(jwt),
    getClients(documentId, jwt),
  ]);

  const user = session.user as Record<string, unknown>;
  const isUnlimited = (user.plan as Record<string, unknown>)?.name === "Suscripción  Ilimitada";
  const balance = (user.balance as number) ?? 0;
  const displayBalance = isUnlimited ? "Ilimitado" : String(balance - totalRecords);

  const isNewUser = totalClients === 0 && totalInvoices === 0;

  return (
    <>
      {/* Gradient hero strip */}
      <div className="brand-gradient px-6 py-6 pl-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card: Total cobros */}
          <StatCard
            icon={<Send size={20} className="text-white/70" />}
            label="Total de cobros realizados"
            value={String(totalRecords)}
            href="/facturas"
            linkLabel="Ver todos"
          />

          {/* Card: Saldo */}
          <StatCard
            icon={<Wallet size={20} className="text-white/70" />}
            label="Saldo disponible"
            value={displayBalance}
            href={!isUnlimited ? "/planes" : undefined}
            linkLabel={!isUnlimited ? "Recargar saldo" : undefined}
          />

          {/* Card: Reporte por canal */}
          <div className="col-span-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl p-4">
            <p className="text-white/80 text-sm font-medium mb-3 flex items-center gap-2">
              <BarChart2 size={16} aria-hidden />
              Reporte por canal
            </p>
            <div className="grid grid-cols-3 gap-2">
              {["EMAIL", "SMS", "WHATSAPP"].map((ch) => (
                <div key={ch} className="text-center">
                  <p className="text-white font-bold text-xl">
                    {recordsByChannel[ch] ?? 0}
                  </p>
                  <p className="text-white/60 text-xs capitalize">{ch}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 pl-8 space-y-6">
        {/* Onboarding banner for new users */}
        {isNewUser && <OnboardingBanner />}

        {/* Recent records */}
        <Card padding="none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp size={18} className="text-primary" aria-hidden />
              Cobros enviados recientemente
              <TutorialButton src="/tutorials/Dashboard.mp4" label="Tutorial del dashboard" />
            </CardTitle>
          </CardHeader>
          <DashboardFilters etapas={etapas} clients={clients} />
          <CardContent>
            <RecordsTable
              records={recentRecords.data}
              total={recentRecords.meta.pagination.total}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

/* ── Stat card ────────────────────────────────────────────── */
function StatCard({
  icon,
  label,
  value,
  href,
  linkLabel,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <p className="text-white/80 text-sm font-medium leading-tight">{label}</p>
        {icon}
      </div>
      <div>
        <p className="text-white font-bold text-3xl tracking-tight">{value}</p>
        {href && linkLabel && (
          <a
            href={href}
            className="text-white/70 hover:text-white text-xs font-medium underline underline-offset-2 transition-colors mt-1 inline-block"
          >
            {linkLabel} →
          </a>
        )}
      </div>
    </div>
  );
}
