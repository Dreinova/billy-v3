import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "COP"): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

const STRAPI_HOST = (process.env.NEXT_PUBLIC_STRAPI_HOST ?? "https://billyadmin.oblicua.co").replace(/\/$/, "");

/** Strapi media `url` fields are sometimes relative (e.g. "/uploads/x.png"). */
export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  return /^https?:\/\//.test(url) ? url : `${STRAPI_HOST}${url}`;
}

/** Masks a credential value, keeping only the last 4 characters visible. */
export function maskToken(value: string): string {
  if (value.length <= 4) return "•".repeat(value.length);
  return "•".repeat(value.length - 4) + value.slice(-4);
}

/** True when a date is within the next N days (default 4) from now. */
export function isExpiringSoon(dateStr: string, days = 4): boolean {
  return new Date(dateStr).getTime() - Date.now() < days * 24 * 60 * 60 * 1000;
}
