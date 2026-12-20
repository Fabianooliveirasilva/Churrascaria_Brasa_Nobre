import { cache } from "react";
import { prisma } from "../db";

export const getSettings = cache(() =>
  prisma.businessSettings.findUniqueOrThrow({ where: { id: "singleton" } }),
);

export const getOpeningHours = cache(() =>
  prisma.openingHours.findMany({
    where: { active: true },
    select: { weekday: true, opensAt: true, closesAt: true },
    orderBy: [{ weekday: "asc" }, { opensAt: "asc" }],
  }),
);
