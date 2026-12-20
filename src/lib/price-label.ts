import { formatBRL } from "@/domain/money";
import { unitPriceCents, type PricedProduct } from "@/domain/pricing";

export function priceLabel(product: PricedProduct): {
  main: string;
  detail?: string;
} {
  if (product.pricingUnit === "UNIT")
    return { main: formatBRL(product.priceCents) };
  if (product.pricingUnit === "PORTION")
    return { main: formatBRL(product.priceCents), detail: "porção" };
  return {
    main: `${formatBRL(product.priceCents)}/kg`,
    detail: product.portionGrams
      ? `porção de ${product.portionGrams} g ${formatBRL(unitPriceCents(product))}`
      : undefined,
  };
}
