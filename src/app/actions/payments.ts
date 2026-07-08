"use server";

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getPlan, assignPlanToUser, createCredit, createTransaction } from "@/lib/billy-sdk";
import { createPreference, getSubscription } from "@/lib/mercadopago";

const APP_URL = process.env.AUTH_URL ?? "http://localhost:3000";

function addMonths(date: Date, months: number): string {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

/** Creates a MercadoPago Checkout Pro preference for a one-time plan purchase and redirects to it. */
export async function createPreferenceAction(planDocumentId: string): Promise<{ error?: string }> {
  const session = await auth();
  if (!session?.user) return { error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  let initPoint: string;
  try {
    const plan = await getPlan(planDocumentId, jwt);
    const result = await createPreference({
      planName: plan.name,
      price: plan.price,
      backUrls: {
        success: `${APP_URL}/planes?statusPay=success&planId=${planDocumentId}`,
        failure: `${APP_URL}/planes?statusPay=failure&planId=${planDocumentId}`,
        pending: `${APP_URL}/planes?statusPay=pending&planId=${planDocumentId}`,
      },
    });
    initPoint = result.init_point;
  } catch {
    return { error: "No se pudo iniciar el pago. Intenta de nuevo." };
  }

  redirect(initPoint);
}

/** Confirms a successful one-time purchase: assigns the plan and grants credits (mirrors V2 plans.php). */
export async function confirmPlanPurchaseAction(
  planDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const plan = await getPlan(planDocumentId, jwt);
    await assignPlanToUser(documentId, planDocumentId, plan.credits, jwt);
    await createCredit({ userId: documentId, amount: plan.credits, expiration_date: addMonths(new Date(), 3) }, jwt);
    return { success: true };
  } catch {
    return { success: false, error: "No pudimos confirmar tu compra. Contáctanos si el pago fue descontado." };
  }
}

/** Confirms a MercadoPago subscription (preapproval) return — mirrors V2 ml_try.php. */
export async function confirmSubscriptionAction(
  preapprovalId: string
): Promise<{ success: boolean; error?: string; status?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const subscription = await getSubscription(preapprovalId);
    await createTransaction(
      {
        userId: documentId,
        reference: subscription.id,
        status: subscription.status,
        amount: String(subscription.auto_recurring?.transaction_amount ?? ""),
      },
      jwt
    );
    return { success: subscription.status === "authorized", status: subscription.status };
  } catch {
    return { success: false, error: "No pudimos confirmar tu suscripción." };
  }
}
