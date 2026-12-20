"use client";

import { Button } from "@/components/ui/Button";
import { useCart } from "./store";

export function AddToCart({
  productId,
  name,
}: {
  productId: string;
  name: string;
}) {
  const { items, ready, add } = useCart();
  const quantity = items.find((i) => i.productId === productId)?.quantity ?? 0;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        disabled={!ready}
        aria-label={`Adicionar ${name}`}
        onClick={() => add(productId)}
      >
        Adicionar
      </Button>
      <span role="status" className="text-cream-300 text-sm">
        {quantity > 0 ? `${quantity} no carrinho` : ""}
      </span>
    </div>
  );
}
