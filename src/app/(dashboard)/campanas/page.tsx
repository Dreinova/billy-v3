import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCampaigns, getAudiences } from "@/lib/billy-sdk";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableHead, TableBody, TableRow,
  Th, Td, TableEmpty,
} from "@/components/ui/table";
import { Megaphone, Plus } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import type { CampaignStatus } from "@/types";

export const metadata: Metadata = { title: "Campañas" };

const STATUS_VARIANT: Record<CampaignStatus, "success" | "warning" | "default" | "info"> = {
  active:   "success",
  paused:   "warning",
  finished: "default",
  draft:    "info",
};

const STATUS_LABELS: Record<CampaignStatus, string> = {
  active:   "Activa",
  paused:   "Pausada",
  finished: "Finalizada",
  draft:    "Borrador",
};

export default async function CampanasPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [campaigns, audiences] = await Promise.all([
    getCampaigns(documentId, jwt),
    getAudiences(documentId, jwt),
  ]);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Campañas y Audiencias</h1>
          <p className="text-sm text-grey mt-0.5">
            {campaigns.length} campañas · {audiences.length} audiencias
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/campanas/nueva-audiencia"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border border-primary text-primary hover:bg-primary-light transition-colors"
          >
            <Plus size={16} aria-hidden />
            Nueva audiencia
          </Link>
          <Link
            href="/campanas/nueva"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors shadow-sm"
          >
            <Plus size={16} aria-hidden />
            Nueva campaña
          </Link>
        </div>
      </div>

      {/* Campaigns table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark flex items-center gap-2">
            <Megaphone size={16} className="text-primary" aria-hidden />
            Campañas
          </h2>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Nombre</Th>
              <Th>Estado</Th>
              <Th>Audiencia</Th>
              <Th>Canal</Th>
              <Th>Fecha inicio</Th>
              <Th>Fecha fin</Th>
              <Th>Acciones</Th>
            </tr>
          </TableHead>
          <TableBody>
            {campaigns.length === 0 ? (
              <TableEmpty colSpan={7} message="No hay campañas creadas aún" />
            ) : (
              campaigns.map((c) => (
                <TableRow key={c.id}>
                  <Td className="font-semibold text-dark">{c.name}</Td>
                  <Td>
                    <Badge variant={STATUS_VARIANT[c.status]}>
                      {STATUS_LABELS[c.status]}
                    </Badge>
                  </Td>
                  <Td>{c.audience?.name ?? "—"}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {c.channels?.map((ch) => (
                        <Badge key={ch.id} variant="info" className="text-xs">
                          {ch.name}
                        </Badge>
                      )) ?? "—"}
                    </div>
                  </Td>
                  <Td className="text-grey">
                    {c.start_date ? formatDate(c.start_date) : "—"}
                  </Td>
                  <Td className="text-grey">
                    {c.end_date ? formatDate(c.end_date) : "—"}
                  </Td>
                  <Td>
                    <a
                      href={`/campanas/${c.documentId}`}
                      className="text-primary text-xs font-semibold hover:text-primary-dark transition-colors"
                    >
                      Ver →
                    </a>
                  </Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Audiences */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark">Audiencias</h2>
        </div>
        <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {audiences.length === 0 ? (
            <p className="text-grey text-sm col-span-3">No hay audiencias creadas aún</p>
          ) : (
            audiences.map((a) => (
              <Link
                key={a.id}
                href={`/campanas/audiencias/${a.documentId}`}
                className="block border border-light/40 rounded-xl p-4 hover:border-primary/40 hover:bg-primary-light/30 transition-colors"
              >
                <p className="font-semibold text-dark text-sm mb-1">{a.name}</p>
                {a.description && (
                  <p className="text-xs text-grey line-clamp-2 mb-2">{a.description}</p>
                )}
                <div className="flex items-center justify-between text-xs text-grey">
                  <span>{a.client_count_cache ?? 0} deudores</span>
                  {a.total_debt_cache != null && (
                    <span className="font-semibold text-primary-dark">
                      {new Intl.NumberFormat("es-CO", {
                        style: "currency",
                        currency: "COP",
                        minimumFractionDigits: 0,
                      }).format(a.total_debt_cache)}
                    </span>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
