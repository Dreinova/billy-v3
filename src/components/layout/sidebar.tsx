"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Megaphone,
  Settings,
  Puzzle,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import { ExportReportsDialog } from "./export-reports-dialog";
import type { Channel } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  requiresClients?: boolean;
  requiresInvoices?: boolean;
  children?: { label: string; tab: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard",      label: "Inicio",         icon: LayoutDashboard },
  { href: "/deudores",       label: "Deudores",       icon: Users,     requiresClients: false },
  { href: "/facturas",       label: "Facturas",       icon: FileText,  requiresInvoices: false },
  { href: "/campanas",       label: "Campañas",       icon: Megaphone },
  {
    href: "/configuracion",
    label: "Configuración",
    icon: Settings,
    children: [
      { label: "General",              tab: "general" },
      { label: "Estrategia de cobros", tab: "strategy" },
      { label: "Imágenes",             tab: "images" },
      { label: "Plantilla correo",     tab: "email" },
      { label: "Datos de prueba",      tab: "test" },
    ],
  },
  { href: "/integraciones",  label: "Integraciones",  icon: Puzzle },
];

interface SidebarProps {
  totalClients: number;
  totalInvoices: number;
  channels: Channel[];
}

export function Sidebar({ totalClients, totalInvoices, channels }: SidebarProps) {
  const pathname = usePathname();
  const isConfig = pathname.startsWith("/configuracion");

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-40 h-full flex flex-col",
      "bg-dark transition-all duration-300",
      "w-[86px] hover:w-[240px]",
      "group/sidebar",
    )}>
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 shrink-0 overflow-hidden">
        <div className="w-8 h-8 shrink-0 relative">
          <Image src="/img/oblicuav4.svg" alt="Oblicua" fill className="object-contain" />
        </div>
        <span className={cn(
          "ml-3 text-white font-bold text-lg tracking-tight whitespace-nowrap",
          "opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200 delay-100",
          "overflow-hidden"
        )}>
          Billy
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-hidden" aria-label="Menú principal">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const disabled =
              (item.requiresClients !== false && item.href === "/deudores" && totalClients === 0) ||
              (item.requiresInvoices !== false && item.href === "/facturas" && totalInvoices === 0);

            const active = item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

            const disabledTitle =
              item.href === "/deudores" ? "Agrega clientes primero" :
              item.href === "/facturas" ? "Agrega facturas primero" : undefined;

            return (
              <li key={item.href}>
                {disabled ? (
                  <span
                    title={disabledTitle}
                    aria-disabled="true"
                    tabIndex={-1}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5",
                      "opacity-35 cursor-not-allowed select-none",
                      "text-white"
                    )}
                  >
                    <item.icon size={22} aria-hidden className="shrink-0" />
                    <span className={cn(
                      "text-sm font-medium whitespace-nowrap",
                      "opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200 delay-100"
                    )}>
                      {item.label}
                    </span>
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5",
                      "transition-colors duration-150",
                      active
                        ? "bg-primary text-white shadow-md"
                        : "text-grey-light hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <item.icon size={22} aria-hidden className="shrink-0" />
                    <span className={cn(
                      "flex-1 text-sm font-medium whitespace-nowrap",
                      "opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200 delay-100"
                    )}>
                      {item.label}
                    </span>
                    {item.children && (
                      <ChevronRight
                        size={14}
                        aria-hidden
                        className={cn(
                          "shrink-0 opacity-0 group-hover/sidebar:opacity-100 transition-opacity",
                          isConfig && "rotate-90"
                        )}
                      />
                    )}
                  </Link>
                )}

                {/* Subnav (Configuración) */}
                {item.children && isConfig && (
                  <ul className={cn(
                    "ml-5 mt-1 flex flex-col gap-0.5",
                    "opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200 delay-100"
                  )}>
                    {item.children.map((child) => (
                      <li key={child.tab}>
                        <Link
                          href={`/configuracion?tab=${child.tab}`}
                          className="block w-full text-left text-xs text-grey-light hover:text-white py-1.5 px-3 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}

          {/* Export */}
          <li className="mt-2 border-t border-white/10 pt-2">
            <ExportReportsDialog channels={channels} />
          </li>
        </ul>
      </nav>
    </aside>
  );
}
