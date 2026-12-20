"use client";

import { orOffline } from "@/lib/offline";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { simulatePaymentAction } from "@/server/actions/orders";
import { useRouter } from "next/navigation";

export function SimulatePayment({ token }: { token: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div className="grid gap-2">
      <Button
        className="justify-self-start"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await orOffline(simulatePaymentAction(token));
            setError(result.error);
            router.refresh();
          })
        }
      >
        Simular pagamento
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}
