import { getFaqs } from "@/lib/billy-sdk";
import { FaqList } from "./faq-list";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Centro de ayuda" };

export default async function CentroAyudaPage() {
  const faqs = await getFaqs();

  return (
    <div className="min-h-screen grid grid-rows-[64px_1fr] bg-pale-bg">
      <header className="brand-gradient flex items-center px-6">
        <Link href="/dashboard" className="text-white font-bold text-xl tracking-tight">
          Billy
        </Link>
      </header>
      <main className="max-w-2xl mx-auto w-full p-6">
        <h1 className="text-2xl font-bold text-dark mb-1">Centro de ayuda</h1>
        <p className="text-sm text-grey mb-6">Encuentra respuestas a las preguntas más frecuentes</p>
        <FaqList faqs={faqs} />
      </main>
    </div>
  );
}
