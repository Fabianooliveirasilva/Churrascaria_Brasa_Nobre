/** Carrinho guardado no navegador: só ids e quantidades. Preços vêm sempre do servidor. */
export type CartItem = { productId: string; quantity: number };

export const MAX_QUANTITY = 50;

export function setQuantity(
  items: CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  if (quantity <= 0) return items.filter((i) => i.productId !== productId);
  const next = { productId, quantity: Math.min(quantity, MAX_QUANTITY) };
  return items.some((i) => i.productId === productId)
    ? items.map((i) => (i.productId === productId ? next : i))
    : [...items, next];
}

export function addItem(items: CartItem[], productId: string): CartItem[] {
  return setQuantity(
    items,
    productId,
    (items.find((i) => i.productId === productId)?.quantity ?? 0) + 1,
  );
}

export function parseCart(raw: string | null): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.flatMap((item) =>
      typeof item?.productId === "string" &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
        ? [
            {
              productId: item.productId,
              quantity: Math.min(item.quantity, MAX_QUANTITY),
            },
          ]
        : [],
    );
  } catch {
    return [];
  }
}
