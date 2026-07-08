"use client";

import { useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { markNotificationReadAction, dismissNotificationAction } from "@/app/actions/notifications";
import type { Notification } from "@/types";

export function NotificationsDropdown({ notifications: initial }: { notifications: Notification[] }) {
  const [notifications, setNotifications] = useState(initial);
  const unreadCount = notifications.filter((n) => n.status === "unread").length;

  const markRead = (documentId: string) => {
    setNotifications((cur) => cur.map((n) => (n.documentId === documentId ? { ...n, status: "read" } : n)));
    void markNotificationReadAction(documentId);
  };

  const dismiss = (documentId: string) => {
    setNotifications((cur) => cur.filter((n) => n.documentId !== documentId));
    void dismissNotificationAction(documentId);
  };

  return (
    <div className="relative group">
      <button
        className="relative rounded-xl p-2 text-grey hover:bg-pale-bg hover:text-dark transition-colors"
        aria-label={`Notificaciones${unreadCount > 0 ? ` (${unreadCount} sin leer)` : ""}`}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[16px] h-4 px-0.5 rounded-full bg-error text-white text-[10px] font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <div
        className={cn(
          "absolute right-0 top-full mt-1 w-80 max-h-96 overflow-y-auto rounded-xl bg-white shadow-lg border border-light/30 py-1 z-50",
          "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto",
          "transition-all duration-150 origin-top-right"
        )}
      >
        <p className="px-4 py-2 text-xs font-bold text-grey-dark uppercase tracking-wide border-b border-light/30">
          Notificaciones
        </p>

        {notifications.length === 0 ? (
          <p className="px-4 py-6 text-sm text-grey text-center">No tienes notificaciones</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={cn(
                "px-4 py-2.5 border-b border-light/20 last:border-0 flex items-start gap-2",
                n.status === "unread" && "bg-primary-light/20"
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-dark">{n.title}</p>
                {n.message && <p className="text-xs text-grey mt-0.5 line-clamp-2">{n.message}</p>}
                <p className="text-[10px] text-grey-light mt-1">{formatDate(n.createdAt)}</p>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0 pt-0.5">
                {n.status === "unread" && (
                  <button
                    onClick={() => markRead(n.documentId)}
                    title="Marcar como leída"
                    aria-label="Marcar como leída"
                    className="text-grey hover:text-primary transition-colors"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => dismiss(n.documentId)}
                  title="Descartar"
                  aria-label="Descartar notificación"
                  className="text-grey hover:text-error transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
