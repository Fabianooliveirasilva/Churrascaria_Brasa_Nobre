import { describe, expect, test } from "vitest";
import { moneySchema, productSchema } from "@/schemas/admin";

describe("valores em reais", () => {
  test.each([
    ["189,90", 18990],
    ["1.234,56", 123456],
    ["9", 900],
    ["9.5", 950],
    [" R$ 12,00 ", 1200],
    ["0", 0],
  ])("%s vira %d centavos", (text, cents) => {
    expect(moneySchema.parse(text)).toBe(cents);
  });

  test.each(["", "abc", "-1", "1,234", "12,3,4", "1000000"])(
    "recusa %j",
    (text) => {
      expect(moneySchema.safeParse(text).success).toBe(false);
    },
  );
});

const product = {
  categoryId: "c",
  name: "Picanha",
  description: "Na brasa",
  imagePath: "",
  pricingUnit: "WEIGHT_KG",
  price: "189,90",
  portionGrams: "",
  serves: "",
  sortOrder: "0",
  available: true,
  availableOnline: true,
  active: true,
};

test("item por peso vendido online exige porção", () => {
  const result = productSchema.safeParse(product);
  expect(result.error?.issues[0]?.path).toEqual(["portionGrams"]);
  expect(
    productSchema.parse({ ...product, availableOnline: false }),
  ).toMatchObject({
    priceCents: 18990,
    portionGrams: null,
    imagePath: null,
    serves: null,
  });
});

test("foto fora do catálogo é recusada", () => {
  expect(
    productSchema.safeParse({
      ...product,
      portionGrams: "400",
      imagePath: "/etc/passwd",
    }).success,
  ).toBe(false);
});
