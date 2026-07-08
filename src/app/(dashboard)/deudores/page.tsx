import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getClients } from "@/lib/billy-sdk";
import { ClientsTable } from "./clients-table";
import { AddClientDialog } from "./add-client-dialog";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Deudores" };

export default async function DeudoresPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  const clients = await getClients(documentId, jwt);

  return (
    <div className="px-6 py-6 pl-8 space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Deudores</h1>
          <p className="text-sm text-grey mt-0.5">
            {clients.length} {clients.length === 1 ? "deudor" : "deudores"} registrados
          </p>
        </div>
        <AddClientDialog />
      </div>

      <ClientsTable clients={clients} />
    </div>
  );
}
