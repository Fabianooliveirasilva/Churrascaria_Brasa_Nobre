import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { prisma } from "@/server/db";
import {
  getActiveRodizioPlans,
  getPublicMenu,
} from "@/server/services/catalog";
import { getOpeningHours, getSettings } from "@/server/services/settings";
import { resetDb, seedBasics, type SeedRefs } from "./helpers";

describe("catálogo público", () => {
  let refs: SeedRefs;
  beforeEach(async () => {
    await resetDb();
    refs = await seedBasics();
  });
  afterAll(() => prisma.$disconnect());

  test("omite produto inativo e mantém o indisponível", async () => {
    await prisma.product.update({
      where: { id: refs.unitProductId },
      data: { active: false },
    });
    await prisma.product.update({
      where: { id: refs.weightProductId },
      data: { available: false },
    });
    const menu = await getPublicMenu();
    expect(menu).toHaveLength(1);
    expect(menu[0]!.products.map((p) => [p.name, p.available])).toEqual([
      ["Picanha", false],
    ]);
  });

  test("omite categoria inativa e categoria sem produtos ativos", async () => {
    await prisma.menuCategory.create({
      data: { name: "Vazia", slug: "vazia" },
    });
    expect((await getPublicMenu()).map((c) => c.slug)).toEqual(["cortes"]);
    await prisma.menuCategory.update({
      where: { id: refs.categoryId },
      data: { active: false },
    });
    expect(await getPublicMenu()).toEqual([]);
  });

  test("lista só planos de rodízio ativos, com preços", async () => {
    expect((await getActiveRodizioPlans())[0]!.prices[0]).toMatchObject({
      label: "Adulto",
      priceCents: 8990,
    });
    await prisma.rodizioPlan.update({
      where: { id: refs.planId },
      data: { active: false },
    });
    expect(await getActiveRodizioPlans()).toEqual([]);
  });

  test("configurações e turnos ativos", async () => {
    await prisma.openingHours.updateMany({
      where: { weekday: 1 },
      data: { active: false },
    });
    expect((await getSettings()).name).toBe("Brasa Nobre");
    expect((await getOpeningHours()).some((s) => s.weekday === 1)).toBe(false);
  });
});
