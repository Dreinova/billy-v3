"use client";

import Link from "next/link";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  Th,
  Td,
  TableEmpty,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RecordMessageButton } from "@/components/record-message-button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CobrosRecord } from "@/types";

interface RecordsTableProps {
  records: CobrosRecord[];
  total: number;
}

export function RecordsTable({ records }: RecordsTableProps) {
  return (
    <Table>
      <TableHead>
        <tr>
          <Th>Deudor</Th>
          <Th>Monto</Th>
          <Th>Etapa</Th>
          <Th>Factura</Th>
          <Th>Canal</Th>
          <Th>Fecha</Th>
        </tr>
      </TableHead>
      <TableBody>
        {records.length === 0 ? (
          <TableEmpty colSpan={6} message="No hay cobros enviados aún" />
        ) : (
          records.map((r) => (
            <TableRow key={r.id}>
              <Td className="font-medium text-dark">
                {r.invoice?.client?.name ?? "—"}
              </Td>
              <Td className="tabular-nums">
                {r.invoice?.amount != null
                  ? formatCurrency(r.invoice.amount)
                  : "—"}
              </Td>
              <Td>
                {r.invoice?.etapa?.name
                  ? <Badge variant="info">{r.invoice.etapa.name}</Badge>
                  : <span className="text-grey">—</span>}
              </Td>
              <Td className="font-mono text-sm">
                {r.invoice ? (
                  <Link
                    href={`/facturas/${r.invoice.documentId}`}
                    className="text-primary hover:text-primary-dark transition-colors"
                  >
                    {r.invoice.number}
                  </Link>
                ) : "—"}
              </Td>
              <Td>
                <RecordMessageButton record={r} />
              </Td>
              <Td className="text-grey">{formatDate(r.date)}</Td>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
