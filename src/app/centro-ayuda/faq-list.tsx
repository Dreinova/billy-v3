"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Faq } from "@/types";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((f) => f.Pregunta?.toLowerCase().includes(q));
  }, [faqs, search]);

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar una pregunta..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <Card>
          <p className="text-sm text-grey text-center py-4">
            No encontramos resultados. Escríbenos a{" "}
            <a href="mailto:hola@oblicua.co" className="text-primary hover:underline">
              hola@oblicua.co
            </a>
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((faq) => {
            const open = openId === faq.id;
            return (
              <Card key={faq.id} padding="none">
                <button
                  onClick={() => setOpenId(open ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
                  aria-expanded={open}
                >
                  <span className="text-sm font-semibold text-dark">{faq.Pregunta}</span>
                  <ChevronDown
                    size={16}
                    className={cn("shrink-0 text-grey transition-transform", open && "rotate-180")}
                    aria-hidden
                  />
                </button>
                {open && (
                  <p className="px-4 pb-4 text-sm text-grey-dark leading-relaxed">{faq.Respuesta}</p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
