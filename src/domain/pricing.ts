import { DomainError } from "./errors";

export type PricingUnit = "UNIT" | "PORTION" | "WEIGHT_KG";

export type PricedProduct = {
  id: string;
  name: string;
  pricingUnit: PricingUnit;
  priceCents: number;
  portionGrams: number | null;
};

/** Preço de uma unidade vendida (item por peso = uma porção fixa). */
export function unitPriceCents(product: PricedProduct): number {
  if (product.pricingUnit !== "WEIGHT_KG") return product.priceCents;
  if (!product.portionGrams) {
    throw new DomainError(
      "WEIGHT_WITHOUT_PORTION",
      `${product.name} não tem porção definida.`,
    );
  }
  return Math.round((product.priceCents * product.portionGrams) / 1000);
}

export function calculateTotals(
  lines: { product: PricedProduct; quantity: number }[],
  deliveryFeeCents: number,
) {
  if (lines.length === 0)
    throw new DomainError("VALIDATION", "O pedido está vazio.");
  const priced = lines.map(({ product, quantity }) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new DomainError(
        "INVALID_QUANTITY",
        `Quantidade inválida para ${product.name}.`,
      );
    }
    const unit = unitPriceCents(product);
    return {
      productId: product.id,
      quantity,
      unitPriceCents: unit,
      lineTotalCents: unit * quantity,
    };
  });
  const subtotalCents = priced.reduce(
    (sum, line) => sum + line.lineTotalCents,
    0,
  );
  return {
    lines: priced,
    subtotalCents,
    deliveryFeeCents,
    totalCents: subtotalCents + deliveryFeeCents,
  };
}
