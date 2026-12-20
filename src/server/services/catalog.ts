import { prisma } from "../db";

/** Categorias e produtos ativos; indisponíveis continuam na lista, marcados. */
export async function getPublicMenu() {
  const categories = await prisma.menuCategory.findMany({
    where: { active: true, products: { some: { active: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      products: {
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          imagePath: true,
          pricingUnit: true,
          priceCents: true,
          portionGrams: true,
          serves: true,
          available: true,
          availableOnline: true,
        },
      },
    },
  });
  return categories;
}

export type PublicProduct = Awaited<
  ReturnType<typeof getPublicMenu>
>[number]["products"][number];

export function getActiveRodizioPlans() {
  return prisma.rodizioPlan.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      prices: { orderBy: { sortOrder: "asc" } },
      availability: { orderBy: [{ weekday: "asc" }, { startsAt: "asc" }] },
    },
  });
}

export type PublicRodizioPlan = Awaited<
  ReturnType<typeof getActiveRodizioPlans>
>[number];
