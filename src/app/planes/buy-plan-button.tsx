"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createPreferenceAction } from "@/app/actions/payments";

/** Creates a MercadoPago Checkout Pro preference and redirects to it — mirrors V2's goToPay(). */
export function BuyPlanButton({ planId }: { planId: string }) {
  const [isPending, startTransition] = useTransition();
  const { error } = useToast();

  const handleClick = () => {
    startTransition(async () => {
      const result = await createPreferenceAction(planId);
      if (result?.error) error(result.error);
    });
  };

  return (
    <Button className="w-full" onClick={handleClick} loading={isPending}>
      Obtener plan
    </Button>
  );
}
