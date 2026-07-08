import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserProfile, getPlans, getCredits, getTransactions } from "@/lib/billy-sdk";
import { isExpiringSoon, formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableHead, TableBody, TableRow, Th, Td, TableEmpty,
} from "@/components/ui/table";
import { Wallet } from "lucide-react";
import { TutorialButton } from "@/components/ui/tutorial-button";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mi plan" };

const TRANSACTION_STATUS_VARIANT: Record<string, "success" | "warning" | "error" | "default"> = {
  approved: "success",
  pending: "warning",
  rejected: "error",
};

export default async function MiPlanPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const [profile, plans, credits, transactions] = await Promise.all([
    getUserProfile(documentId, jwt),
    getPlans(jwt),
    getCredits(documentId, jwt),
    getTransactions(documentId, jwt),
  ]);

  const planDetails = plans.find((p) => p.documentId === profile.plan?.documentId);
  const balance = Number(profile.balance ?? 0);

  return (
    <div className="px-6 py-6 pl-8 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
          <Wallet size={20} className="text-white" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-dark flex items-center gap-2">
            Mi plan
            <TutorialButton src="/tutorials/Miplan.mp4" label="Tutorial de mi plan" />
          </h1>
          <p className="text-sm text-grey mt-0.5">Detalle de tu suscripción, saldo y créditos</p>
        </div>
      </div>

      <Card>
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-grey font-semibold uppercase tracking-wide">Plan actual</p>
            <p className="text-lg font-bold text-dark">{profile.plan?.name ?? "Sin plan"}</p>
          </div>
          {planDetails?.isSuscription && <Badge variant="info">Suscripción</Badge>}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-pale-bg rounded-xl p-4 text-center">
            <p className="text-xs text-grey mb-1">Saldo disponible</p>
            <p className="text-sm font-bold text-dark">{formatCurrency(balance)}</p>
          </div>
          {planDetails && (
            <div className="bg-pale-bg rounded-xl p-4 text-center">
              <p className="text-xs text-grey mb-1">Precio del plan</p>
              <p className="text-sm font-bold text-primary">
                {formatCurrency(planDetails.price)}
                {planDetails.unit && ` / ${planDetails.unit}`}
              </p>
            </div>
          )}
        </div>

        <p className="text-xs text-grey">
          Para cambiar de plan visita <Link href="/planes" className="text-primary hover:underline">Planes</Link>. Para
          cancelar o modificar tu suscripción, contáctanos en{" "}
          <a href="mailto:hola@oblicua.co" className="text-primary hover:underline">hola@oblicua.co</a>.
        </p>
      </Card>

      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark text-sm">Créditos</h2>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Cantidad</Th>
              <Th>Vencimiento</Th>
              <Th>Estado</Th>
              <Th>Creado</Th>
            </tr>
          </TableHead>
          <TableBody>
            {credits.length === 0 ? (
              <TableEmpty colSpan={4} message="Sin créditos registrados" />
            ) : (
              credits.map((c) => {
                const expiringSoon = c.status && isExpiringSoon(c.expiration_date);
                return (
                  <TableRow key={c.id}>
                    <Td className="font-semibold text-dark">{c.amount}</Td>
                    <Td className={expiringSoon ? "text-warning font-medium" : "text-grey"}>
                      {formatDate(c.expiration_date)}
                    </Td>
                    <Td>
                      <Badge variant={c.status ? "success" : "default"}>{c.status ? "Activo" : "Vencido"}</Badge>
                    </Td>
                    <Td className="text-grey text-sm">{formatDate(c.createdAt)}</Td>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <Card padding="none">
        <div className="px-5 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark text-sm">Historial de transacciones</h2>
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Referencia</Th>
              <Th>Estado</Th>
              <Th align="right">Monto</Th>
              <Th>Fecha</Th>
            </tr>
          </TableHead>
          <TableBody>
            {transactions.length === 0 ? (
              <TableEmpty colSpan={4} message="Sin transacciones registradas" />
            ) : (
              transactions.map((t) => (
                <TableRow key={t.id}>
                  <Td className="font-mono text-sm">{t.reference ?? "—"}</Td>
                  <Td>
                    <Badge variant={t.status ? TRANSACTION_STATUS_VARIANT[t.status] ?? "default" : "default"}>
                      {t.status ?? "—"}
                    </Badge>
                  </Td>
                  <Td align="right" className="tabular-nums">{t.amount ?? "—"}</Td>
                  <Td className="text-grey text-sm">{formatDate(t.createdAt)}</Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
