"use client";

import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";
import { LogOut, User } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { NotificationsDropdown } from "./notifications-dropdown";
import type { StrapiUser, Notification } from "@/types";

interface HeaderProps {
  user: StrapiUser;
  title?: string;
  notifications: Notification[];
}

export function Header({ user, title, notifications }: HeaderProps) {
  return (
    <header className={cn(
      "fixed top-0 right-0 z-30 h-16",
      "left-[86px]",
      "bg-white/80 backdrop-blur-sm border-b border-light/30",
      "flex items-center justify-between px-6",
      "transition-all duration-300"
    )}>
      {/* Page title */}
      <div>
        {title && (
          <h1 className="text-base font-bold text-dark">{title}</h1>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Balance chip */}
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5">
          <span className="text-xs font-semibold text-primary-dark">
            {user.plan?.name === "Suscripción  Ilimitada"
              ? "Plan Ilimitado"
              : `Saldo: ${user.balance}`}
          </span>
        </div>

        {/* Notifications */}
        <NotificationsDropdown notifications={notifications} />

        {/* User avatar + dropdown */}
        <div className="flex items-center gap-2 group relative">
          <button className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-pale-bg transition-colors">
            <div className="w-8 h-8 rounded-full brand-gradient flex items-center justify-center text-white text-xs font-bold select-none">
              {getInitials(user.name ?? user.email ?? "U")}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-dark leading-tight max-w-[120px] truncate">
                {user.name}
              </p>
              <p className="text-xs text-grey leading-tight max-w-[120px] truncate">
                {user.email}
              </p>
            </div>
          </button>

          {/* Dropdown */}
          <div className={cn(
            "absolute right-0 top-full mt-1 w-48 rounded-xl bg-white shadow-lg border border-light/30 py-1",
            "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto",
            "transition-all duration-150 origin-top-right"
          )}>
            <Link
              href="/perfil"
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-grey-dark hover:bg-pale-bg hover:text-dark transition-colors"
            >
              <User size={16} aria-hidden />
              Mi perfil
            </Link>
            <div className="border-t border-light/30 my-1" />
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-grey-dark hover:bg-pale-bg hover:text-dark transition-colors"
            >
              <LogOut size={16} aria-hidden />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
