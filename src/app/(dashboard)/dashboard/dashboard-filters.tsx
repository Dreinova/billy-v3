"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Search, X } from "lucide-react";
import type { Etapa, Client } from "@/types";

interface DashboardFiltersProps {
  etapas: Etapa[];
  clients: Client[];
}

export function DashboardFilters({ etapas, clients }: DashboardFiltersProps) {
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
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const clearAll = () => router.push(pathname, { scroll: false });

  const hasFilters =
    searchParams.has("search") ||
    searchParams.has("stage") ||
    searchParams.has("clientId") ||
    searchParams.has("from") ||
    searchParams.has("to");

  return (
    <div className="flex flex-wrap items-center gap-3 px-5 pb-4">
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-grey pointer-events-none" aria-hidden />
        <input
          type="search"
          placeholder="Buscar deudor..."
          defaultValue={searchParams.get("search") ?? ""}
          onChange={(e) => set("search", e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-light rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
        />
      </div>

      <select
        value={searchParams.get("stage") ?? ""}
        onChange={(e) => set("stage", e.target.value)}
        className="text-sm border border-light rounded-lg px-3 py-1.5 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark bg-white"
      >
        <option value="">Todas las etapas</option>
        {etapas.map((et) => (
          <option key={et.documentId} value={et.documentId}>{et.name}</option>
        ))}
      </select>

      <select
        value={searchParams.get("clientId") ?? ""}
        onChange={(e) => set("clientId", e.target.value)}
        className="text-sm border border-light rounded-lg px-3 py-1.5 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark bg-white max-w-[160px]"
      >
        <option value="">Todos los clientes</option>
        {clients.map((c) => (
          <option key={c.documentId} value={c.documentId}>{c.name}</option>
        ))}
      </select>

      <div className="flex items-center gap-1.5">
        <input
          type="date"
          aria-label="Desde"
          value={searchParams.get("from") ?? ""}
          onChange={(e) => set("from", e.target.value)}
          className="text-sm border border-light rounded-lg px-2.5 py-1.5 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark"
        />
        <span className="text-xs text-grey">a</span>
        <input
          type="date"
          aria-label="Hasta"
          value={searchParams.get("to") ?? ""}
          onChange={(e) => set("to", e.target.value)}
          className="text-sm border border-light rounded-lg px-2.5 py-1.5 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors text-dark"
        />
      </div>

      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1.5 text-xs text-grey hover:text-error transition-colors"
        >
          <X size={13} aria-hidden />
          Limpiar
        </button>
      )}
    </div>
  );
}
