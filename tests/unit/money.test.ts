import { expect, test } from "vitest";
import { formatBRL } from "@/domain/money";

test("formata centavos em reais", () => {
  expect(formatBRL(123456)).toBe("R$\u00a01.234,56");
  expect(formatBRL(0)).toBe("R$\u00a00,00");
});
