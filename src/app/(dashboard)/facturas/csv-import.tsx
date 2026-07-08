"use client";

import { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ParsedRow {
  number: string;
  amount: string;
  due_date: string;
  cliente_email: string;
  _error?: string;
}

interface ImportResult {
  created: number;
  errors: Array<{ row: number; message: string }>;
}

function parseCSV(text: string): ParsedRow[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  // Normalize header
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/"/g, ""));
  const rows: ParsedRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/"/g, ""));
    const row: Record<string, string> = {};
    header.forEach((h, idx) => {
      row[h] = cols[idx] ?? "";
    });

    const parsed: ParsedRow = {
      number: row["number"] ?? row["numero_factura"] ?? row["numero"] ?? "",
      amount: row["amount"] ?? row["monto"] ?? row["valor"] ?? "",
      due_date: row["due_date"] ?? row["fecha_vencimiento"] ?? row["vencimiento"] ?? "",
      cliente_email: row["cliente_email"] ?? row["email"] ?? "",
    };

    if (!parsed.number) parsed._error = "Falta número de factura";
    else if (!parsed.amount || isNaN(Number(parsed.amount))) parsed._error = "Monto inválido";
    else if (!parsed.due_date) parsed._error = "Falta due_date (fecha de vencimiento)";

    rows.push(parsed);
  }

  return rows;
}

export function CSVImport() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { success, error } = useToast();

  const handleFile = (file: File) => {
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setRows(parseCSV(text));
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".csv")) handleFile(file);
  };

  const handleImport = async () => {
    const valid = rows.filter((r) => !r._error);
    if (!valid.length) return;

    setImporting(true);
    try {
      const res = await fetch("/api/invoices/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: valid }),
      });
      const data = await res.json();
      setResult(data);
      if (data.created > 0) {
        success(`${data.created} facturas importadas`);
      }
      if (data.errors?.length) {
        error(`${data.errors.length} filas con error`);
      }
    } catch {
      error("Error al importar. Intenta de nuevo.");
    } finally {
      setImporting(false);
    }
  };

  const reset = () => {
    setRows([]);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const validCount = rows.filter((r) => !r._error).length;
  const errorCount = rows.filter((r) => r._error).length;

  if (!open) {
    return (
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2"
      >
        <Upload size={15} aria-hidden />
        Importar CSV
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-light/30">
          <h2 className="font-bold text-dark">Importar facturas desde CSV</h2>
          <button
            onClick={() => { setOpen(false); reset(); }}
            className="text-grey hover:text-dark transition-colors text-xl leading-none"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Template hint */}
          {rows.length === 0 && (
            <>
              <p className="text-sm text-grey">
                El CSV debe tener las columnas:{" "}
                <code className="bg-pale-bg px-1.5 py-0.5 rounded text-xs text-primary-dark font-mono">
                  number, amount, due_date, cliente_email
                </code>
              </p>

              {/* Drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="border-2 border-dashed border-light rounded-xl p-10 text-center hover:border-primary/50 hover:bg-pale-bg/50 transition-colors cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <FileText size={32} className="mx-auto text-grey mb-3" aria-hidden />
                <p className="text-sm font-semibold text-dark">
                  Arrastra tu archivo CSV aquí
                </p>
                <p className="text-xs text-grey mt-1">o haz clic para seleccionar</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
              </div>
            </>
          )}

          {/* Preview */}
          {rows.length > 0 && !result && (
            <>
              <div className="flex items-center gap-3 text-sm">
                {validCount > 0 && (
                  <span className="flex items-center gap-1.5 text-success font-semibold">
                    <CheckCircle2 size={15} aria-hidden />
                    {validCount} válidas
                  </span>
                )}
                {errorCount > 0 && (
                  <span className="flex items-center gap-1.5 text-error font-semibold">
                    <XCircle size={15} aria-hidden />
                    {errorCount} con error
                  </span>
                )}
              </div>

              <div className="overflow-auto rounded-xl border border-light max-h-64">
                <table className="w-full text-xs">
                  <thead className="bg-pale-bg sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 text-grey font-semibold">N° Factura</th>
                      <th className="text-left px-3 py-2 text-grey font-semibold">Monto</th>
                      <th className="text-left px-3 py-2 text-grey font-semibold">Vencimiento</th>
                      <th className="text-left px-3 py-2 text-grey font-semibold">Email cliente</th>
                      <th className="text-left px-3 py-2 text-grey font-semibold">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr
                        key={i}
                        className={row._error ? "bg-error-bg/30" : "hover:bg-pale-bg/50"}
                      >
                        <td className="px-3 py-2 font-mono">{row.number || "—"}</td>
                        <td className="px-3 py-2 tabular-nums">{row.amount}</td>
                        <td className="px-3 py-2">{row.due_date}</td>
                        <td className="px-3 py-2">{row.cliente_email}</td>
                        <td className="px-3 py-2">
                          {row._error ? (
                            <span className="text-error">{row._error}</span>
                          ) : (
                            <span className="text-success">OK</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Result */}
          {result && (
            <div className="space-y-3">
              {result.created > 0 && (
                <div className="flex items-center gap-3 p-4 bg-success-bg rounded-xl text-success-text text-sm font-semibold">
                  <CheckCircle2 size={18} aria-hidden />
                  {result.created} facturas importadas correctamente
                </div>
              )}
              {result.errors.length > 0 && (
                <div className="p-4 bg-error-bg rounded-xl text-sm">
                  <p className="font-semibold text-error mb-2">Filas con error:</p>
                  <ul className="space-y-1 text-error-text">
                    {result.errors.map((e, i) => (
                      <li key={i}>Fila {e.row}: {e.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-light/30">
          <button
            onClick={reset}
            className="text-sm text-grey hover:text-dark transition-colors"
          >
            {rows.length > 0 ? "Cambiar archivo" : "Cancelar"}
          </button>
          {rows.length > 0 && !result && (
            <Button
              onClick={handleImport}
              loading={importing}
              disabled={validCount === 0}
            >
              {importing ? "Importando..." : `Importar ${validCount} facturas`}
            </Button>
          )}
          {result && (
            <Button onClick={() => { setOpen(false); reset(); window.location.reload(); }}>
              Cerrar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
