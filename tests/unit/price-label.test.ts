import { expect, test } from "vitest";
import { priceLabel } from "@/lib/price-label";

const base = { id: "x", name: "X", portionGrams: null };
const clean = (s?: string) => s?.replaceAll("\u00a0", " ");

test("unidade", () => {
  const label = priceLabel({ ...base, pricingUnit: "UNIT", priceCents: 900 });
  expect(clean(label.main)).toBe("R$ 9,00");
  expect(label.detail).toBeUndefined();
});

test("porção", () => {
  const label = priceLabel({
    ...base,
    pricingUnit: "PORTION",
    priceCents: 2400,
  });
  expect(clean(label.main)).toBe("R$ 24,00");
  expect(label.detail).toBe("porção");
});

test("por peso mostra o kg e a porção", () => {
  const label = priceLabel({
    ...base,
    pricingUnit: "WEIGHT_KG",
    priceCents: 18990,
    portionGrams: 400,
  });
  expect(clean(label.main)).toBe("R$ 189,90/kg");
  expect(clean(label.detail)).toBe("porção de 400 g R$ 75,96");
});

test("por peso sem porção mostra só o kg", () => {
  const label = priceLabel({
    ...base,
    pricingUnit: "WEIGHT_KG",
    priceCents: 18990,
  });
  expect(clean(label.main)).toBe("R$ 189,90/kg");
  expect(label.detail).toBeUndefined();
});
