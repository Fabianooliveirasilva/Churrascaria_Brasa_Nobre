import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { prisma } from "@/server/db";
import { resetDb, seedBasics } from "./helpers";

describe("banco de dados", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  test("seedBasics cria 2 produtos", async () => {
    await seedBasics();
    expect(await prisma.product.count()).toBe(2);
  });

  test("produto com categoria inexistente é recusado", async () => {
    await expect(
      prisma.product.create({
        data: {
          categoryId: "nao-existe",
          name: "X",
          slug: "x",
          description: "x",
          pricingUnit: "UNIT",
          priceCents: 100,
        },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
  });
});
