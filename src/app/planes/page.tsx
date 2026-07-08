import { auth } from "@/auth";
import { getPlans } from "@/lib/billy-sdk";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { BuyPlanButton } from "./buy-plan-button";
import { PaymentStatusBanner } from "./payment-status-banner";
import { confirmPlanPurchaseAction } from "@/app/actions/payments";
import Link from "next/link";
import { Check } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Planes" };

interface PlanesPageProps {
  searchParams: Promise<{ statusPay?: string; planId?: string }>;
}

export default async function PlanesPage({ searchParams }: PlanesPageProps) {
  const session = await auth();
  const [plans, { statusPay, planId }] = await Promise.all([getPlans(), searchParams]);

  let purchaseError: string | undefined;
  if (statusPay === "success" && planId && session?.user) {
    const result = await confirmPlanPurchaseAction(planId);
    if (!result.success) purchaseError = result.error;
  }

  return (
    <div className="min-h-screen grid grid-rows-[64px_1fr] bg-pale-bg">
      <header className="brand-gradient flex items-center justify-between px-6">
        <Link href={session?.user ? "/dashboard" : "/login"} className="text-white font-bold text-xl tracking-tight">
          Billy
        </Link>
        {session?.user && (
          <Link href="/dashboard" className="text-white/80 hover:text-white text-sm font-medium transition-colors">
            Volver al panel
          </Link>
        )}
      </header>

      <main className="max-w-4xl mx-auto w-full p-6">
        {statusPay && (
          <PaymentStatusBanner status={statusPay} error={purchaseError} />
        )}

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-dark mb-1">Planes</h1>
          <p className="text-sm text-grey">Elige el plan que mejor se ajuste a tu volumen de cobros</p>
        </div>

        {plans.length === 0 ? (
          <Card>
            <p className="text-sm text-grey text-center py-8">No hay planes disponibles por el momento.</p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <Card key={plan.documentId} className="flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-lg font-bold text-dark">{plan.name}</h2>
                  {plan.isSuscription && <Badge variant="info">Suscripción</Badge>}
                </div>
                <p className="text-2xl font-bold text-primary mb-1">
                  {formatCurrency(plan.price)}
                  {plan.unit && <span className="text-sm font-normal text-grey"> / {plan.unit}</span>}
                </p>
                <p className="text-sm text-grey mb-4 flex items-center gap-1.5">
                  <Check size={14} className="text-success shrink-0" aria-hidden />
                  {plan.credits} créditos incluidos
                </p>
                <div className="mt-auto pt-4">
                  {plan.isSuscription ? (
                    plan.link ? (
                      <a
                        href={plan.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
                      >
                        Obtener plan
                      </a>
                    ) : (
                      <a
                        href="mailto:hola@oblicua.co?subject=Quiero%20contratar%20un%20plan"
                        className="inline-flex w-full items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
                      >
                        Contactar ventas
                      </a>
                    )
                  ) : session?.user ? (
                    <BuyPlanButton planId={plan.documentId} />
                  ) : (
                    <Link
                      href="/login"
                      className="inline-flex w-full items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
                    >
                      Inicia sesión para comprar
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
