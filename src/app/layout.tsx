import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Billy — Cobranzas automáticas", template: "%s | Billy" },
  description: "Automatiza tus cobros con inteligencia artificial. Hecho para el mercado colombiano.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={montserrat.variable}>
      <body className="min-h-screen bg-pale-bg antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
