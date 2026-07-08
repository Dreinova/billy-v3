import { create } from "zustand";
import type { Toast, ToastType } from "@/types";

let toastCounter = 0;

interface AppStore {
  /* Sidebar */
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  /* Toasts */
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  /* Sidebar */
  sidebarOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  /* Toasts */
  toasts: [],
  addToast: (message, type = "info") =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        { id: String(++toastCounter), message, type },
      ],
    })),
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
