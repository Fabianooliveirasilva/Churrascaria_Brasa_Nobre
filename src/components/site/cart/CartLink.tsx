"use client";

import Link from "next/link";
import { useCart } from "./store";

export function CartLink({ className }: { className?: string }) {
  const count = useCart().items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link
      href="/pedido"
      className={`hover:text-copper-300 inline-flex min-h-12 items-center gap-2 ${className ?? ""}`}
    >
      Carrinho{" "}
      <span className="border-copper-400 rounded-sm border px-2 text-sm">
        {count}
      </span>
    </Link>
  );
}
