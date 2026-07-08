"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Search, X } from "lucide-react";

const ESTADO_OPTIONS = [
  { value: "", label: "Todos los estados" },
  { value: "pendiente",  label: "Pendiente" },
  { value: "parcial",    label: "Parcial" },
  { value: "recuperada", label: "Recuperada" },
];

export function InvoiceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const set = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page"); // reset to page 1 on filter change
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const clearAll = () => router.push(pathname);

  const hasFilters =
    searchParams.has("search") ||
    searchParams.has("status") ||
    searchParams.has("from") ||
    searchParams.has("to");

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-grey pointer-events-none"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Buscar por número..."
          defaultValue={searchParams.get("search") ?? ""}
          onChange={(e) => set("search", e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-light rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
        />
      </div>

      {/* Estado */}
      <select
        value={searchParams.get("status") ?? ""}
        onChange={(e) => set("status", e.target.value)}
        className="text-sm border border-light rounded-lg px-3 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark bg-white"
      >
        {ESTADO_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {/* Date range */}
      <div className="flex items-center gap-2">
        <label className="text-xs text-grey">Desde</label>
        <input
          type="date"
          value={searchParams.get("from") ?? ""}
          onChange={(e) => set("from", e.target.value)}
          className="text-sm border border-light rounded-lg px-3 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark"
        />
        <label className="text-xs text-grey">Hasta</label>
        <input
          type="date"
          value={searchParams.get("to") ?? ""}
          onChange={(e) => set("to", e.target.value)}
          className="text-sm border border-light rounded-lg px-3 py-2 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark"
        />
      </div>

      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1.5 text-xs text-grey hover:text-error transition-colors"
        >
          <X size={14} aria-hidden />
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
