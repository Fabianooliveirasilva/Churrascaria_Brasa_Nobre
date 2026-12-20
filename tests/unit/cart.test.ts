import { expect, test } from "vitest";
import { addItem, parseCart, setQuantity } from "@/lib/cart";

test("adicionar de novo soma, até o limite de 50", () => {
  expect(addItem(addItem([], "a"), "a")).toEqual([
    { productId: "a", quantity: 2 },
  ]);
  expect(addItem([{ productId: "a", quantity: 50 }], "a")).toEqual([
    { productId: "a", quantity: 50 },
  ]);
});

test("quantidade zero remove; acima de 50 é limitada", () => {
  const items = [
    { productId: "a", quantity: 2 },
    { productId: "b", quantity: 1 },
  ];
  expect(setQuantity(items, "a", 0)).toEqual([{ productId: "b", quantity: 1 }]);
  expect(setQuantity(items, "b", 99)[1]).toEqual({
    productId: "b",
    quantity: 50,
  });
});

test("armazenamento corrompido vira carrinho vazio, sem guardar preço", () => {
  for (const raw of [
    null,
    "",
    "{",
    '{"a":1}',
    '[{"productId":1,"quantity":1}]',
    '[{"productId":"a","quantity":-2}]',
  ]) {
    expect(parseCart(raw)).toEqual([]);
  }
  expect(parseCart('[{"productId":"a","quantity":2,"priceCents":1}]')).toEqual([
    { productId: "a", quantity: 2 },
  ]);
});
