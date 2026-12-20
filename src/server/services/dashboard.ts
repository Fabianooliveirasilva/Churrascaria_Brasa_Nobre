import type { OrderStatus } from "@/domain/orders";
import { toLocalParts } from "@/domain/time";
import { getNow } from "@/lib/now";
import { prisma } from "../db";
import { getAvailableSlots } from "./reservations";

export async function getDashboard(now = getNow()) {
  const today = toLocalParts(now).date;
  const [reservationsToday, orders, slots, settings] = await Promise.all([
    prisma.reservation.findMany({
      where: {
        date: new Date(`${today}T00:00:00Z`),
        status: { in: ["PENDING", "CONFIRMED"] },
      },
      orderBy: { time: "asc" },
    }),
    prisma.order.groupBy({
      by: ["status"],
      where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
      _count: true,
    }),
    getAvailableSlots(today, now),
    prisma.businessSettings.findUniqueOrThrow({ where: { id: "singleton" } }),
  ]);
  const ordersInProgress: Record<OrderStatus, number> = {
    RECEIVED: 0,
    CONFIRMED: 0,
    PREPARING: 0,
    READY: 0,
    OUT_FOR_DELIVERY: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  for (const row of orders) ordersInProgress[row.status] = row._count;
  return {
    reservationsToday,
    ordersInProgress,
    nextSlots: slots.slice(0, 6),
    pickupEnabled: settings.pickupEnabled,
    deliveryEnabled: settings.deliveryEnabled,
  };
}
