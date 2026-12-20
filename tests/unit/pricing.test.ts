import { describe, expect, test } from "vitest";
import {
  calculateTotals,
  unitPriceCents,
  type PricedProduct,
} from "@/domain/pricing";

const picanha: PricedProduct = {
  id: "p",
  name: "Picanha",
  pricingUnit: "WEIGHT_KG",
  priceCents: 18990,
  portionGrams: 400,
};
const refri: PricedProduct = {
  id: "r",
  name: "Refri",
  pricingUnit: "UNIT",
  priceCents: 900,
  portionGrams: null,
};

describe("preços à la carte", () => {
  test("porção de item por peso", () => {
    expect(unitPriceCents(picanha)).toBe(7596);
    expect(unitPriceCents(refri)).toBe(900);
  });

  test("totais com taxa de entrega", () => {
    expect(
      calculateTotals(
        [
          { product: picanha, quantity: 2 },
          { product: refri, quantity: 3 },
        ],
        800,
      ),
    ).toMatchObject({
      subtotalCents: 17892,
      deliveryFeeCents: 800,
      totalCents: 18692,
    });
  });

  test("quantidade fora de 1–50 ou fracionada é recusada", () => {
    for (const quantity of [0, 51, 1.5, -1]) {
      expect(() => calculateTotals([{ product: refri, quantity }], 0)).toThrow(
        expect.objectContaining({ code: "INVALID_QUANTITY" }),
      );
    }
  });

  test("pedido vazio é recusado", () => {
    expect(() => calculateTotals([], 0)).toThrow(
      expect.objectContaining({ code: "VALIDATION" }),
    );
  });

  test("item por peso sem porção é recusado", () => {
    expect(() => unitPriceCents({ ...picanha, portionGrams: null })).toThrow(
      expect.objectContaining({ code: "WEIGHT_WITHOUT_PORTION" }),
    );
  });
});
