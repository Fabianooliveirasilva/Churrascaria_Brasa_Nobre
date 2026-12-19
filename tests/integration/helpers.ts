import { prisma } from "@/server/db";

export async function resetDb(): Promise<void> {
  const rows = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (rows.length === 0) return;
  const tables = rows.map((r) => `"${r.tablename}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables} CASCADE`);
}

export type SeedRefs = {
  categoryId: string;
  unitProductId: string;
  weightProductId: string;
  areaId: string;
  planId: string;
};

export async function seedBasics(): Promise<SeedRefs> {
  await prisma.businessSettings.create({
    data: {
      name: "Brasa Nobre",
      phone: "(00) 0000-0000",
      address: "Endereço demonstrativo",
      reservationSlotMinutes: 30,
      reservationCapacityPerSlot: 40,
      reservationMaxPartySize: 12,
      reservationMaxDaysAhead: 30,
      reservationMinLeadMinutes: 60,
      reservationLastSlotBeforeCloseMinutes: 90,
      pickupPrepMinutes: 30,
      orderMinTotalCents: 3000,
    },
  });
  await prisma.openingHours.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].flatMap((weekday) => [
      { weekday, opensAt: "11:30", closesAt: "15:00" },
      { weekday, opensAt: "19:00", closesAt: "23:00" },
    ]),
  });
  const category = await prisma.menuCategory.create({
    data: { name: "Cortes na brasa", slug: "cortes" },
  });
  const unit = await prisma.product.create({
    data: {
      categoryId: category.id,
      name: "Refrigerante",
      slug: "refrigerante",
      description: "Lata 350 ml",
      pricingUnit: "UNIT",
      priceCents: 900,
    },
  });
  const weight = await prisma.product.create({
    data: {
      categoryId: category.id,
      name: "Picanha",
      slug: "picanha",
      description: "Picanha na brasa",
      pricingUnit: "WEIGHT_KG",
      priceCents: 18990,
      portionGrams: 400,
    },
  });
  const area = await prisma.deliveryArea.create({
    data: { name: "Centro", feeCents: 800, estimatedMinutes: 45 },
  });
  const plan = await prisma.rodizioPlan.create({
    data: {
      name: "Rodízio Tradicional",
      slug: "tradicional",
      description: "Cortes tradicionais",
      includes: "Cortes e buffet",
      conditions: "Valor por pessoa",
      prices: { create: [{ label: "Adulto", priceCents: 8990 }] },
      availability: {
        create: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
          weekday,
          startsAt: "11:30",
          endsAt: "23:00",
        })),
      },
    },
  });
  return {
    categoryId: category.id,
    unitProductId: unit.id,
    weightProductId: weight.id,
    areaId: area.id,
    planId: plan.id,
  };
}
