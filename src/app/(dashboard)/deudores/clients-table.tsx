"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  Table, TableHead, TableBody, TableRow,
  Th, Td, TableEmpty,
} from "@/components/ui/table";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { deleteClientAction } from "@/app/actions/clients";
import { formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";
import type { Client } from "@/types";

interface ClientsTableProps {
  clients: Client[];
}

export function ClientsTable({ clients }: ClientsTableProps) {
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();
  const router = useRouter();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const handleDelete = async (client: Client) => {
    const ok = await confirm({
      title: "Eliminar deudor",
      message: `¿Seguro que quieres eliminar a "${client.name}"? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteClientAction(client.documentId);
      if (result.success) {
        success("Deudor eliminado");
        router.refresh();
      } else {
        error(result.error ?? "Error al eliminar el deudor");
      }
    });
  };

  return (
    <>
      <Card padding="none">
        <div className="px-4 py-3 border-b border-light/30">
          <Input
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
        <Table>
          <TableHead>
            <tr>
              <Th>Nombre</Th>
              <Th>Email</Th>
              <Th>Registrado</Th>
              <Th>Acciones</Th>
            </tr>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={4}
                message={search ? "Sin resultados para tu búsqueda" : "No tienes deudores registrados aún"}
              />
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <Td className="font-semibold text-dark">{c.name}</Td>
                  <Td>{c.email ?? "—"}</Td>
                  <Td className="text-grey">{formatDate(c.createdAt)}</Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <a
                        href={`/deudores/${c.documentId}`}
                        className="text-primary text-xs font-semibold hover:text-primary-dark transition-colors"
                      >
                        Ver →
                      </a>
                      <button
                        onClick={() => handleDelete(c)}
                        disabled={isPending}
                        className="text-grey hover:text-error transition-colors disabled:opacity-50"
                        aria-label={`Eliminar ${c.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </Td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog {...dialogProps} loading={isPending} />
    </>
  );
}
