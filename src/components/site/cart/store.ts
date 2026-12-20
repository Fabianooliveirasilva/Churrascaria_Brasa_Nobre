"use client";

import { useSyncExternalStore } from "react";
import { addItem, parseCart, setQuantity, type CartItem } from "@/lib/cart";

const KEY = "brasa:cart:v1";
const listeners = new Set<() => void>();
const NOT_READY: CartItem[] = [];
let cached: { raw: string | null; items: CartItem[] } = {
  raw: null,
  items: [],
};

function read(): CartItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cached.raw) cached = { raw, items: parseCart(raw) };
  return cached.items;
}

function write(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => NOT_READY);
  return {
    items,
    /** Falso no servidor e antes de ler o navegador. */
    ready: items !== NOT_READY,
    add: (id: string) => write(addItem(read(), id)),
    setQuantity: (id: string, quantity: number) =>
      write(setQuantity(read(), id, quantity)),
    clear: () => write([]),
  };
}
