import { useAppStore } from "@/store/app-store";
import type { ToastType } from "@/types";

export function useToast() {
  const addToast = useAppStore((s) => s.addToast);

  return {
    toast: (message: string, type: ToastType = "info") => addToast(message, type),
    success: (message: string) => addToast(message, "success"),
    error: (message: string) => addToast(message, "error"),
    warning: (message: string) => addToast(message, "warning"),
    info: (message: string) => addToast(message, "info"),
  };
}
