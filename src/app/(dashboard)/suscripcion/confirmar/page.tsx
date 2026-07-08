import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { confirmSubscriptionAction } from "@/app/actions/payments";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Confirmando suscripción" };

interface ConfirmSubscriptionPageProps {
  searchParams: Promise<{ preapproval_id?: string }>;
}

export default async function ConfirmSubscriptionPage({ searchParams }: ConfirmSubscriptionPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { preapproval_id } = await searchParams;

  if (!preapproval_id) {
    return (
      <StateCard
        icon={<XCircle size={48} className="text-error" aria-hidden />}
        title="No pudimos confirmar tu suscripción"
        subtitle="Falta el identificador de la suscripción en la URL."
      />
    );
  }

  const result = await confirmSubscriptionAction(preapproval_id);

  if (result.success) {
    return (
      <StateCard
        icon={<CheckCircle2 size={48} className="text-success" aria-hidden />}
        title="¡Suscripción confirmada!"
        subtitle="Tu suscripción ha sido activada y vinculada correctamente a tu cuenta."
      />
    );
  }

  return (
    <StateCard
      icon={<XCircle size={48} className="text-error" aria-hidden />}
      title="No pudimos confirmar tu pago"
      subtitle={result.error ?? `Estado de la suscripción: ${result.status ?? "desconocido"}.`}
    />
  );
}

function StateCard({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
        <div className="flex justify-center">{icon}</div>
        <h1 className="text-lg font-bold text-dark">{title}</h1>
        <p className="text-sm text-grey">{subtitle}</p>
        <Link href="/mi-plan">
          <Button className="w-full">Ir a mi plan</Button>
        </Link>
      </div>
    </div>
  );
}
