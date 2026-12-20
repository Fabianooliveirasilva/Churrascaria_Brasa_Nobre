import { DomainError } from "@/domain/errors";
import { validateShift, type Shift } from "@/domain/opening-hours";
import {
  canTransitionReservation,
  type ReservationStatus,
} from "@/domain/reservations";
import { slugify } from "@/lib/slug";
import type {
  CategoryData,
  DeliveryAreaData,
  ProductData,
  ProductFlags,
  RodizioPlanData,
  SettingsData,
} from "@/schemas/admin";
import { prisma } from "../db";

async function freeSlug(
  name: string,
  taken: (slug: string) => Promise<number>,
): Promise<string> {
  const base = slugify(name);
  let slug = base;
  for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function upsertCategory({ id, ...data }: CategoryData) {
  if (id) return prisma.menuCategory.update({ where: { id }, data });
  const slug = await freeSlug(data.name, (s) =>
    prisma.menuCategory.count({ where: { slug: s } }),
  );
  return prisma.menuCategory.create({ data: { ...data, slug } });
}

export async function upsertProduct({ id, ...data }: ProductData) {
  if (id) return prisma.product.update({ where: { id }, data });
  const slug = await freeSlug(data.name, (s) =>
    prisma.product.count({ where: { slug: s } }),
  );
  return prisma.product.create({ data: { ...data, slug } });
}

export async function setProductFlags(id: string, flags: ProductFlags) {
  const product = await prisma.product.findUniqueOrThrow({ where: { id } });
  const next = { ...product, ...flags };
  if (
    next.pricingUnit === "WEIGHT_KG" &&
    next.availableOnline &&
    !next.portionGrams
  ) {
    throw new DomainError(
      "WEIGHT_WITHOUT_PORTION",
      "Informe a porção antes de vender este item online.",
    );
  }
  return prisma.product.update({ where: { id }, data: flags });
}

export async function upsertRodizioPlan({
  id,
  prices,
  availability,
  ...data
}: RodizioPlanData) {
  for (const slot of availability) {
    validateShift({
      weekday: slot.weekday,
      opensAt: slot.startsAt,
      closesAt: slot.endsAt,
    });
  }
  const priceRows = prices.map(({ label, price }, sortOrder) => ({
    label,
    priceCents: price,
    sortOrder,
  }));
  if (!id) {
    const slug = await freeSlug(data.name, (s) =>
      prisma.rodizioPlan.count({ where: { slug: s } }),
    );
    return prisma.rodizioPlan.create({
      data: {
        ...data,
        slug,
        prices: { create: priceRows },
        availability: { create: availability },
      },
    });
  }
  return prisma.rodizioPlan.update({
    where: { id },
    data: {
      ...data,
      prices: { deleteMany: {}, create: priceRows },
      availability: { deleteMany: {}, create: availability },
    },
  });
}

export async function upsertDeliveryArea({
  id,
  fee,
  ...data
}: DeliveryAreaData) {
  const duplicate = await prisma.deliveryArea.findFirst({
    where: { name: data.name, NOT: { id: id ?? "" } },
  });
  if (duplicate)
    throw new DomainError("VALIDATION", "Já existe um bairro com esse nome.");
  const row = { ...data, feeCents: fee };
  return id
    ? prisma.deliveryArea.update({ where: { id }, data: row })
    : prisma.deliveryArea.create({ data: row });
}

export async function replaceOpeningHours(shifts: Shift[]) {
  shifts.forEach(validateShift);
  const sorted = [...shifts].sort(
    (a, b) => a.weekday - b.weekday || a.opensAt.localeCompare(b.opensAt),
  );
  sorted.forEach((shift, i) => {
    const previous = sorted[i - 1];
    if (
      previous &&
      previous.weekday === shift.weekday &&
      shift.opensAt < previous.closesAt
    ) {
      throw new DomainError(
        "INVALID_SHIFT",
        "Há turnos sobrepostos no mesmo dia.",
      );
    }
  });
  await prisma.$transaction([
    prisma.openingHours.deleteMany(),
    prisma.openingHours.createMany({ data: sorted }),
  ]);
}

export function updateSettings({ orderMinTotal, ...data }: SettingsData) {
  return prisma.businessSettings.update({
    where: { id: "singleton" },
    data: { ...data, orderMinTotalCents: orderMinTotal },
  });
}

export function setService(service: "pickup" | "delivery", enabled: boolean) {
  const data =
    service === "pickup"
      ? { pickupEnabled: enabled }
      : { deliveryEnabled: enabled };
  return prisma.businessSettings.update({ where: { id: "singleton" }, data });
}

export async function updateReservationStatus(
  id: string,
  to: ReservationStatus,
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    select: { status: true },
  });
  if (!reservation)
    throw new DomainError("NOT_FOUND", "Reserva não encontrada.");
  // O status atual entra no filtro: duas telas abertas não sobrescrevem uma à outra.
  const changed = canTransitionReservation(reservation.status, to)
    ? (
        await prisma.reservation.updateMany({
          where: { id, status: reservation.status },
          data: { status: to },
        })
      ).count
    : 0;
  if (!changed)
    throw new DomainError(
      "INVALID_TRANSITION",
      "Essa mudança de status não é permitida.",
    );
}

export function listMenu() {
  return prisma.menuCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { products: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  });
}

export function listRodizioPlans() {
  return prisma.rodizioPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      prices: { orderBy: { sortOrder: "asc" } },
      availability: { orderBy: [{ weekday: "asc" }, { startsAt: "asc" }] },
    },
  });
}

export const listDeliveryAreas = () =>
  prisma.deliveryArea.findMany({ orderBy: { name: "asc" } });

export const listOpeningHours = () =>
  prisma.openingHours.findMany({
    where: { active: true },
    orderBy: [{ weekday: "asc" }, { opensAt: "asc" }],
  });

/** Reservas de hoje em diante, ou de uma data específica. */
export function listReservations({
  status,
  date,
  today,
}: {
  status?: ReservationStatus;
  date?: string;
  today: string;
}) {
  return prisma.reservation.findMany({
    where: {
      status,
      date: date
        ? new Date(`${date}T00:00:00Z`)
        : { gte: new Date(`${today}T00:00:00Z`) },
    },
    orderBy: [{ date: "asc" }, { time: "asc" }],
    include: { rodizioPlan: { select: { name: true } } },
    take: 200,
  });
}
